import React from 'react';
import { Clock, Globe, ShieldCheck, Tv } from 'lucide-react';
import { Language } from '../types/game';
import { soundEffects } from '../audio/soundEffects';

export type ScreenTimeMinutes = 15 | 25 | 45 | 60;

interface TopParentBarProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  screenTimeLimit: ScreenTimeMinutes;
  remainingSeconds: number;
  onChangeScreenTime: (minutes: ScreenTimeMinutes) => void;
  onOpenParentModal: () => void;
  isTvMode: boolean;
}

export const TopParentBar: React.FC<TopParentBarProps> = ({
  lang,
  onChangeLang,
  screenTimeLimit,
  remainingSeconds,
  onChangeScreenTime,
  onOpenParentModal,
  isTvMode,
}) => {
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const languages: { id: Language; label: string; title: string }[] = [
    { id: 'es', label: '🇻🇪 ES (VE)', title: 'Español de Venezuela' },
    { id: 'pt', label: '🇧🇷 PT', title: 'Português (Brasil)' },
    { id: 'en', label: '🇺🇸 EN', title: 'English' },
  ];

  const timeOptions: { mins: ScreenTimeMinutes; label: string }[] = [
    { mins: 15, label: '15m' },
    { mins: 25, label: '25m' },
    { mins: 45, label: '45m' },
    { mins: 60, label: '1h' },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-slate-900/90 text-white border-b border-white/15 px-3 py-1.5 flex items-center justify-between gap-2 sm:gap-4 select-none">
      {/* Left: Parent Area Title & Full Report Button */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            soundEffects.playPop();
            onOpenParentModal();
          }}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 active:scale-95 text-xs font-extrabold text-amber-300 cursor-pointer transition-colors whitespace-nowrap"
          title={
            lang === 'pt'
              ? 'Abrir Relatório dos Pais'
              : lang === 'es'
                ? 'Abrir Panel de Padres'
                : 'Open Parent Report'
          }
        >
          <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            {lang === 'pt'
              ? 'Área dos Pais'
              : lang === 'es'
                ? 'Área de Padres'
                : 'Parents Area'}
          </span>
        </button>

        {/* Only shown on Android TV (never on phone or tablet) */}
        {isTvMode && (
          <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-sky-300 pl-2 border-l border-white/15 whitespace-nowrap">
            <Tv className="w-3.5 h-3.5 text-sky-400" />
            <span>
              {lang === 'pt'
                ? 'TV: Use as Setas ◀ ▶ ▲ ▼ e botão OK'
                : lang === 'es'
                  ? 'TV: Usa las Flechas ◀ ▶ ▲ ▼ y botón OK'
                  : 'TV: Use Arrows ◀ ▶ ▲ ▼ and OK'}
            </span>
          </div>
        )}
      </div>

      {/* Center: Screen Time Selector (15 min, 25 min, 45 min, 1 hr) */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
        <div className="hidden sm:flex items-center gap-1 text-xs font-bold text-slate-300 whitespace-nowrap shrink-0">
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          <span>
            {lang === 'pt'
              ? 'Tempo de Tela:'
              : lang === 'es'
                ? 'Tiempo de Pantalla:'
                : 'Screen Time:'}
          </span>
        </div>

        <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg border border-white/10 shrink-0">
          {timeOptions.map((opt) => {
            const active = screenTimeLimit === opt.mins;
            return (
              <button
                key={opt.mins}
                type="button"
                onClick={() => {
                  soundEffects.playPop();
                  onChangeScreenTime(opt.mins);
                }}
                className={`px-2 py-0.5 rounded-md text-[11px] sm:text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Live Remaining Countdown */}
        <span
          className={`text-xs font-mono font-bold tabular-nums px-1.5 py-0.5 rounded bg-slate-800/90 border border-white/10 whitespace-nowrap shrink-0 ${
            remainingSeconds <= 60 ? 'text-rose-400' : 'text-emerald-300'
          }`}
          title={
            lang === 'pt'
              ? 'Tempo restante'
              : lang === 'es'
                ? 'Tiempo restante'
                : 'Remaining time'
          }
        >
          {formatTime(remainingSeconds)}
        </span>
      </div>

      {/* Right: Language Switcher (PT-BR, ES, EN) */}
      <div className="flex items-center gap-1.5 shrink-0">
        <Globe className="hidden md:block w-3.5 h-3.5 text-sky-400 shrink-0" />
        <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg border border-white/10">
          {languages.map((l) => {
            const active = lang === l.id;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  soundEffects.playPop();
                  onChangeLang(l.id);
                }}
                title={l.title}
                className={`px-2 py-0.5 rounded-md text-[11px] sm:text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-sky-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {l.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
