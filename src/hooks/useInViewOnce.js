// client/src/hooks/useInViewOnce.js
import { useState, useEffect } from 'react';

export function useInViewOnce(ref, options = { threshold: 0.2, rootMargin: '0px 0px -10% 0px' }) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref?.current;
    if (!el || inView) return;

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
          break;
        }
      }
    }, options);

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, inView, options.threshold, options.rootMargin]);

  return inView;
}
