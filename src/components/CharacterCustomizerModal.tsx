import React, { useEffect, useRef } from 'react';
import { X, Check } from 'lucide-react';
import { CharacterType, ExplorerConfig, HatType, Language } from '../types/game';
import { TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';
import { ExplorerAvatar } from './GameArt';

interface CharacterCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: ExplorerConfig;
  onChangeConfig: (next: ExplorerConfig) => void;
  lang: Language;
}

const CHARACTERS: Array<{
  id: CharacterType;
  icon: string;
  names: Record<Language, string>;
}> = [
  { id: 'kid', icon: '🧒', names: { 'es-VE': 'Leo', 'pt-BR': 'Leo', 'en-US': 'Leo' } },
  { id: 'bear', icon: '🐻', names: { 'es-VE': 'Bibi', 'pt-BR': 'Bibi', 'en-US': 'Bibi' } },
  { id: 'bunny', icon: '🐰', names: { 'es-VE': 'Lili', 'pt-BR': 'Lili', 'en-US': 'Lili' } },
  { id: 'robot', icon: '🤖', names: { 'es-VE': 'Tito', 'pt-BR': 'Tito', 'en-US': 'Tito' } },
];

const COLORS = [
  { hex: '#38bdf8', label: 'Sky' },
  { hex: '#f59e0b', label: 'Sun' },
  { hex: '#f43f5e', label: 'Berry' },
  { hex: '#22c55e', label: 'Leaf' },
  { hex: '#a855f7', label: 'Lavender' },
  { hex: '#fb923c', label: 'Peach' },
];

const HATS: Array<{ id: HatType; icon: string; names: Record<Language, string> }> = [
  { id: 'propeller', icon: '🚁', names: { 'es-VE': 'Hélice', 'pt-BR': 'Hélice', 'en-US': 'Propeller' } },
  { id: 'crown', icon: '👑', names: { 'es-VE': 'Corona', 'pt-BR': 'Coroa', 'en-US': 'Crown' } },
  { id: 'safari', icon: '🧭', names: { 'es-VE': 'Safari', 'pt-BR': 'Safári', 'en-US': 'Safari' } },
  { id: 'party', icon: '🎉', names: { 'es-VE': 'Fiesta', 'pt-BR': 'Festa', 'en-US': 'Party' } },
];

export const CharacterCustomizerModal: React.FC<CharacterCustomizerModalProps> = ({
  isOpen,
  onClose,
  config,
  onChangeConfig,
  lang,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onDialogClose = () => onClose();
    const onBackdropClick = (event: MouseEvent) => {
      if ('closedBy' in HTMLDialogElement.prototype) return;
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    };
    dialog.addEventListener('close', onDialogClose);
    dialog.addEventListener('click', onBackdropClick);
    return () => {
      dialog.removeEventListener('close', onDialogClose);
      dialog.removeEventListener('click', onBackdropClick);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="char-modal-title"
      className="mk-dialog w-full"
    >
      <div className="bg-white rounded-[2rem] border-2 border-sky-200 shadow-2xl w-full max-h-[88dvh] overflow-y-auto p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 id="char-modal-title" className="font-fredoka text-2xl font-bold text-slate-800">
            {t.charModalTitle}
          </h2>
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              onClose();
            }}
            aria-label={t.closeButton}
            className="min-h-[44px] min-w-[44px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Live Vector Buddy Preview */}
        <div className="flex flex-col items-center justify-center py-3 mb-5 rounded-3xl bg-sky-50/70 border border-sky-100">
          <ExplorerAvatar config={config} size={108} />
          <span className="mt-1 font-fredoka text-xl font-bold text-slate-800">
            {config.name}
          </span>
        </div>

        {/* Character Picker */}
        <div className="mb-4">
          <span className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
            {t.charWho}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CHARACTERS.map((ch) => {
              const active = config.characterType === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playChime(0);
                    onChangeConfig({ ...config, characterType: ch.id, name: ch.names[lang] });
                    soundEngine.speak(ch.names[lang], lang);
                  }}
                  aria-pressed={active}
                  className={`min-h-[54px] p-2.5 rounded-2xl border-2 flex items-center justify-center gap-2 font-extrabold text-sm transition-colors ${
                    active
                      ? 'bg-amber-50 border-amber-400 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-2xl" aria-hidden="true">{ch.icon}</span>
                  <span>{ch.names[lang]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Color Picker */}
        <div className="mb-4">
          <span className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
            {t.charColor}
          </span>
          <div className="grid grid-cols-6 gap-2">
            {COLORS.map((c) => {
              const active = config.outfitColor === c.hex;
              return (
                <button
                  key={c.hex}
                  type="button"
                  aria-label={c.label}
                  aria-pressed={active}
                  onClick={() => {
                    soundEngine.playPop();
                    onChangeConfig({ ...config, outfitColor: c.hex });
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 flex items-center justify-center transition-transform ${
                    active ? 'border-slate-800 scale-105' : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: c.hex }}
                >
                  {active && <Check className="w-5 h-5 text-white stroke-[3]" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hat Picker */}
        <div className="mb-6">
          <span className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
            {t.charHat}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {HATS.map((h) => {
              const active = config.hatType === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    onChangeConfig({ ...config, hatType: h.id });
                  }}
                  aria-pressed={active}
                  className={`min-h-[54px] p-2.5 rounded-2xl border-2 flex items-center justify-center gap-1.5 text-sm font-extrabold transition-colors ${
                    active
                      ? 'bg-sky-50 border-sky-400 text-sky-950'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xl" aria-hidden="true">{h.icon}</span>
                  <span>{h.names[lang]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playSuccess();
            onClose();
          }}
          className="w-full min-h-[54px] rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-fredoka font-bold text-lg border-b-4 border-emerald-600 shadow-md transition-colors"
        >
          {t.charReady}
        </button>
      </div>
    </dialog>
  );
};
