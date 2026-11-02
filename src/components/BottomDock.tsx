import React, { useState } from 'react';
import {
  Compass,
  Shapes,
  Hash,
  BookOpen,
  Palette,
  Volume2,
  VolumeX,
  Music,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { CharacterType, ExplorerConfig, GameMode, Language } from '../types/game';
import { soundEffects } from '../audio/soundEffects';

interface BottomDockProps {
  currentMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  explorerConfig: ExplorerConfig;
  onQuickSwitchCharacter: (charType: CharacterType) => void;
  lang: Language;
  onOpenCharacterModal: () => void;
  isTvMode?: boolean;
  tvModeFocusIndex?: number | null;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  currentMode,
  onSelectMode,
  explorerConfig,
  onQuickSwitchCharacter,
  lang,
  onOpenCharacterModal,
  isTvMode = false,
  tvModeFocusIndex = null,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isMusicOn, setIsMusicOn] = useState(false);

  const handleToggleSound = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundEffects.setMuted(next);
  };

  const handleToggleMusic = () => {
    const next = !isMusicOn;
    setIsMusicOn(next);
    soundEffects.toggleMusic(next);
  };

  const modes: {
    id: GameMode;
    labelPt: string;
    labelEs: string;
    labelEn: string;
    icon: React.ReactNode;
    color: string;
  }[] = [
    {
      id: 'free_explore',
      labelPt: 'Parque',
      labelEs: 'Explorar',
      labelEn: 'Explore',
      icon: <Compass className="w-4 h-4 sm:w-5 sm:h-5" />,
      color: 'from-emerald-400 to-teal-500',
    },
    {
      id: 'shapes_colors',
      labelPt: 'Formas',
      labelEs: 'Formas',
      labelEn: 'Shapes',
      icon: <Shapes className="w-4 h-4 sm:w-5 sm:h-5" />,
      color: 'from-blue-400 to-indigo-500',
    },
    {
      id: 'counting',
      labelPt: 'Contar',
      labelEs: 'Contar',
      labelEn: 'Count',
      icon: <Hash className="w-4 h-4 sm:w-5 sm:h-5" />,
      color: 'from-amber-400 to-orange-500',
    },
    {
      id: 'letters',
      labelPt: 'Vogais',
      labelEs: 'Vocales',
      labelEn: 'Letters',
      icon: <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />,
      color: 'from-purple-400 to-pink-500',
    },
  ];

  const characters: { id: CharacterType; icon: string; name: string }[] = [
    { id: 'kid', icon: '🧒', name: 'Leo' },
    { id: 'bear', icon: '🐻', name: 'Bibi' },
    { id: 'bunny', icon: '🐰', name: 'Lili' },
    { id: 'robot', icon: '🤖', name: 'Tito' },
  ];

  return (
    <div
      className="fixed z-30 transition-transform duration-200 ease-out"
      style={{
        bottom: '10px',
        left: '50%',
        transform: `translateX(-50%) translateY(${collapsed ? 'calc(100% - 30px)' : '0'})`,
        maxWidth: 'min(920px, 96vw)',
        width: 'max-content',
      }}
    >
      {/* Collapse / Expand Tab */}
      <div className="flex justify-center -mb-2 relative z-10">
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="bg-white/95 text-slate-700 hover:text-slate-900 border-2 border-slate-300 rounded-full px-3.5 py-0.5 text-[11px] font-black shadow-md flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
          aria-label={collapsed ? 'Mostrar controles' : 'Ocultar controles'}
        >
          {collapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-amber-500" />
              <span>
                {lang === 'pt' ? 'Mostrar Menu' : lang === 'es' ? 'Mostrar Barra' : 'Show Menu'}
              </span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              <span>{lang === 'pt' ? 'Esconder' : lang === 'es' ? 'Ocultar' : 'Hide'}</span>
            </>
          )}
        </button>
      </div>

      {/* Main Dock Container */}
      <div className="bg-white/95 border-3 sm:border-4 border-amber-300 rounded-2xl sm:rounded-3xl shadow-2xl p-1.5 sm:p-2 flex items-center justify-between sm:justify-center gap-1 sm:gap-2 max-w-[96vw] overflow-x-auto no-scrollbar">
        {/* 1. Activity Mode Buttons */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {modes.map((m, idx) => {
            const active = currentMode === m.id;
            const tvFocused = isTvMode && tvModeFocusIndex === idx;
            const label =
              lang === 'es' ? m.labelEs : lang === 'pt' ? m.labelPt : m.labelEn;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  soundEffects.playBoing();
                  onSelectMode(m.id);
                }}
                className={`flex items-center gap-1 px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm cursor-pointer transition-transform duration-150 active:scale-95 border-2 whitespace-nowrap shrink-0 min-h-[38px] sm:min-h-[44px] ${
                  active
                    ? `bg-gradient-to-r ${m.color} text-white border-white shadow-md scale-105`
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                } ${tvFocused ? 'ring-4 ring-sky-400 scale-105' : ''}`}
              >
                {m.icon}
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="w-px h-6 sm:h-7 bg-slate-300 mx-0.5 shrink-0" />

        {/* 2. Instant Character Switcher (Icons on mobile, full names on tablet/desktop) */}
        <div className="flex items-center gap-0.5 sm:gap-1 bg-amber-50/90 p-0.5 sm:p-1 rounded-xl sm:rounded-2xl border border-amber-200 shrink-0">
          {characters.map((ch) => {
            const isSelected = explorerConfig.characterType === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  soundEffects.playBoing();
                  onQuickSwitchCharacter(ch.id);
                }}
                className={`p-1 sm:px-2 sm:py-1.5 rounded-lg sm:rounded-xl flex items-center gap-1 text-xs font-black cursor-pointer transition-transform active:scale-95 whitespace-nowrap shrink-0 min-h-[36px] ${
                  isSelected
                    ? 'bg-amber-400 text-amber-950 shadow-sm scale-105'
                    : 'text-slate-600 hover:bg-amber-100/70'
                }`}
                title={ch.name}
              >
                <span className="text-base sm:text-lg leading-none">{ch.icon}</span>
                <span className="hidden sm:inline text-xs">{ch.name}</span>
              </button>
            );
          })}
        </div>

        <div className="w-px h-6 sm:h-7 bg-slate-300 mx-0.5 shrink-0" />

        {/* 3. Dress-up & Audio Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEffects.playPop();
              onOpenCharacterModal();
            }}
            className="p-1.5 sm:px-2.5 sm:py-2 rounded-xl sm:rounded-2xl bg-amber-100 hover:bg-amber-200 active:scale-95 text-amber-900 font-black text-xs flex items-center gap-1 border border-amber-300 cursor-pointer whitespace-nowrap shrink-0 min-h-[38px] sm:min-h-[44px]"
            title={
              lang === 'es'
                ? 'Personalizar Personaje'
                : lang === 'pt'
                  ? 'Personalizar Personagem'
                  : 'Customize Character'
            }
          >
            <Palette className="w-4 h-4 text-amber-600" />
            <span className="hidden md:inline">
              {lang === 'es' ? 'Ropa' : lang === 'pt' ? 'Roupa' : 'Style'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleToggleMusic}
            className={`p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl border active:scale-95 cursor-pointer shrink-0 min-h-[38px] min-w-[38px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center ${
              isMusicOn
                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}
            title={lang === 'es' ? 'Música suave' : 'Música'}
            aria-label="Música"
          >
            <Music className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            className={`p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl border active:scale-95 cursor-pointer shrink-0 min-h-[38px] min-w-[38px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center ${
              !isMuted
                ? 'bg-sky-100 text-sky-800 border-sky-300'
                : 'bg-rose-100 text-rose-800 border-rose-300'
            }`}
            title={isMuted ? 'Activar sonido' : 'Silenciar sonido'}
            aria-label="Sonido"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
