// client/src/hooks/useLenis.js
import { useEffect, useRef, useCallback } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Initializes Lenis smooth scrolling synchronized to the GSAP ticker on the landing route only.
 * Completely destroyed on unmount or when `disabled` (reduced motion) is true.
 */
export function useLenis({ disabled = false } = {}) {
  const lenisRef = useRef(null);

  useEffect(() => {
    if (disabled || typeof window === 'undefined') {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      return undefined;
    }

    const lenis = new Lenis({
      autoRaf: false,
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.5
    });

    lenisRef.current = lenis;
    window.__taskflowLenis = lenis;

    const onScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onScroll);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.off('scroll', onScroll);
      lenis.destroy();
      if (lenisRef.current === lenis) {
        lenisRef.current = null;
      }
      if (window.__taskflowLenis === lenis) {
        delete window.__taskflowLenis;
      }
    };
  }, [disabled]);

  const scrollTo = useCallback(
    (target, options = {}) => {
      const offset = options.offset ?? -72;
      if (lenisRef.current && !disabled) {
        lenisRef.current.scrollTo(target, { offset, ...options });
        return;
      }

      if (typeof target === 'string') {
        const el = document.querySelector(target);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY + offset;
          window.scrollTo({
            top: Math.max(0, top),
            behavior: disabled ? 'auto' : 'smooth'
          });
        }
      } else if (typeof target === 'number') {
        window.scrollTo({
          top: Math.max(0, target),
          behavior: disabled ? 'auto' : 'smooth'
        });
      }
    },
    [disabled]
  );

  return { scrollTo, lenisRef };
}
