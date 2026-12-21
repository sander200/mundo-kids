import React, { useEffect, useRef } from 'react';
import {
  X,
  Focus,
  Sparkles,
  Music,
  Volume2,
  Bell,
  Wind,
  Clock,
  Award,
  Star,
  RotateCcw,
} from 'lucide-react';
import {
  GameStats,
  Language,
  ScreenTimeMinutes,
  SensoryProfile,
  SensorySettings,
} from '../types/game';
import { STICKERS_CATALOG, TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';

interface ParentDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  sensory: SensorySettings;
  onUpdateSensory: (next: Partial<SensorySettings>) => void;
  onSelectProfile: (profile: SensoryProfile) => void;
  screenTimeLimit: ScreenTimeMinutes;
  onChangeScreenTime: (mins: ScreenTimeMinutes) => void;
  stars: number;
  stats: GameStats;
  onResetProgress: () => void;
}

const TIME_OPTIONS: ScreenTimeMinutes[] = [15, 25, 45, 60];

export const ParentDashboardModal: React.FC<ParentDashboardModalProps> = ({
  isOpen,
  onClose,
  lang,
  sensory,
  onUpdateSensory,
  onSelectProfile,
  screenTimeLimit,
  onChangeScreenTime,
  stars,
  stats,
  onResetProgress,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Fallback for browsers without native `closedby="any"` (Safari) per Modern Web Guidance
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };

    const handleBackdropClick = (event: MouseEvent) => {
      if ('closedBy' in HTMLDialogElement.prototype) return;
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) {
        dialog.close();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('click', handleBackdropClick);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, [onClose]);

  const unlockedCount = STICKERS_CATALOG.filter((s) => stars >= s.requiredStars).length;

  const progressCards = [
    { label: t.games.memory.title, count: stats.memory, bg: 'bg-amber-50 border-amber-200 text-amber-900' },
    { label: t.games.attention.title, count: stats.attention, bg: 'bg-sky-50 border-sky-200 text-sky-900' },
    { label: t.games.shapes.title, count: stats.shapes, bg: 'bg-rose-50 border-rose-200 text-rose-900' },
    { label: t.games.maze.title, count: stats.maze, bg: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
    { label: t.games.letters.title, count: stats.letters, bg: 'bg-purple-50 border-purple-200 text-purple-900' },
    { label: t.games.counting.title, count: stats.counting, bg: 'bg-orange-50 border-orange-200 text-orange-900' },
  ];

  const toggleRows: Array<{
    key: keyof Omit<SensorySettings, 'profile'>;
    label: string;
    icon: React.ReactNode;
    value: boolean;
  }> = [
    {
      key: 'musicEnabled',
      label: t.musicToggle,
      icon: <Music className="w-4 h-4" aria-hidden="true" />,
      value: sensory.musicEnabled,
    },
    {
      key: 'sfxEnabled',
      label: t.sfxToggle,
      icon: <Bell className="w-4 h-4" aria-hidden="true" />,
      value: sensory.sfxEnabled,
    },
    {
      key: 'voiceEnabled',
      label: t.voiceToggle,
      icon: <Volume2 className="w-4 h-4" aria-hidden="true" />,
      value: sensory.voiceEnabled,
    },
    {
      key: 'reducedMotion',
      label: t.reducedMotionToggle,
      icon: <Wind className="w-4 h-4" aria-hidden="true" />,
      value: sensory.reducedMotion,
    },
  ];

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="parent-modal-title"
      className="mk-dialog w-full"
    >
      <div className="bg-white rounded-[2rem] border-2 border-slate-200 shadow-2xl w-full max-h-[88dvh] overflow-y-auto p-5 sm:p-6 text-slate-800">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <h2
              id="parent-modal-title"
              className="font-fredoka text-2xl font-bold text-slate-800"
            >
              {t.parentArea} · {t.appName}
            </h2>
            <p className="text-xs font-bold text-slate-500 mt-0.5">
              {t.splashSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              onClose();
            }}
            aria-label={t.closeButton}
            className="min-h-[44px] min-w-[44px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* 1. Sensory / Cognitive Profile Selector (ADHD vs Standard) */}
        <section className="mb-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onSelectProfile('adhd');
              }}
              aria-pressed={sensory.profile === 'adhd'}
              className={`p-4 rounded-2xl border-2 text-left transition-colors ${
                sensory.profile === 'adhd'
                  ? 'bg-teal-50 border-teal-500 shadow-xs'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2 font-extrabold text-sm text-teal-900 mb-1">
                <Focus className="w-4 h-4 text-teal-600 shrink-0" aria-hidden="true" />
                <span>{t.modeAdhdTitle}</span>
              </div>
              <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                {t.modeAdhdDesc}
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onSelectProfile('standard');
              }}
              aria-pressed={sensory.profile === 'standard'}
              className={`p-4 rounded-2xl border-2 text-left transition-colors ${
                sensory.profile === 'standard'
                  ? 'bg-amber-50 border-amber-500 shadow-xs'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2 font-extrabold text-sm text-amber-950 mb-1">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                <span>{t.modeStandardTitle}</span>
              </div>
              <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                {t.modeStandardDesc}
              </p>
            </button>
          </div>
        </section>

        {/* 2. Quick Individual Sensory Controls */}
        <section className="mb-5">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
            {t.sensoryControlsTitle}
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {toggleRows.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  onUpdateSensory({ [item.key]: !item.value });
                }}
                aria-pressed={item.value}
                className={`min-h-[48px] px-3.5 py-2.5 rounded-2xl border-2 flex items-center justify-between gap-2 text-xs sm:text-sm font-extrabold transition-colors ${
                  item.value
                    ? 'bg-sky-50 border-sky-400 text-sky-950'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <span className="flex items-center gap-2">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                <span
                  className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                    item.value ? 'bg-sky-600 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 3. Screen Time Controls */}
        <section className="mb-5">
          <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <h3>{t.screenTimeLabel}</h3>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {TIME_OPTIONS.map((mins) => {
              const active = screenTimeLimit === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    onChangeScreenTime(mins);
                  }}
                  aria-pressed={active}
                  className={`min-h-[46px] rounded-2xl border-2 text-sm font-black transition-colors ${
                    active
                      ? 'bg-slate-800 border-slate-800 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {mins === 60 ? '1 hr' : `${mins} min`}
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. Progress Report across all 6 Games */}
        <section className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
              {t.progressTitle}
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-black text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
              {stars} {t.starsLabel}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {progressCards.map((card) => (
              <div
                key={card.label}
                className={`rounded-2xl border p-3 flex flex-col justify-between ${card.bg}`}
              >
                <span className="text-xs font-extrabold opacity-85">{card.label}</span>
                <span className="text-2xl font-black tabular-nums mt-1">{card.count}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Sticker & Achievement Album */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-500">
              <Award className="w-4 h-4 text-amber-500" aria-hidden="true" />
              <h3>{t.stickerAlbumTitle}</h3>
            </div>
            <span className="text-xs font-extrabold text-slate-500 tabular-nums">
              {unlockedCount} / {STICKERS_CATALOG.length}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-2.5">
            {STICKERS_CATALOG.map((stk) => {
              const unlocked = stars >= stk.requiredStars;
              return (
                <div
                  key={stk.id}
                  className={`rounded-xl p-2 border flex flex-col items-center text-center ${
                    unlocked
                      ? 'bg-white border-amber-300 shadow-2xs'
                      : 'bg-slate-100 border-slate-200 opacity-50'
                  }`}
                >
                  <span className="text-2xl" aria-hidden="true">
                    {stk.icon}
                  </span>
                  <span className="text-[11px] font-bold text-slate-700 leading-tight mt-1">
                    {stk.name[lang]}
                  </span>
                  {!unlocked && (
                    <span className="text-[10px] font-black text-amber-700 mt-0.5">
                      ★ {stk.requiredStars}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (window.confirm(t.resetConfirm)) {
                onResetProgress();
              }
            }}
            className="min-h-[46px] px-4 rounded-2xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-extrabold flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{t.resetProgress}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              onClose();
            }}
            className="min-h-[48px] px-6 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-sm shadow-sm transition-colors"
          >
            {t.closeButton}
          </button>
        </div>
      </div>
    </dialog>
  );
};
