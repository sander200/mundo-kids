import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { GameModuleProps, Language } from '../types/game';
import { pickRandom, TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';

type SubMode = 'odd_one_out' | 'find_all' | 'sequence';

interface AttentionItem {
  id: string;
  icon: string;
  tint: string;
  names: Record<Language, string>;
}

const ITEMS_CATALOG: AttentionItem[] = [
  { id: 'duck', icon: '🐥', tint: 'bg-amber-100', names: { 'es-VE': 'Patito', 'pt-BR': 'Patinho', 'en-US': 'Duckling' } },
  { id: 'frog', icon: '🐸', tint: 'bg-emerald-100', names: { 'es-VE': 'Sapito', 'pt-BR': 'Sapinho', 'en-US': 'Frog' } },
  { id: 'fish', icon: '🐠', tint: 'bg-sky-100', names: { 'es-VE': 'Pez', 'pt-BR': 'Peixinho', 'en-US': 'Fish' } },
  { id: 'ladybug', icon: '🐞', tint: 'bg-rose-100', names: { 'es-VE': 'Mariquita', 'pt-BR': 'Joaninha', 'en-US': 'Ladybug' } },
  { id: 'butterfly', icon: '🦋', tint: 'bg-purple-100', names: { 'es-VE': 'Mariposa', 'pt-BR': 'Borboleta', 'en-US': 'Butterfly' } },
  { id: 'apple', icon: '🍎', tint: 'bg-red-100', names: { 'es-VE': 'Manzana', 'pt-BR': 'Maçã', 'en-US': 'Apple' } },
  { id: 'star', icon: '⭐', tint: 'bg-yellow-100', names: { 'es-VE': 'Estrella', 'pt-BR': 'Estrela', 'en-US': 'Star' } },
  { id: 'flower', icon: '🌸', tint: 'bg-pink-100', names: { 'es-VE': 'Flor', 'pt-BR': 'Flor', 'en-US': 'Flower' } },
];

const SIMON_PADS = [
  { id: 0, icon: '☀️', idle: 'bg-amber-100 border-amber-300', lit: 'bg-amber-400 border-amber-600 scale-105 shadow-lg', label: 'Sun' },
  { id: 1, icon: '💧', idle: 'bg-sky-100 border-sky-300', lit: 'bg-sky-400 border-sky-600 scale-105 shadow-lg', label: 'Water' },
  { id: 2, icon: '🍀', idle: 'bg-emerald-100 border-emerald-300', lit: 'bg-emerald-400 border-emerald-600 scale-105 shadow-lg', label: 'Leaf' },
  { id: 3, icon: '🌸', idle: 'bg-rose-100 border-rose-300', lit: 'bg-rose-400 border-rose-600 scale-105 shadow-lg', label: 'Flower' },
];

interface GridCell {
  uid: string;
  item: AttentionItem;
  isTarget: boolean;
  found: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const AttentionGame: React.FC<GameModuleProps> = ({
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
  const sessionTotal = isAdhd ? 3 : 5;

  const [step, setStep] = useState(0);
  const [subMode, setSubMode] = useState<SubMode>('odd_one_out');
  const [cells, setCells] = useState<GridCell[]>([]);
  const [targetModel, setTargetModel] = useState<AttentionItem>(ITEMS_CATALOG[0]);
  const [targetTotalCount, setTargetTotalCount] = useState(1);

  // Simon sequence state
  const [sequence, setSequence] = useState<number[]>([]);
  const [simonStep, setSimonStep] = useState(0);
  const [litPad, setLitPad] = useState<number | null>(null);
  const [isShowingSequence, setIsShowingSequence] = useState(false);

  const [wrongCount, setWrongCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [roundDone, setRoundDone] = useState(false);

  const promptRef = useRef('');
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const addTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const playSimonDemo = useCallback(
    (seq: number[]) => {
      setIsShowingSequence(true);
      setLitPad(null);
      const pace = isAdhd ? 820 : 680;
      seq.forEach((padIdx, i) => {
        addTimer(() => {
          setLitPad(padIdx);
          soundEngine.playMusicalPad(padIdx);
        }, 450 + i * pace);
        addTimer(() => {
          setLitPad(null);
        }, 450 + i * pace + 420);
      });
      addTimer(() => {
        setIsShowingSequence(false);
        const prompt = t.attention.simonRepeatPrompt;
        promptRef.current = prompt;
        onUpdatePrompt(prompt, t.attention.modeSequence);
        soundEngine.speak(prompt, lang);
      }, 450 + seq.length * pace + 250);
    },
    [addTimer, isAdhd, lang, onUpdatePrompt, t.attention]
  );

  const setupRound = useCallback(
    (stepIdx: number) => {
      clearTimers();
      setWrongCount(0);
      setShowHint(false);
      setBanner(null);
      setRoundDone(false);

      const modes: SubMode[] = ['odd_one_out', 'find_all', 'sequence'];
      const chosenMode = modes[stepIdx % modes.length];
      setSubMode(chosenMode);
      onUpdateProgress(stepIdx, sessionTotal);

      if (chosenMode === 'odd_one_out') {
        const picked = shuffle(ITEMS_CATALOG);
        const base = picked[0];
        const odd = picked[1];
        const totalCards = isAdhd ? 4 : Math.min(6, 4 + Math.floor(level / 2) * 2);
        const raw: GridCell[] = [
          { uid: `odd-${Math.random()}`, item: odd, isTarget: true, found: false },
          ...Array.from({ length: totalCards - 1 }).map((_, idx) => ({
            uid: `base-${idx}-${Math.random()}`,
            item: base,
            isTarget: false,
            found: false,
          })),
        ];
        setCells(shuffle(raw));
        setTargetModel(odd);
        setTargetTotalCount(1);
        const prompt = t.attention.oddOneOutPrompt;
        promptRef.current = prompt;
        onUpdatePrompt(prompt, t.attention.modeOdd);
        soundEngine.speak(prompt, lang);
      } else if (chosenMode === 'find_all') {
        const picked = shuffle(ITEMS_CATALOG);
        const target = picked[0];
        const distractors = picked.slice(1, 4);
        const needed = isAdhd ? 2 : 3;
        const distractorCount = isAdhd ? 4 : 6;
        const raw: GridCell[] = [
          ...Array.from({ length: needed }).map((_, i) => ({
            uid: `match-${i}-${Math.random()}`,
            item: target,
            isTarget: true,
            found: false,
          })),
          ...Array.from({ length: distractorCount }).map((_, i) => ({
            uid: `dist-${i}-${Math.random()}`,
            item: distractors[i % distractors.length],
            isTarget: false,
            found: false,
          })),
        ];
        setCells(shuffle(raw));
        setTargetModel(target);
        setTargetTotalCount(needed);
        const prompt = t.attention.findAllPrompt(needed, target.names[lang]);
        promptRef.current = prompt;
        onUpdatePrompt(prompt, t.attention.modeMatch);
        soundEngine.speak(prompt, lang);
      } else {
        // Simon musical sequence (2, 3, or 4 steps)
        const seqLen = isAdhd ? Math.min(3, 2 + Math.floor(level / 2)) : Math.min(4, 2 + Math.floor((level + stepIdx) / 2));
        const seq = Array.from({ length: seqLen }).map(() => Math.floor(Math.random() * 4));
        setSequence(seq);
        setSimonStep(0);
        const watchPrompt = t.attention.simonWatchPrompt;
        promptRef.current = watchPrompt;
        onUpdatePrompt(watchPrompt, t.attention.modeSequence);
        soundEngine.speak(watchPrompt, lang);
        playSimonDemo(seq);
      }
    },
    [clearTimers, isAdhd, lang, level, onUpdateProgress, onUpdatePrompt, playSimonDemo, sessionTotal, t.attention]
  );

  useEffect(() => {
    setupRound(step);
    return () => clearTimers();
  }, [step, lang, sensory.profile, setupRound, clearTimers]);

  useEffect(() => {
    if (repeatTrigger === 0) return;
    if (subMode === 'sequence' && !roundDone) {
      playSimonDemo(sequence);
    } else {
      soundEngine.speak(promptRef.current, lang, true);
    }
  }, [repeatTrigger, subMode, roundDone, playSimonDemo, sequence, lang]);

  useEffect(() => {
    if (skipTrigger === 0) return;
    setupRound(step + 1 >= sessionTotal ? 0 : step + 1);
  }, [skipTrigger, step, sessionTotal, setupRound]);

  useEffect(() => {
    if (hintTrigger === 0) return;
    setShowHint(true);
    soundEngine.speak(t.hintSpoken, lang);
  }, [hintTrigger, lang, t.hintSpoken]);

  const finishStep = useCallback(() => {
    setRoundDone(true);
    const praise = pickRandom(t.praisePhrases);
    setBanner(praise);
    soundEngine.playSuccess();
    soundEngine.speak(praise, lang);
    onRoundSuccess(1);

    const nextStep = step + 1;
    onUpdateProgress(nextStep, sessionTotal);

    addTimer(() => {
      if (nextStep >= sessionTotal) {
        onSessionComplete(level + 1);
        setStep(0);
      } else {
        setStep(nextStep);
      }
    }, 2000);
  }, [addTimer, lang, level, onRoundSuccess, onSessionComplete, onUpdateProgress, sessionTotal, step, t.praisePhrases]);

  const handleCellTap = (cell: GridCell) => {
    if (roundDone || cell.found) return;

    if (cell.isTarget) {
      soundEngine.playChime(cells.filter((c) => c.found).length);
      const updated = cells.map((c) => (c.uid === cell.uid ? { ...c, found: true } : c));
      setCells(updated);
      setWrongCount(0);
      setShowHint(false);

      const foundNow = updated.filter((c) => c.isTarget && c.found).length;
      if (foundNow >= targetTotalCount) {
        finishStep();
      } else {
        soundEngine.speak(String(foundNow), lang);
      }
    } else {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      soundEngine.playGentleNudge();
      const retry = pickRandom(t.gentleRetryPhrases);
      setBanner(retry);
      soundEngine.speak(retry, lang);
      if (nextWrong >= 2) {
        setShowHint(true);
        soundEngine.playHintSparkle();
      }
    }
  };

  const handleSimonPadTap = (padIdx: number) => {
    if (roundDone || isShowingSequence) return;

    setLitPad(padIdx);
    soundEngine.playMusicalPad(padIdx);
    addTimer(() => setLitPad(null), 260);

    if (sequence[simonStep] === padIdx) {
      setShowHint(false);
      setWrongCount(0);
      const nextIdx = simonStep + 1;
      setSimonStep(nextIdx);
      if (nextIdx >= sequence.length) {
        finishStep();
      }
    } else {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      soundEngine.playGentleNudge();
      const retry = pickRandom(t.gentleRetryPhrases);
      setBanner(retry);
      soundEngine.speak(retry, lang);
      setSimonStep(0);
      if (nextWrong >= 2) {
        setShowHint(true);
      }
      addTimer(() => playSimonDemo(sequence), 1100);
    }
  };

  const foundCount = cells.filter((c) => c.isTarget && c.found).length;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-2 py-2">
      {/* Model Badge for Find All, or Feedback Pill */}
      <div className="min-h-[46px] flex flex-wrap items-center justify-center gap-3">
        {subMode === 'find_all' && (
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white border-2 border-sky-300 shadow-xs">
            <span className="text-3xl" aria-hidden="true">
              {targetModel.icon}
            </span>
            <span className="font-fredoka text-lg font-bold text-slate-800">
              {targetModel.names[lang]}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-900 font-black text-xs tabular-nums">
              {t.attention.remainingFound(foundCount, targetTotalCount)}
            </span>
          </div>
        )}

        {banner && (
          <div className="anim-pop inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 font-extrabold text-sm">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            <span>{banner}</span>
          </div>
        )}
      </div>

      {/* Sub-mode 1 & 2: Visual Discrimination Grid */}
      {subMode !== 'sequence' && (
        <div
          className={`w-full grid gap-3 sm:gap-4 mx-auto ${
            cells.length <= 4
              ? 'grid-cols-2 max-w-md'
              : cells.length <= 6
                ? 'grid-cols-3 max-w-xl'
                : 'grid-cols-3 max-w-2xl'
          }`}
        >
          {cells.map((cell, idx) => {
            const shouldGlow = showHint && cell.isTarget && !cell.found;
            return (
              <button
                key={cell.uid}
                type="button"
                data-tv-autofocus={idx === 0 ? 'true' : undefined}
                onClick={() => handleCellTap(cell)}
                aria-label={cell.item.names[lang]}
                className={`toy-card aspect-square min-h-[92px] sm:min-h-[116px] border-3 flex flex-col items-center justify-center gap-1 p-3 ${
                  cell.found
                    ? 'bg-emerald-50 border-emerald-400 scale-95 opacity-80'
                    : isAdhd
                      ? 'bg-white border-slate-200 hover:border-sky-400'
                      : `${cell.item.tint} border-white hover:border-sky-400`
                } ${shouldGlow ? 'hint-aura' : ''}`}
              >
                <span className="text-5xl sm:text-6xl leading-none" aria-hidden="true">
                  {cell.item.icon}
                </span>
                {cell.found && (
                  <span className="text-xs font-black text-emerald-700 mt-1">✓</span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Sub-mode 3: Musical Light Sequence (Simon) */}
      {subMode === 'sequence' && (
        <div className="w-full max-w-md flex flex-col items-center gap-4">
          {/* Sequence progress dots */}
          <div className="flex items-center gap-2">
            {sequence.map((_, i) => (
              <span
                key={i}
                className={`w-4 h-4 rounded-full border-2 transition-colors ${
                  i < simonStep
                    ? 'bg-emerald-400 border-emerald-600'
                    : i === simonStep && !isShowingSequence
                      ? 'bg-amber-300 border-amber-500'
                      : 'bg-slate-200 border-slate-300'
                }`}
              />
            ))}
          </div>

          <div className="w-full grid grid-cols-2 gap-4">
            {SIMON_PADS.map((pad, idx) => {
              const isLit = litPad === pad.id;
              const isHintPad =
                showHint && !isShowingSequence && sequence[simonStep] === pad.id;
              return (
                <button
                  key={pad.id}
                  type="button"
                  data-tv-autofocus={idx === 0 ? 'true' : undefined}
                  disabled={isShowingSequence || roundDone}
                  onClick={() => handleSimonPadTap(pad.id)}
                  aria-label={pad.label}
                  className={`toy-card aspect-[4/3] min-h-[104px] border-3 flex items-center justify-center transition-all ${
                    isLit ? pad.lit : pad.idle
                  } ${isHintPad ? 'hint-aura' : ''}`}
                >
                  <span className="text-5xl sm:text-6xl" aria-hidden="true">
                    {pad.icon}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
