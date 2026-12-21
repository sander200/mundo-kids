import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { GameModuleProps, Language } from '../types/game';
import { pickRandom, TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';

interface CardTheme {
  id: string;
  icon: string;
  bg: string;
  names: Record<Language, string>;
}

const CARD_POOL: CardTheme[] = [
  // Animals
  { id: 'lion', icon: '🦁', bg: 'bg-amber-50', names: { 'es-VE': 'León', 'pt-BR': 'Leão', 'en-US': 'Lion' } },
  { id: 'cat', icon: '🐱', bg: 'bg-orange-50', names: { 'es-VE': 'Gato', 'pt-BR': 'Gato', 'en-US': 'Cat' } },
  { id: 'frog', icon: '🐸', bg: 'bg-emerald-50', names: { 'es-VE': 'Sapo', 'pt-BR': 'Sapo', 'en-US': 'Frog' } },
  { id: 'whale', icon: '🐳', bg: 'bg-sky-50', names: { 'es-VE': 'Ballena', 'pt-BR': 'Baleia', 'en-US': 'Whale' } },
  { id: 'butterfly', icon: '🦋', bg: 'bg-indigo-50', names: { 'es-VE': 'Mariposa', 'pt-BR': 'Borboleta', 'en-US': 'Butterfly' } },
  { id: 'panda', icon: '🐼', bg: 'bg-slate-50', names: { 'es-VE': 'Panda', 'pt-BR': 'Panda', 'en-US': 'Panda' } },
  // Fruits
  { id: 'apple', icon: '🍎', bg: 'bg-rose-50', names: { 'es-VE': 'Manzana', 'pt-BR': 'Maçã', 'en-US': 'Apple' } },
  { id: 'banana', icon: '🍌', bg: 'bg-yellow-50', names: { 'es-VE': 'Cambur', 'pt-BR': 'Banana', 'en-US': 'Banana' } },
  { id: 'strawberry', icon: '🍓', bg: 'bg-pink-50', names: { 'es-VE': 'Fresa', 'pt-BR': 'Morango', 'en-US': 'Strawberry' } },
  // Objects & Emotions
  { id: 'sun', icon: '☀️', bg: 'bg-amber-50', names: { 'es-VE': 'Sol', 'pt-BR': 'Sol', 'en-US': 'Sun' } },
  { id: 'rocket', icon: '🚀', bg: 'bg-sky-50', names: { 'es-VE': 'Cohete', 'pt-BR': 'Foguete', 'en-US': 'Rocket' } },
  { id: 'happy', icon: '😊', bg: 'bg-yellow-50', names: { 'es-VE': 'Feliz', 'pt-BR': 'Feliz', 'en-US': 'Happy' } },
];

interface DeckCard {
  uid: string;
  theme: CardTheme;
  matched: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getTierConfig(level: number) {
  if (level <= 1) return { pairs: 2, colsClass: 'grid-cols-2 max-w-sm', tier: 'simple' as const };
  if (level === 2) return { pairs: 3, colsClass: 'grid-cols-3 max-w-xl', tier: 'medium' as const };
  return { pairs: 6, colsClass: 'grid-cols-3 sm:grid-cols-4 max-w-2xl', tier: 'adventure' as const };
}

export const MemoryGame: React.FC<GameModuleProps> = ({
  lang,
  sensory,
  level,
  hintTrigger,
  repeatTrigger,
  skipTrigger,
  onUpdatePrompt,
  onUpdateProgress,
  onRoundSuccess,
  onSessionComplete,
}) => {
  const t = TRANSLATIONS[lang];
  const isAdhd = sensory.profile === 'adhd';

  const [tierLevel, setTierLevel] = useState<number>(Math.max(1, Math.min(3, level)));
  const [deck, setDeck] = useState<DeckCard[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [hintIds, setHintIds] = useState<string[]>([]);
  const [mismatches, setMismatches] = useState(0);
  const [banner, setBanner] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const addTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const startBoard = useCallback(
    (targetLvl: number, speakPrompt = true) => {
      clearTimers();
      const cfg = getTierConfig(targetLvl);
      const chosen = shuffle(CARD_POOL).slice(0, cfg.pairs);
      const cards: DeckCard[] = shuffle(
        chosen.flatMap((theme) => [
          { uid: `${theme.id}-a-${Math.random().toString(36).slice(2, 6)}`, theme, matched: false },
          { uid: `${theme.id}-b-${Math.random().toString(36).slice(2, 6)}`, theme, matched: false },
        ])
      );

      setDeck(cards);
      setFlippedIds([]);
      setLocked(false);
      setHintIds([]);
      setMismatches(0);
      setBanner(null);

      const subLabel =
        cfg.tier === 'simple'
          ? t.memory.levelSimple
          : cfg.tier === 'medium'
            ? t.memory.levelMedium
            : t.memory.levelAdventure;
      const prompt = t.memory.promptPairs(cfg.pairs);
      onUpdatePrompt(prompt, subLabel);
      onUpdateProgress(0, cfg.pairs);
      if (speakPrompt) {
        soundEngine.speak(prompt, lang);
      }
    },
    [clearTimers, lang, onUpdateProgress, onUpdatePrompt, t.memory]
  );

  useEffect(() => {
    startBoard(tierLevel, true);
    return () => clearTimers();
  }, [tierLevel, lang, startBoard, clearTimers]);

  // Repeat instruction
  useEffect(() => {
    if (repeatTrigger === 0) return;
    const cfg = getTierConfig(tierLevel);
    soundEngine.speak(t.memory.promptPairs(cfg.pairs), lang, true);
  }, [repeatTrigger, tierLevel, lang, t.memory]);

  // Skip to fresh shuffled board
  useEffect(() => {
    if (skipTrigger === 0) return;
    startBoard(tierLevel, true);
  }, [skipTrigger, tierLevel, startBoard]);

  // Trigger brief magical glowing hint on a matching pair!
  const activatePairHint = useCallback(() => {
    const unmatched = deck.filter((c) => !c.matched);
    if (unmatched.length < 2) return;

    let targetThemeId: string | null = null;
    if (flippedIds.length === 1) {
      const openCard = deck.find((c) => c.uid === flippedIds[0]);
      if (openCard) targetThemeId = openCard.theme.id;
    }
    if (!targetThemeId) {
      targetThemeId = unmatched[0].theme.id;
    }

    const pairUids = unmatched.filter((c) => c.theme.id === targetThemeId).map((c) => c.uid);
    setHintIds(pairUids);
    soundEngine.playHintSparkle();
    addTimer(() => setHintIds([]), 2400);
  }, [deck, flippedIds, addTimer]);

  useEffect(() => {
    if (hintTrigger === 0) return;
    activatePairHint();
    soundEngine.speak(t.hintSpoken, lang);
  }, [hintTrigger, activatePairHint, lang, t.hintSpoken]);

  const handleCardPress = (card: DeckCard) => {
    if (locked || card.matched || flippedIds.includes(card.uid)) return;

    soundEngine.playChime(flippedIds.length);
    const cardName = card.theme.names[lang];
    soundEngine.speak(cardName, lang);

    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);
    setHintIds([]);

    if (nextFlipped.length === 2) {
      setLocked(true);
      const first = deck.find((c) => c.uid === nextFlipped[0]);
      const second = deck.find((c) => c.uid === nextFlipped[1]);

      if (first && second && first.theme.id === second.theme.id) {
        // Pair matched!
        addTimer(() => {
          soundEngine.playSuccess();
          setDeck((prev) => {
            const updated = prev.map((c) =>
              c.uid === first.uid || c.uid === second.uid ? { ...c, matched: true } : c
            );
            const matchedPairs = updated.filter((c) => c.matched).length / 2;
            const totalPairs = updated.length / 2;
            onUpdateProgress(matchedPairs, totalPairs);

            if (matchedPairs >= totalPairs) {
              setBanner(pickRandom(t.praisePhrases));
              soundEngine.speak(t.memory.matchedPair(cardName), lang);
              onRoundSuccess(2);
              const nextLvl = tierLevel >= 3 ? 3 : tierLevel + 1;
              onSessionComplete(nextLvl);
              addTimer(() => {
                if (nextLvl !== tierLevel) {
                  setTierLevel(nextLvl);
                } else {
                  startBoard(tierLevel, true);
                }
              }, 2100);
            } else {
              setBanner(t.memory.matchedPair(cardName));
              soundEngine.speak(t.memory.matchedPair(cardName), lang);
              onRoundSuccess(1);
              addTimer(() => setBanner(null), 1500);
            }
            return updated;
          });
          setFlippedIds([]);
          setMismatches(0);
          setLocked(false);
        }, 420);
      } else {
        // Gentle mismatch — no punishment!
        const nextMiss = mismatches + 1;
        setMismatches(nextMiss);
        addTimer(() => {
          soundEngine.playGentleNudge();
          setBanner(pickRandom(t.gentleRetryPhrases));
          setFlippedIds([]);
          setLocked(false);
          // Auto-hint after 2 mismatches (especially helpful for ADHD!)
          if (nextMiss >= 2) {
            setMismatches(0);
            activatePairHint();
          }
          addTimer(() => setBanner(null), 1600);
        }, isAdhd ? 1150 : 950);
      }
    }
  };

  const cfg = getTierConfig(tierLevel);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-3 px-2 py-2">
      {/* Gentle status / feedback pill (never covers cards!) */}
      <div className="min-h-[36px] flex items-center justify-center">
        {banner && (
          <div className="anim-pop inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 font-extrabold text-sm shadow-2xs">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            <span>{banner}</span>
          </div>
        )}
      </div>

      {/* Responsive Card Grid */}
      <div className={`w-full ${cfg.colsClass} grid gap-3 sm:gap-4 mx-auto`}>
        {deck.map((card, idx) => {
          const isOpen = card.matched || flippedIds.includes(card.uid);
          const isHinted = hintIds.includes(card.uid);

          return (
            <button
              key={card.uid}
              type="button"
              data-tv-autofocus={idx === 0 ? 'true' : undefined}
              disabled={card.matched}
              onClick={() => handleCardPress(card)}
              aria-label={isOpen ? card.theme.names[lang] : `Card ${idx + 1}`}
              aria-pressed={isOpen}
              className={`perspective-1000 aspect-[4/4.4] w-full min-h-[96px] sm:min-h-[118px] rounded-3xl focus:outline-none ${
                isHinted ? 'hint-aura rounded-3xl' : ''
              }`}
            >
              <div
                className={`relative w-full h-full preserve-3d transition-transform duration-500 ${
                  isOpen ? 'rotate-y-180' : ''
                }`}
              >
                {/* Card Back (Calm Star Pattern) */}
                <div
                  className={`absolute inset-0 backface-hidden rounded-3xl border-3 flex flex-col items-center justify-center shadow-md ${
                    isHinted
                      ? 'bg-amber-100 border-amber-400'
                      : isAdhd
                        ? 'bg-sky-100 border-sky-300 hover:bg-sky-200/70'
                        : 'bg-gradient-to-br from-sky-400 to-sky-500 border-white hover:brightness-105'
                  }`}
                >
                  <span
                    className={`text-3xl sm:text-4xl ${
                      isAdhd ? 'text-sky-600' : 'text-white/95'
                    }`}
                    aria-hidden="true"
                  >
                    {isHinted ? '✨' : '★'}
                  </span>
                </div>

                {/* Card Front (Crisp Icon + Spoken Word) */}
                <div
                  className={`absolute inset-0 backface-hidden rotate-y-180 rounded-3xl border-3 flex flex-col items-center justify-center gap-1 p-2 shadow-md ${
                    card.matched
                      ? 'bg-emerald-50 border-emerald-400'
                      : `${card.theme.bg} border-amber-300`
                  }`}
                >
                  <span className="text-4xl sm:text-5xl leading-none" aria-hidden="true">
                    {card.theme.icon}
                  </span>
                  <span className="text-xs sm:text-sm font-black text-slate-800 mt-1 text-center leading-tight">
                    {card.theme.names[lang]}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
