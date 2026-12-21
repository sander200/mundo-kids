import { useEffect } from 'react';
import { soundEngine } from '../audio/soundEngine';

type Direction = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [role="button"]:not([aria-disabled="true"]), a[href], [tabindex="0"]';

function isElementVisible(el: HTMLElement): boolean {
  if (typeof el.checkVisibility === 'function') {
    if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
      return false;
    }
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 1 && rect.height > 1;
}

/**
 * Geometry-based 2D Spatial Navigation (per Modern Web Guidance `spatial-navigation`):
 * - Computes live bounding rects on keypress.
 * - Edge-based directional filter with perpendicular-overlap priority + weighted fallback.
 * - Preserves native browser scrolling when no candidate exists in the pressed direction.
 * - Allows games like MazeGame to opt out of arrow focus hijacking via `disabled` prop.
 */
export function useSpatialNav(options: {
  enabled: boolean;
  disabled?: boolean;
  onBack?: () => void;
}) {
  const { enabled, disabled = false, onBack } = options;

  useEffect(() => {
    if (!enabled || disabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;

      const target = (e.composedPath?.()[0] as HTMLElement | undefined) || (e.target as HTMLElement | null);
      if (
        target &&
        typeof target.matches === 'function' &&
        target.matches(':read-write, select, input[type="range"], [role="slider"]')
      ) {
        return;
      }

      if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'GoBack') {
        // Do not intercept if a native modal dialog is open (let native Esc close it)
        const openDialog = document.querySelector('dialog[open]');
        if (!openDialog && onBack) {
          e.preventDefault();
          soundEngine.playPop();
          onBack();
        }
        return;
      }

      if (
        e.key !== 'ArrowUp' &&
        e.key !== 'ArrowDown' &&
        e.key !== 'ArrowLeft' &&
        e.key !== 'ArrowRight'
      ) {
        return;
      }

      const direction: Direction = e.key;
      const openDialog = document.querySelector('dialog[open]') as HTMLElement | null;
      const root: HTMLElement = openDialog || document.body;

      const candidates = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => isElementVisible(el) && !el.closest('[data-tv-ignore="true"]')
      );

      if (candidates.length === 0) return;

      const active = document.activeElement as HTMLElement | null;
      if (!active || !candidates.includes(active)) {
        e.preventDefault();
        const first =
          candidates.find((c) => c.dataset.tvAutofocus === 'true') || candidates[0];
        first.focus();
        first.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        soundEngine.playPop();
        return;
      }

      const currentRect = active.getBoundingClientRect();
      const currCx = currentRect.left + currentRect.width / 2;
      const currCy = currentRect.top + currentRect.height / 2;
      const tolerance = 4;

      const aligned: Array<{ el: HTMLElement; primary: number; secondary: number }> = [];
      const fallback: Array<{ el: HTMLElement; score: number }> = [];

      for (const el of candidates) {
        if (el === active) continue;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;

        let inDirection = false;
        let primaryGap = 0;
        let overlapsPerp = false;
        let perpOffset = 0;

        if (direction === 'ArrowRight') {
          inDirection = r.left >= currentRect.right - tolerance;
          primaryGap = Math.max(0, r.left - currentRect.right);
          overlapsPerp = r.bottom > currentRect.top && r.top < currentRect.bottom;
          perpOffset = Math.abs(cy - currCy);
        } else if (direction === 'ArrowLeft') {
          inDirection = r.right <= currentRect.left + tolerance;
          primaryGap = Math.max(0, currentRect.left - r.right);
          overlapsPerp = r.bottom > currentRect.top && r.top < currentRect.bottom;
          perpOffset = Math.abs(cy - currCy);
        } else if (direction === 'ArrowDown') {
          inDirection = r.top >= currentRect.bottom - tolerance;
          primaryGap = Math.max(0, r.top - currentRect.bottom);
          overlapsPerp = r.right > currentRect.left && r.left < currentRect.right;
          perpOffset = Math.abs(cx - currCx);
        } else if (direction === 'ArrowUp') {
          inDirection = r.bottom <= currentRect.top + tolerance;
          primaryGap = Math.max(0, currentRect.top - r.bottom);
          overlapsPerp = r.right > currentRect.left && r.left < currentRect.right;
          perpOffset = Math.abs(cx - currCx);
        }

        if (!inDirection) continue;

        if (overlapsPerp) {
          aligned.push({ el, primary: primaryGap, secondary: perpOffset });
        } else {
          fallback.push({ el, score: primaryGap + 2.4 * perpOffset });
        }
      }

      let winner: HTMLElement | null = null;
      if (aligned.length > 0) {
        aligned.sort((a, b) => a.primary - b.primary || a.secondary - b.secondary);
        winner = aligned[0].el;
      } else if (fallback.length > 0) {
        fallback.sort((a, b) => a.score - b.score);
        winner = fallback[0].el;
      }

      if (winner) {
        e.preventDefault();
        winner.focus();
        winner.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        soundEngine.playPop();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, disabled, onBack]);
}
