// client/src/hooks/useSplitText.js
import { useEffect } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

/**
 * Kinetic character reveal through clip masks using GSAP SplitText.
 * - Waits for `document.fonts.ready` before splitting.
 * - Preserves accessibility via `aria-label` on the host and `aria-hidden="true"` on split nodes.
 * - Leaves plain visible DOM text when `reducedMotion` is true.
 * - Re-splits cleanly on horizontal viewport resize.
 */
export function useSplitText(
  ref,
  {
    text,
    reducedMotion = false,
    stagger = 0.018,
    duration = 0.72,
    delay = 0.08,
    triggerOnScroll = false
  } = {}
) {
  useEffect(() => {
    const el = ref?.current;
    if (!el || typeof window === 'undefined') return undefined;

    if (text) {
      el.setAttribute('aria-label', text);
    }

    if (reducedMotion) {
      el.style.opacity = '';
      return undefined;
    }

    let cancelled = false;
    let ctx = null;
    let split = null;
    let lastWidth = window.innerWidth;
    let resizeTimer = null;

    const runSplit = (animate) => {
      if (cancelled || !ref.current) return;
      if (ctx) {
        ctx.revert();
        ctx = null;
      }
      if (split) {
        split.revert();
        split = null;
      }

      ctx = gsap.context(() => {
        split = new SplitText(ref.current, {
          type: 'lines,words,chars',
          linesClass: 'overflow-hidden block',
          wordsClass: 'inline-block',
          charsClass: 'inline-block will-change-transform'
        });

        const children = ref.current.children;
        for (let i = 0; i < children.length; i += 1) {
          children[i].setAttribute('aria-hidden', 'true');
        }

        if (!animate) {
          return;
        }

        const animConfig = {
          yPercent: 110,
          opacity: 0,
          duration,
          stagger,
          delay,
          ease: 'power3.out',
          clearProps: 'willChange,transform'
        };

        if (triggerOnScroll) {
          animConfig.scrollTrigger = {
            trigger: ref.current,
            start: 'top 84%',
            once: true
          };
        }

        gsap.from(split.chars, animConfig);
      }, ref);
    };

    const readyPromise = document.fonts?.ready || Promise.resolve();
    readyPromise.then(() => {
      if (!cancelled) {
        runSplit(true);
      }
    });

    const onResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        runSplit(false);
      }, 180);
    };

    window.addEventListener('resize', onResize);

    return () => {
      cancelled = true;
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      if (ctx) ctx.revert();
      if (split) split.revert();
    };
  }, [ref, text, reducedMotion, stagger, duration, delay, triggerOnScroll]);
}
