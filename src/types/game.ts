export type GameMode = 'free_explore' | 'shapes_colors' | 'counting' | 'letters';

export type Language = 'pt' | 'es' | 'en';

export type CharacterType = 'kid' | 'bear' | 'bunny' | 'robot';

export type HatType = 'propeller' | 'crown' | 'safari' | 'party';

export interface ExplorerConfig {
  name: string;
  characterType: CharacterType;
  outfitColor: string;
  hatType: HatType;
}

export interface ShapeItem {
  id: string;
  shape: 'cube' | 'sphere' | 'cylinder' | 'pyramid' | 'star';
  colorName: string;
  colorHex: number;
  labelPt: string;
  labelEs: string;
  labelEn: string;
}

export interface TaskState {
  type: 'explore' | 'shape' | 'count' | 'letter';
  promptPt: string;
  promptEs: string;
  promptEn: string;
  targetId?: string;
  targetCount?: number;
  currentCount?: number;
  completed?: boolean;
  roundId?: number;
}

export type LetterStage = 'vowels' | 'consonants_1' | 'consonants_2';

export type AnimalMascotType =
  | 'bee'
  | 'elephant'
  | 'iguana'
  | 'bear'
  | 'unicorn'
  | 'monkey'
  | 'duck'
  | 'frog'
  | 'lion'
  | 'tiger'
  | 'cat'
  | 'bunny'
  | 'cow'
  | 'seal'
  | 'dolphin';

export interface LetterOption {
  char: string;
  stage: LetterStage;
  animalType: AnimalMascotType;
  icon: string;
  wordPt: string;
  wordEs: string;
  wordEn: string;
  colorHex: number;
  bg: string;
}

export interface Sticker {
  id: string;
  namePt: string;
  nameEs: string;
  nameEn: string;
  icon: string;
  unlocked: boolean;
  requiredStars: number;
}

