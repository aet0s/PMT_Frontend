// client/src/components/Landing/Hero.jsx
import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, History, Shield, ArrowDown } from 'lucide-react';
import { safeLazy } from '../../lib/safeLazy';
import { useSplitText } from '../../hooks/useSplitText';
import { useWebGLCapable } from '../../hooks/useWebGLCapable';
import HeroPoster from './HeroPoster';

const HeroScene = safeLazy(() => import('./HeroScene'), 'HeroScene');

export default function Hero({ reducedMotion, onNavigateSection }) {
  const sectionRef = useRef(null);
  const headlineRef = useRef(null);
  const webglCapable = useWebGLCapable(reducedMotion);
  const [mountScene, setMountScene] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  useSplitText(headlineRef, !reducedMotion);

  useEffect(() => {
    if (!webglCapable) {
      setMountScene(false);
      setSceneReady(false);
      return undefined;
    }

    let cancelled = false;
    const triggerMount = () => {
      if (!cancelled) setMountScene(true);
    };

    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(triggerMount, { timeout: 600 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }

    const timer = setTimeout(triggerMount, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [webglCapable]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-surface pt-10 pb-12 lg:pt-24 lg:pb-16 overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Copy & Actions */}
          <div className="lg:col-span-7 relative z-10">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-primary-tint border border-border mb-5 lg:mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
              <span className="text-[12px] leading-[16px] tracking-[0.1px] font-medium text-primary-text">
                Enterprise Project Management
              </span>
            </div>

            <h1
              ref={headlineRef}
              tabIndex={-1}
              aria-label="Plan, track and deliver work with full visibility."
              className="text-[32px] leading-[38px] tracking-[-0.8px] lg:text-[76px] lg:leading-[80px] lg:tracking-[-2.2px] font-bold text-text-primary text-balance focus:outline-none"
            >
              Plan, track and{' '}
              <span className="font-light landing-weight-shift">deliver</span> work with{' '}
              <span className="font-light landing-weight-shift">full visibility.</span>
            </h1>

            <p className="text-[16px] leading-[26px] lg:text-[18px] lg:leading-[28px] font-normal text-text-secondary mt-4 lg:mt-6 max-w-xl text-pretty">
              One workspace for projects, daily progress and team access, built for organizations that need control.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 mt-7 lg:mt-8">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 min-h-[44px] rounded-lg bg-primary hover:bg-primary-hover text-white text-[14px] leading-[20px] font-medium shrink-0 whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Get started
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 min-h-[44px] rounded-lg bg-surface hover:bg-surface-muted text-text-primary border border-border text-[14px] leading-[20px] font-medium shrink-0 whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Sign in
              </Link>
            </div>

            {/* Quiet capability labels */}
            <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2.5 mt-7 lg:mt-10 pt-5 lg:pt-6 border-t border-border">
              <div className="inline-flex items-center gap-2 text-text-muted">
                <ShieldCheck className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span className="text-[12px] leading-[16px] tracking-[0.1px] font-medium">Role-based access</span>
              </div>
              <div className="inline-flex items-center gap-2 text-text-muted">
                <History className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span className="text-[12px] leading-[16px] tracking-[0.1px] font-medium">Audit trail</span>
              </div>
              <div className="inline-flex items-center gap-2 text-text-muted">
                <Shield className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span className="text-[12px] leading-[16px] tracking-[0.1px] font-medium">Two-factor sign-in</span>
              </div>
            </div>
          </div>

          {/* Right Column: Isometric Poster + Lazy WebGL Scene + Floating UI Fragments */}
          <div className="lg:col-span-5 relative min-h-[380px] sm:min-h-[420px] flex items-center justify-center landing-hero-glow rounded-2xl">
            <HeroPoster hiddenForWebGL={sceneReady} />

            {mountScene && webglCapable && (
              <Suspense fallback={null}>
                <HeroScene
                  heroSectionRef={sectionRef}
                  onReady={() => setSceneReady(true)}
                  onFallback={() => setMountScene(false)}
                />
              </Suspense>
            )}

            {/* Floating UI Fragment 1: Task Card with Blue Label Chip */}
            <div className="absolute top-6 left-2 sm:left-4 bg-surface border border-border rounded-xl p-3.5 landing-shadow-float w-56 z-20 pointer-events-none">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] leading-[14px] tracking-[0.2px] font-medium px-2 py-0.5 rounded-full bg-primary-tint text-primary-text">
                  Infrastructure
                </span>
                <span className="text-[11px] leading-[14px] tracking-[0.2px] font-medium text-text-muted tabular-nums">
                  TF-204
                </span>
              </div>
              <p className="text-[14px] leading-[20px] font-medium text-text-primary">API gateway migration</p>
              <p className="text-[12px] leading-[16px] font-medium text-text-muted mt-1 tabular-nums">Due Dec 14</p>
            </div>

            {/* Floating UI Fragment 2: Blocked Red Status Chip */}
            <div className="hidden sm:inline-flex absolute top-1/2 -translate-y-4 right-0 sm:right-2 bg-surface border border-border rounded-full px-3 py-1.5 landing-shadow-float items-center gap-2 z-20 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-danger-tint text-text-primary">
                <span className="w-1.5 h-1.5 rounded-full bg-danger" aria-hidden="true" />
                <span className="text-[12px] leading-[16px] font-medium">Blocked</span>
              </span>
              <span className="text-[12px] leading-[16px] font-medium text-text-secondary">Needs sign-off</span>
            </div>

            {/* Floating UI Fragment 3: Tiny Avatar Stack */}
            <div className="absolute bottom-6 sm:bottom-8 left-4 sm:left-10 bg-surface border border-border rounded-xl px-3.5 py-2.5 landing-shadow-float flex items-center gap-3 z-20 pointer-events-none">
              <div className="flex -space-x-1.5" aria-hidden="true">
                <span className="w-6 h-6 rounded-full bg-primary-tint border-2 border-surface flex items-center justify-center text-[10px] font-semibold text-primary-text">
                  AK
                </span>
                <span className="w-6 h-6 rounded-full bg-surface-muted border-2 border-surface flex items-center justify-center text-[10px] font-semibold text-text-secondary">
                  RM
                </span>
                <span className="w-6 h-6 rounded-full bg-surface-muted border-2 border-surface flex items-center justify-center text-[10px] font-semibold text-text-muted">
                  SP
                </span>
              </div>
              <span className="text-[12px] leading-[16px] font-medium text-text-secondary">Delivery team active</span>
            </div>
          </div>
        </div>

        {/* Subtle Scroll Indicator */}
        <div className="mt-10 lg:mt-14 flex items-center justify-center">
          <a
            href="#capabilities"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection?.('#capabilities');
            }}
            className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors duration-150 px-3 py-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="text-[12px] leading-[16px] tracking-[0.1px] font-medium">Scroll to explore</span>
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
