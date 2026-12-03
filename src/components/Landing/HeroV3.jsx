// client/src/components/Landing/HeroV3.jsx
// Content-driven light-mode Hero with tight headline-to-window spacing (32-56px),
// rebalanced flanking data widgets, parallax vectors, and sticky scroll expansion.
// Mobile & reduced-motion: clean static vertical layout with poster/video below copy.

import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, TrendingUp, CheckCircle2 } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSplitText } from '../../hooks/useSplitText';
import HeroParallaxVectors from './HeroParallaxVectors';
import SmartVideo from './SmartVideo';

gsap.registerPlugin(ScrollTrigger);

export default function HeroV3({ reducedMotion }) {
  const outerRef = useRef(null);
  const stageRef = useRef(null);
  const copyRef = useRef(null);
  const headlineRef = useRef(null);
  const windowRef = useRef(null);
  const leftWidgetsRef = useRef(null);
  const rightWidgetsRef = useRef(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useSplitText(headlineRef, !reducedMotion);

  const useStickyPanZoom = isDesktop && !reducedMotion;

  useEffect(() => {
    const outer = outerRef.current;
    const stage = stageRef.current;
    const win = windowRef.current;
    const copy = copyRef.current;
    if (!outer || !stage || !win || !copy || !useStickyPanZoom) return undefined;

    const ctx = gsap.context(() => {
      // Subtle entrance rise (<= 28px) without creating any initial gap
      gsap.from(win, {
        y: 28,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: '+=920',
          pin: true,
          pinType: 'fixed',
          pinSpacing: true,
          scrub: true,
          anticipatePin: 1,
          refreshPriority: 10,
          invalidateOnRefresh: true,
        },
      });

      // Stage 1 -> 2: Copy and flanking widgets rise upward and fade out
      tl.to(
        copy,
        { y: -120, opacity: 0, ease: 'power1.in', duration: 0.42 },
        0
      );

      if (leftWidgetsRef.current) {
        tl.to(
          leftWidgetsRef.current,
          { y: -150, x: -32, opacity: 0, ease: 'power1.in', duration: 0.42 },
          0
        );
      }

      if (rightWidgetsRef.current) {
        tl.to(
          rightWidgetsRef.current,
          { y: -160, x: 32, opacity: 0, ease: 'power1.in', duration: 0.42 },
          0
        );
      }

      // Stage 2 -> 3: Window rises to vertical center and expands cleanly within viewport
      tl.to(
        win,
        {
          y: () => {
            const rect = win.getBoundingClientRect();
            const currentCenter = rect.top + rect.height / 2;
            return window.innerHeight / 2 - currentCenter;
          },
          scale: () => Math.min(1.12, (window.innerWidth * 0.96) / Math.max(win.offsetWidth, 1)),
          borderRadius: '14px',
          ease: 'power2.inOut',
          duration: 0.72,
        },
        0.18
      );
    }, outer);

    return () => ctx.revert();
  }, [useStickyPanZoom]);

  return (
    <section
      ref={outerRef}
      data-flow-anchor="hero"
      data-flow-side="left"
      className="relative overflow-x-clip"
    >
      <div
        ref={stageRef}
        className={`relative flex flex-col items-center pt-[calc(72px+clamp(2.75rem,5vw,4.75rem))] pb-10 ${
          useStickyPanZoom ? 'min-h-screen overflow-hidden' : ''
        }`}
      >
        <HeroParallaxVectors reducedMotion={reducedMotion} />

        {/* Flanking TaskFlow visual widgets (desktop only, balanced around headline & window) */}
        {isDesktop && (
          <>
            <div
              ref={leftWidgetsRef}
              aria-hidden="true"
              className="hidden xl:flex flex-col gap-4 absolute left-8 2xl:left-16 top-[22%] z-20 pointer-events-none"
            >
              <div className="w-52 rounded-2xl bg-surface border border-border p-3.5 landing-shadow-v3">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="landing-font-mono text-[10px] uppercase tracking-[0.1em] text-text-muted font-semibold">
                    Sprint Velocity
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-tint text-primary-text text-[10px] font-bold">
                    <TrendingUp className="w-3 h-3" />
                    84 cards
                  </span>
                </div>
                <div className="flex items-end gap-1.5 h-12 pt-1">
                  <span className="flex-1 h-4 rounded-t-md bg-primary-tint" />
                  <span className="flex-1 h-7 rounded-t-md bg-primary-tint" />
                  <span className="flex-1 h-5 rounded-t-md bg-landing-wash-indigo" />
                  <span className="flex-1 h-9 rounded-t-md bg-primary/40" />
                  <span className="flex-1 h-8 rounded-t-md bg-primary/65" />
                  <span className="flex-1 h-12 rounded-t-md bg-primary" />
                </div>
              </div>

              <div className="w-56 ml-6 rounded-2xl bg-surface border border-border p-3.5 landing-shadow-v3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[12px] font-bold text-text-primary">Daily Tracker</span>
                  <span className="px-2 py-0.5 rounded-md bg-success-tint text-success-text text-[10px] font-bold">
                    5 states
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-text-muted mt-1">
                  <span>On track · Blocked · Leave</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                </div>
              </div>
            </div>

            <div
              ref={rightWidgetsRef}
              aria-hidden="true"
              className="hidden xl:flex flex-col items-end gap-4 absolute right-8 2xl:right-16 top-[21%] z-20 pointer-events-none"
            >
              <div className="w-52 rounded-2xl bg-surface border border-border p-3.5 landing-shadow-v3">
                <div className="flex items-center justify-between mb-2">
                  <span className="landing-font-mono text-[10px] uppercase tracking-[0.1em] text-text-muted font-semibold">
                    Weekly Output
                  </span>
                  <span className="text-[11px] font-bold text-text-primary">7 Boards</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5 items-end h-12">
                  <div className="h-6 rounded-lg bg-surface-muted border border-border" />
                  <div className="h-9 rounded-lg bg-landing-wash-cyan border border-landing-cyan/25" />
                  <div className="h-12 rounded-lg bg-primary text-white flex items-start justify-center pt-1 text-[9px] font-bold">
                    Thu
                  </div>
                  <div className="h-8 rounded-lg bg-landing-wash-indigo border border-landing-indigo/25" />
                  <div className="h-5 rounded-lg bg-surface-muted border border-border" />
                </div>
              </div>

              <div className="flex items-center gap-2.5 mr-3">
                <div className="rounded-full bg-surface border border-border px-3 py-1.5 landing-shadow-v3 inline-flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-primary-tint text-primary-text flex items-center justify-center">
                    <ShieldCheck className="w-3 h-3" />
                  </span>
                  <span className="text-[11px] font-bold text-text-primary">2FA + Audit</span>
                </div>

                <div className="w-24 h-24 rounded-full bg-primary text-white flex flex-col items-center justify-center text-center p-2.5 landing-shadow-v3">
                  <span className="text-[22px] leading-none font-extrabold tabular-nums">86</span>
                  <span className="text-[9px] leading-[12px] font-medium mt-1">
                    RBAC perms
                  </span>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Hero Copy Block (Content-driven, zero empty gap below) */}
        <div
          ref={copyRef}
          className="relative z-10 w-full max-w-4xl mx-auto px-5 sm:px-8 text-center"
        >
          <p className="landing-font-mono text-[12px] leading-[16px] tracking-[0.14em] uppercase text-primary-text font-semibold mb-3">
            Enterprise Project Delivery &amp; Governance
          </p>

          <h1
            ref={headlineRef}
            tabIndex={-1}
            aria-label="Plan, track and deliver work with full visibility."
            className="text-[40px] leading-[1.02] tracking-[-0.04em] sm:text-[64px] lg:text-[clamp(3.75rem,5.8vw,5.75rem)] font-extrabold text-text-primary text-balance focus:outline-none"
          >
            Plan, track and{' '}
            <span className="font-light landing-gradient-text">deliver</span>{' '}
            work with{' '}
            <span className="landing-font-serif-accent font-normal text-primary">full</span>{' '}
            <span className="font-light landing-gradient-text">visibility.</span>
          </h1>
        </div>

        {/* Product Video Window: starts 32-56px directly below headline */}
        <div
          ref={windowRef}
          style={{ willChange: 'transform' }}
          className="relative z-10 w-full max-w-[1140px] mx-auto px-4 sm:px-6 mt-[clamp(2rem,3.4vw,3.5rem)]"
        >
          <div className="landing-window-frame flex flex-col p-1.5 sm:p-2 overflow-hidden">
            <div className="shrink-0 flex items-center justify-between px-3 py-1.5 border-b border-border/70 mb-1.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
                <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
                <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
              </div>
              <span className="landing-font-mono text-[11px] text-text-muted">
                Northwind Delivery Studio — Website Revamp
              </span>
              <span className="text-[11px] font-medium text-primary-text bg-primary-tint px-2 py-0.5 rounded-full">
                Live Workspace
              </span>
            </div>
            <SmartVideo
              clipName="c1-hero"
              poster="/landing-media/posters/c1-hero.webp"
              alt="TaskFlow Kanban board in action showing card details and column workflow"
              reducedMotion={reducedMotion}
              width={1280}
              height={800}
              className="rounded-xl w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
