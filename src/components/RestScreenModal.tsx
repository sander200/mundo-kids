import React from 'react';
import { Moon, Droplets, Clock } from 'lucide-react';
import { Language, ScreenTimeMinutes } from '../types/game';
import { TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';

interface RestScreenModalProps {
  lang: Language;
  onRenewTime: (mins: ScreenTimeMinutes) => void;
}

const RENEW_OPTIONS: ScreenTimeMinutes[] = [15, 25, 45, 60];

export const RestScreenModal: React.FC<RestScreenModalProps> = ({
  lang,
  onRenewTime,
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rest-screen-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-md"
    >
      <div className="bg-[#f7f4ec] border-4 border-sky-200 rounded-[2.25rem] max-w-md w-full p-6 sm:p-8 text-center shadow-2xl">
        <div className="w-20 h-20 mx-auto rounded-full bg-sky-100 border-4 border-white shadow-sm flex items-center justify-center text-sky-600 mb-4">
          <Moon className="w-10 h-10" aria-hidden="true" />
        </div>

        <h2
          id="rest-screen-title"
          className="font-fredoka text-2xl sm:text-3xl font-bold text-slate-800"
        >
          {t.restTitle}
        </h2>

        <p className="mt-3 text-base font-bold text-slate-600 leading-relaxed">
          {t.restMessage}
        </p>

        <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-sm font-extrabold">
          <Droplets className="w-4 h-4 text-sky-500" aria-hidden="true" />
          <span>💧 🧘 🌿</span>
        </div>

        {/* Simple Parent Unlock to Renew Time */}
        <div className="mt-6 pt-5 border-t border-slate-200">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2 flex items-center justify-center gap-1.5">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.restParentPrompt}</span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {RENEW_OPTIONS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => {
                  soundEngine.playSuccess();
                  onRenewTime(mins);
                }}
                className="min-h-[48px] rounded-2xl bg-white hover:bg-sky-50 border-2 border-slate-200 hover:border-sky-400 text-slate-800 font-black text-sm shadow-2xs transition-colors"
              >
                +{mins === 60 ? '1 hr' : `${mins}m`}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] font-semibold text-slate-400">
            {t.restHoldHint}
          </p>
        </div>
      </div>
    </div>
  );
};
