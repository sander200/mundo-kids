import React, { useEffect, useState, useCallback } from 'react';
import { Play, Volume2 } from 'lucide-react';
import { Language } from '../types/game';
import { TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';

interface IntroSplashProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onFinish: () => void;
}

export const IntroSplash: React.FC<IntroSplashProps> = ({
  lang,
  onChangeLang,
  onFinish,
}) => {
  const [exiting, setExiting] = useState(false);
  const [imgError, setImgError] = useState(false);
  const t = TRANSLATIONS[lang];

  const handleStart = useCallback(() => {
    if (exiting) return;
    setExiting(true);
    soundEngine.playIntroJingle();
    window.setTimeout(() => {
      onFinish();
    }, 1550);
  }, [exiting, onFinish]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') {
        const active = document.activeElement as HTMLElement | null;
        if (active && active.dataset.langBtn === 'true') return;
        e.preventDefault();
        handleStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStart]);

  const langOptions: Array<{ id: Language; flag: string; label: string }> = [
    { id: 'es-VE', flag: '🇻🇪', label: 'ES' },
    { id: 'pt-BR', flag: '🇧🇷', label: 'PT' },
    { id: 'en-US', flag: '🇺🇸', label: 'EN' },
  ];

  return (
    <main
      className={`min-h-dvh w-full flex flex-col items-center justify-center px-safe pt-safe pb-safe transition-opacity duration-500 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 28%, #eef7ff 0%, #f7f4ec 62%, #f1ede2 100%)',
      }}
    >
      {/* Clean discrete language quick-pills on intro */}
      <div className="mb-5 flex items-center gap-2 bg-white/85 border border-slate-200/80 rounded-full p-1.5 shadow-sm">
        {langOptions.map((opt) => {
          const active = lang === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              data-lang-btn="true"
              onClick={() => {
                soundEngine.playPop();
                onChangeLang(opt.id);
              }}
              className={`min-h-[44px] min-w-[64px] px-3.5 rounded-full text-sm font-extrabold flex items-center justify-center gap-1.5 transition-colors ${
                active
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
              aria-pressed={active}
            >
              <span aria-hidden="true">{opt.flag}</span>
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sanderverse Logo Card */}
      <div className="w-full max-w-lg flex flex-col items-center text-center px-2">
        <div className="anim-float w-full rounded-[2rem] overflow-hidden border-4 border-white shadow-xl bg-slate-950 aspect-[16/9] flex items-center justify-center">
          {!imgError ? (
            <img
              src="/assets/aistudio/logo_banner_261b7a7d.jpg"
              alt="Sanderverse Mundo Kids"
              onError={() => setImgError(true)}
              className="w-full h-full object-contain"
            />
          ) : (
            <span className="font-fredoka text-4xl sm:text-5xl font-bold text-amber-400 tracking-wide">
              SANDERVERSE
            </span>
          )}
        </div>

        <h1 className="mt-6 font-fredoka text-4xl sm:text-5xl font-bold text-slate-800 tracking-tight">
          {t.appName}
        </h1>
        <p className="mt-2 text-base sm:text-lg font-bold text-slate-600 max-w-md">
          {t.splashSubtitle}
        </p>

        {/* Big inviting Start Button (Touch / Mouse / TV OK) */}
        <button
          type="button"
          autoFocus
          data-tv-autofocus="true"
          onClick={handleStart}
          className="mt-7 min-h-[60px] px-9 py-4 rounded-3xl bg-amber-400 hover:bg-amber-300 active:translate-y-0.5 text-slate-900 font-fredoka font-bold text-xl sm:text-2xl border-b-4 border-amber-500 shadow-lg flex items-center gap-3 transition-all"
        >
          {exiting ? (
            <Volume2 className="w-7 h-7 text-slate-900" aria-hidden="true" />
          ) : (
            <Play className="w-7 h-7 fill-slate-900 text-slate-900" aria-hidden="true" />
          )}
          <span>{exiting ? t.splashEntering : t.splashStart}</span>
        </button>
      </div>
    </main>
  );
};
