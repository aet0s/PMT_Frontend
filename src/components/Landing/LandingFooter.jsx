// client/src/components/Landing/LandingFooter.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Trello } from 'lucide-react';
import { LANDING_CONFIG, NAV_LINKS } from '../../lib/landingConfig';

export default function LandingFooter({ onNavigate }) {
  return (
    <footer className="bg-surface-muted py-12">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-border">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center shadow-2xs shrink-0">
              <Trello className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <div className="font-bold text-sm text-text-primary">
                {LANDING_CONFIG.productName}
              </div>
              <div className="text-xs text-text-muted">{LANDING_CONFIG.tagline}</div>
            </div>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-5 text-sm text-text-secondary">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate?.(link.href);
                }}
                className="hover:text-text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus rounded py-1"
              >
                {link.label}
              </a>
            ))}
            <Link
              to="/login"
              className="hover:text-text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus rounded py-1"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="font-semibold text-primary-text hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus rounded py-1"
            >
              Get started
            </Link>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-text-muted">
          <p>
            &copy; {LANDING_CONFIG.copyrightYear} {LANDING_CONFIG.companyName}. All rights reserved.
          </p>
          <p>pmtmgmt.solarman.in</p>
        </div>
      </div>
    </footer>
  );
}
