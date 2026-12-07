// client/src/components/Landing/LandingFooter.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { LANDING_SITE_CONFIG, NAV_LINKS } from '../../lib/landingConfig';
import { MeridianLogoMark } from '../shared/MeridianLogo';

export default function LandingFooter({ onNavigateSection }) {
  const handleAnchor = (e, href) => {
    e.preventDefault();
    onNavigateSection?.(href);
  };

  return (
    <footer className="bg-landing-ink-elevated text-landing-ink-text border-t border-landing-ink-border py-12">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-landing-ink-border">
          <a
            href="#top"
            onClick={(e) => handleAnchor(e, '#top')}
            className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-landing-cyan-bright rounded-xl py-1"
          >
            <span className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-white shrink-0">
              <MeridianLogoMark size={18} variant="brand" />
            </span>
            <span className="text-[18px] leading-[26px] font-bold text-landing-ink-text">
              {LANDING_SITE_CONFIG.brandName}
            </span>
          </a>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleAnchor(e, item.href)}
                className="text-[14px] leading-[22px] text-landing-ink-muted hover:text-landing-ink-text py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-landing-cyan-bright rounded"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/login"
              className="text-[14px] leading-[22px] text-landing-ink-muted hover:text-landing-ink-text py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-landing-cyan-bright rounded"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="text-[14px] leading-[20px] font-semibold text-landing-cyan-bright hover:underline py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-landing-cyan-bright rounded"
            >
              Get started
            </Link>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-[14px] leading-[22px] text-landing-ink-muted">
            © {LANDING_SITE_CONFIG.companyName}
          </p>
          <div className="flex items-center gap-6">
            <a
              href={LANDING_SITE_CONFIG.privacyHref}
              onClick={(e) => handleAnchor(e, LANDING_SITE_CONFIG.privacyHref)}
              className="text-[14px] leading-[22px] text-landing-ink-muted hover:text-landing-ink-text py-1.5"
            >
              Privacy
            </a>
            <a
              href={LANDING_SITE_CONFIG.termsHref}
              onClick={(e) => handleAnchor(e, LANDING_SITE_CONFIG.termsHref)}
              className="text-[14px] leading-[22px] text-landing-ink-muted hover:text-landing-ink-text py-1.5"
            >
              Terms
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
