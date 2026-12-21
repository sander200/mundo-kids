import React, { useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ExplorerConfig,
  GameId,
  Language,
  PersistedState,
  ScreenTimeMinutes,
  ScreenView,
  SensoryProfile,
  SensorySettings,
} from './types/game';
import {
  DEFAULT_STATE,
  loadPersistedState,
  savePersistedState,
} from './storage/persistence';
import { TRANSLATIONS } from './i18n/translations';
import { soundEngine } from './audio/soundEngine';
import { useInputMode } from './hooks/useInputMode';
import { useSpatialNav } from './hooks/useSpatialNav';

import { IntroSplash } from './components/IntroSplash';
import { TopParentBar } from './components/TopParentBar';
import { HomeHub } from './components/HomeHub';
import { GameHUD } from './components/GameHUD';
import { ParentDashboardModal } from './components/ParentDashboardModal';
import { CharacterCustomizerModal } from './components/CharacterCustomizerModal';
import { RestScreenModal } from './components/RestScreenModal';

import { MemoryGame } from './games/MemoryGame';
import { AttentionGame } from './games/AttentionGame';
import { ShapesGame } from './games/ShapesGame';
import { MazeGame } from './games/MazeGame';
import { LettersGame } from './games/LettersGame';
import { CountingGame } from './games/CountingGame';

export const App: React.FC = () => {
  const [persisted, setPersisted] = useState<PersistedState>(() => loadPersistedState());
  const [screen, setScreen] = useState<ScreenView>('splash');
  const [activeGame, setActiveGame] = useState<GameId>('memory');

  // Screen Time countdown
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    () => persisted.screenTimeLimit * 60
  );

  // Modals
  const [isParentOpen, setIsParentOpen] = useState(false);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  // Activity HUD state
  const [hudPrompt, setHudPrompt] = useState('');
  const [hudSubLabel, setHudSubLabel] = useState<string | undefined>(undefined);
  const [stepCurrent, setStepCurrent] = useState(0);
  const [stepTotal, setStepTotal] = useState(3);

  // Signals dispatched from HUD buttons to active game
  const [hintTrigger, setHintTrigger] = useState(0);
  const [repeatTrigger, setRepeatTrigger] = useState(0);
  const [skipTrigger, setSkipTrigger] = useState(0);

  const inputMode = useInputMode();
  const { lang, sensory, screenTimeLimit, stars, stats, levels, explorer } = persisted;
  const t = TRANSLATIONS[lang];

  // Sync HTML lang & CSS data attributes for ADHD palette, reduced motion, and TV focus rings
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.profile = sensory.profile;
    document.documentElement.dataset.reducedMotion = String(sensory.reducedMotion);
    document.documentElement.dataset.inputMode = inputMode;
  }, [lang, sensory.profile, sensory.reducedMotion, inputMode]);

  // Persist to localStorage automatically
  useEffect(() => {
    savePersistedState(persisted);
  }, [persisted]);

  // Sync procedural audio engine settings
  useEffect(() => {
    soundEngine.syncSettings(sensory);
  }, [sensory]);

  // Screen Time Countdown Timer (runs once past splash and while not at rest)
  useEffect(() => {
    if (screen === 'splash' || remainingSeconds <= 0) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [screen, remainingSeconds]);

  // Track play minutes softly every 60s
  useEffect(() => {
    if (screen !== 'game' || remainingSeconds <= 0) return;
    const minInterval = window.setInterval(() => {
      setPersisted((prev) => ({
        ...prev,
        stats: { ...prev.stats, playMinutes: prev.stats.playMinutes + 1 },
      }));
    }, 60000);
    return () => window.clearInterval(minInterval);
  }, [screen, remainingSeconds]);

  const handleBackToHub = useCallback(() => {
    soundEngine.stopSpeech();
    setScreen('hub');
    setHudSubLabel(undefined);
  }, []);

  // Spatial 2D D-Pad Navigation for Android TV / Keyboard
  // Disabled inside MazeGame so Arrow Keys move the explorer directly!
  useSpatialNav({
    enabled: screen !== 'splash' && remainingSeconds > 0,
    disabled: screen === 'game' && activeGame === 'maze' && !isParentOpen && !isCustomizerOpen,
    onBack: screen === 'game' ? handleBackToHub : undefined,
  });

  // Also allow Escape / Backspace inside MazeGame to return to the Map!
  useEffect(() => {
    if (screen !== 'game' || activeGame !== 'maze') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'GoBack') {
        e.preventDefault();
        soundEngine.playPop();
        handleBackToHub();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, activeGame, handleBackToHub]);

  const handleChangeLang = useCallback((nextLang: Language) => {
    setPersisted((prev) => ({ ...prev, lang: nextLang }));
    soundEngine.speak(TRANSLATIONS[nextLang].langSwitched, nextLang);
  }, []);

  const handleSelectProfile = useCallback((profile: SensoryProfile) => {
    setPersisted((prev) => ({
      ...prev,
      sensory: {
        ...prev.sensory,
        profile,
        // Gentle preset defaults when switching profiles; parents can still customize individually
        reducedMotion: profile === 'adhd' ? true : false,
      },
    }));
  }, []);

  const handleToggleProfile = useCallback(() => {
    handleSelectProfile(sensory.profile === 'adhd' ? 'standard' : 'adhd');
  }, [sensory.profile, handleSelectProfile]);

  const handleUpdateSensory = useCallback((patch: Partial<SensorySettings>) => {
    setPersisted((prev) => ({
      ...prev,
      sensory: { ...prev.sensory, ...patch },
    }));
  }, []);

  const handleChangeScreenTime = useCallback((mins: ScreenTimeMinutes) => {
    setPersisted((prev) => ({ ...prev, screenTimeLimit: mins }));
    setRemainingSeconds(mins * 60);
  }, []);

  const handleChangeExplorer = useCallback((next: ExplorerConfig) => {
    setPersisted((prev) => ({ ...prev, explorer: next }));
  }, []);

  const handleResetProgress = useCallback(() => {
    setPersisted((prev) => ({
      ...DEFAULT_STATE,
      lang: prev.lang,
      sensory: prev.sensory,
      screenTimeLimit: prev.screenTimeLimit,
    }));
  }, []);

  const handleSelectGame = useCallback((gameId: GameId) => {
    setActiveGame(gameId);
    setHintTrigger(0);
    setRepeatTrigger(0);
    setSkipTrigger(0);
    setStepCurrent(0);
    setStepTotal(sensory.profile === 'adhd' ? 3 : 5);
    setScreen('game');
  }, [sensory.profile]);

  const handleUpdatePrompt = useCallback((promptText: string, subLabel?: string) => {
    setHudPrompt(promptText);
    setHudSubLabel(subLabel);
  }, []);

  const handleUpdateProgress = useCallback((current: number, total: number) => {
    setStepCurrent(current);
    setStepTotal(total);
  }, []);

  const handleRoundSuccess = useCallback(
    (earnedStars = 1) => {
      setPersisted((prev) => ({
        ...prev,
        stars: prev.stars + earnedStars,
        stats: {
          ...prev.stats,
          [activeGame]: prev.stats[activeGame] + 1,
        },
      }));

      // Gentle celebration confetti ONLY in Standard mode with motion enabled (calm in ADHD mode!)
      if (sensory.profile === 'standard' && !sensory.reducedMotion) {
        try {
          confetti({
            particleCount: 28,
            spread: 62,
            origin: { y: 0.65 },
            colors: ['#f59e0b', '#38bdf8', '#f43f5e', '#22c55e', '#a855f7'],
          });
        } catch {}
      }
    },
    [activeGame, sensory.profile, sensory.reducedMotion]
  );

  const handleSessionComplete = useCallback(
    (nextLevel: number) => {
      setPersisted((prev) => ({
        ...prev,
        levels: {
          ...prev.levels,
          [activeGame]: Math.max(prev.levels[activeGame], nextLevel),
        },
      }));
    },
    [activeGame]
  );

  // Screen 1: Intro Splash
  if (screen === 'splash') {
    return (
      <IntroSplash
        lang={lang}
        onChangeLang={handleChangeLang}
        onFinish={() => {
          setScreen('hub');
          soundEngine.speak(t.welcomeSpeech, lang);
        }}
      />
    );
  }

  const sharedGameProps = {
    lang,
    sensory,
    inputMode,
    explorer,
    level: levels[activeGame] || 1,
    hintTrigger,
    repeatTrigger,
    skipTrigger,
    onUpdatePrompt: handleUpdatePrompt,
    onUpdateProgress: handleUpdateProgress,
    onRoundSuccess: handleRoundSuccess,
    onSessionComplete: handleSessionComplete,
  };

  return (
    <div
      className="h-dvh w-full flex flex-col overflow-hidden"
      style={{ backgroundColor: 'var(--surface-canvas)' }}
    >
      {/* Always-accessible discrete Top Parent Bar (never overlaps game content!) */}
      <TopParentBar
        lang={lang}
        onChangeLang={handleChangeLang}
        sensory={sensory}
        onToggleProfile={handleToggleProfile}
        onToggleMusic={() => handleUpdateSensory({ musicEnabled: !sensory.musicEnabled })}
        onToggleVoice={() => handleUpdateSensory({ voiceEnabled: !sensory.voiceEnabled })}
        screenTimeLimit={screenTimeLimit}
        remainingSeconds={remainingSeconds}
        onChangeScreenTime={handleChangeScreenTime}
        stars={stars}
        onOpenParentModal={() => setIsParentOpen(true)}
      />

      {/* Screen 2: Clean Activity Hub */}
      {screen === 'hub' && (
        <HomeHub
          lang={lang}
          sensory={sensory}
          inputMode={inputMode}
          explorer={explorer}
          levels={levels}
          onSelectGame={handleSelectGame}
          onOpenCustomizer={() => setIsCustomizerOpen(true)}
        />
      )}

      {/* Screen 3: Single-Focus Activity Screen (HUD above + clean scrollable/centered stage below) */}
      {screen === 'game' && (
        <div className="flex-1 min-h-0 flex flex-col">
          <GameHUD
            lang={lang}
            gameTitle={t.games[activeGame].title}
            level={levels[activeGame] || 1}
            promptText={hudPrompt}
            subLabel={hudSubLabel}
            stepCurrent={stepCurrent}
            stepTotal={stepTotal}
            onBack={handleBackToHub}
            onRepeatAudio={() => setRepeatTrigger((n) => n + 1)}
            onHint={() => setHintTrigger((n) => n + 1)}
            onSkip={() => setSkipTrigger((n) => n + 1)}
          />

          <main className="flex-1 min-h-0 overflow-y-auto px-safe pb-safe flex items-center justify-center">
            <div className="w-full max-w-5xl my-auto py-2">
              {activeGame === 'memory' && <MemoryGame {...sharedGameProps} />}
              {activeGame === 'attention' && <AttentionGame {...sharedGameProps} />}
              {activeGame === 'shapes' && <ShapesGame {...sharedGameProps} />}
              {activeGame === 'maze' && <MazeGame {...sharedGameProps} />}
              {activeGame === 'letters' && <LettersGame {...sharedGameProps} />}
              {activeGame === 'counting' && <CountingGame {...sharedGameProps} />}
            </div>
          </main>
        </div>
      )}

      {/* Accessible Native Dialogs */}
      <ParentDashboardModal
        isOpen={isParentOpen}
        onClose={() => setIsParentOpen(false)}
        lang={lang}
        sensory={sensory}
        onUpdateSensory={handleUpdateSensory}
        onSelectProfile={handleSelectProfile}
        screenTimeLimit={screenTimeLimit}
        onChangeScreenTime={handleChangeScreenTime}
        stars={stars}
        stats={stats}
        onResetProgress={handleResetProgress}
      />

      <CharacterCustomizerModal
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
        config={explorer}
        onChangeConfig={handleChangeExplorer}
        lang={lang}
      />

      {/* Gentle Rest Screen when Screen Time Reaches 00:00 */}
      {remainingSeconds === 0 && (
        <RestScreenModal lang={lang} onRenewTime={handleChangeScreenTime} />
      )}
    </div>
  );
};

export default App;
