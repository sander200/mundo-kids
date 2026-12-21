import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { GameModuleProps, Language } from '../types/game';
import { pickRandom, TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';

type LetterStageId = 'vowels' | 'consonants_1' | 'consonants_2' | 'consonants_3';

interface LetterCardDef {
  char: string;
  icon: string;
  tint: string;
  accent: string;
  word: Record<Language, string>;
}

const LETTER_STAGES: Record<LetterStageId, LetterCardDef[]> = {
  vowels: [
    { char: 'A', icon: '🐝', tint: 'bg-rose-50', accent: 'text-rose-700', word: { 'es-VE': 'Abeja', 'pt-BR': 'Abelha', 'en-US': 'Ant' } },
    { char: 'E', icon: '🐘', tint: 'bg-sky-50', accent: 'text-sky-700', word: { 'es-VE': 'Elefante', 'pt-BR': 'Elefante', 'en-US': 'Elephant' } },
    { char: 'I', icon: '🦎', tint: 'bg-emerald-50', accent: 'text-emerald-700', word: { 'es-VE': 'Iguana', 'pt-BR': 'Iguana', 'en-US': 'Iguana' } },
    { char: 'O', icon: '🐻', tint: 'bg-amber-50', accent: 'text-amber-800', word: { 'es-VE': 'Oso', 'pt-BR': 'Onça', 'en-US': 'Owl' } },
    { char: 'U', icon: '🦄', tint: 'bg-purple-50', accent: 'text-purple-700', word: { 'es-VE': 'Unicornio', 'pt-BR': 'Unicórnio', 'en-US': 'Unicorn' } },
  ],
  consonants_1: [
    { char: 'M', icon: '🐒', tint: 'bg-amber-50', accent: 'text-amber-800', word: { 'es-VE': 'Mono', 'pt-BR': 'Macaco', 'en-US': 'Monkey' } },
    { char: 'P', icon: '🦆', tint: 'bg-sky-50', accent: 'text-sky-700', word: { 'es-VE': 'Pato', 'pt-BR': 'Pato', 'en-US': 'Penguin' } },
    { char: 'S', icon: '🐸', tint: 'bg-emerald-50', accent: 'text-emerald-700', word: { 'es-VE': 'Sapo', 'pt-BR': 'Sapo', 'en-US': 'Snake' } },
    { char: 'L', icon: '🦁', tint: 'bg-orange-50', accent: 'text-orange-700', word: { 'es-VE': 'León', 'pt-BR': 'Leão', 'en-US': 'Lion' } },
    { char: 'T', icon: '🐯', tint: 'bg-rose-50', accent: 'text-rose-700', word: { 'es-VE': 'Tigre', 'pt-BR': 'Tigre', 'en-US': 'Tiger' } },
  ],
  consonants_2: [
    { char: 'G', icon: '🐱', tint: 'bg-rose-50', accent: 'text-rose-700', word: { 'es-VE': 'Gato', 'pt-BR': 'Gato', 'en-US': 'Giraffe' } },
    { char: 'C', icon: '🐰', tint: 'bg-sky-50', accent: 'text-sky-700', word: { 'es-VE': 'Conejo', 'pt-BR': 'Coelho', 'en-US': 'Cat' } },
    { char: 'V', icon: '🐮', tint: 'bg-emerald-50', accent: 'text-emerald-700', word: { 'es-VE': 'Vaca', 'pt-BR': 'Vaca', 'en-US': 'Viper' } },
    { char: 'F', icon: '🦭', tint: 'bg-amber-50', accent: 'text-amber-800', word: { 'es-VE': 'Foca', 'pt-BR': 'Foca', 'en-US': 'Frog' } },
    { char: 'D', icon: '🐬', tint: 'bg-purple-50', accent: 'text-purple-700', word: { 'es-VE': 'Delfín', 'pt-BR': 'Dinossauro', 'en-US': 'Dolphin' } },
  ],
  consonants_3: [
    { char: 'B', icon: '🐳', tint: 'bg-sky-50', accent: 'text-sky-700', word: { 'es-VE': 'Ballena', 'pt-BR': 'Baleia', 'en-US': 'Bear' } },
    { char: 'R', icon: '🦊', tint: 'bg-orange-50', accent: 'text-orange-700', word: { 'es-VE': 'Ratón', 'pt-BR': 'Raposa', 'en-US': 'Rabbit' } },
    { char: 'N', icon: '🦦', tint: 'bg-emerald-50', accent: 'text-emerald-700', word: { 'es-VE': 'Nutria', 'pt-BR': 'Nemo', 'en-US': 'Narwhal' } },
    { char: 'J', icon: '🦒', tint: 'bg-amber-50', accent: 'text-amber-800', word: { 'es-VE': 'Jirafa', 'pt-BR': 'Jacaré', 'en-US': 'Jaguar' } },
    { char: 'Z', icon: '🦓', tint: 'bg-purple-50', accent: 'text-purple-700', word: { 'es-VE': 'Zorro', 'pt-BR': 'Zebra', 'en-US': 'Zebra' } },
  ],
};

const STAGE_ORDER: LetterStageId[] = ['vowels', 'consonants_1', 'consonants_2', 'consonants_3'];

export const LettersGame: React.FC<GameModuleProps> = ({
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

  const [stageId, setStageId] = useState<LetterStageId>(() => {
    const idx = Math.max(0, Math.min(STAGE_ORDER.length - 1, level - 1));
    return STAGE_ORDER[idx];
  });
  const [letterIndex, setLetterIndex] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const activeLetters = LETTER_STAGES[stageId];
  const target = activeLetters[letterIndex % activeLetters.length];

  const getStageLabel = useCallback(
    (id: LetterStageId) => {
      if (id === 'vowels') return t.letters.vowelsTab;
      if (id === 'consonants_1') return t.letters.consonants1Tab;
      if (id === 'consonants_2') return t.letters.consonants2Tab;
      return t.letters.consonants3Tab;
    },
    [t.letters]
  );

  const buildPrompt = useCallback(
    (card: LetterCardDef, st: LetterStageId) =>
      st === 'vowels'
        ? t.letters.promptVowel(card.char, card.word[lang])
        : t.letters.promptConsonant(card.char, card.word[lang]),
    [lang, t.letters]
  );

  useEffect(() => {
    clearTimer();
    setWrongCount(0);
    setShowHint(false);
    setSolved(false);
    setBanner(null);

    const prompt = buildPrompt(target, stageId);
    onUpdatePrompt(prompt, getStageLabel(stageId));
    onUpdateProgress(letterIndex, activeLetters.length);
    soundEngine.speak(prompt, lang);

    return () => clearTimer();
  }, [stageId, letterIndex, lang, target, activeLetters.length, buildPrompt, getStageLabel, onUpdatePrompt, onUpdateProgress, clearTimer]);

  useEffect(() => {
    if (repeatTrigger === 0) return;
    soundEngine.speak(buildPrompt(target, stageId), lang, true);
  }, [repeatTrigger, target, stageId, buildPrompt, lang]);

  useEffect(() => {
    if (skipTrigger === 0) return;
    if (letterIndex + 1 < activeLetters.length) {
      setLetterIndex(letterIndex + 1);
    } else {
      const nextStageIdx = (STAGE_ORDER.indexOf(stageId) + 1) % STAGE_ORDER.length;
      setStageId(STAGE_ORDER[nextStageIdx]);
      setLetterIndex(0);
    }
  }, [skipTrigger, letterIndex, activeLetters.length, stageId]);

  useEffect(() => {
    if (hintTrigger === 0) return;
    setShowHint(true);
    soundEngine.speak(t.hintSpoken, lang);
  }, [hintTrigger, lang, t.hintSpoken]);

  const handleCardTap = (card: LetterCardDef) => {
    if (solved) return;

    if (card.char === target.char) {
      setSolved(true);
      setShowHint(false);
      const praise = pickRandom(t.praisePhrases);
      setBanner(`${card.char} — ${card.word[lang]}! ${praise}`);
      soundEngine.playSuccess();
      soundEngine.speak(`${card.char}, ${card.word[lang]}! ${praise}`, lang);
      onRoundSuccess(1);

      const nextIdx = letterIndex + 1;
      onUpdateProgress(nextIdx, activeLetters.length);

      clearTimer();
      timerRef.current = window.setTimeout(() => {
        if (nextIdx < activeLetters.length) {
          setLetterIndex(nextIdx);
        } else {
          // Automatically graduate from Vowels -> Consonants 1 -> 2 -> 3!
          const nextStageIdx = (STAGE_ORDER.indexOf(stageId) + 1) % STAGE_ORDER.length;
          onSessionComplete(nextStageIdx + 1);
          setStageId(STAGE_ORDER[nextStageIdx]);
          setLetterIndex(0);
        }
      }, 2050);
    } else {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      soundEngine.playGentleNudge();
      const retry = pickRandom(t.gentleRetryPhrases);
      setBanner(`${card.char} (${card.word[lang]}) · ${retry}`);
      soundEngine.speak(`${card.char}, ${card.word[lang]}. ${retry}`, lang);
      if (nextWrong >= 2) {
        setShowHint(true);
        soundEngine.playHintSparkle();
      }
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-2 py-2">
      {/* Stage Switcher: Vowels -> Consonants 1 -> 2 -> 3 */}
      <div className="grid grid-cols-4 sm:flex items-center justify-center gap-1 bg-white/90 border border-slate-200 rounded-2xl p-1 shadow-2xs w-full max-w-md sm:w-auto">
        {STAGE_ORDER.map((st) => {
          const active = stageId === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setStageId(st);
                setLetterIndex(0);
              }}
              aria-pressed={active}
              className={`min-h-[42px] px-2 sm:px-3.5 rounded-xl text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-purple-50'
              }`}
            >
              {getStageLabel(st)}
            </button>
          );
        })}
      </div>

      {/* Gentle feedback pill */}
      <div className="min-h-[34px] flex items-center justify-center">
        {banner && (
          <div className="anim-pop inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 font-extrabold text-sm">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            <span>{banner}</span>
          </div>
        )}
      </div>

      {/* 5 Upright Vertical Letter + Animated Animal Cards (Never tilted or clipped!) */}
      <div className="w-full max-w-4xl grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
        {activeLetters.map((card, idx) => {
          const isHint = showHint && card.char === target.char;
          const isWinner = solved && card.char === target.char;
          return (
            <button
              key={card.char}
              type="button"
              data-tv-autofocus={idx === 0 ? 'true' : undefined}
              onClick={() => handleCardTap(card)}
              className={`toy-card p-4 sm:p-5 border-3 min-h-[156px] sm:min-h-[184px] flex flex-col items-center justify-between gap-2 ${
                isWinner
                  ? 'bg-emerald-50 border-emerald-400 scale-105'
                  : isAdhd
                    ? 'bg-white border-slate-200 hover:border-purple-400'
                    : `${card.tint} border-white hover:border-purple-400`
              } ${isHint ? 'hint-aura' : ''}`}
            >
              {/* Strictly Upright High-Contrast Letter */}
              <span
                className={`font-fredoka text-5xl sm:text-6xl font-bold leading-none not-italic ${card.accent}`}
              >
                {card.char}
              </span>

              {/* Cute Animal Mascot */}
              <span
                className={`text-4xl sm:text-5xl leading-none ${
                  isWinner && !sensory.reducedMotion ? 'anim-float' : ''
                }`}
                aria-hidden="true"
              >
                {card.icon}
              </span>

              {/* Word */}
              <span className="text-sm font-black text-slate-700 leading-tight text-center">
                {card.word[lang]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
