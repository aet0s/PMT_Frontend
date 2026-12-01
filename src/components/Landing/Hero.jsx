// client/src/components/Landing/Hero.jsx
import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, History, Shield, ArrowRight } from 'lucide-react';
import { safeLazy } from '../../lib/safeLazy';
import { useSplitText } from '../../hooks/useSplitText';
import { useWebGLCapable } from '../../hooks/useWebGLCapable';
import HeroPoster from './HeroPoster';

const HeroScene = safeLazy(() => import('./HeroScene'), 'HeroScene');

export default function Hero({ reducedMotion }) {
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
      className="relative bg-surface py-12 lg:py-20 overflow-x-clip min-h-[calc(100svh-72px)] flex flex-col justify-center"
    >
      {/* Subtle dot-grid texture with edge fade */}
      <div className="absolute inset-0 landing-dot-grid pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-[1280px] w-full mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Copy & Actions */}
          <div className="lg:col-span-6 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-tint border border-primary/20 mb-6">
              <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
              <span className="text-[11px] leading-[16px] tracking-[0.08em] uppercase font-semibold text-primary-text">
                Enterprise Project Management
              </span>
            </div>

            <h1
              ref={headlineRef}
              tabIndex={-1}
              aria-label="Plan, track and deliver work with full visibility."
              className="text-[42px] leading-[1.02] tracking-[-0.03em] sm:text-[64px] lg:text-[clamp(3.2rem,6.4vw,6rem)] lg:leading-[0.98] lg:tracking-[-0.035em] font-extrabold text-text-primary text-balance focus:outline-none"
            >
              Plan, track and{' '}
              <span className="font-light landing-gradient-text">deliver</span> work with{' '}
              <span className="font-light landing-gradient-text">full visibility.</span>
            </h1>

            <p className="text-[17px] leading-[27px] sm:text-[20px] sm:leading-[31px] font-normal text-text-secondary mt-6 max-w-xl text-pretty">
              One workspace for projects, daily progress and team access, built for organizations that need control.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 sm:gap-4 mt-8">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-xl bg-primary hover:bg-primary-hover text-white text-[15px] leading-[22px] font-semibold shrink-0 whitespace-nowrap landing-shadow-primary transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <span>Get started</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-xl bg-surface hover:bg-landing-wash-blue text-text-primary border border-border-strong text-[15px] leading-[22px] font-medium shrink-0 whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Sign in
              </Link>
            </div>

            {/* Capability row with coloured icon chips */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-10 pt-6 border-t border-border">
              <div className="inline-flex items-center gap-2.5 text-text-secondary">
                <span className="w-7 h-7 rounded-lg bg-primary-tint text-primary-text flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-[13px] leading-[18px] font-medium">Role-based access</span>
              </div>
              <div className="inline-flex items-center gap-2.5 text-text-secondary">
                <span className="w-7 h-7 rounded-lg bg-landing-wash-indigo text-landing-indigo flex items-center justify-center shrink-0">
                  <History className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-[13px] leading-[18px] font-medium">Audit trail</span>
              </div>
              <div className="inline-flex items-center gap-2.5 text-text-secondary">
                <span className="w-7 h-7 rounded-lg bg-landing-wash-cyan text-landing-cyan flex items-center justify-center shrink-0">
                  <Shield className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-[13px] leading-[18px] font-medium">Two-factor sign-in</span>
              </div>
            </div>
          </div>

          {/* Right Column: Richer 3D Scene of Real PMT Cards (generous bounds, no clipping) */}
          <div className="lg:col-span-6 relative min-h-[460px] sm:min-h-[540px] flex items-center justify-center">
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

            {/* Floating Real PMT Card 1 */}
            <div className="absolute top-2 left-0 sm:left-2 bg-surface border border-border rounded-2xl p-4 landing-shadow-float w-64 z-20 pointer-events-none">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[12px] leading-[16px] font-semibold text-text-muted tabular-nums">
                  TASK #1
                </span>
                <span className="text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-primary-tint text-primary-text">
                  Feature · Frontend
                </span>
              </div>
              <p className="text-[14px] leading-[20px] font-semibold text-primary-text">Mobile Push Notifications</p>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="text-[12px] leading-[16px] font-medium px-2 py-0.5 rounded-md bg-surface-muted text-text-secondary border border-border tabular-nums">
                  4 comments
                </span>
                <span className="w-6 h-6 rounded-full bg-info-tint text-info-text border border-border text-[11px] font-semibold flex items-center justify-center">
                  PP
                </span>
              </div>
            </div>

            {/* Floating Real PMT Card 2: Checklist */}
            <div className="hidden sm:inline-flex absolute top-1/2 -translate-y-4 right-0 bg-surface border border-border rounded-full px-3.5 py-2 landing-shadow-float items-center gap-2 z-20 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-warning-tint text-warning-text">
                <span className="w-1.5 h-1.5 rounded-full bg-warning" aria-hidden="true" />
                <span className="text-[12px] leading-[16px] font-semibold">Campaign · 2/3</span>
              </span>
              <span className="text-[12px] leading-[16px] font-medium text-text-secondary">A/B Testing</span>
            </div>

            {/* Floating Real PMT Card 3: Board Members */}
            <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-6 bg-surface border border-border rounded-2xl px-4 py-2.5 landing-shadow-float flex items-center gap-3 z-20 pointer-events-none">
              <div className="flex -space-x-1.5" aria-hidden="true">
                <span className="w-7 h-7 rounded-full bg-success-tint text-success-text border-2 border-surface flex items-center justify-center text-[11px] font-semibold">
                  OO
                </span>
                <span className="w-7 h-7 rounded-full bg-warning-tint text-warning-text border-2 border-surface flex items-center justify-center text-[11px] font-semibold">
                  SD
                </span>
                <span className="w-7 h-7 rounded-full bg-info-tint text-info-text border-2 border-surface flex items-center justify-center text-[11px] font-semibold">
                  PP
                </span>
              </div>
              <span className="text-[12px] leading-[16px] font-semibold text-text-primary">5 active board cards</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
