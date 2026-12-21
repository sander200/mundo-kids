import React from 'react';
import { Volume2, Sparkles } from 'lucide-react';
import {
  ExplorerConfig,
  GameId,
  GameLevels,
  InputMode,
  Language,
  SensorySettings,
} from '../types/game';
import { TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';
import { ExplorerAvatar, GameHubIllustration } from './GameArt';

interface HomeHubProps {
  lang: Language;
  sensory: SensorySettings;
  inputMode: InputMode;
  explorer: ExplorerConfig;
  levels: GameLevels;
  onSelectGame: (gameId: GameId) => void;
  onOpenCustomizer: () => void;
}

interface GameCardStyle {
  id: GameId;
  cardBg: string;
  cardBorder: string;
  badgeBg: string;
  badgeText: string;
}

const GAME_CARDS: GameCardStyle[] = [
  {
    id: 'memory',
    cardBg: 'bg-amber-50/90 hover:bg-amber-50',
    cardBorder: 'border-amber-200 hover:border-amber-400',
    badgeBg: 'bg-amber-200/80',
    badgeText: 'text-amber-900',
  },
  {
    id: 'attention',
    cardBg: 'bg-sky-50/90 hover:bg-sky-50',
    cardBorder: 'border-sky-200 hover:border-sky-400',
    badgeBg: 'bg-sky-200/80',
    badgeText: 'text-sky-900',
  },
  {
    id: 'shapes',
    cardBg: 'bg-rose-50/90 hover:bg-rose-50',
    cardBorder: 'border-rose-200 hover:border-rose-400',
    badgeBg: 'bg-rose-200/80',
    badgeText: 'text-rose-900',
  },
  {
    id: 'maze',
    cardBg: 'bg-emerald-50/90 hover:bg-emerald-50',
    cardBorder: 'border-emerald-200 hover:border-emerald-400',
    badgeBg: 'bg-emerald-200/80',
    badgeText: 'text-emerald-900',
  },
  {
    id: 'letters',
    cardBg: 'bg-purple-50/90 hover:bg-purple-50',
    cardBorder: 'border-purple-200 hover:border-purple-400',
    badgeBg: 'bg-purple-200/80',
    badgeText: 'text-purple-900',
  },
  {
    id: 'counting',
    cardBg: 'bg-orange-50/90 hover:bg-orange-50',
    cardBorder: 'border-orange-200 hover:border-orange-400',
    badgeBg: 'bg-orange-200/80',
    badgeText: 'text-orange-900',
  },
];

export const HomeHub: React.FC<HomeHubProps> = ({
  lang,
  sensory,
  inputMode,
  explorer,
  levels,
  onSelectGame,
  onOpenCustomizer,
}) => {
  const t = TRANSLATIONS[lang];
  const isAdhd = sensory.profile === 'adhd';

  const speakCard = (gameId: GameId) => {
    soundEngine.speak(t.games[gameId].voiceIntro, lang);
  };

  return (
    <main className="flex-1 min-h-0 overflow-y-auto px-safe pb-safe">
      <div className="max-w-5xl mx-auto py-4 sm:py-6 flex flex-col gap-5">
        {/* Clean Friendly Greeting Header + Explorer Buddy Card */}
        <section className="flex flex-wrap items-center justify-between gap-3 bg-white/85 rounded-3xl border border-slate-200/80 px-4 py-3 sm:px-6 sm:py-4 shadow-xs">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onOpenCustomizer();
              }}
              className="rounded-2xl p-1 hover:bg-slate-100 transition-colors shrink-0 min-h-[56px] min-w-[56px] flex items-center justify-center"
              aria-label={t.customizeBuddy}
            >
              <ExplorerAvatar config={explorer} size={58} />
            </button>
            <div className="min-w-0">
              <h1 className="font-fredoka text-2xl sm:text-3xl font-bold text-slate-800 leading-tight">
                {t.hubChoose}
              </h1>
              <p className="text-sm font-bold text-slate-500 mt-0.5">
                {explorer.name} · {isAdhd ? t.modeAdhdShort : t.modeStandardShort}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              onOpenCustomizer();
            }}
            className="min-h-[48px] px-4 py-2 rounded-2xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 text-sky-900 font-extrabold text-sm flex items-center gap-2 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-sky-600" aria-hidden="true" />
            <span>{t.customizeBuddy}</span>
          </button>
        </section>

        {/* 6 Large Illustrated Activity Cards (Spacious, Calm, Voice-Spoken) */}
        <section
          aria-label={t.hubChoose}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
        >
          {GAME_CARDS.map((card, idx) => {
            const info = t.games[card.id];
            const lvl = levels[card.id] || 1;
            return (
              <div
                key={card.id}
                className={`toy-card relative border-2 ${
                  isAdhd ? 'bg-white border-slate-200 hover:border-sky-400' : `${card.cardBg} ${card.cardBorder}`
                } flex flex-col`}
              >
                {/* Main Launch Button */}
                <button
                  type="button"
                  data-tv-autofocus={idx === 0 ? 'true' : undefined}
                  onFocus={() => {
                    if (inputMode === 'tv') {
                      speakCard(card.id);
                    }
                  }}
                  onClick={() => {
                    soundEngine.playChime(idx);
                    onSelectGame(card.id);
                  }}
                  className="w-full flex-1 p-5 sm:p-6 flex flex-col items-center text-center gap-3 rounded-3xl focus:outline-none"
                >
                  <div className="w-full flex items-center justify-between">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                        isAdhd ? 'bg-slate-100 text-slate-700' : `${card.badgeBg} ${card.badgeText}`
                      }`}
                    >
                      {info.badge}
                    </span>
                    <span className="text-xs font-extrabold text-slate-500 tabular-nums">
                      {t.levelLabel} {lvl}
                    </span>
                  </div>

                  <div className="my-1 flex items-center justify-center">
                    <GameHubIllustration gameId={card.id} />
                  </div>

                  <div>
                    <h2 className="font-fredoka text-xl sm:text-2xl font-bold text-slate-800 leading-snug">
                      {info.title}
                    </h2>
                    <p className="text-sm font-bold text-slate-600 mt-1">
                      {info.shortDesc}
                    </p>
                  </div>
                </button>

                {/* Dedicated Listen Button on Card Corner (accessible 48px target, never overlaps text) */}
                <div className="px-4 pb-3 flex justify-end">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundEngine.playPop();
                      speakCard(card.id);
                    }}
                    aria-label={`${t.listenAgain}: ${info.title}`}
                    className="min-h-[44px] min-w-[44px] px-3 rounded-2xl bg-white/90 hover:bg-white border border-slate-200 text-slate-600 hover:text-sky-700 flex items-center gap-1.5 text-xs font-extrabold shadow-2xs transition-colors"
                  >
                    <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.listenAgain}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </section>

        {/* TV Remote Navigation Hint: Strictly ONLY visible in Android TV mode! */}
        {inputMode === 'tv' && (
          <div className="mt-1 text-center">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800 text-amber-300 text-sm font-extrabold shadow-sm">
              {t.tvNavHint}
            </span>
          </div>
        )}
      </div>
    </main>
  );
};
