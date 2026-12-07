// client/src/components/Landing/LandingNavV3.jsx
// Floating pill navigation: hides on scroll down, reveals on scroll up, section-aware active link.
// Solid surface pill (opaque background). Magnetic CTA hover on fine pointers when motion is enabled.

import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LANDING_SITE_CONFIG } from '../../lib/landingConfig';
import { MeridianLogoMark } from '../shared/MeridianLogo';

const V3_NAV_LINKS = [
  { label: 'Workflow', href: '#workflow' },
  { label: 'Tools', href: '#tools' },
  { label: 'Roles', href: '#roles' },
  { label: 'Security', href: '#security' },
  { label: 'FAQ', href: '#faq' },
];

export default function LandingNavV3({ onNavigateSection, reducedMotion }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [activeId, setActiveId] = useState('');
  const lastYRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 24);
      if (!reducedMotion && y > 140) {
        if (y > lastYRef.current + 6) setHidden(true);
        else if (y < lastYRef.current - 6) setHidden(false);
      } else {
        setHidden(false);
      }
      lastYRef.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [reducedMotion]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const ids = V3_NAV_LINKS.map((l) => l.href.slice(1));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length) return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target?.id) {
          setActiveId(`#${visible.target.id}`);
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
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
      className={`fixed top-3 left-0 right-0 z-50 px-4 sm:px-6 transition-transform duration-300 pointer-events-none ${
        hidden && !mobileOpen ? '-translate-y-24' : 'translate-y-0'
      }`}
    >
      <div
        className={`pointer-events-auto max-w-[1160px] mx-auto px-4 sm:px-6 h-[62px] rounded-full border flex items-center justify-between gap-4 transition-all duration-200 ${
          scrolled
            ? 'bg-surface border-primary/20 landing-shadow-v3'
            : 'bg-surface/95 border-border/80 shadow-xs'
        }`}
      >
        <a
          href="#top"
          onClick={(e) => handleAnchorClick(e, '#top')}
          className="inline-flex items-center gap-2.5 py-1.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
        >
          <span className="w-8 h-8 rounded-full bg-surface border border-border/80 flex items-center justify-center text-text-primary shrink-0 shadow-2xs">
            <MeridianLogoMark size={19} variant="brand" />
          </span>
          <span className="text-[17px] leading-[24px] tracking-[-0.02em] font-bold text-text-primary">
            {LANDING_SITE_CONFIG.brandName}
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {V3_NAV_LINKS.map((item) => {
            const isActive = activeId === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleAnchorClick(e, item.href)}
                className={`text-[14px] leading-[20px] font-medium px-3.5 py-1.5 rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? 'bg-primary-tint text-primary-text font-semibold'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <Link
            to="/login"
            viewTransition={!reducedMotion}
            className="text-[14px] leading-[20px] font-medium text-text-primary hover:text-primary px-3.5 py-2 rounded-full whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            viewTransition={!reducedMotion}
            data-magnetic={!reducedMotion ? 'true' : undefined}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-primary hover:bg-primary-hover text-white text-[14px] leading-[20px] font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span>Get started</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer-v3"
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-muted hover:bg-primary-tint text-text-primary border border-border transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-4.5 h-4.5" aria-hidden="true" /> : <Menu className="w-4.5 h-4.5" aria-hidden="true" />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.nav
            id="mobile-nav-drawer-v3"
            aria-label="Mobile navigation"
            initial={reducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: reducedMotion ? 0 : 0.18 }}
            className="pointer-events-auto md:hidden mt-2 max-w-[1160px] mx-auto rounded-3xl bg-surface border border-border p-4 landing-shadow-v3 space-y-1"
          >
            {V3_NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleAnchorClick(e, item.href)}
                className="block px-4 py-2.5 rounded-2xl text-[15px] font-medium text-text-primary hover:bg-primary-tint hover:text-primary-text transition-colors"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-3 mt-2 border-t border-border grid grid-cols-2 gap-2.5">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="text-center py-2.5 rounded-full border border-border text-[14px] font-semibold text-text-primary hover:bg-surface-hover"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="text-center py-2.5 rounded-full bg-primary text-white text-[14px] font-semibold hover:bg-primary-hover"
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
