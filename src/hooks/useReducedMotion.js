// client/src/hooks/useReducedMotion.js
// Honors BOTH OS prefers-reduced-motion AND the app's taskflow_reduced_motion / html.reduce-motion flag.
import { useState, useEffect } from 'react';

export function readReducedMotionPreference() {
  if (typeof window === 'undefined') return false;
  const osReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let appFlag = false;
  try {
    appFlag = window.localStorage?.getItem('taskflow_reduced_motion') === 'true';
  } catch {
    appFlag = false;
  }

  const classFlag =
    typeof document !== 'undefined' &&
    document.documentElement.classList.contains('reduce-motion');

  return Boolean(osReduced || appFlag || classFlag);
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => readReducedMotionPreference());

  useEffect(() => {
    const sync = () => setReduced(readReducedMotionPreference());
    sync();

    const mql =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    if (mql) {
      if (mql.addEventListener) mql.addEventListener('change', sync);
      else if (mql.addListener) mql.addListener(sync);
    }

    const onStorage = (e) => {
      if (!e.key || e.key === 'taskflow_reduced_motion') {
        sync();
      }
    };
    window.addEventListener('storage', onStorage);

    let observer = null;
    if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
      observer = new MutationObserver(sync);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      });
    }

    return () => {
      if (mql) {
        if (mql.removeEventListener) mql.removeEventListener('change', sync);
        else if (mql.removeListener) mql.removeListener(sync);
      }
      window.removeEventListener('storage', onStorage);
      if (observer) observer.disconnect();
    };
  }, []);

  return reduced;
}
