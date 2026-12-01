// client/src/pages/LandingPage.jsx
import React, { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useWebGLCapable } from '../hooks/useWebGLCapable';
import { useLenis } from '../hooks/useLenis';
import LandingNav from '../components/Landing/LandingNav';
import Hero from '../components/Landing/Hero';
import CapabilityStrip from '../components/Landing/CapabilityStrip';
import Scrollytelling from '../components/Landing/Scrollytelling';
import BentoGrid from '../components/Landing/BentoGrid';
import RolesSection from '../components/Landing/RolesSection';
import SecuritySection from '../components/Landing/SecuritySection';
import HowItWorks from '../components/Landing/HowItWorks';
import Faq from '../components/Landing/Faq';
import FinalCta from '../components/Landing/FinalCta';
import LandingFooter from '../components/Landing/LandingFooter';

export default function LandingPage() {
  const reducedMotion = useReducedMotion();
  const webglCapable = useWebGLCapable(reducedMotion);
  const { scrollTo } = useLenis({ disabled: reducedMotion });

  // Force light surface on landing route regardless of any stale dark class
  useEffect(() => {
    const root = document.documentElement;
    const hadDark = root.classList.contains('dark');
    if (hadDark) {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
      root.style.colorScheme = 'light';
    }
    return () => {
      if (hadDark) {
        root.classList.add('dark');
        root.setAttribute('data-theme', 'dark');
        root.style.colorScheme = 'dark';
      }
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <div className="min-h-screen bg-app text-text-primary overflow-x-clip">
      <noscript>
        <div className="bg-primary-tint text-primary-text text-sm px-4 py-3 text-center border-b border-border">
          TaskFlow is an enterprise project management platform. Enable JavaScript for interactive
          previews, or proceed directly to Sign in or Get started.
        </div>
      </noscript>

      <LandingNav onNavigate={scrollTo} reducedMotion={reducedMotion} />

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <Hero
          reducedMotion={reducedMotion}
          webglCapable={webglCapable}
          onScrollCue={scrollTo}
        />
        <CapabilityStrip />
        <Scrollytelling reducedMotion={reducedMotion} />
        <BentoGrid reducedMotion={reducedMotion} />
        <RolesSection />
        <SecuritySection />
        <HowItWorks reducedMotion={reducedMotion} />
        <Faq reducedMotion={reducedMotion} />
        <FinalCta reducedMotion={reducedMotion} />
      </main>

      <LandingFooter onNavigate={scrollTo} />
    </div>
  );
}
