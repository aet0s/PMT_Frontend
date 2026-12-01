// client/src/hooks/useReducedMotion.js
import { useState, useEffect } from 'react';

function readReducedMotionState() {
  if (typeof window === 'undefined') return false;
  const osReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let userReduced = false;
  try {
    userReduced = localStorage.getItem('taskflow_reduced_motion') === 'true';
  } catch {
    userReduced = false;
  }
  const classReduced = document.documentElement.classList.contains('reduce-motion');
  return Boolean(osReduced || userReduced || classReduced);
}

/**
 * Honors both OS `prefers-reduced-motion` and the app's `taskflow_reduced_motion` setting
 * (`html.reduce-motion`).
 */
export function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(() => readReducedMotionState());

  useEffect(() => {
    const sync = () => setReducedMotion(readReducedMotionState());
    sync();

    const mql =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    if (mql) {
      if (mql.addEventListener) {
        mql.addEventListener('change', sync);
      } else if (mql.addListener) {
        mql.addListener(sync);
      }
    }

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    window.addEventListener('storage', sync);

    return () => {
      if (mql) {
        if (mql.removeEventListener) {
          mql.removeEventListener('change', sync);
        } else if (mql.removeListener) {
          mql.removeListener(sync);
        }
      }
      observer.disconnect();
      window.removeEventListener('storage', sync);
    };
  }, []);

  return reducedMotion;
}
