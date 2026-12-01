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
      className="relative bg-surface pt-10 pb-0 lg:pt-16 overflow-hidden min-h-[calc(100svh-72px)] flex flex-col justify-between"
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

          {/* Right Column: Richer 3D Scene + Aurora Glow + Floating UI Fragments */}
          <div className="lg:col-span-6 relative min-h-[400px] sm:min-h-[480px] flex items-center justify-center landing-hero-glow rounded-3xl">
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

            {/* Floating UI Fragment 1: Task Card */}
            <div className="absolute top-6 left-2 sm:left-6 bg-surface border border-primary/20 rounded-2xl p-4 landing-shadow-float w-60 z-20 pointer-events-none">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-primary-tint text-primary-text">
                  Infrastructure
                </span>
                <span className="text-[12px] leading-[16px] font-medium text-text-muted tabular-nums">
                  TF-204
                </span>
              </div>
              <p className="text-[14px] leading-[20px] font-semibold text-text-primary">API gateway migration</p>
              <p className="text-[12px] leading-[16px] font-medium text-text-muted mt-1 tabular-nums">Due Dec 14</p>
            </div>

            {/* Floating UI Fragment 2: Blocked Status Chip */}
            <div className="hidden sm:inline-flex absolute top-1/2 -translate-y-4 right-0 sm:right-3 bg-surface border border-danger/25 rounded-full px-3.5 py-2 landing-shadow-float items-center gap-2 z-20 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-danger-tint text-danger-text">
                <span className="w-1.5 h-1.5 rounded-full bg-danger" aria-hidden="true" />
                <span className="text-[12px] leading-[16px] font-semibold">Blocked</span>
              </span>
              <span className="text-[12px] leading-[16px] font-medium text-text-secondary">Needs sign-off</span>
            </div>

            {/* Floating UI Fragment 3: Avatar Stack */}
            <div className="absolute bottom-6 sm:bottom-8 left-4 sm:left-10 bg-surface border border-primary/20 rounded-2xl px-4 py-2.5 landing-shadow-float flex items-center gap-3 z-20 pointer-events-none">
              <div className="flex -space-x-1.5" aria-hidden="true">
                <span className="w-7 h-7 rounded-full bg-primary text-white border-2 border-surface flex items-center justify-center text-[11px] font-semibold">
                  AK
                </span>
                <span className="w-7 h-7 rounded-full bg-landing-indigo text-white border-2 border-surface flex items-center justify-center text-[11px] font-semibold">
                  RM
                </span>
                <span className="w-7 h-7 rounded-full bg-landing-cyan text-white border-2 border-surface flex items-center justify-center text-[11px] font-semibold">
                  SP
                </span>
              </div>
              <span className="text-[12px] leading-[16px] font-semibold text-text-primary">Delivery team active</span>
            </div>
          </div>
        </div>

        {/* Below-the-fold product window peek */}
        <div className="mt-6 lg:mt-8 pt-2">
          <div className="rounded-t-2xl border border-b-0 border-primary/20 bg-landing-wash-blue px-5 py-2.5 flex items-center justify-between gap-4 landing-shadow-soft">
            <div className="flex items-center gap-2" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-danger/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-warning/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-success/70" />
            </div>
            <div className="px-4 py-1 rounded-lg bg-surface border border-border text-[12px] font-medium text-text-secondary truncate">
              pmtmgmt.solarman.in/w/engineering/q4-roadmap
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success-tint text-success-text text-[12px] font-semibold shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
              Live workspace
            </span>
          </div>
          <div className="hidden sm:grid grid-cols-3 gap-3 bg-surface border-x border-primary/20 px-5 pt-3 pb-2">
            <div className="rounded-t-lg bg-landing-wash-blue/70 border border-b-0 border-primary/15 px-3 py-1.5 text-[12px] font-semibold text-primary-text">To Do · 3</div>
            <div className="rounded-t-lg bg-landing-wash-indigo/70 border border-b-0 border-landing-indigo/15 px-3 py-1.5 text-[12px] font-semibold text-landing-indigo">In Progress · 2</div>
            <div className="rounded-t-lg bg-landing-wash-mint/70 border border-b-0 border-success/15 px-3 py-1.5 text-[12px] font-semibold text-success-text">Done · 4</div>
          </div>
        </div>
      </div>
    </section>
  );
}
