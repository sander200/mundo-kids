import React, { useRef, useState, useCallback } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Zap } from 'lucide-react';
import { Language } from '../types/game';

interface VirtualJoystickProps {
  onMove: (vector: { x: number; y: number }) => void;
  onJump: () => void;
  lang: Language;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({ onMove, onJump, lang }) => {
  const [active, setActive] = useState(false);
  const [stickPos, setStickPos] = useState({ x: 0, y: 0 });
  const baseRef = useRef<HTMLDivElement>(null);
  const touchIdRef = useRef<number | null>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setActive(true);
    touchIdRef.current = e.pointerId;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    updatePosition(e.clientX, e.clientY);
  };

  const updatePosition = useCallback(
    (clientX: number, clientY: number) => {
      if (!baseRef.current) return;
      const rect = baseRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      let dx = clientX - centerX;
      let dy = clientY - centerY;
      const maxRadius = rect.width * 0.4;

      const distance = Math.hypot(dx, dy);
      if (distance > maxRadius) {
        dx = (dx / distance) * maxRadius;
        dy = (dy / distance) * maxRadius;
      }

      setStickPos({ x: dx, y: dy });
      onMove({
        x: dx / maxRadius,
        y: dy / maxRadius,
      });
    },
    [onMove]
  );

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!active || e.pointerId !== touchIdRef.current) return;
    e.preventDefault();
    updatePosition(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.pointerId !== touchIdRef.current) return;
    setActive(false);
    touchIdRef.current = null;
    setStickPos({ x: 0, y: 0 });
    onMove({ x: 0, y: 0 });
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[68px] sm:bottom-[76px] z-20 flex justify-between items-end px-3 sm:px-6 select-none">
      {/* Left: Easy Touch Joystick */}
      <div className="pointer-events-auto flex flex-col items-center">
        <div
          ref={baseRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-22 h-22 sm:w-28 sm:h-28 rounded-full bg-white/90 border-3 sm:border-4 border-amber-300 shadow-xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
          aria-label={lang === 'es' ? 'Palanca de movimiento' : lang === 'pt' ? 'Controle de movimento' : 'Movement joystick'}
        >
          <ArrowUp className="absolute top-1 w-4 h-4 sm:w-5 sm:h-5 text-amber-500/80" />
          <ArrowDown className="absolute bottom-1 w-4 h-4 sm:w-5 sm:h-5 text-amber-500/80" />
          <ArrowLeft className="absolute left-1 w-4 h-4 sm:w-5 sm:h-5 text-amber-500/80" />
          <ArrowRight className="absolute right-1 w-4 h-4 sm:w-5 sm:h-5 text-amber-500/80" />

          <div
            className="w-10 h-10 sm:w-13 sm:h-13 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-300 shadow-md border-2 border-white flex items-center justify-center transition-transform duration-75"
            style={{
              transform: `translate(${stickPos.x}px, ${stickPos.y}px)`,
            }}
          >
            <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-amber-100/90" />
          </div>
        </div>
      </div>

      {/* Right: Big Bouncy Jump Button */}
      <div className="pointer-events-auto flex flex-col items-center">
        <button
          type="button"
          onClick={onJump}
          className="w-16 h-16 sm:w-22 sm:h-22 rounded-full bg-gradient-to-tr from-rose-500 to-pink-400 hover:from-rose-600 hover:to-pink-500 active:scale-90 text-white font-black shadow-2xl border-3 sm:border-4 border-white flex flex-col items-center justify-center cursor-pointer transition-transform"
          aria-label={lang === 'es' ? 'Brincar' : lang === 'pt' ? 'Pular' : 'Jump'}
        >
          <Zap className="w-5 h-5 sm:w-7 sm:h-7 fill-current text-yellow-200" />
          <span className="text-[11px] sm:text-xs font-black tracking-wide mt-0.5 whitespace-nowrap">
            {lang === 'es' ? '¡Brinca!' : lang === 'pt' ? 'Pular!' : 'Jump!'}
          </span>
        </button>
      </div>
    </div>
  );
};
