export type Language = 'es-VE' | 'pt-BR' | 'en-US';

export type ScreenView = 'splash' | 'hub' | 'game';

export type GameId =
  | 'memory'
  | 'attention'
  | 'shapes'
  | 'maze'
  | 'letters'
  | 'counting';

export type SensoryProfile = 'adhd' | 'standard';

export type InputMode = 'touch' | 'mouse' | 'tv';

export type ScreenTimeMinutes = 15 | 25 | 45 | 60;

export type CharacterType = 'kid' | 'bear' | 'bunny' | 'robot';

export type HatType = 'propeller' | 'crown' | 'safari' | 'party';

export interface ExplorerConfig {
  name: string;
  characterType: CharacterType;
  outfitColor: string;
  hatType: HatType;
}

export interface SensorySettings {
  profile: SensoryProfile;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  reducedMotion: boolean;
}

export interface GameStats {
  memory: number;
  attention: number;
  shapes: number;
  maze: number;
  letters: number;
  counting: number;
  playMinutes: number;
}

export interface GameLevels {
  memory: number;
  attention: number;
  shapes: number;
  maze: number;
  letters: number;
  counting: number;
}

export interface Sticker {
  id: string;
  name: Record<Language, string>;
  icon: string;
  requiredStars: number;
}

export interface PersistedState {
  lang: Language;
  sensory: SensorySettings;
  screenTimeLimit: ScreenTimeMinutes;
  stars: number;
  stats: GameStats;
  levels: GameLevels;
  explorer: ExplorerConfig;
}

export interface GameModuleProps {
  lang: Language;
  sensory: SensorySettings;
  inputMode: InputMode;
  explorer: ExplorerConfig;
  level: number;
  hintTrigger: number;
  repeatTrigger: number;
  skipTrigger: number;
  onUpdatePrompt: (promptText: string, subLabel?: string) => void;
  onUpdateProgress: (current: number, total: number) => void;
  onRoundSuccess: (earnedStars?: number) => void;
  onSessionComplete: (nextLevel: number) => void;
}
