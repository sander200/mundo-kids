import React from 'react';
import {
  ArrowLeft,
  Volume2,
  Lightbulb,
  SkipForward,
  Star,
} from 'lucide-react';
import { Language } from '../types/game';
import { TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';

interface GameHUDProps {
  lang: Language;
  gameTitle: string;
  level: number;
  promptText: string;
  subLabel?: string;
  stepCurrent: number;
  stepTotal: number;
  onBack: () => void;
  onRepeatAudio: () => void;
  onHint: () => void;
  onSkip: () => void;
}

/**
 * Clean, single-focus activity header bar.
 * Sits cleanly ABOVE the game stage in a flex column — NEVER overlaps game figures or boards.
 */
export const GameHUD: React.FC<GameHUDProps> = ({
  lang,
  gameTitle,
  level,
  promptText,
  subLabel,
  stepCurrent,
  stepTotal,
  onBack,
  onRepeatAudio,
  onHint,
  onSkip,
}) => {
  const t = TRANSLATIONS[lang];
  const safeTotal = Math.max(1, Math.min(8, stepTotal));

  return (
    <section
      aria-label={gameTitle}
      className="w-full shrink-0 px-safe pt-2.5 pb-1.5 z-20"
    >
      <div className="max-w-5xl mx-auto flex flex-col gap-2">
        {/* Row 1: Discrete Back Button | Progress Stars | Hint & Skip */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onBack();
              }}
              className="min-h-[44px] sm:min-h-[46px] px-2.5 sm:px-3.5 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm flex items-center gap-1 sm:gap-1.5 shadow-2xs transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.backToMap}</span>
            </button>

            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white/80 border border-slate-200 text-xs font-extrabold text-slate-600">
              <span>{gameTitle}</span>
              <span className="text-slate-300">•</span>
              <span className="text-sky-700">
                {t.levelLabel} {level}
              </span>
              {subLabel && (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500">{subLabel}</span>
                </>
              )}
            </span>
          </div>

          {/* Visual Round Step Progress Bar with Stars */}
          <div
            role="progressbar"
            aria-valuenow={stepCurrent}
            aria-valuemin={0}
            aria-valuemax={safeTotal}
            aria-label={`${stepCurrent} / ${safeTotal}`}
            className="flex items-center gap-1 sm:gap-1.5 bg-white/95 border border-slate-200 rounded-full px-2.5 sm:px-3 py-1.5 shadow-2xs"
          >
            {Array.from({ length: safeTotal }).map((_, idx) => {
              const filled = idx < stepCurrent;
              return (
                <Star
                  key={idx}
                  className={`w-4 h-4 sm:w-6 sm:h-6 transition-transform duration-300 ${
                    filled
                      ? 'fill-amber-400 text-amber-500 scale-110'
                      : 'fill-slate-100 text-slate-300'
                  }`}
                  aria-hidden="true"
                />
              );
            })}
          </div>

          {/* Hint + Optional Skip */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playHintSparkle();
                onHint();
              }}
              className="min-h-[44px] sm:min-h-[46px] px-2.5 sm:px-3.5 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-950 font-extrabold text-xs sm:text-sm flex items-center gap-1 sm:gap-1.5 shadow-2xs transition-colors"
            >
              <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              <span>{t.hintButton}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onSkip();
              }}
              aria-label={t.skipButton}
              title={t.skipButton}
              className="min-h-[44px] min-w-[44px] sm:min-h-[46px] sm:min-w-[46px] px-2.5 sm:px-3 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-600 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1 shadow-2xs transition-colors"
            >
              <SkipForward className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">{t.skipButton}</span>
            </button>
          </div>
        </div>

        {/* Row 2: Single Clear Instruction + Large Accessible Audio Repeat Button */}
        <div className="bg-white rounded-3xl border-2 border-sky-200/90 px-3.5 py-2.5 sm:px-5 sm:py-3 shadow-xs flex items-center justify-between gap-3">
          <p
            aria-live="polite"
            className="font-fredoka text-base sm:text-xl font-bold text-slate-800 leading-snug"
          >
            {promptText}
          </p>

          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              onRepeatAudio();
            }}
            aria-label={t.listenAgain}
            className="shrink-0 min-h-[48px] min-w-[48px] px-3.5 sm:px-4 rounded-2xl bg-sky-600 hover:bg-sky-500 active:translate-y-0.5 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
          >
            <Volume2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t.listenAgain}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
