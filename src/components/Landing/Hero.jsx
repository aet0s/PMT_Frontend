// client/src/components/Landing/Hero.jsx
import React, { useEffect, useRef, useState, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDown, Check } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { safeLazy } from '../../lib/safeLazy';
import { useSplitText } from '../../hooks/useSplitText';
import HeroPoster from './HeroPoster';

gsap.registerPlugin(ScrollTrigger);

const HeroScene = safeLazy(() => import('./HeroScene'), 'HeroScene');

const HERO_CAPTIONS = [
  'Role-based access control',
  'Two-factor authentication',
  'Company data isolation',
  'Real-time board sync'
];

export default function Hero({ reducedMotion = false, webglCapable = false, onScrollCue }) {
  const heroRef = useRef(null);
  const headlineRef = useRef(null);
  const gridLayerRef = useRef(null);
  const visualLayerRef = useRef(null);
  const floatCardRef = useRef(null);

  const [mount3D, setMount3D] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [weightSettled, setWeightSettled] = useState(reducedMotion);

  const headlineText = 'Structured execution for teams that ship on schedule.';

  useSplitText(headlineRef, {
    text: headlineText,
    reducedMotion,
    stagger: 0.016,
    duration: 0.72,
    delay: 0.05
  });

  // Trigger variable font-weight shift after initial reveal
  useEffect(() => {
    if (reducedMotion) {
      setWeightSettled(true);
      return undefined;
    }
    const timer = setTimeout(() => setWeightSettled(true), 420);
    return () => clearTimeout(timer);
  }, [reducedMotion]);

  // Idle-load the Three.js chunk only on capable devices after hero text is visible
  useEffect(() => {
    if (!webglCapable || reducedMotion) {
      setMount3D(false);
      setSceneReady(false);
      return undefined;
    }

    let cancelled = false;
    const schedule = window.requestIdleCallback || ((cb) => setTimeout(cb, 250));
    const cancelSchedule = window.cancelIdleCallback || clearTimeout;

    const handle = schedule(() => {
      if (!cancelled) {
        setMount3D(true);
      }
    });

    return () => {
      cancelled = true;
      cancelSchedule(handle);
    };
  }, [webglCapable, reducedMotion]);

  // Multi-layer scroll parallax in Hero
  useEffect(() => {
    if (reducedMotion || !heroRef.current) return undefined;

    const ctx = gsap.context(() => {
      if (gridLayerRef.current) {
        gsap.to(gridLayerRef.current, {
          yPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5
          }
        });
      }
      if (visualLayerRef.current) {
        gsap.to(visualLayerRef.current, {
          yPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5
          }
        });
      }
      if (floatCardRef.current) {
        gsap.to(floatCardRef.current, {
          yPercent: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6
          }
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="top"
      ref={heroRef}
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-surface pt-28 pb-20 sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-28 border-b border-border"
    >
      {/* Layer 1: Subtle architectural grid background */}
      <div
        ref={gridLayerRef}
        aria-hidden="true"
        className="landing-grid-bg absolute inset-0 opacity-45 pointer-events-none"
      />

      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Typography & CTAs */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-tint border border-primary/20 text-primary-text text-xs font-semibold tracking-wide">
              <span>Enterprise Project Management</span>
            </div>

            <h1
              id="hero-heading"
              ref={headlineRef}
              tabIndex={-1}
              className="text-text-primary font-semibold tracking-[-0.035em] leading-[1.04] focus:outline-none"
              style={{ fontSize: 'clamp(2.35rem, 5vw, 4.25rem)' }}
            >
              Structured execution for teams that{' '}
              <span
                className="landing-weight-shift text-primary"
                data-settled={weightSettled ? 'true' : 'false'}
              >
                ship on schedule.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-text-secondary leading-relaxed max-w-2xl">
              Plan work on Kanban boards, track daily progress across five fixed states, enforce
              role-based permissions, and maintain a complete audit trail in one workspace.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/register"
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white font-semibold text-sm rounded-xl shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus focus-visible:ring-offset-2"
              >
                <span>Get started</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="min-h-[44px] inline-flex items-center justify-center px-5 py-3 bg-surface hover:bg-surface-muted text-text-primary border border-border font-semibold text-sm rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
              >
                Sign in
              </Link>
            </div>

            {/* Verified Capability Captions */}
            <ul className="pt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm text-text-muted">
              {HERO_CAPTIONS.map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column: 3D Scene / SVG Poster + Floating UI Fragment */}
          <div className="lg:col-span-5 relative">
            <div
              ref={visualLayerRef}
              className="relative aspect-[560/440] w-full max-w-[540px] mx-auto rounded-2xl border border-border bg-surface-muted/60 p-3 sm:p-4 shadow-xs overflow-hidden"
            >
              {/* Static SVG Poster (always present initially & as fallback) */}
              <div
                className={`w-full h-full transition-opacity duration-500 ${
                  sceneReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
                }`}
              >
                <HeroPoster className="w-full h-full" />
              </div>

              {/* Lazy Three.js Canvas */}
              {mount3D && (
                <div
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    sceneReady ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <Suspense fallback={null}>
                    <HeroScene heroRef={heroRef} onReady={() => setSceneReady(true)} />
                  </Suspense>
                </div>
              )}

              {/* Parallax Floating Fragment Card */}
              <div
                ref={floatCardRef}
                className="hidden sm:flex items-center gap-2.5 absolute bottom-4 left-4 bg-surface border border-border rounded-xl px-3.5 py-2.5 shadow-sm"
              >
                <span className="w-2 h-2 rounded-full bg-status-done shrink-0" aria-hidden="true" />
                <div className="text-xs">
                  <div className="font-semibold text-text-primary">Daily Tracker synced</div>
                  <div className="text-text-muted">5 operational states · Live audit</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle Scroll Cue */}
        <div className="mt-12 flex justify-start">
          <a
            href="#product"
            onClick={(e) => {
              e.preventDefault();
              onScrollCue?.('#product');
            }}
            className="inline-flex items-center gap-2 text-xs font-medium text-text-muted hover:text-text-primary transition-colors py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus rounded-lg"
          >
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Explore workflow</span>
          </a>
        </div>
      </div>
    </section>
  );
}
