import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { GameModuleProps, Language } from '../types/game';
import { pickRandom, TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';
import { ShapeGraphic, ShapeKind } from '../components/GameArt';

const Shape3DPreview = lazy(() =>
  import('../components/Shape3DPreview').then((m) => ({ default: m.Shape3DPreview }))
);

interface ShapeDef {
  id: ShapeKind;
  color: string;
  cardBg: string;
  label: Record<Language, string>;
  desc: Record<Language, string>;
}

const ALL_SHAPES: ShapeDef[] = [
  {
    id: 'cube',
    color: '#ef4444',
    cardBg: 'bg-red-50',
    label: { 'es-VE': 'Cubo', 'pt-BR': 'Cubo', 'en-US': 'Cube' },
    desc: { 'es-VE': 'el Cubo Rojo', 'pt-BR': 'o Cubo Vermelho', 'en-US': 'the Red Cube' },
  },
  {
    id: 'sphere',
    color: '#3b82f6',
    cardBg: 'bg-blue-50',
    label: { 'es-VE': 'Esfera', 'pt-BR': 'Esfera', 'en-US': 'Sphere' },
    desc: { 'es-VE': 'la Esfera Azul', 'pt-BR': 'a Esfera Azul', 'en-US': 'the Blue Sphere' },
  },
  {
    id: 'pyramid',
    color: '#eab308',
    cardBg: 'bg-amber-50',
    label: { 'es-VE': 'Pirámide', 'pt-BR': 'Pirâmide', 'en-US': 'Pyramid' },
    desc: { 'es-VE': 'la Pirámide Amarilla', 'pt-BR': 'a Pirâmide Amarela', 'en-US': 'the Yellow Pyramid' },
  },
  {
    id: 'cylinder',
    color: '#10b981',
    cardBg: 'bg-emerald-50',
    label: { 'es-VE': 'Cilindro', 'pt-BR': 'Cilindro', 'en-US': 'Cylinder' },
    desc: { 'es-VE': 'el Cilindro Verde', 'pt-BR': 'o Cilindro Verde', 'en-US': 'the Green Cylinder' },
  },
  {
    id: 'star',
    color: '#a855f7',
    cardBg: 'bg-purple-50',
    label: { 'es-VE': 'Estrella', 'pt-BR': 'Estrela', 'en-US': 'Star' },
    desc: { 'es-VE': 'la Estrella Morada', 'pt-BR': 'a Estrela Roxa', 'en-US': 'the Purple Star' },
  },
  {
    id: 'heart',
    color: '#f43f5e',
    cardBg: 'bg-rose-50',
    label: { 'es-VE': 'Corazón', 'pt-BR': 'Coração', 'en-US': 'Heart' },
    desc: { 'es-VE': 'el Corazón Rosa', 'pt-BR': 'o Coração Rosa', 'en-US': 'the Pink Heart' },
  },
  {
    id: 'triangle',
    color: '#f97316',
    cardBg: 'bg-orange-50',
    label: { 'es-VE': 'Triángulo', 'pt-BR': 'Triângulo', 'en-US': 'Triangle' },
    desc: { 'es-VE': 'el Triángulo Naranja', 'pt-BR': 'o Triângulo Laranja', 'en-US': 'the Orange Triangle' },
  },
  {
    id: 'circle',
    color: '#06b6d4',
    cardBg: 'bg-cyan-50',
    label: { 'es-VE': 'Círculo', 'pt-BR': 'Círculo', 'en-US': 'Circle' },
    desc: { 'es-VE': 'el Círculo Celeste', 'pt-BR': 'o Círculo Azul Claro', 'en-US': 'the Cyan Circle' },
  },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const ShapesGame: React.FC<GameModuleProps> = ({
  lang,
  sensory,
  inputMode,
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
  const [mode, setMode] = useState<'tap' | 'fit'>('tap');
  const [options, setOptions] = useState<ShapeDef[]>([]);
  const [shadows, setShadows] = useState<ShapeDef[]>([]);
  const [target, setTarget] = useState<ShapeDef>(ALL_SHAPES[0]);
  const [selectedForFit, setSelectedForFit] = useState<ShapeKind | null>(null);
  const [draggingKind, setDraggingKind] = useState<ShapeKind | null>(null);
  const [fitted, setFitted] = useState(false);

  const [wrongCount, setWrongCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [roundDone, setRoundDone] = useState(false);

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
      setWrongCount(0);
      setShowHint(false);
      setBanner(null);
      setRoundDone(false);
      setFitted(false);
      setDraggingKind(null);

      // Alternate smoothly between "Tap the requested shape" and "Fit shape into its shadow"
      const nextMode: 'tap' | 'fit' = stepIdx % 2 === 0 ? 'tap' : 'fit';
      setMode(nextMode);

      const count = isAdhd ? 3 : Math.min(4, 3 + Math.floor(level / 2));
      const picked = shuffle(ALL_SHAPES).slice(0, count);
      const chosenTarget = picked[0];

      setOptions(shuffle(picked));
      setShadows(shuffle(picked));
      setTarget(chosenTarget);
      // In Fit mode, pre-highlight the target piece gently so kids can drag or tap shadow directly!
      setSelectedForFit(nextMode === 'fit' ? chosenTarget.id : null);

      onUpdateProgress(stepIdx, sessionTotal);
      const prompt =
        nextMode === 'tap'
          ? t.shapes.tapPrompt(chosenTarget.desc[lang])
          : t.shapes.fitPrompt(chosenTarget.desc[lang]);
      promptRef.current = prompt;
      onUpdatePrompt(prompt, nextMode === 'tap' ? t.shapes.modeTap : t.shapes.modeFit);
      soundEngine.speak(prompt, lang);
    },
    [clearTimer, isAdhd, lang, level, onUpdateProgress, onUpdatePrompt, sessionTotal, t.shapes]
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

  const completeStep = useCallback(() => {
    setRoundDone(true);
    setFitted(true);
    const praise = pickRandom(t.praisePhrases);
    setBanner(praise);
    soundEngine.playSuccess();
    soundEngine.speak(praise, lang);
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
    }, 2000);
  }, [clearTimer, lang, level, onRoundSuccess, onSessionComplete, onUpdateProgress, sessionTotal, step, t.praisePhrases]);

  const registerGentleMiss = useCallback(() => {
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
  }, [lang, t.gentleRetryPhrases, wrongCount]);

  const handleTapShape = (sh: ShapeDef) => {
    if (roundDone) return;
    if (sh.id === target.id) {
      completeStep();
    } else {
      registerGentleMiss();
    }
  };

  const handleAttemptShadowFit = (shadowShape: ShapeDef, candidateId?: ShapeKind) => {
    if (roundDone) return;
    const activePiece = candidateId || selectedForFit || target.id;
    if (activePiece === target.id && shadowShape.id === target.id) {
      completeStep();
    } else {
      registerGentleMiss();
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-2 py-2">
      {/* Feedback Pill */}
      <div className="min-h-[34px] flex items-center justify-center">
        {banner ? (
          <div className="anim-pop inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 font-extrabold text-sm">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            <span>{banner}</span>
          </div>
        ) : (
          mode === 'fit' && (
            <span className="text-xs sm:text-sm font-bold text-slate-500 text-center">
              {inputMode === 'tv' ? t.shapes.fitHelperTv : t.shapes.fitHelperTouch}
            </span>
          )
        )}
      </div>

      {/* MODE 1: Tap the Requested Shape (With crisp Three.js 3D Preview + Well-Spaced Pedestals) */}
      {mode === 'tap' && (
        <div className="w-full max-w-3xl flex flex-col items-center gap-4">
          {/* Interactive 3D Specimen Preview Card */}
          {!isAdhd && (
            <div className="bg-white/90 border-2 border-slate-200 rounded-3xl px-5 py-2 flex items-center gap-3 shadow-xs">
              <Suspense fallback={<ShapeGraphic kind={target.id} color={target.color} size={88} />}>
                <Shape3DPreview
                  kind={target.id}
                  colorHex={target.color}
                  reducedMotion={sensory.reducedMotion}
                  size={88}
                />
              </Suspense>
              <div className="text-left">
                <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  3D
                </span>
                <span className="font-fredoka text-xl font-bold text-slate-800">
                  {target.label[lang]}
                </span>
              </div>
            </div>
          )}

          {/* Spacious Shape Pedestals */}
          <div
            className={`w-full grid gap-4 ${
              options.length <= 3
                ? 'grid-cols-1 sm:grid-cols-3 max-w-2xl'
                : 'grid-cols-2 sm:grid-cols-4 max-w-3xl'
            }`}
          >
            {options.map((sh, idx) => {
              const isHint = showHint && sh.id === target.id;
              const isWinner = roundDone && sh.id === target.id;
              return (
                <button
                  key={sh.id}
                  type="button"
                  data-tv-autofocus={idx === 0 ? 'true' : undefined}
                  onClick={() => handleTapShape(sh)}
                  className={`toy-card p-5 border-3 flex flex-col items-center justify-center gap-2 min-h-[144px] ${
                    isWinner
                      ? 'bg-emerald-50 border-emerald-400 scale-105'
                      : isAdhd
                        ? 'bg-white border-slate-200 hover:border-sky-400'
                        : `${sh.cardBg} border-white hover:border-sky-400`
                  } ${isHint ? 'hint-aura' : ''}`}
                >
                  <ShapeGraphic kind={sh.id} color={sh.color} size={86} />
                  <span className="font-fredoka text-lg font-bold text-slate-800">
                    {sh.label[lang]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 2: Fit Shape into Matching Shadow (Supports Drag & Drop + Tap + TV D-Pad OK!) */}
      {mode === 'fit' && (
        <div className="w-full max-w-3xl flex flex-col items-center gap-5">
          {/* Draggable / Tappable Target Shape */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              draggable
              onDragStart={(e) => {
                setDraggingKind(target.id);
                setSelectedForFit(target.id);
                e.dataTransfer.setData('text/plain', target.id);
              }}
              onDragEnd={() => setDraggingKind(null)}
              onClick={() => {
                soundEngine.playPop();
                setSelectedForFit(target.id);
                soundEngine.speak(t.shapes.selectedShape(target.label[lang]), lang);
              }}
              className={`toy-card px-6 py-4 border-3 flex items-center gap-4 ${
                selectedForFit === target.id
                  ? 'bg-amber-50 border-amber-400'
                  : 'bg-white border-slate-200'
              } ${draggingKind ? 'opacity-65 scale-95' : ''}`}
            >
              <ShapeGraphic kind={target.id} color={target.color} size={84} />
              <div className="text-left">
                <span className="font-fredoka text-2xl font-bold text-slate-800 block">
                  {target.label[lang]}
                </span>
              </div>
            </button>
          </div>

          {/* Spacious Shadow Drop / Tap Slots */}
          <div
            className={`w-full grid gap-4 ${
              shadows.length <= 3
                ? 'grid-cols-3 max-w-xl'
                : 'grid-cols-2 sm:grid-cols-4 max-w-3xl'
            }`}
          >
            {shadows.map((sh, idx) => {
              const isHint = showHint && sh.id === target.id;
              const isSolvedHere = fitted && sh.id === target.id;
              return (
                <button
                  key={sh.id}
                  type="button"
                  data-tv-autofocus={idx === 0 ? 'true' : undefined}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const dropped = e.dataTransfer.getData('text/plain') as ShapeKind;
                    handleAttemptShadowFit(sh, dropped || draggingKind || target.id);
                  }}
                  onClick={() => handleAttemptShadowFit(sh)}
                  aria-label={`Shadow ${sh.label[lang]}`}
                  className={`toy-card p-5 border-3 border-dashed min-h-[136px] flex flex-col items-center justify-center gap-2 ${
                    isSolvedHere
                      ? 'bg-emerald-50 border-solid border-emerald-400 scale-105'
                      : 'bg-slate-100/80 border-slate-300 hover:border-sky-400 hover:bg-sky-50/50'
                  } ${isHint ? 'hint-aura border-solid' : ''}`}
                >
                  <ShapeGraphic
                    kind={sh.id}
                    color={sh.color}
                    size={82}
                    silhouette={!isSolvedHere}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
