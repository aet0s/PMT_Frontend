// client/src/pages/LandingPage.jsx
// TaskFlow Landing V3: One continuous light-mode flow with atmospheric wash,
// continuous DrawSVG flow line, pinned hero & workflow stages, and full reduced-motion support.

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useLenis } from '../hooks/useLenis';
import LandingNavV3 from '../components/Landing/LandingNavV3';
import HeroV3 from '../components/Landing/HeroV3';
import StatementSection from '../components/Landing/StatementSection';
import NumbersSection from '../components/Landing/NumbersSection';
import WorkflowStackSection from '../components/Landing/WorkflowStackSection';
import EverydayToolsBento from '../components/Landing/EverydayToolsBento';
import RolesExplorerV3 from '../components/Landing/RolesExplorerV3';
import SecurityGovernanceV3 from '../components/Landing/SecurityGovernanceV3';
import HowItWorksV3 from '../components/Landing/HowItWorksV3';
import FaqV3 from '../components/Landing/FaqV3';
import FinalCtaV3 from '../components/Landing/FinalCtaV3';

gsap.registerPlugin(ScrollTrigger);

export default function LandingPage() {
  const reducedMotion = useReducedMotion();
  const { scrollTo } = useLenis(!reducedMotion);
  const pageRef = useRef(null);
  const glowRef = useRef(null);

  const handleNavigateSection = (href) => {
    if (href === '#top') {
      scrollTo(0, { offset: 0 });
      return;
    }
    scrollTo(href, { offset: -72 });
  };

  // GPU-composited atmospheric glow drift + subtle magnetic buttons (desktop fine pointers only)
  useEffect(() => {
    const root = pageRef.current;
    const glow = glowRef.current;
    if (!root || reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      if (glow) {
        gsap.to(glow, {
          yPercent: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        });
      }
    }, root);

    const finePointer =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: fine)').matches;

    const cleanups = [];
    if (finePointer) {
      const magneticEls = root.querySelectorAll('[data-magnetic="true"]');
      magneticEls.forEach((btn) => {
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.3, ease: 'power3.out' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.3, ease: 'power3.out' });
        const onMove = (e) => {
          const r = btn.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
          const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
          xTo(dx);
          yTo(dy);
        };
        const onLeave = () => {
          xTo(0);
          yTo(0);
        };
        btn.addEventListener('mousemove', onMove);
        btn.addEventListener('mouseleave', onLeave);
        cleanups.push(() => {
          btn.removeEventListener('mousemove', onMove);
          btn.removeEventListener('mouseleave', onLeave);
          gsap.set(btn, { clearProps: 'x,y' });
        });
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <div
      id="top"
      ref={pageRef}
      className="landing-v3-root landing-canvas-v3 relative min-h-screen flex flex-col text-text-primary antialiased overflow-x-clip"
    >
      <noscript>
        <div className="bg-primary-tint border-b border-border px-6 py-3 text-center text-sm text-text-primary">
          Meridian works best with JavaScript enabled. Core content remains readable below.
        </div>
      </noscript>

      <LandingNavV3 onNavigateSection={handleNavigateSection} reducedMotion={reducedMotion} />

      <div
        ref={glowRef}
        aria-hidden="true"
        className="landing-fixed-glow-v3 fixed inset-0 pointer-events-none z-0 opacity-85"
      />

      <main id="main-content" className="flex-1 relative">
        <HeroV3 reducedMotion={reducedMotion} />
        <StatementSection reducedMotion={reducedMotion} />
        <NumbersSection reducedMotion={reducedMotion} />
        <WorkflowStackSection reducedMotion={reducedMotion} />
        <EverydayToolsBento reducedMotion={reducedMotion} />
        <RolesExplorerV3 />
        <SecurityGovernanceV3 />
        <HowItWorksV3 />
        <FaqV3 reducedMotion={reducedMotion} />
        <FinalCtaV3 reducedMotion={reducedMotion} onNavigateSection={handleNavigateSection} />
      </main>
    </div>
  );
}
