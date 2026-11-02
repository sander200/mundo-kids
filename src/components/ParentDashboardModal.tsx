import React from 'react';
import { X, Award, Brain, Clock, ShieldCheck, Star } from 'lucide-react';
import { Language, Sticker } from '../types/game';
import { soundEffects } from '../audio/soundEffects';

interface ParentDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  stars: number;
  stats: {
    shapesFound: number;
    numbersCounted: number;
    lettersDiscovered: number;
    playMinutes: number;
  };
  stickers: Sticker[];
}

export const ParentDashboardModal: React.FC<ParentDashboardModalProps> = ({
  isOpen,
  onClose,
  lang,
  stars,
  stats,
  stickers,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 overflow-y-auto">
      <div className="bg-white rounded-3xl border-4 border-amber-300 shadow-2xl max-w-lg w-full p-6 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-amber-600 shrink-0">
            <Brain className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-800">
              {lang === 'pt'
                ? 'Painel da Família e Educadores'
                : lang === 'es'
                  ? 'Panel Familias y Docentes'
                  : 'Family & Educator Hub'}
            </h2>
            <p className="text-xs font-semibold text-slate-500">
              {lang === 'pt'
                ? 'Mundo Kids · Aprendizagem Infantil (4 a 6 anos)'
                : lang === 'es'
                  ? 'Mundo Kids · Aprendizaje Temprano (4 a 6 años)'
                  : 'Mundo Kids · Early Learning (Ages 4 to 6)'}
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3.5 flex flex-col">
            <span className="text-xs font-bold text-sky-700 mb-1">
              {lang === 'pt'
                ? 'Formas Descobertas'
                : lang === 'es'
                  ? 'Formas Reconocidas'
                  : 'Shapes Explored'}
            </span>
            <span className="text-2xl font-black text-sky-950 tabular-nums">
              {stats.shapesFound}
            </span>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex flex-col">
            <span className="text-xs font-bold text-amber-700 mb-1">
              {lang === 'pt'
                ? 'Estrelas Contadas'
                : lang === 'es'
                  ? 'Desafíos de Conteo'
                  : 'Counting Solved'}
            </span>
            <span className="text-2xl font-black text-amber-950 tabular-nums">
              {stats.numbersCounted}
            </span>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-2xl p-3.5 flex flex-col">
            <span className="text-xs font-bold text-purple-700 mb-1">
              {lang === 'pt'
                ? 'Vogais e Sons'
                : lang === 'es'
                  ? 'Fonemas y Vocales'
                  : 'Phonics & Letters'}
            </span>
            <span className="text-2xl font-black text-purple-950 tabular-nums">
              {stats.lettersDiscovered}
            </span>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex flex-col">
            <span className="text-xs font-bold text-emerald-700 mb-1">
              {lang === 'pt'
                ? 'Total de Estrelas'
                : lang === 'es'
                  ? 'Estrellas de Éxito'
                  : 'Total Stars'}
            </span>
            <span className="text-2xl font-black text-emerald-950 tabular-nums">{stars}</span>
          </div>
        </div>

        {/* Sticker Album */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5 font-black text-slate-800 text-sm">
              <Award className="w-4 h-4 text-amber-500" />
              <span>
                {lang === 'pt'
                  ? 'Álbum de Figurinhas'
                  : lang === 'es'
                    ? 'Álbum de Pegatinas'
                    : 'Sticker Collection'}
              </span>
            </div>
            <span className="text-xs font-bold text-slate-500 tabular-nums">
              {stickers.filter((s) => stars >= s.requiredStars).length} / {stickers.length}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2.5 bg-slate-50 border border-slate-200 rounded-2xl p-3">
            {stickers.map((stk) => {
              const unlocked = stars >= stk.requiredStars;
              const name =
                lang === 'pt' ? stk.namePt : lang === 'es' ? stk.nameEs : stk.nameEn;
              return (
                <div
                  key={stk.id}
                  className={`flex flex-col items-center p-2 rounded-xl text-center border transition-all ${
                    unlocked
                      ? 'bg-white border-amber-300 shadow-sm'
                      : 'bg-slate-100 border-slate-200 opacity-45'
                  }`}
                >
                  <span className="text-2xl mb-1">{stk.icon}</span>
                  <span className="text-[11px] font-bold text-slate-700 line-clamp-1 leading-tight">
                    {name}
                  </span>
                  {!unlocked && (
                    <div className="flex items-center gap-0.5 mt-1 text-[10px] font-extrabold text-amber-600 tabular-nums">
                      <Star className="w-2.5 h-2.5 fill-current" />
                      <span>{stk.requiredStars}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Pedagogical Safety & Advice */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-5 text-xs text-blue-900 flex flex-col gap-2">
          <div className="flex items-center gap-1.5 font-bold">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>
              {lang === 'pt'
                ? 'Pedagogia para a Primeira Infância'
                : lang === 'es'
                  ? 'Diseñado para la Primera Infancia'
                  : 'Early Childhood Pedagogy'}
            </span>
          </div>
          <p className="text-slate-600 leading-relaxed">
            {lang === 'pt'
              ? 'Mundo Kids estimula a coordenação motora, o reconhecimento de formas geométricas, a contagem de 1 a 5 e as vogais em um ambiente acolhedor, no ritmo da criança e sem frustração.'
              : lang === 'es'
                ? 'Mundo Kids refuerza el pensamiento espacial 3D, discriminación visual, conteo numérico y fonemas básicos en un entorno positivo sin frustración.'
                : 'Mundo Kids fosters 3D spatial thinking, shape recognition, count mastery, and phonics in a positive, stress-free sandbox.'}
          </p>
          <div className="flex items-center gap-1 text-[11px] text-slate-500 font-semibold mt-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>
              {lang === 'pt'
                ? 'Recomendação: sessões de 15 a 20 minutos.'
                : lang === 'es'
                  ? 'Recomendación: sesiones de 15 a 20 minutos.'
                  : 'Recommended session: 15-20 minutes.'}
            </span>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={() => {
            soundEffects.playPop();
            onClose();
          }}
          className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-900 active:scale-98 text-white font-black text-sm shadow cursor-pointer transition-transform"
        >
          {lang === 'pt'
            ? 'Voltar ao Jogo'
            : lang === 'es'
              ? 'Volver al Juego'
              : 'Back to Game'}
        </button>
      </div>
    </div>
  );
};
