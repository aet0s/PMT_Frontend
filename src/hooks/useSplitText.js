// client/src/hooks/useSplitText.js
// Kinetic headline reveal using GSAP SplitText after document.fonts.ready.
// Keeps full accessible text in aria-label and hides decorative split spans from screen readers.
import { useEffect } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

export function useSplitText(ref, enabled = true) {
  useEffect(() => {
    const el = ref?.current;
    if (!el || !enabled || typeof window === 'undefined') return undefined;

    let cancelled = false;
    let ctx = null;
    let split = null;
    let resizeTimer = null;

    const runSplit = async () => {
      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // Proceed if fonts API rejects
        }
      }
      if (cancelled || !ref.current) return;

      const build = () => {
        if (ctx) ctx.revert();
        if (split) {
          split.revert();
          split = null;
        }

        ctx = gsap.context(() => {
          split = new SplitText(el, {
            type: 'lines,words',
            linesClass: 'overflow-hidden block pb-[0.12em] -mb-[0.12em]',
          });

          if (split.lines) {
            split.lines.forEach((line) => line.setAttribute('aria-hidden', 'true'));
          }

          gsap.from(split.words, {
            yPercent: 105,
            opacity: 0,
            duration: 0.52,
            stagger: 0.015,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
            onComplete: () => {
              if (split?.lines) {
                split.lines.forEach((line) => {
                  line.style.overflow = 'visible';
                });
              }
            },
          });
        }, el);
      };

      build();

      const onResize = () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (!cancelled && ref.current && split) {
            if (ctx) ctx.revert();
            split.revert();
            split = new SplitText(el, {
              type: 'lines,words',
              linesClass: 'block pb-[0.12em] -mb-[0.12em]',
            });
            if (split.lines) {
              split.lines.forEach((line) => line.setAttribute('aria-hidden', 'true'));
            }
          }
        }, 180);
      };

      window.addEventListener('resize', onResize, { passive: true });
      return () => window.removeEventListener('resize', onResize);
    };

    let removeResize = null;
    runSplit().then((cleanupFn) => {
      if (typeof cleanupFn === 'function') {
        removeResize = cleanupFn;
      }
    });

    return () => {
      cancelled = true;
      clearTimeout(resizeTimer);
      if (removeResize) removeResize();
      if (ctx) ctx.revert();
      if (split) split.revert();
    };
  }, [ref, enabled]);
}
