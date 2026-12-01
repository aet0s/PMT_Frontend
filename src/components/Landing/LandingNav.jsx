// client/src/components/Landing/LandingNav.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LANDING_SITE_CONFIG, NAV_LINKS } from '../../lib/landingConfig';

export function TaskFlowLogoMark({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="2" y="2.5" width="3.2" height="11" rx="1" fill="currentColor" />
      <rect x="6.4" y="2.5" width="3.2" height="7.5" rx="1" fill="currentColor" fillOpacity="0.85" />
      <rect x="10.8" y="2.5" width="3.2" height="9.5" rx="1" fill="currentColor" fillOpacity="0.7" />
    </svg>
  );
}

export default function LandingNav({ onNavigateSection, reducedMotion }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleAnchorClick = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigateSection?.(href);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 border-b transition-colors duration-200 ${
        scrolled
          ? 'bg-landing-wash-blue border-primary/15 landing-shadow-soft'
          : 'bg-surface border-border'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-[72px] flex items-center justify-between gap-4">
        <a
          href="#top"
          onClick={(e) => handleAnchorClick(e, '#top')}
          className="inline-flex items-center gap-2.5 py-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
        >
          <span className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white shrink-0 landing-shadow-primary">
            <TaskFlowLogoMark size={18} />
          </span>
          <span className="text-[19px] leading-[26px] tracking-[-0.3px] font-bold text-text-primary">
            {LANDING_SITE_CONFIG.brandName}
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleAnchorClick(e, item.href)}
              className="text-[15px] leading-[22px] font-medium text-text-secondary hover:text-primary transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg px-2 py-1.5"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link
            to="/login"
            className="text-[15px] leading-[22px] font-medium text-text-primary hover:text-primary px-4 py-2.5 shrink-0 whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-[15px] leading-[22px] font-semibold shrink-0 whitespace-nowrap landing-shadow-primary transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span>Get started</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl bg-surface hover:bg-primary-tint text-text-primary border border-border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            initial={reducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2, ease: [0.2, 0, 0, 1] }}
            className="md:hidden overflow-hidden border-t border-border bg-surface px-5 py-4 space-y-1"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleAnchorClick(e, item.href)}
                className="block px-3 py-3 min-h-[44px] rounded-xl text-[15px] leading-[22px] font-medium text-text-primary hover:bg-primary-tint hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-3 mt-2 border-t border-border space-y-2.5">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-5 py-3 min-h-[44px] rounded-xl bg-surface border border-border text-[15px] font-medium text-text-primary hover:bg-surface-muted"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-5 py-3 min-h-[44px] rounded-xl bg-primary hover:bg-primary-hover text-white text-[15px] font-semibold landing-shadow-primary"
              >
                Get started
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
