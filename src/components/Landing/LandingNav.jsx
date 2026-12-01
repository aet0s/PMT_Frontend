// client/src/components/Landing/LandingNav.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Trello, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { NAV_LINKS, LANDING_CONFIG } from '../../lib/landingConfig';

export default function LandingNav({ onNavigate, reducedMotion = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastScrollY = useRef(0);
  const menuButtonRef = useRef(null);
  const drawerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 16);
      if (y > 96 && y > lastScrollY.current + 6 && !mobileOpen) {
        setHidden(true);
      } else if (y < lastScrollY.current - 6 || y <= 48) {
        setHidden(false);
      }
      lastScrollY.current = y;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileOpen]);

  // Focus trap and Escape handling for accessible mobile menu
  useEffect(() => {
    if (!mobileOpen) return undefined;

    const prevFocused = document.activeElement;
    const drawer = drawerRef.current;
    if (drawer) {
      const firstFocusable = drawer.querySelector('a, button');
      firstFocusable?.focus();
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && drawer) {
        const focusables = drawer.querySelectorAll('a[href], button:not([disabled])');
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (prevFocused && typeof prevFocused.focus === 'function' && !mobileOpen) {
        prevFocused.focus();
      }
    };
  }, [mobileOpen]);

  const handleAnchorClick = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    if (onNavigate) {
      onNavigate(href);
    } else {
      const target = document.querySelector(href);
      target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 bg-surface transition-transform duration-300 ${
        scrolled ? 'border-b border-border shadow-2xs' : 'border-b border-transparent'
      } ${hidden && !reducedMotion ? '-translate-y-full' : 'translate-y-0'}`}
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <a
          href="#top"
          onClick={(e) => handleAnchorClick(e, '#top')}
          className="inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus py-1 pr-2"
        >
          <span className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center shadow-xs shrink-0">
            <Trello className="w-4.5 h-4.5" aria-hidden="true" />
          </span>
          <span className="font-bold text-base tracking-tight text-text-primary">
            {LANDING_CONFIG.productName}
          </span>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleAnchorClick(e, link.href)}
              className="px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/login"
            className="px-3.5 py-2 text-sm font-medium text-text-secondary hover:text-text-primary rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus min-h-[44px] inline-flex items-center"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 text-sm font-semibold bg-primary hover:bg-primary-hover text-white rounded-xl shadow-2xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus focus-visible:ring-offset-2 min-h-[44px] inline-flex items-center"
          >
            Get started
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="landing-mobile-menu"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden touch-target inline-flex items-center justify-center rounded-xl border border-border bg-surface text-text-primary hover:bg-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="landing-mobile-menu"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: reducedMotion ? 0 : 0.2, ease: 'easeOut' }}
            className="md:hidden border-b border-border bg-surface px-5 py-4 space-y-2 shadow-sm"
          >
            <nav aria-label="Mobile Primary" className="flex flex-col space-y-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleAnchorClick(e, link.href)}
                  className="px-3 py-3 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface-muted rounded-xl min-h-[44px] flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="pt-3 border-t border-border flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-text-primary border border-border rounded-xl hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="w-full min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold bg-primary hover:bg-primary-hover text-white rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
              >
                Get started
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
