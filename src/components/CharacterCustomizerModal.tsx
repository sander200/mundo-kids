import React from 'react';
import { X, Check } from 'lucide-react';
import { CharacterType, ExplorerConfig, HatType, Language } from '../types/game';
import { soundEffects } from '../audio/soundEffects';

interface CharacterCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: ExplorerConfig;
  onChangeConfig: (newConfig: ExplorerConfig) => void;
  lang: Language;
}

export const CharacterCustomizerModal: React.FC<CharacterCustomizerModalProps> = ({
  isOpen,
  onClose,
  config,
  onChangeConfig,
  lang,
}) => {
  if (!isOpen) return null;

  const characters: {
    id: CharacterType;
    namePt: string;
    nameEs: string;
    nameEn: string;
    icon: string;
  }[] = [
    { id: 'kid', namePt: 'Leo Explorador', nameEs: 'Leo Explorador', nameEn: 'Leo Explorer', icon: '🧒' },
    { id: 'bear', namePt: 'Ursinho Bibi', nameEs: 'Osito Bibi', nameEn: 'Bibi Bear', icon: '🐻' },
    { id: 'bunny', namePt: 'Coelhinha Lili', nameEs: 'Conejita Lili', nameEn: 'Lili Bunny', icon: '🐰' },
    { id: 'robot', namePt: 'Robozinho Tito', nameEs: 'Robotito Tito', nameEn: 'Tito Robot', icon: '🤖' },
  ];

  const colors = [
    { namePt: 'Azul Céu', nameEs: 'Azul Cielo', nameEn: 'Sky Blue', hex: '#38bdf8' },
    { namePt: 'Amarelo Sol', nameEs: 'Amarillo Sol', nameEn: 'Sunny Yellow', hex: '#facc15' },
    { namePt: 'Rosa Morango', nameEs: 'Rosa Fresa', nameEn: 'Berry Pink', hex: '#f43f5e' },
    { namePt: 'Verde Folha', nameEs: 'Verde Hoja', nameEn: 'Leaf Green', hex: '#22c55e' },
    { namePt: 'Roxo Mágico', nameEs: 'Morado Dulce', nameEn: 'Magic Purple', hex: '#a855f7' },
    { namePt: 'Laranja Vivo', nameEs: 'Naranja Vivo', nameEn: 'Bright Orange', hex: '#f97316' },
  ];

  const hats: {
    id: HatType;
    labelPt: string;
    labelEs: string;
    labelEn: string;
    icon: string;
  }[] = [
    { id: 'propeller', labelPt: 'Hélice', labelEs: 'Hélice', labelEn: 'Propeller', icon: '🚁' },
    { id: 'crown', labelPt: 'Coroa', labelEs: 'Corona', labelEn: 'Crown', icon: '👑' },
    { id: 'safari', labelPt: 'Safári', labelEs: 'Safari', labelEn: 'Safari', icon: '🧭' },
    { id: 'party', labelPt: 'Festa', labelEs: 'Fiesta', labelEn: 'Party', icon: '🎉' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
      <div className="bg-white rounded-3xl border-4 border-amber-300 shadow-2xl max-w-md w-full p-5 sm:p-6 relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl sm:text-2xl font-black text-slate-800 mb-4">
          {lang === 'pt'
            ? 'Escolha seu Personagem'
            : lang === 'es'
              ? 'Elige tu Personaje'
              : 'Choose Your Character'}
        </h2>

        {/* 1. Character Species Picker */}
        <div className="mb-5">
          <label className="block text-xs font-extrabold text-slate-600 mb-2">
            {lang === 'pt'
              ? 'Quem você quer ser hoje?'
              : lang === 'es'
                ? '¿Quién quieres ser hoy?'
                : 'Who do you want to play as?'}
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {characters.map((ch) => {
              const isSelected = config.characterType === ch.id;
              const label =
                lang === 'pt' ? ch.namePt : lang === 'es' ? ch.nameEs : ch.nameEn;
              return (
                <button
                  key={ch.id}
                  onClick={() => {
                    soundEffects.playBoing();
                    onChangeConfig({ ...config, characterType: ch.id, name: label });
                  }}
                  className={`p-3 rounded-2xl flex items-center gap-2.5 border-2 transition-transform cursor-pointer ${
                    isSelected
                      ? 'border-amber-400 bg-amber-50 scale-[1.02] shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <span className="text-3xl">{ch.icon}</span>
                  <span className="text-sm font-black text-slate-800">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Outfit Color Picker */}
        <div className="mb-5">
          <label className="block text-xs font-extrabold text-slate-600 mb-2">
            {lang === 'pt'
              ? 'Cor da Roupa:'
              : lang === 'es'
                ? 'Color de Ropa:'
                : 'Outfit Color:'}
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {colors.map((c) => {
              const isSelected = config.outfitColor === c.hex;
              const label =
                lang === 'pt' ? c.namePt : lang === 'es' ? c.nameEs : c.nameEn;
              return (
                <button
                  key={c.hex}
                  onClick={() => {
                    soundEffects.playPop();
                    onChangeConfig({ ...config, outfitColor: c.hex });
                  }}
                  className={`p-2.5 rounded-2xl flex flex-col items-center gap-1 border-2 transition-transform cursor-pointer ${
                    isSelected
                      ? 'border-slate-800 scale-105 shadow-sm bg-amber-50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-full border-2 border-white shadow-inner flex items-center justify-center"
                    style={{ backgroundColor: c.hex }}
                  >
                    {isSelected && <Check className="w-4 h-4 text-white stroke-[3]" />}
                  </span>
                  <span className="text-xs font-bold text-slate-700 whitespace-nowrap">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Hat Selection */}
        <div className="mb-5">
          <label className="block text-xs font-extrabold text-slate-600 mb-2">
            {lang === 'pt' ? 'Chapéu Divertido:' : lang === 'es' ? 'Sombrero:' : 'Fun Hat:'}
          </label>
          <div className="grid grid-cols-4 gap-2">
            {hats.map((h) => {
              const isSelected = config.hatType === h.id;
              const label =
                lang === 'pt' ? h.labelPt : lang === 'es' ? h.labelEs : h.labelEn;
              return (
                <button
                  key={h.id}
                  onClick={() => {
                    soundEffects.playBoing();
                    onChangeConfig({ ...config, hatType: h.id });
                  }}
                  className={`p-2.5 rounded-2xl flex flex-col items-center gap-1 border-2 transition-transform cursor-pointer ${
                    isSelected
                      ? 'border-amber-400 bg-amber-100 scale-105 shadow-sm font-black'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <span className="text-2xl">{h.icon}</span>
                  <span className="text-xs font-bold text-slate-700 whitespace-nowrap">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Ready Button */}
        <button
          onClick={() => {
            soundEffects.playSuccess();
            onClose();
          }}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 active:scale-98 text-white font-black text-base shadow-lg border-2 border-white cursor-pointer transition-transform"
        >
          {lang === 'pt'
            ? 'Pronto para Brincar!'
            : lang === 'es'
              ? '¡Listo para Jugar!'
              : 'Ready to Play!'}
        </button>
      </div>
    </div>
  );
};
