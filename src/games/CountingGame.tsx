import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { GameModuleProps, Language } from '../types/game';
import { pickRandom, TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';

interface CountTheme {
  id: string;
  icon: string;
  bg: string;
  plural: Record<Language, string>;
}

const COUNT_THEMES: CountTheme[] = [
  { id: 'stars', icon: '⭐', bg: 'bg-amber-50', plural: { 'es-VE': 'estrellas', 'pt-BR': 'estrelas', 'en-US': 'stars' } },
  { id: 'apples', icon: '🍎', bg: 'bg-rose-50', plural: { 'es-VE': 'manzanas', 'pt-BR': 'maçãs', 'en-US': 'apples' } },
  { id: 'butterflies', icon: '🦋', bg: 'bg-sky-50', plural: { 'es-VE': 'mariposas', 'pt-BR': 'borboletas', 'en-US': 'butterflies' } },
  { id: 'balloons', icon: '🎈', bg: 'bg-orange-50', plural: { 'es-VE': 'globos', 'pt-BR': 'balões', 'en-US': 'balloons' } },
  { id: 'flowers', icon: '🌻', bg: 'bg-yellow-50', plural: { 'es-VE': 'flores', 'pt-BR': 'flores', 'en-US': 'flowers' } },
];

function makeNumberChoices(target: number): number[] {
  const set = new Set<number>([target]);
  const candidates = [target - 2, target - 1, target + 1, target + 2, target + 3].filter(
    (n) => n >= 1 && n <= 10
  );
  for (const c of candidates) {
    if (set.size >= 3) break;
    set.add(c);
  }
  return Array.from(set).sort((a, b) => a - b);
}

export const CountingGame: React.FC<GameModuleProps> = ({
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
  const [targetCount, setTargetCount] = useState(3);
  const [theme, setTheme] = useState<CountTheme>(COUNT_THEMES[0]);
  const [tappedIndices, setTappedIndices] = useState<number[]>([]);
  const [needNumberPick, setNeedNumberPick] = useState(false);
  const [numberChoices, setNumberChoices] = useState<number[]>([2, 3, 4]);
  const [wrongCount, setWrongCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const promptRef = useRef('');
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const setupRound = useCallback(
    (stepIdx: number) => {
      clearTimer();
      setTappedIndices([]);
      setWrongCount(0);
      setShowHint(false);
      setSolved(false);
      setBanner(null);

      // Progressive numbers: starts 2..5 on level 1, scales gently up to 8 on higher levels
      const basePool = level <= 1 ? [2, 3, 4, 5, 3] : level === 2 ? [3, 4, 5, 6, 4] : [4, 5, 6, 7, 8];
      const nextTarget = basePool[stepIdx % basePool.length];
      const nextTheme = COUNT_THEMES[(stepIdx + level) % COUNT_THEMES.length];
      // Level >= 2 or later steps invite picking the numeral after tapping all items!
      const askNumeral = level >= 2 || stepIdx >= 2;

      setTargetCount(nextTarget);
      setTheme(nextTheme);
      setNeedNumberPick(askNumeral);
      setNumberChoices(makeNumberChoices(nextTarget));

      onUpdateProgress(stepIdx, sessionTotal);
      const prompt = t.counting.promptTap(nextTarget, nextTheme.plural[lang]);
      promptRef.current = prompt;
      onUpdatePrompt(prompt, `1–${nextTarget}`);
      soundEngine.speak(prompt, lang);
    },
    [clearTimer, lang, level, onUpdateProgress, onUpdatePrompt, sessionTotal, t.counting]
  );

  useEffect(() => {
    setupRound(step);
    return () => clearTimer();
  }, [step, lang, sensory.profile, setupRound, clearTimer]);

  useEffect(() => {
    if (repeatTrigger === 0) return;
    soundEngine.speak(promptRef.current, lang, true);
  }, [repeatTrigger, lang]);

  useEffect(() => {
    if (skipTrigger === 0) return;
    setupRound(step + 1 >= sessionTotal ? 0 : step + 1);
  }, [skipTrigger, step, sessionTotal, setupRound]);

  useEffect(() => {
    if (hintTrigger === 0) return;
    setShowHint(true);
    soundEngine.speak(t.hintSpoken, lang);
  }, [hintTrigger, lang, t.hintSpoken]);

  const finishRound = useCallback(() => {
    setSolved(true);
    const praise = pickRandom(t.praisePhrases);
    setBanner(`${targetCount}! ${praise}`);
    soundEngine.playSuccess();
    soundEngine.speak(`${targetCount}! ${praise}`, lang);
    onRoundSuccess(1);

    const nextStep = step + 1;
    onUpdateProgress(nextStep, sessionTotal);

    clearTimer();
    timerRef.current = window.setTimeout(() => {
      if (nextStep >= sessionTotal) {
        onSessionComplete(level + 1);
        setStep(0);
      } else {
        setStep(nextStep);
      }
    }, 2050);
  }, [clearTimer, lang, level, onRoundSuccess, onSessionComplete, onUpdateProgress, sessionTotal, step, t.praisePhrases, targetCount]);

  const allItemsCounted = tappedIndices.length >= targetCount;

  const handleTapItem = (idx: number) => {
    if (solved || tappedIndices.includes(idx)) return;
    const nextTapped = [...tappedIndices, idx];
    setTappedIndices(nextTapped);
    setShowHint(false);

    const countNow = nextTapped.length;
    soundEngine.playChime(countNow - 1);
    soundEngine.speak(String(countNow), lang);

    if (countNow >= targetCount) {
      if (!needNumberPick) {
        finishRound();
      } else {
        const pickPrompt = t.counting.promptPickNumber(theme.plural[lang]);
        promptRef.current = pickPrompt;
        onUpdatePrompt(pickPrompt, `${targetCount}`);
        window.setTimeout(() => {
          soundEngine.speak(pickPrompt, lang);
        }, 650);
      }
    }
  };

  const handlePickNumber = (num: number) => {
    if (solved || !allItemsCounted) return;
    if (num === targetCount) {
      finishRound();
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

  // First untapped index for hint glow
  const firstUntapped = Array.from({ length: targetCount }).findIndex(
    (_, i) => !tappedIndices.includes(i)
  );

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-2 py-2">
      {/* Live Count Bar + Spoken Counter */}
      <div className="w-full max-w-md flex flex-col items-center gap-2">
        <div className="w-full bg-white rounded-full h-5 border-2 border-amber-200 overflow-hidden p-0.5 shadow-2xs">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400 transition-all duration-300"
            style={{ width: `${Math.round((tappedIndices.length / targetCount) * 100)}%` }}
          />
        </div>

        <div className="min-h-[34px] flex items-center justify-center gap-2">
          <span className="px-3.5 py-1 rounded-full bg-white border border-slate-200 font-fredoka text-lg font-bold text-slate-800 tabular-nums">
            {tappedIndices.length} / {targetCount}
          </span>

          {banner && (
            <div className="anim-pop inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-950 font-extrabold text-sm">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              <span>{banner}</span>
            </div>
          )}
        </div>
      </div>

      {/* Spacious Countable Objects Grid */}
      <div className="w-full max-w-2xl flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        {Array.from({ length: targetCount }).map((_, idx) => {
          const orderNum = tappedIndices.indexOf(idx);
          const isCounted = orderNum !== -1;
          const isHinted = showHint && !allItemsCounted && idx === firstUntapped;

          return (
            <button
              key={idx}
              type="button"
              data-tv-autofocus={idx === 0 ? 'true' : undefined}
              disabled={isCounted}
              onClick={() => handleTapItem(idx)}
              aria-label={`${theme.plural[lang]} ${idx + 1}`}
              className={`toy-card relative w-[86px] h-[86px] sm:w-[104px] sm:h-[104px] border-3 flex flex-col items-center justify-center ${
                isCounted
                  ? 'bg-emerald-50 border-emerald-400 scale-105'
                  : isAdhd
                    ? 'bg-white border-slate-200 hover:border-amber-400'
                    : `${theme.bg} border-white hover:border-amber-400`
              } ${isHinted ? 'hint-aura' : ''}`}
            >
              <span
                className={`text-4xl sm:text-5xl transition-transform ${
                  isCounted ? 'scale-110' : 'opacity-90'
                }`}
                aria-hidden="true"
              >
                {theme.icon}
              </span>
              {isCounted && (
                <span className="absolute -top-2.5 -right-2.5 w-8 h-8 rounded-full bg-emerald-500 text-white font-fredoka font-bold text-base flex items-center justify-center border-2 border-white shadow-sm">
                  {orderNum + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Numeral Picker (Appears cleanly once all objects are counted on higher steps!) */}
      {needNumberPick && allItemsCounted && (
        <div className="anim-pop mt-1 flex flex-col items-center gap-2">
          <span className="text-sm font-extrabold text-slate-600">{t.counting.howMany}</span>
          <div className="flex items-center justify-center gap-3">
            {numberChoices.map((num, idx) => {
              const isHint = showHint && num === targetCount;
              const isWinner = solved && num === targetCount;
              return (
                <button
                  key={num}
                  type="button"
                  data-tv-autofocus={idx === 0 ? 'true' : undefined}
                  onClick={() => handlePickNumber(num)}
                  className={`toy-card min-w-[74px] min-h-[74px] sm:min-w-[84px] sm:min-h-[84px] border-3 font-fredoka text-4xl font-bold flex items-center justify-center ${
                    isWinner
                      ? 'bg-emerald-500 border-emerald-600 text-white scale-110'
                      : 'bg-white border-sky-300 text-slate-800 hover:bg-sky-50'
                  } ${isHint ? 'hint-aura' : ''}`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
