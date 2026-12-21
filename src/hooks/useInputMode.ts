import { useEffect, useState } from 'react';
import { InputMode } from '../types/game';

/**
 * Automatically detects Touch (Phone/Tablet), Mouse (Desktop), or D-Pad/TV (Android TV / Smart TV).
 * Strict separation rule:
 * - Touch interactions immediately switch to 'touch' (never showing TV hints).
 * - Android TV user agents or Arrow/D-Pad keys on non-touch devices switch to 'tv' (never showing touch pads).
 */
export function useInputMode(): InputMode {
  const [inputMode, setInputMode] = useState<InputMode>(() => {
    if (typeof window === 'undefined') return 'mouse';
    const ua = navigator.userAgent || '';
    if (/Android.*(TV|AFT|BRAVIA|Shield|Chromecast|MIBOX|GoogleTV)|SmartTV|Tizen|Web0S/i.test(ua)) {
      return 'tv';
    }
    const isCoarse =
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    return isCoarse ? 'touch' : 'mouse';
  });

  useEffect(() => {
    const onTouchStart = () => {
      setInputMode('touch');
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        setInputMode('touch');
      } else if (e.pointerType === 'mouse') {
        setInputMode((prev) => (prev === 'tv' ? 'mouse' : prev));
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const isDpad =
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'Enter' ||
        e.code === 'NumpadEnter';
      if (isDpad) {
        setInputMode((prev) => (prev === 'touch' ? prev : 'tv'));
      }
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return inputMode;
}
