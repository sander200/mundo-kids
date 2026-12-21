import { PersistedState } from '../types/game';

const STORAGE_KEY = 'mundo_kids_sanderverse_v2';

export const DEFAULT_STATE: PersistedState = {
  lang: 'es-VE',
  sensory: {
    profile: 'standard',
    musicEnabled: false,
    sfxEnabled: true,
    voiceEnabled: true,
    reducedMotion: false,
  },
  screenTimeLimit: 25,
  stars: 0,
  stats: {
    memory: 0,
    attention: 0,
    shapes: 0,
    maze: 0,
    letters: 0,
    counting: 0,
    playMinutes: 0,
  },
  levels: {
    memory: 1,
    attention: 1,
    shapes: 1,
    maze: 1,
    letters: 1,
    counting: 1,
  },
  explorer: {
    name: 'Leo',
    characterType: 'kid',
    outfitColor: '#38bdf8',
    hatType: 'propeller',
  },
};

export function loadPersistedState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Respect OS prefers-reduced-motion on first visit
      const prefersReduced =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      return {
        ...DEFAULT_STATE,
        sensory: {
          ...DEFAULT_STATE.sensory,
          reducedMotion: prefersReduced,
        },
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      lang:
        parsed.lang === 'es-VE' || parsed.lang === 'pt-BR' || parsed.lang === 'en-US'
          ? parsed.lang
          : DEFAULT_STATE.lang,
      sensory: {
        ...DEFAULT_STATE.sensory,
        ...(parsed.sensory || {}),
      },
      screenTimeLimit:
        parsed.screenTimeLimit === 15 ||
        parsed.screenTimeLimit === 25 ||
        parsed.screenTimeLimit === 45 ||
        parsed.screenTimeLimit === 60
          ? parsed.screenTimeLimit
          : DEFAULT_STATE.screenTimeLimit,
      stars: typeof parsed.stars === 'number' && parsed.stars >= 0 ? parsed.stars : 0,
      stats: {
        ...DEFAULT_STATE.stats,
        ...(parsed.stats || {}),
      },
      levels: {
        ...DEFAULT_STATE.levels,
        ...(parsed.levels || {}),
      },
      explorer: {
        ...DEFAULT_STATE.explorer,
        ...(parsed.explorer || {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function savePersistedState(state: PersistedState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/private-mode storage errors
  }
}
