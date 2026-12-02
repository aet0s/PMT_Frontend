// client/src/components/Landing/FinalCtaV3.jsx
// Light, airy closing CTA with SplitText mask reveal, magnetic primary button,
// Flow Line check-mark termination anchor, and oversized TaskFlow wordmark footer.

import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSplitText } from '../../hooks/useSplitText';
import { LANDING_SITE_CONFIG } from '../../lib/landingConfig';

export default function FinalCtaV3({ reducedMotion, onNavigateSection }) {
  const headlineRef = useRef(null);
  useSplitText(headlineRef, !reducedMotion);

  const year = new Date().getFullYear();

  return (
    <section
      id="cta"
      data-flow-anchor="cta"
      data-flow-side="center"
      className="relative z-10 pt-20 lg:pt-32 pb-12 overflow-hidden"
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-10 text-center">
        <p className="landing-font-mono text-[12px] tracking-[0.14em] uppercase text-primary-text font-semibold mb-4">
          Ready when your team is
        </p>

        <h2
          ref={headlineRef}
          className="text-[40px] leading-[1.02] tracking-[-0.04em] sm:text-[64px] lg:text-[84px] font-extrabold text-text-primary text-balance max-w-4xl mx-auto"
        >
          Bring <span className="font-light landing-gradient-text">structure</span> to every delivery cycle.
        </h2>

        <p className="text-[17px] sm:text-[19px] leading-[28px] text-text-secondary mt-6 max-w-xl mx-auto">
          Create your isolated company workspace and establish clear visibility across boards, daily updates, and role-based access.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 mt-10">
          <Link
            to="/register"
            viewTransition={!reducedMotion}
            data-magnetic={!reducedMotion ? 'true' : undefined}
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 min-h-[54px] rounded-full bg-primary hover:bg-primary-hover text-white text-[16px] font-semibold landing-shadow-v3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span>Get started</span>
            <ArrowRight className="w-4.5 h-4.5" aria-hidden="true" />
          </Link>
          <Link
            to="/login"
            viewTransition={!reducedMotion}
            className="inline-flex items-center justify-center gap-2 px-8 py-4 min-h-[54px] rounded-full bg-surface hover:bg-primary-tint text-text-primary border border-border-strong text-[16px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Sign in
          </Link>
        </div>

        {/* Footer links + oversized TaskFlow wordmark */}
        <footer className="mt-24 pt-10 border-t border-border-strong/70 text-left">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="text-[14px] text-text-secondary">
              &copy; {year} {LANDING_SITE_CONFIG.companyName}
            </div>
            <div className="flex flex-wrap items-center gap-6 text-[14px] font-medium text-text-secondary">
              <Link to="/login" className="hover:text-primary transition-colors">Sign in</Link>
              <Link to="/register" className="hover:text-primary transition-colors">Get started</Link>
              <a
                href={LANDING_SITE_CONFIG.privacyHref}
                onClick={(e) => {
                  if (LANDING_SITE_CONFIG.privacyHref.startsWith('#')) {
                    e.preventDefault();
                    onNavigateSection?.(LANDING_SITE_CONFIG.privacyHref);
                  }
                }}
                className="hover:text-primary transition-colors"
              >
                Privacy
              </a>
              <a
                href={LANDING_SITE_CONFIG.termsHref}
                onClick={(e) => {
                  if (LANDING_SITE_CONFIG.termsHref.startsWith('#')) {
                    e.preventDefault();
                    onNavigateSection?.(LANDING_SITE_CONFIG.termsHref);
                  }
                }}
                className="hover:text-primary transition-colors"
              >
                Terms
              </a>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="mt-10 select-none text-[64px] sm:text-[120px] lg:text-[168px] leading-[0.88] tracking-[-0.05em] font-extrabold text-text-primary/8 text-center"
          >
            {LANDING_SITE_CONFIG.brandName}
          </div>
        </footer>
      </div>
    </section>
  );
}
