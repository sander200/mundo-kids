import React from 'react';
import { Volume2, Star, Lightbulb, RefreshCw } from 'lucide-react';
import { GameMode, Language, TaskState } from '../types/game';
import { soundEffects } from '../audio/soundEffects';

interface TaskPromptBarProps {
  currentMode: GameMode;
  task: TaskState;
  stars: number;
  lang: Language;
  onNextTask?: () => void;
  onTriggerHint?: () => void;
}

export const TaskPromptBar: React.FC<TaskPromptBarProps> = ({
  currentMode,
  task,
  stars,
  lang,
  onNextTask,
  onTriggerHint,
}) => {
  const promptText =
    lang === 'pt' ? task.promptPt : lang === 'es' ? task.promptEs : task.promptEn;

  const handleSpeak = () => {
    soundEffects.speak(promptText, lang);
  };

  return (
    <div className="fixed top-11 sm:top-12 inset-x-0 z-30 flex flex-col items-center pointer-events-none px-2.5 sm:px-4">
      <div className="pointer-events-auto max-w-2xl w-full bg-white/95 border-3 sm:border-4 border-amber-300 rounded-2xl sm:rounded-3xl shadow-xl px-3 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between gap-2.5">
        {/* Left: Big Voice Button */}
        <button
          type="button"
          onClick={handleSpeak}
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-amber-400 hover:bg-amber-500 active:scale-95 text-amber-950 flex items-center justify-center shrink-0 shadow-md border-2 border-white transition-transform cursor-pointer"
          title={
            lang === 'pt'
              ? 'Ouvir instrução'
              : lang === 'es'
                ? 'Escuchar de nuevo'
                : 'Listen again'
          }
          aria-label="Ouvir voz"
        >
          <Volume2 className="w-6 h-6 sm:w-7 sm:h-7" />
        </button>

        {/* Center: Mission Prompt & Visual Progress */}
        <div className="flex-1 text-center min-w-0">
          <h2 className="text-sm sm:text-lg md:text-xl font-black text-slate-800 leading-snug truncate sm:whitespace-normal">
            {promptText}
          </h2>

          {/* Counting progress stars */}
          {task.targetCount && (
            <div className="flex items-center justify-center gap-1.5 mt-1">
              {Array.from({ length: task.targetCount }).map((_, idx) => {
                const filled = idx < (task.currentCount || 0);
                return (
                  <div
                    key={idx}
                    className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 border-amber-500 flex items-center justify-center transition-transform ${
                      filled ? 'bg-amber-400 scale-110' : 'bg-slate-100'
                    }`}
                  >
                    {filled && <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white fill-white" />}
                  </div>
                );
              })}
              <span className="text-xs font-black text-amber-800 ml-1 tabular-nums">
                {task.currentCount || 0} / {task.targetCount}
              </span>
            </div>
          )}
        </div>

        {/* Right: Hint Button, Next Task Button & Star Counter */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {currentMode !== 'free_explore' && !task.completed && onTriggerHint && (
            <button
              type="button"
              onClick={() => {
                onTriggerHint();
                handleSpeak();
              }}
              className="bg-sky-500 hover:bg-sky-600 active:scale-95 text-white font-black px-2.5 py-2 sm:px-3 sm:py-2 rounded-2xl shadow-md border-2 border-white flex items-center gap-1 cursor-pointer transition-transform whitespace-nowrap min-h-[44px]"
              title={lang === 'pt' ? 'Mostrar Dica' : lang === 'es' ? 'Mostrar Pista' : 'Show Hint'}
            >
              <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 fill-yellow-300 text-yellow-200 shrink-0" />
              <span className="text-xs sm:text-sm">
                {lang === 'pt' ? 'Dica' : lang === 'es' ? 'Pista' : 'Hint'}
              </span>
            </button>
          )}

          {task.completed && onNextTask && (
            <button
              type="button"
              onClick={onNextTask}
              className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-black px-3 py-2 rounded-2xl shadow-md border-2 border-white flex items-center gap-1 cursor-pointer transition-transform animate-bounce-gentle whitespace-nowrap min-h-[44px]"
            >
              <RefreshCw className="w-4 h-4 shrink-0" />
              <span className="text-xs sm:text-sm">
                {lang === 'pt' ? 'Mais um!' : lang === 'es' ? '¡Otro!' : 'Next!'}
              </span>
            </button>
          )}

          <div className="bg-amber-100 border-2 border-amber-300 rounded-2xl px-2.5 py-1.5 flex items-center gap-1">
            <Star className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 fill-amber-400 shrink-0" />
            <span className="font-black text-amber-900 text-base sm:text-lg leading-none tabular-nums">
              {stars}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
