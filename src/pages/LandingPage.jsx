// client/src/pages/LandingPage.jsx
import React from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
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
  const { scrollTo } = useLenis(!reducedMotion);

  const handleNavigateSection = (href) => {
    if (href === '#top') {
      scrollTo(0, { offset: 0 });
      return;
    }
    scrollTo(href, { offset: -72 });
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-surface text-text-primary antialiased overflow-x-clip">
      <noscript>
        <div className="bg-primary-tint border-b border-border px-6 py-3 text-center text-sm text-text-primary">
          TaskFlow works best with JavaScript enabled. Core content remains readable below.
        </div>
      </noscript>

      <LandingNav onNavigateSection={handleNavigateSection} reducedMotion={reducedMotion} />

      <main id="main-content" className="flex-1">
        <Hero reducedMotion={reducedMotion} onNavigateSection={handleNavigateSection} />
        <CapabilityStrip />
        <Scrollytelling reducedMotion={reducedMotion} />
        <BentoGrid reducedMotion={reducedMotion} />
        <RolesSection />
        <SecuritySection />
        <HowItWorks reducedMotion={reducedMotion} />
        <Faq reducedMotion={reducedMotion} />
        <FinalCta />
      </main>

      <LandingFooter onNavigateSection={handleNavigateSection} />
    </div>
  );
}
