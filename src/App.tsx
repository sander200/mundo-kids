import React, { useState, useCallback, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Clock, RotateCcw } from 'lucide-react';
import { ThreeCanvas } from './three/ThreeCanvas';
import { VirtualJoystick } from './components/VirtualJoystick';
import { TaskPromptBar } from './components/TaskPromptBar';
import { BottomDock } from './components/BottomDock';
import { TopParentBar, ScreenTimeMinutes } from './components/TopParentBar';
import { IntroSplash } from './components/IntroSplash';
import { CharacterCustomizerModal } from './components/CharacterCustomizerModal';
import { ParentDashboardModal } from './components/ParentDashboardModal';
import {
  CharacterType,
  ExplorerConfig,
  GameMode,
  Language,
  LetterOption,
  LetterStage,
  TaskState,
  Sticker,
} from './types/game';
import { soundEffects } from './audio/soundEffects';

const INITIAL_STICKERS: Sticker[] = [
  { id: '1', namePt: 'Explorador Curioso', nameEs: 'Explorador Curioso', nameEn: 'Curious Explorer', icon: '🧭', unlocked: true, requiredStars: 0 },
  { id: '2', namePt: 'Amigo Urso', nameEs: 'Amigo Animal', nameEn: 'Animal Friend', icon: '🐻', unlocked: false, requiredStars: 2 },
  { id: '3', namePt: 'Cogumelo Pula-Pula', nameEs: 'Champiñón Saltador', nameEn: 'Bouncy Mushroom', icon: '🍄', unlocked: false, requiredStars: 4 },
  { id: '4', namePt: 'Mestre das Formas', nameEs: 'Mago de Formas', nameEn: 'Shape Wizard', icon: '🔷', unlocked: false, requiredStars: 7 },
  { id: '5', namePt: 'Gênio dos Números', nameEs: 'Genio de Números', nameEn: 'Number Genius', icon: '🔢', unlocked: false, requiredStars: 10 },
  { id: '6', namePt: 'Vogal Dourada', nameEs: 'Vocal Dorada', nameEn: 'Golden Vowel', icon: '🔤', unlocked: false, requiredStars: 14 },
  { id: '7', namePt: 'Super Arco-Íris', nameEs: 'Super Arcoíris', nameEn: 'Super Rainbow', icon: '🌈', unlocked: false, requiredStars: 18 },
  { id: '8', namePt: 'Grande Campeão 3D', nameEs: 'Gran Campeón 3D', nameEn: 'Grand 3D Champion', icon: '👑', unlocked: false, requiredStars: 22 },
];

const SHAPE_OPTIONS = [
  { id: 'cube', icon: '🟥', labelPt: 'Cubo', labelEs: 'Cubo', labelEn: 'Cube', descPt: 'o Cubo Vermelho', descEs: 'el Cubo Rojo', descEn: 'the Red Cube', bg: 'bg-red-500' },
  { id: 'sphere', icon: '🔵', labelPt: 'Esfera', labelEs: 'Esfera', labelEn: 'Sphere', descPt: 'a Esfera Azul', descEs: 'la Esfera Azul', descEn: 'the Blue Sphere', bg: 'bg-blue-500' },
  { id: 'pyramid', icon: '🔺', labelPt: 'Pirâmide', labelEs: 'Pirámide', labelEn: 'Pyramid', descPt: 'a Pirâmide Amarela', descEs: 'la Pirámide Amarilla', descEn: 'the Yellow Pyramid', bg: 'bg-amber-400' },
  { id: 'cylinder', icon: '🟩', labelPt: 'Cilindro', labelEs: 'Cilindro', labelEn: 'Cylinder', descPt: 'o Cilindro Verde', descEs: 'el Cilindro Verde', descEn: 'the Green Cylinder', bg: 'bg-emerald-500' },
  { id: 'star', icon: '⭐', labelPt: 'Estrela', labelEs: 'Estrella', labelEn: 'Star', descPt: 'a Estrela Roxa', descEs: 'la Estrella Morada', descEn: 'the Purple Star', bg: 'bg-purple-500' },
];

// 1. Vowels with Animals ("Pôr Animal" + "Animar")
const VOWEL_OPTIONS: LetterOption[] = [
  { char: 'A', stage: 'vowels', animalType: 'bee', icon: '🐝', wordPt: 'Abelha', wordEs: 'Abeja', wordEn: 'Bee', colorHex: 0xef4444, bg: 'bg-red-500' },
  { char: 'E', stage: 'vowels', animalType: 'elephant', icon: '🐘', wordPt: 'Elefante', wordEs: 'Elefante', wordEn: 'Elephant', colorHex: 0x3b82f6, bg: 'bg-blue-500' },
  { char: 'I', stage: 'vowels', animalType: 'iguana', icon: '🦎', wordPt: 'Iguana', wordEs: 'Iguana', wordEn: 'Iguana', colorHex: 0x10b981, bg: 'bg-emerald-500' },
  { char: 'O', stage: 'vowels', animalType: 'bear', icon: '🐻', wordPt: 'Onça', wordEs: 'Oso', wordEn: 'Bear', colorHex: 0xf59e0b, bg: 'bg-amber-500' },
  { char: 'U', stage: 'vowels', animalType: 'unicorn', icon: '🦄', wordPt: 'Unicórnio', wordEs: 'Unicornio', wordEn: 'Unicorn', colorHex: 0x8b5cf6, bg: 'bg-purple-500' },
];

// 2. Consonants Set 1 (After finishing Vowels!)
const CONSONANT_SET_1: LetterOption[] = [
  { char: 'M', stage: 'consonants_1', animalType: 'monkey', icon: '🐒', wordPt: 'Macaco', wordEs: 'Mono', wordEn: 'Monkey', colorHex: 0xef4444, bg: 'bg-red-500' },
  { char: 'P', stage: 'consonants_1', animalType: 'duck', icon: '🦆', wordPt: 'Pato', wordEs: 'Pato', wordEn: 'Duck', colorHex: 0x3b82f6, bg: 'bg-blue-500' },
  { char: 'S', stage: 'consonants_1', animalType: 'frog', icon: '🐸', wordPt: 'Sapo', wordEs: 'Sapo', wordEn: 'Frog', colorHex: 0x10b981, bg: 'bg-emerald-500' },
  { char: 'L', stage: 'consonants_1', animalType: 'lion', icon: '🦁', wordPt: 'Leão', wordEs: 'León', wordEn: 'Lion', colorHex: 0xf59e0b, bg: 'bg-amber-500' },
  { char: 'T', stage: 'consonants_1', animalType: 'tiger', icon: '🐯', wordPt: 'Tigre', wordEs: 'Tigre', wordEn: 'Tiger', colorHex: 0x8b5cf6, bg: 'bg-purple-500' },
];

// 3. Consonants Set 2 (More fun Animal Consonants!)
const CONSONANT_SET_2: LetterOption[] = [
  { char: 'G', stage: 'consonants_2', animalType: 'cat', icon: '🐱', wordPt: 'Gato', wordEs: 'Gato', wordEn: 'Cat', colorHex: 0xef4444, bg: 'bg-red-500' },
  { char: 'C', stage: 'consonants_2', animalType: 'bunny', icon: '🐰', wordPt: 'Coelho', wordEs: 'Conejo', wordEn: 'Bunny', colorHex: 0x3b82f6, bg: 'bg-blue-500' },
  { char: 'V', stage: 'consonants_2', animalType: 'cow', icon: '🐮', wordPt: 'Vaca', wordEs: 'Vaca', wordEn: 'Cow', colorHex: 0x10b981, bg: 'bg-emerald-500' },
  { char: 'F', stage: 'consonants_2', animalType: 'seal', icon: '🦭', wordPt: 'Foca', wordEs: 'Foca', wordEn: 'Seal', colorHex: 0xf59e0b, bg: 'bg-amber-500' },
  { char: 'D', stage: 'consonants_2', animalType: 'dolphin', icon: '🐬', wordPt: 'Dinossauro', wordEs: 'Delfín', wordEn: 'Dolphin', colorHex: 0x8b5cf6, bg: 'bg-purple-500' },
];

const LETTER_SETS: Record<LetterStage, LetterOption[]> = {
  vowels: VOWEL_OPTIONS,
  consonants_1: CONSONANT_SET_1,
  consonants_2: CONSONANT_SET_2,
};

const COUNT_TARGETS = [3, 4, 5, 2, 3];
const MODE_ORDER: GameMode[] = ['free_explore', 'shapes_colors', 'counting', 'letters'];

export const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [currentMode, setCurrentMode] = useState<GameMode>('free_explore');
  const [lang, setLang] = useState<Language>('es');
  const [stars, setStars] = useState<number>(3);
  const [letterStage, setLetterStage] = useState<LetterStage>('vowels');
  const [joystickVector, setJoystickVector] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [jumpSignal, setJumpSignal] = useState<number>(0);
  const [hintSignal, setHintSignal] = useState<number>(0);

  const roundCounterRef = useRef<number>(1);
  const shapeStepRef = useRef<number>(0);
  const countStepRef = useRef<number>(0);
  const letterIndexInStageRef = useRef<number>(0);
  const letterStageRef = useRef<LetterStage>('vowels');
  letterStageRef.current = letterStage;

  const autoAdvanceTimerRef = useRef<number | null>(null);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearAutoAdvance();
  }, [clearAutoAdvance]);

  // Screen Time Management (15m, 25m, 45m, 60m)
  const [screenTimeLimit, setScreenTimeLimit] = useState<ScreenTimeMinutes>(25);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(25 * 60);

  // Device & Android TV Remote Detection (Never shown on mobile/tablet touch!)
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches
    );
  });

  const [isTvMode, setIsTvMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const ua = navigator.userAgent || '';
    return /Android.*(TV|AFT|BRAVIA|Shield|Chromecast)|SmartTV|Tizen|Web0S/i.test(ua);
  });

  // Android TV D-Pad Navigation State ('scene' = 3D objects, 'modes' = bottom mode buttons)
  const [tvZone, setTvZone] = useState<'scene' | 'modes'>('scene');
  const [tvSceneIndex, setTvSceneIndex] = useState<number>(0);
  const [tvModeIndex, setTvModeIndex] = useState<number>(0);
  const [tvConfirmSignal, setTvConfirmSignal] = useState<number>(0);

  const [explorerConfig, setExplorerConfig] = useState<ExplorerConfig>({
    name: 'Leo Explorador',
    characterType: 'kid',
    outfitColor: '#38bdf8',
    hatType: 'propeller',
  });

  const [isCharModalOpen, setIsCharModalOpen] = useState(false);
  const [isParentModalOpen, setIsParentModalOpen] = useState(false);

  const [stats, setStats] = useState({
    shapesFound: 2,
    numbersCounted: 3,
    lettersDiscovered: 2,
    playMinutes: 8,
  });

  const [task, setTask] = useState<TaskState>({
    type: 'explore',
    promptPt: 'Toque no chão, nas formas ou nos amigos para brincar!',
    promptEs: '¡Toca el suelo, las formas o a tus amigos para jugar, chamo!',
    promptEn: 'Tap the ground, shapes, or friends to play!',
    roundId: 1,
  });

  // Screen Time Countdown Timer
  useEffect(() => {
    if (showIntro) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [showIntro]);

  const handleChangeScreenTime = (mins: ScreenTimeMinutes) => {
    setScreenTimeLimit(mins);
    setRemainingSeconds(mins * 60);
  };

  const triggerCelebration = useCallback(
    (msgPt: string, msgEs: string, msgEn: string) => {
      soundEffects.playSuccess();
      const text = lang === 'pt' ? msgPt : lang === 'es' ? msgEs : msgEn;
      soundEffects.speak(text, lang);
      try {
        confetti({
          particleCount: 45,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#facc15', '#38bdf8', '#f43f5e', '#4ade80', '#c084fc'],
        });
      } catch {}
    },
    [lang]
  );

  // 1. Shape Challenge Generator (Cycles through all shapes without repeating back-to-back)
  const generateShapeChallenge = useCallback(
    (overrideLang?: Language) => {
      clearAutoAdvance();
      const activeLang = overrideLang || lang;
      roundCounterRef.current += 1;
      const picked = SHAPE_OPTIONS[shapeStepRef.current % SHAPE_OPTIONS.length];
      shapeStepRef.current += 1;

      const promptPt = `Toque em: ${picked.descPt}`;
      const promptEs = `Toca: ${picked.descEs}`;
      const promptEn = `Tap: ${picked.descEn}`;

      setTask({
        type: 'shape',
        targetId: picked.id,
        promptPt,
        promptEs,
        promptEn,
        completed: false,
        roundId: roundCounterRef.current,
      });

      soundEffects.speak(
        activeLang === 'pt' ? promptPt : activeLang === 'es' ? promptEs : promptEn,
        activeLang
      );
    },
    [lang, clearAutoAdvance]
  );

  // 2. Counting Challenge Generator (Cycles target counts & resets stars automatically)
  const generateCountChallenge = useCallback(
    (overrideLang?: Language) => {
      clearAutoAdvance();
      const activeLang = overrideLang || lang;
      roundCounterRef.current += 1;
      const target = COUNT_TARGETS[countStepRef.current % COUNT_TARGETS.length];
      countStepRef.current += 1;

      const promptPt = `Toque em ${target} estrelas brilhantes para contar!`;
      const promptEs = `¡Toca ${target} estrellas brillantes para contar!`;
      const promptEn = `Tap ${target} shiny stars to count!`;

      setTask({
        type: 'count',
        targetCount: target,
        currentCount: 0,
        promptPt,
        promptEs,
        promptEn,
        completed: false,
        roundId: roundCounterRef.current,
      });

      soundEffects.speak(
        activeLang === 'pt' ? promptPt : activeLang === 'es' ? promptEs : promptEn,
        activeLang
      );
    },
    [lang, clearAutoAdvance]
  );

  // 3. Letter Challenge Generator (Vowels first -> then Consonants 1 -> Consonants 2!)
  const generateLetterChallenge = useCallback(
    (overrideLang?: Language, overrideStage?: LetterStage, overrideIndex?: number) => {
      clearAutoAdvance();
      const activeLang = overrideLang || lang;
      const activeStage = overrideStage || letterStageRef.current;
      const currentSet = LETTER_SETS[activeStage];
      const idx =
        typeof overrideIndex === 'number'
          ? overrideIndex % currentSet.length
          : letterIndexInStageRef.current % currentSet.length;

      roundCounterRef.current += 1;
      const picked = currentSet[idx];
      const isVowel = activeStage === 'vowels';

      const promptPt = isVowel
        ? `Encontre a vogal ${picked.char} de ${picked.wordPt}!`
        : `Encontre a consoante ${picked.char} de ${picked.wordPt}!`;
      const promptEs = isVowel
        ? `¡Encuentra la vocal ${picked.char} de ${picked.wordEs}!`
        : `¡Encuentra la consonante ${picked.char} de ${picked.wordEs}!`;
      const promptEn = `Find the letter ${picked.char} for ${picked.wordEn}!`;

      setTask({
        type: 'letter',
        targetId: picked.char,
        promptPt,
        promptEs,
        promptEn,
        completed: false,
        roundId: roundCounterRef.current,
      });

      soundEffects.speak(
        activeLang === 'pt' ? promptPt : activeLang === 'es' ? promptEs : promptEn,
        activeLang
      );
    },
    [lang, clearAutoAdvance]
  );

  const handleSelectLetterStage = useCallback(
    (newStage: LetterStage) => {
      clearAutoAdvance();
      setLetterStage(newStage);
      letterStageRef.current = newStage;
      letterIndexInStageRef.current = 0;
      generateLetterChallenge(lang, newStage, 0);
    },
    [lang, clearAutoAdvance, generateLetterChallenge]
  );

  const handleSelectMode = useCallback(
    (mode: GameMode) => {
      clearAutoAdvance();
      setCurrentMode(mode);
      setTvModeIndex(MODE_ORDER.indexOf(mode));
      if (mode === 'free_explore') {
        roundCounterRef.current += 1;
        const promptPt = 'Parque Livre! Toque nos amigos, cogumelos ou estrelas!';
        const promptEs = '¡Parque Libre! ¡Toca a los amigos, champiñones o estrellas!';
        const promptEn = 'Free Park! Tap friends, bouncy mushrooms, or stars!';
        setTask({
          type: 'explore',
          promptPt,
          promptEs,
          promptEn,
          roundId: roundCounterRef.current,
        });
        soundEffects.speak(
          lang === 'pt' ? promptPt : lang === 'es' ? promptEs : promptEn,
          lang
        );
      } else if (mode === 'shapes_colors') {
        generateShapeChallenge();
      } else if (mode === 'counting') {
        generateCountChallenge();
      } else if (mode === 'letters') {
        generateLetterChallenge();
      }
    },
    [lang, clearAutoAdvance, generateShapeChallenge, generateCountChallenge, generateLetterChallenge]
  );

  // Android TV Remote Control D-Pad + OK Handler
  // Strictly disabled on touch interactions so phones/tablets never show TV UI!
  useEffect(() => {
    const onTouchStart = () => {
      setIsTouchDevice(true);
      setIsTvMode(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (showIntro || isCharModalOpen || isParentModalOpen || remainingSeconds === 0) return;

      const isArrow = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code);
      const isOk = ['Enter', 'NumpadEnter'].includes(e.code) || e.key === 'Enter';

      if ((isArrow || isOk) && !isTouchDevice) {
        setIsTvMode(true);
      }

      if (e.code === 'KeyH') {
        setHintSignal((h) => h + 1);
        return;
      }

      if (!isTvMode && isTouchDevice) return;

      if (e.code === 'ArrowDown') {
        e.preventDefault();
        setTvZone('modes');
        soundEffects.playPop();
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        setTvZone('scene');
        soundEffects.playPop();
      } else if (e.code === 'ArrowLeft') {
        if (tvZone === 'modes') {
          e.preventDefault();
          setTvModeIndex((prev) => (prev - 1 + MODE_ORDER.length) % MODE_ORDER.length);
          soundEffects.playPop();
        } else if (currentMode !== 'free_explore') {
          e.preventDefault();
          setTvSceneIndex((prev) => (prev - 1 + 5) % 5);
          soundEffects.playPop();
        }
      } else if (e.code === 'ArrowRight') {
        if (tvZone === 'modes') {
          e.preventDefault();
          setTvModeIndex((prev) => (prev + 1) % MODE_ORDER.length);
          soundEffects.playPop();
        } else if (currentMode !== 'free_explore') {
          e.preventDefault();
          setTvSceneIndex((prev) => (prev + 1) % 5);
          soundEffects.playPop();
        }
      } else if (isOk) {
        e.preventDefault();
        if (tvZone === 'modes') {
          const pickedMode = MODE_ORDER[tvModeIndex];
          handleSelectMode(pickedMode);
          setTvZone('scene');
        } else if (task.completed) {
          if (currentMode === 'shapes_colors') generateShapeChallenge();
          else if (currentMode === 'counting') generateCountChallenge();
          else if (currentMode === 'letters') generateLetterChallenge();
        } else {
          setTvConfirmSignal((c) => c + 1);
        }
      }
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [
    showIntro,
    isCharModalOpen,
    isParentModalOpen,
    remainingSeconds,
    isTouchDevice,
    isTvMode,
    tvZone,
    tvModeIndex,
    currentMode,
    task.completed,
    handleSelectMode,
    generateShapeChallenge,
    generateCountChallenge,
    generateLetterChallenge,
  ]);

  // Interactive 3D & Quick-Button Handlers with Automatic Next Question!
  const handleSelectShape = (shapeType: string) => {
    const found = SHAPE_OPTIONS.find((s) => s.id === shapeType);
    const shapeLabel = found
      ? lang === 'pt'
        ? found.labelPt
        : lang === 'es'
          ? found.labelEs
          : found.labelEn
      : shapeType;

    if (currentMode === 'shapes_colors') {
      if (task.targetId === shapeType && !task.completed) {
        setTask((prev) => ({ ...prev, completed: true }));
        setStars((s) => s + 1);
        setStats((prev) => ({ ...prev, shapesFound: prev.shapesFound + 1 }));
        triggerCelebration(
          `Muito bem! Você encontrou ${found?.descPt || shapeLabel}!`,
          `¡Qué fino! ¡Encontraste ${found?.descEs || shapeLabel}!`,
          `Awesome! You found ${found?.descEn || shapeLabel}!`
        );

        // Automatically launch next shape challenge after celebration!
        clearAutoAdvance();
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          generateShapeChallenge();
        }, 2100);
      } else if (!task.completed) {
        soundEffects.speak(
          lang === 'pt'
            ? `Esse é o ${shapeLabel}. Clique em Dica para ver a luz mágica!`
            : lang === 'es'
              ? `Ese es el ${shapeLabel}. ¡Toca Pista para ver el brillo mágico!`
              : `That is the ${shapeLabel}. Tap Hint to see the magic glow!`,
          lang
        );
      }
    } else {
      soundEffects.speak(shapeLabel, lang);
    }
  };

  const handleCollectStar = () => {
    setStars((s) => s + 1);
    if (currentMode === 'counting' && task.type === 'count' && !task.completed) {
      const nextCount = (task.currentCount || 0) + 1;
      const target = task.targetCount || 3;
      const isDone = nextCount >= target;

      setTask((prev) => ({
        ...prev,
        currentCount: nextCount,
        completed: isDone,
      }));
      setStats((prev) => ({ ...prev, numbersCounted: prev.numbersCounted + 1 }));

      if (isDone) {
        triggerCelebration(
          `Parabéns! ${nextCount}! Você contou todas as estrelas!`,
          `¡Chévere! ¡${nextCount}! ¡Contaste todas las estrellas!`,
          `Bravo! ${nextCount}! You counted all the stars!`
        );

        // Automatically launch next counting challenge after celebration!
        clearAutoAdvance();
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          generateCountChallenge();
        }, 2200);
      } else {
        soundEffects.speak(String(nextCount), lang);
      }
    } else {
      soundEffects.speak(
        lang === 'pt' ? 'Mais uma estrela!' : lang === 'es' ? '¡Una estrella brillante!' : 'A star!',
        lang
      );
    }
  };

  const handleCountApple = () => {
    handleCollectStar();
  };

  const handleSelectLetter = (char: string) => {
    const activeSet = LETTER_SETS[letterStageRef.current];
    const found =
      activeSet.find((l) => l.char === char) ||
      VOWEL_OPTIONS.find((l) => l.char === char) ||
      CONSONANT_SET_1.find((l) => l.char === char) ||
      CONSONANT_SET_2.find((l) => l.char === char);

    const word = found
      ? lang === 'pt'
        ? found.wordPt
        : lang === 'es'
          ? found.wordEs
          : found.wordEn
      : char;

    if (currentMode === 'letters') {
      if (task.targetId === char && !task.completed) {
        setTask((prev) => ({ ...prev, completed: true }));
        setStars((s) => s + 1);
        setStats((prev) => ({ ...prev, lettersDiscovered: prev.lettersDiscovered + 1 }));

        const isVowel = letterStageRef.current === 'vowels';
        triggerCelebration(
          isVowel
            ? `Parabéns! Vogal ${char} de ${word}!`
            : `Muito bem! Consoante ${char} de ${word}!`,
          isVowel
            ? `¡Buenísimo! ¡Vocal ${char} de ${word}!`
            : `¡Qué fino! ¡Consonante ${char} de ${word}!`,
          `Awesome! Letter ${char} for ${word}!`
        );

        // Advance to next letter in stage, or automatically graduate from Vowels -> Consonants!
        clearAutoAdvance();
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          const nextIdx = letterIndexInStageRef.current + 1;
          if (nextIdx < activeSet.length) {
            letterIndexInStageRef.current = nextIdx;
            generateLetterChallenge(undefined, letterStageRef.current, nextIdx);
          } else {
            // Finished all 5 letters in the current stage! Advance to Consonants!
            const nextStage: LetterStage =
              letterStageRef.current === 'vowels'
                ? 'consonants_1'
                : letterStageRef.current === 'consonants_1'
                  ? 'consonants_2'
                  : 'vowels';
            setLetterStage(nextStage);
            letterStageRef.current = nextStage;
            letterIndexInStageRef.current = 0;
            generateLetterChallenge(undefined, nextStage, 0);
          }
        }, 2200);
      } else if (!task.completed) {
        soundEffects.speak(`${char}, ${word}`, lang);
      }
    } else {
      soundEffects.speak(`${char}, ${word}`, lang);
    }
  };

  const handleGreetFriend = (friendName: string) => {
    const cleanName = friendName.replace(/[^\p{L}\s]/gu, '').trim();
    soundEffects.speak(
      lang === 'pt'
        ? `Olá! Eu sou ${cleanName}, vamos brincar!`
        : lang === 'es'
          ? `¡Épale! Soy ${cleanName}, ¡vamos a jugar, pana!`
          : `Hi! I am ${cleanName}, let's play!`,
      lang
    );
  };

  const handleQuickSwitchCharacter = (charType: CharacterType) => {
    const names: Record<CharacterType, { pt: string; es: string; en: string }> = {
      kid: { pt: 'Leo Explorador', es: 'Leo Explorador', en: 'Leo Explorer' },
      bear: { pt: 'Ursinho Bibi', es: 'Osito Bibi', en: 'Bibi Bear' },
      bunny: { pt: 'Coelhinha Lili', es: 'Conejita Lili', en: 'Lili Bunny' },
      robot: { pt: 'Robozinho Tito', es: 'Robotito Tito', en: 'Tito Robot' },
    };
    const label = names[charType][lang];
    setExplorerConfig((prev) => ({
      ...prev,
      characterType: charType,
      name: label,
    }));
    soundEffects.speak(label, lang);
  };

  const handleChangeLang = (newLang: Language) => {
    setLang(newLang);
    const msg =
      newLang === 'pt'
        ? 'Português Brasil!'
        : newLang === 'es'
          ? '¡Español de Venezuela!'
          : 'English!';
    soundEffects.speak(msg, newLang);
  };

  const activeLetterOptions = LETTER_SETS[letterStage];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-sky-200 select-none">
      {/* Intro Splash with Sanderverse Logo & Short Children's Music */}
      {showIntro && (
        <IntroSplash
          lang={lang}
          onFinish={() => {
            setShowIntro(false);
            soundEffects.speak(
              lang === 'pt'
                ? 'Bem-vindo ao Mundo Kids! Vamos brincar!'
                : lang === 'es'
                  ? '¡Bienvenido a Mundo Kids! ¡Vamos a jugar, chamo!'
                  : 'Welcome to Mundo Kids! Let us play!',
              lang
            );
          }}
        />
      )}

      {/* Top Parent Bar: Language (PT-BR, ES, EN) & Screen Time (15m, 25m, 45m, 1hr) */}
      <TopParentBar
        lang={lang}
        onChangeLang={handleChangeLang}
        screenTimeLimit={screenTimeLimit}
        remainingSeconds={remainingSeconds}
        onChangeScreenTime={handleChangeScreenTime}
        onOpenParentModal={() => setIsParentModalOpen(true)}
        isTvMode={isTvMode && !isTouchDevice}
      />

      {/* 3D WebGL Canvas Viewport */}
      <ThreeCanvas
        explorerConfig={explorerConfig}
        currentMode={currentMode}
        task={task}
        lang={lang}
        activeLetters={activeLetterOptions}
        hintSignal={hintSignal}
        isTvMode={isTvMode && !isTouchDevice && tvZone === 'scene'}
        tvSelectedIndex={tvSceneIndex}
        tvConfirmSignal={tvConfirmSignal}
        onSelectShape={handleSelectShape}
        onCollectStar={handleCollectStar}
        onCountApple={handleCountApple}
        onSelectLetter={handleSelectLetter}
        onGreetFriend={handleGreetFriend}
        joystickVector={joystickVector}
        triggerJumpSignal={jumpSignal}
      />

      {/* Mission / Task Prompt Banner */}
      <TaskPromptBar
        currentMode={currentMode}
        task={task}
        stars={stars}
        lang={lang}
        onTriggerHint={() => setHintSignal((h) => h + 1)}
        onNextTask={() => {
          if (currentMode === 'shapes_colors') generateShapeChallenge();
          else if (currentMode === 'counting') generateCountChallenge();
          else if (currentMode === 'letters') {
            const activeSet = LETTER_SETS[letterStageRef.current];
            const nextIdx = letterIndexInStageRef.current + 1;
            if (nextIdx < activeSet.length) {
              letterIndexInStageRef.current = nextIdx;
              generateLetterChallenge(undefined, letterStageRef.current, nextIdx);
            } else {
              const nextStage: LetterStage =
                letterStageRef.current === 'vowels'
                  ? 'consonants_1'
                  : letterStageRef.current === 'consonants_1'
                    ? 'consonants_2'
                    : 'vowels';
              handleSelectLetterStage(nextStage);
            }
          }
        }}
      />

      {/* Easy 1-Tap Choice Strip for 4-6yo (responsive on phone, tablet, and TV) */}
      {currentMode === 'shapes_colors' && !task.completed && (
        <div className="fixed top-28 sm:top-30 inset-x-0 z-20 flex justify-center pointer-events-none px-2.5">
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 bg-white/95 border-2 border-amber-300 rounded-2xl px-2.5 py-1.5 shadow-lg overflow-x-auto max-w-full">
            {SHAPE_OPTIONS.map((sh, idx) => {
              const tvFocused =
                isTvMode && !isTouchDevice && tvZone === 'scene' && tvSceneIndex === idx;
              return (
                <button
                  key={sh.id}
                  type="button"
                  onClick={() => handleSelectShape(sh.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-amber-100 active:scale-95 border font-black text-xs sm:text-sm text-slate-800 cursor-pointer transition-transform whitespace-nowrap shrink-0 min-h-[40px] ${
                    tvFocused
                      ? 'border-sky-500 ring-3 ring-sky-400 bg-sky-50 scale-105'
                      : 'border-slate-200'
                  }`}
                >
                  <span className="text-base">{sh.icon}</span>
                  <span className="hidden sm:inline">
                    {lang === 'pt' ? sh.labelPt : lang === 'es' ? sh.labelEs : sh.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {currentMode === 'letters' && (
        <div className="fixed top-28 sm:top-30 inset-x-0 z-20 flex flex-col items-center gap-1.5 pointer-events-none px-2.5">
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 bg-white/95 border-2 border-amber-300 rounded-2xl px-2.5 py-1.5 shadow-lg overflow-x-auto max-w-full">
            {/* Stage Switcher: Vocales -> Consonantes 1 -> Consonantes 2 */}
            <div className="flex items-center gap-1 bg-purple-50 p-0.5 rounded-xl border border-purple-200 shrink-0 mr-1">
              {(
                [
                  { id: 'vowels', labelEs: 'Vocales', labelPt: 'Vogais', labelEn: 'Vowels' },
                  { id: 'consonants_1', labelEs: 'Consonantes 1', labelPt: 'Consoantes 1', labelEn: 'Consonants 1' },
                  { id: 'consonants_2', labelEs: 'Consonantes 2', labelPt: 'Consoantes 2', labelEn: 'Consonants 2' },
                ] as { id: LetterStage; labelEs: string; labelPt: string; labelEn: string }[]
              ).map((st) => {
                const active = letterStage === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleSelectLetterStage(st.id)}
                    className={`px-2 py-1 rounded-lg text-[11px] sm:text-xs font-black cursor-pointer transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'text-purple-800 hover:bg-purple-100'
                    }`}
                  >
                    {lang === 'pt' ? st.labelPt : lang === 'es' ? st.labelEs : st.labelEn}
                  </button>
                );
              })}
            </div>

            {activeLetterOptions.map((lt, idx) => {
              const tvFocused =
                isTvMode && !isTouchDevice && tvZone === 'scene' && tvSceneIndex === idx;
              const word = lang === 'pt' ? lt.wordPt : lang === 'es' ? lt.wordEs : lt.wordEn;
              return (
                <button
                  key={lt.char}
                  type="button"
                  onClick={() => handleSelectLetter(lt.char)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-purple-100 active:scale-95 border font-black text-xs sm:text-sm text-slate-800 cursor-pointer transition-transform whitespace-nowrap shrink-0 min-h-[38px] ${
                    tvFocused
                      ? 'border-sky-500 ring-3 ring-sky-400 bg-sky-50 scale-105'
                      : 'border-slate-200'
                  }`}
                >
                  <span>{lt.char}</span>
                  <span>{lt.icon}</span>
                  <span className="hidden md:inline text-xs font-bold text-slate-600">{word}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Touch Virtual Joystick & Jump Button: Shown on Mobile/Tablet/Desktop, hidden on Android TV */}
      {!isTvMode && (
        <VirtualJoystick
          onMove={setJoystickVector}
          onJump={() => setJumpSignal((s) => s + 1)}
          lang={lang}
        />
      )}

      {/* Unified Bottom Dock */}
      <BottomDock
        currentMode={currentMode}
        onSelectMode={handleSelectMode}
        explorerConfig={explorerConfig}
        onQuickSwitchCharacter={handleQuickSwitchCharacter}
        lang={lang}
        onOpenCharacterModal={() => setIsCharModalOpen(true)}
        isTvMode={isTvMode && !isTouchDevice && tvZone === 'modes'}
        tvModeFocusIndex={tvZone === 'modes' ? tvModeIndex : null}
      />

      {/* Screen Time Finished Overlay (Gentle Rest Reminder for Kids & Parents) */}
      {remainingSeconds === 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85">
          <div className="bg-white rounded-3xl border-4 border-amber-400 shadow-2xl max-w-md w-full p-6 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-amber-600 mb-4">
              <Clock className="w-9 h-9" />
            </div>
            <h2 className="text-2xl font-black text-slate-800 mb-2">
              {lang === 'pt'
                ? 'Hora de Descansar os Olhinhos!'
                : lang === 'es'
                  ? '¡Hora de Descansar la Vista!'
                  : 'Time to Rest Your Eyes!'}
            </h2>
            <p className="text-sm font-semibold text-slate-600 mb-6">
              {lang === 'pt'
                ? `O tempo de tela de ${screenTimeLimit} minutos terminou. Que tal beber água e brincar um pouco fora da tela?`
                : lang === 'es'
                  ? `El tiempo de pantalla de ${screenTimeLimit} minutos ha terminado. ¿Qué tal tomar agua y descansar?`
                  : `Your ${screenTimeLimit} minutes of screen time are up. Time for a little break!`}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 w-full">
              {([15, 25, 45, 60] as ScreenTimeMinutes[]).map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => handleChangeScreenTime(mins)}
                  className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-amber-100 text-slate-800 font-black text-xs border border-slate-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
                  <span>+{mins === 60 ? '1 hr' : `${mins} min`}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <CharacterCustomizerModal
        isOpen={isCharModalOpen}
        onClose={() => setIsCharModalOpen(false)}
        config={explorerConfig}
        onChangeConfig={setExplorerConfig}
        lang={lang}
      />

      <ParentDashboardModal
        isOpen={isParentModalOpen}
        onClose={() => setIsParentModalOpen(false)}
        lang={lang}
        stars={stars}
        stats={stats}
        stickers={INITIAL_STICKERS}
      />
    </div>
  );
};

export default App;
