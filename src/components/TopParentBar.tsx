import React from 'react';
import {
  Clock,
  Music,
  Volume2,
  VolumeX,
  SlidersHorizontal,
  Sparkles,
  Focus,
  Star,
} from 'lucide-react';
import {
  Language,
  ScreenTimeMinutes,
  SensorySettings,
} from '../types/game';
import { TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';

interface TopParentBarProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  sensory: SensorySettings;
  onToggleProfile: () => void;
  onToggleMusic: () => void;
  onToggleVoice: () => void;
  screenTimeLimit: ScreenTimeMinutes;
  remainingSeconds: number;
  onChangeScreenTime: (mins: ScreenTimeMinutes) => void;
  stars: number;
  onOpenParentModal: () => void;
}

const TIME_PRESETS: ScreenTimeMinutes[] = [15, 25, 45, 60];

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const TopParentBar: React.FC<TopParentBarProps> = ({
  lang,
  onChangeLang,
  sensory,
  onToggleProfile,
  onToggleMusic,
  onToggleVoice,
  screenTimeLimit,
  remainingSeconds,
  onChangeScreenTime,
  stars,
  onOpenParentModal,
}) => {
  const t = TRANSLATIONS[lang];
  const isAdhd = sensory.profile === 'adhd';

  const langItems: Array<{ id: Language; flag: string; short: string }> = [
    { id: 'es-VE', flag: '🇻🇪', short: 'ES' },
    { id: 'pt-BR', flag: '🇧🇷', short: 'PT' },
    { id: 'en-US', flag: '🇺🇸', short: 'EN' },
  ];

  return (
    <header className="w-full shrink-0 bg-white/90 backdrop-blur-md border-b border-slate-200/80 pt-safe px-safe z-30">
      <div className="max-w-6xl mx-auto py-1.5 flex flex-wrap items-center justify-between gap-2">
        {/* Left: Language Selector + Mode Quick Toggle */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div
            role="group"
            aria-label="Language"
            className="flex items-center bg-slate-100 rounded-2xl p-0.5 border border-slate-200/80"
          >
            {langItems.map((item) => {
              const active = lang === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    onChangeLang(item.id);
                  }}
                  className={`min-h-[40px] sm:min-h-[42px] px-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1 transition-colors ${
                    active
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white/70'
                  }`}
                  aria-pressed={active}
                >
                  <span aria-hidden="true">{item.flag}</span>
                  <span>{item.short}</span>
                </button>
              );
            })}
          </div>

          {/* ADHD Focus vs Adventure Standard quick toggle */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              onToggleProfile();
            }}
            className={`min-h-[40px] sm:min-h-[42px] px-3 rounded-2xl text-xs font-extrabold border flex items-center gap-1.5 transition-colors ${
              isAdhd
                ? 'bg-teal-50 border-teal-300 text-teal-800 hover:bg-teal-100'
                : 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
            }`}
            title={isAdhd ? t.modeAdhdTitle : t.modeStandardTitle}
          >
            {isAdhd ? (
              <Focus className="w-4 h-4 text-teal-600 shrink-0" aria-hidden="true" />
            ) : (
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden xs:inline sm:inline">
              {isAdhd ? t.modeAdhdShort : t.modeStandardShort}
            </span>
          </button>
        </div>

        {/* Right: Screen Time, Quick Sensory Audio, Stars & Parent Hub */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Screen Time Quick Presets (15m, 25m, 45m, 1h) on md+ + live countdown */}
          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200/80 rounded-2xl px-2 py-0.5">
            <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            <span className="text-xs font-black text-slate-700 tabular-nums min-w-[42px]">
              {formatClock(remainingSeconds)}
            </span>
            <div className="hidden lg:flex items-center gap-0.5 ml-1">
              {TIME_PRESETS.map((mins) => {
                const active = screenTimeLimit === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      onChangeScreenTime(mins);
                    }}
                    className={`min-h-[34px] px-2 rounded-xl text-[11px] font-extrabold transition-colors ${
                      active
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-600 hover:bg-white'
                    }`}
                  >
                    {mins === 60 ? '1h' : `${mins}m`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Music Toggle */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              onToggleMusic();
            }}
            aria-label={t.musicToggle}
            aria-pressed={sensory.musicEnabled}
            title={t.musicToggle}
            className={`min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:min-w-[42px] rounded-2xl border flex items-center justify-center transition-colors ${
              sensory.musicEnabled
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600'
            }`}
          >
            <Music className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Quick Voice Toggle */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              onToggleVoice();
            }}
            aria-label={t.voiceToggle}
            aria-pressed={sensory.voiceEnabled}
            title={t.voiceToggle}
            className={`min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:min-w-[42px] rounded-2xl border flex items-center justify-center transition-colors ${
              sensory.voiceEnabled
                ? 'bg-sky-50 border-sky-300 text-sky-700'
                : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600'
            }`}
          >
            {sensory.voiceEnabled ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {/* Total Stars Pill */}
          <div
            className="min-h-[40px] sm:min-h-[42px] px-2.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-1"
            aria-label={`${stars} ${t.starsLabel}`}
          >
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-black text-amber-900 tabular-nums">
              {stars}
            </span>
          </div>

          {/* Parent Dashboard & Settings Button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              onOpenParentModal();
            }}
            className="min-h-[40px] sm:min-h-[42px] px-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.parentArea}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
