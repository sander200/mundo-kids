import React, { useEffect, useState } from 'react';
import { Play, Volume2 } from 'lucide-react';
import { Language } from '../types/game';
import { soundEffects } from '../audio/soundEffects';

interface IntroSplashProps {
  lang: Language;
  onFinish: () => void;
}

export const IntroSplash: React.FC<IntroSplashProps> = ({ lang, onFinish }) => {
  const [startedAudio, setStartedAudio] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleStart = () => {
    if (exiting) return;
    setStartedAudio(true);
    soundEffects.playIntroJingle();
    setExiting(true);
    setTimeout(() => {
      onFinish();
    }, 1850);
  };

  // Try playing intro jingle gently on mount, and support Android TV OK / Enter / Space key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['Enter', 'Space', 'NumpadEnter'].includes(e.code) || e.key === 'Enter') {
        e.preventDefault();
        handleStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      onClick={handleStart}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 px-4 select-none cursor-pointer transition-opacity duration-500 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle radial glow behind the Sanderverse logo */}
      <div
        className="absolute w-[min(640px,90vw)] h-[min(420px,65vh)] rounded-full opacity-35 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.55) 0%, rgba(245,158,11,0.35) 50%, rgba(15,23,42,0) 75%)',
        }}
      />

      {/* Logo Frame */}
      <div
        className={`relative z-10 max-w-xl w-full flex flex-col items-center transition-transform duration-700 ${
          exiting ? 'scale-105' : 'scale-100 animate-float'
        }`}
      >
        <div className="w-full rounded-3xl overflow-hidden border-4 border-amber-400/80 shadow-2xl bg-black flex items-center justify-center aspect-video">
          {!imgError ? (
            <img
              src="/assets/aistudio/logo_banner_261b7a7d.jpg"
              alt="Sanderverse Studio Logo"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <span className="text-4xl sm:text-5xl font-black tracking-wider text-amber-400">
                SANDERVERSE
              </span>
            </div>
          )}
        </div>

        {/* Mundo Kids Title */}
        <div className="mt-5 text-center">
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight font-fredoka">
            MUNDO KIDS 3D
          </h1>
          <p className="mt-1.5 text-sm sm:text-base font-bold text-sky-300">
            {lang === 'pt'
              ? 'Aventura Educativa para Crianças de 4 a 6 Anos'
              : lang === 'es'
                ? 'Aventura Educativa para Niños de 4 a 6 Años'
                : 'Educational 3D Adventure for Ages 4 to 6'}
          </p>
        </div>

        {/* Start Button (Touch / Click / Android TV OK) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleStart();
          }}
          autoFocus
          className="mt-7 px-8 py-4 rounded-3xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 active:scale-95 text-slate-950 font-black text-lg sm:text-xl shadow-2xl border-4 border-white flex items-center gap-3 cursor-pointer transition-transform focus:outline-none focus:ring-4 focus:ring-sky-400"
        >
          {startedAudio ? (
            <Volume2 className="w-7 h-7 text-slate-950 animate-bounce" />
          ) : (
            <Play className="w-7 h-7 fill-slate-950 text-slate-950" />
          )}
          <span className="whitespace-nowrap">
            {startedAudio
              ? lang === 'pt'
                ? 'Entrando no Mundo...'
                : lang === 'es'
                  ? 'Entrando al Mundo...'
                  : 'Entering World...'
              : lang === 'pt'
                ? 'Começar a Brincar!'
                : lang === 'es'
                  ? '¡Empezar a Jugar!'
                  : 'Start Playing!'}
          </span>
        </button>
      </div>
    </div>
  );
};
