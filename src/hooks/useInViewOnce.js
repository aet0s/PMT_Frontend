// client/src/hooks/useInViewOnce.js
import { useState, useEffect } from 'react';

export function useInViewOnce(ref, { disabled = false, rootMargin = '0px 0px -15% 0px', threshold = 0.1 } = {}) {
  const [inView, setInView] = useState(disabled);

  useEffect(() => {
    if (disabled) {
      setInView(true);
      return undefined;
    }
    const el = ref?.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin, threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, disabled, rootMargin, threshold]);

  return inView;
}
