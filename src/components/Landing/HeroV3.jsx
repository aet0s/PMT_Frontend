// client/src/components/Landing/HeroV3.jsx
// Outcrowd-inspired 3-stage sticky Hero choreography in light mode.
// 1) Initial load: Centered H1 + subheadline + peeking product video window flanked by straight TaskFlow data widgets.
// 2) Early scroll: Headline & flanking widgets glide upward and fade out while video rises to center.
// 3) Full-screen fit: Video window becomes an exact edge-to-edge 100vw x 100vh stage.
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
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: '+=1250',
          pin: true,
          pinType: 'fixed',
          pinSpacing: true,
          scrub: true,
          anticipatePin: 1,
          refreshPriority: 10,
          invalidateOnRefresh: true,
        },
      });

      // Explicit dimensions avoid the old scale cap, which left white margins on
      // wide viewports. The product frame itself is the full-screen stage.
      tl.set(win, {
        top: () => window.innerHeight * 0.65,
        width: () => Math.min(window.innerWidth * 0.92, 1240),
        height: () => Math.min(window.innerHeight * 0.92, 760),
        xPercent: -50,
        yPercent: 0,
        borderRadius: '24px',
      }, 0);

      // Stage 1 -> 2: Copy and flanking widgets rise upward and fade out
      tl.to(
        copy,
        { y: -140, opacity: 0, ease: 'power1.in', duration: 0.42 },
        0
      );

      if (leftWidgetsRef.current) {
        tl.to(
          leftWidgetsRef.current,
          { y: -180, x: -40, opacity: 0, ease: 'power1.in', duration: 0.44 },
          0
        );
      }

      if (rightWidgetsRef.current) {
        tl.to(
          rightWidgetsRef.current,
          { y: -200, x: 40, opacity: 0, ease: 'power1.in', duration: 0.44 },
          0
        );
      }

      // Stage 2: move the still-contained window to the visual centre.
      tl.to(
        win,
        {
          top: '50%',
          yPercent: -50,
          width: () => Math.min(window.innerWidth * 0.84, 1240),
          height: () => Math.min(window.innerHeight * 0.76, 760),
          borderRadius: '18px',
          ease: 'power2.inOut',
          duration: 0.42,
        },
        0.2
      );

      // Stage 3: occupy the complete pinned viewport. SmartVideo keeps its
      // native 8:5 aspect ratio, so the board is never stretched or cropped.
      tl.to(win, {
        top: '50%',
        yPercent: -50,
        width: () => window.innerWidth,
        height: () => window.innerHeight,
        borderRadius: '0px',
        ease: 'power2.inOut',
        duration: 0.38,
      }, 0.62);
    }, outer);

    return () => ctx.revert();
  }, [useStickyPanZoom]);

  return (
    <section
      ref={outerRef}
      data-flow-anchor="hero"
      data-flow-side="left"
      className={`relative overflow-x-clip ${useStickyPanZoom ? '' : 'pt-24 pb-16'}`}
    >
      <div
        ref={stageRef}
        className={
          useStickyPanZoom
            ? 'h-screen overflow-hidden'
            : 'relative'
        }
      >
        <HeroParallaxVectors reducedMotion={reducedMotion} />

        {/* Flanking unique straight TaskFlow visual widgets (desktop only) */}
        {isDesktop && (
          <>
            <div
              ref={leftWidgetsRef}
              aria-hidden="true"
              className="hidden lg:flex flex-col gap-5 absolute left-6 xl:left-14 top-[28%] z-20 pointer-events-none"
            >
              <div className="w-56 rounded-2xl bg-surface border border-border p-4 landing-shadow-v3">
                <div className="flex items-center justify-between mb-3">
                  <span className="landing-font-mono text-[10px] uppercase tracking-[0.1em] text-text-muted font-semibold">
                    Sprint Velocity
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-tint text-primary-text text-[10px] font-bold">
                    <TrendingUp className="w-3 h-3" />
                    84 cards
                  </span>
                </div>
                <div className="flex items-end gap-1.5 h-14 pt-2">
                  <span className="flex-1 h-5 rounded-t-md bg-primary-tint" />
                  <span className="flex-1 h-8 rounded-t-md bg-primary-tint" />
                  <span className="flex-1 h-6 rounded-t-md bg-landing-wash-indigo" />
                  <span className="flex-1 h-11 rounded-t-md bg-primary/40" />
                  <span className="flex-1 h-9 rounded-t-md bg-primary/65" />
                  <span className="flex-1 h-14 rounded-t-md bg-primary" />
                </div>
              </div>

              <div className="w-60 ml-8 rounded-2xl bg-surface border border-border p-4 landing-shadow-v3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12px] font-bold text-text-primary">Daily Tracker</span>
                  <span className="px-2 py-0.5 rounded-md bg-success-tint text-success-text text-[10px] font-bold">
                    5 states
                  </span>
                </div>
                <svg className="w-full h-10 text-primary" viewBox="0 0 180 40" fill="none">
                  <path
                    d="M4 32 C 30 28, 45 14, 72 20 C 98 26, 120 8, 176 6"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <circle cx="176" cy="6" r="3.5" fill="currentColor" />
                </svg>
                <div className="mt-2 flex items-center justify-between text-[10px] text-text-muted">
                  <span>On track · Blocked · Leave</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                </div>
              </div>
            </div>

            <div
              ref={rightWidgetsRef}
              aria-hidden="true"
              className="hidden lg:flex flex-col items-end gap-5 absolute right-6 xl:right-14 top-[26%] z-20 pointer-events-none"
            >
              <div className="w-56 rounded-2xl bg-surface border border-border p-4 landing-shadow-v3">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="landing-font-mono text-[10px] uppercase tracking-[0.1em] text-text-muted font-semibold">
                    Weekly Output
                  </span>
                  <span className="text-[11px] font-bold text-text-primary">7 Boards</span>
                </div>
                <div className="grid grid-cols-5 gap-2 items-end h-14">
                  <div className="h-7 rounded-lg bg-surface-muted border border-border" />
                  <div className="h-10 rounded-lg bg-landing-wash-cyan border border-landing-cyan/25" />
                  <div className="h-14 rounded-lg bg-primary text-white flex items-start justify-center pt-1 text-[9px] font-bold">
                    Thu
                  </div>
                  <div className="h-9 rounded-lg bg-landing-wash-indigo border border-landing-indigo/25" />
                  <div className="h-6 rounded-lg bg-surface-muted border border-border" />
                </div>
              </div>

              <div className="flex items-center gap-3 mr-4">
                <div className="rounded-full bg-surface border border-border px-3.5 py-2 landing-shadow-v3 inline-flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary-tint text-primary-text flex items-center justify-center">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-[11px] font-bold text-text-primary">2FA + Audit</span>
                </div>

                <div className="w-28 h-28 rounded-full bg-primary text-white flex flex-col items-center justify-center text-center p-3 landing-shadow-v3">
                  <span className="text-[26px] leading-none font-extrabold tabular-nums">86</span>
                  <span className="text-[10px] leading-[13px] font-medium mt-1">
                    RBAC permissions
                  </span>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Hero Copy Block (Headline + Subheadline) */}
        <div
          ref={copyRef}
          className={
            useStickyPanZoom
              ? 'absolute z-10 top-20 lg:top-24 left-1/2 -translate-x-1/2 w-full max-w-4xl px-5 sm:px-8 text-center'
              : 'relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center'
          }
        >
          <p className="landing-font-mono text-[12px] leading-[16px] tracking-[0.14em] uppercase text-primary-text font-semibold mb-4">
            Enterprise Project Delivery &amp; Governance
          </p>

          <h1
            ref={headlineRef}
            tabIndex={-1}
            aria-label="Plan, track and deliver work with full visibility."
            className="text-[44px] leading-[1.02] tracking-[-0.04em] sm:text-[68px] lg:text-[clamp(4.2rem,6.4vw,6.25rem)] font-extrabold text-text-primary text-balance focus:outline-none"
          >
            Plan, track and{' '}
            <span className="font-light landing-gradient-text">deliver</span>{' '}
            work with{' '}
            <span className="landing-font-serif-accent font-normal text-primary">full</span>{' '}
            <span className="font-light landing-gradient-text">visibility.</span>
          </h1>

          <p className="text-[17px] leading-[26px] sm:text-[19px] sm:leading-[29px] font-normal text-text-secondary mt-5 max-w-2xl mx-auto text-pretty">
            One unified workspace for Kanban boards, 5-state Daily Tracker check-ins, and tenant-isolated governance.
          </p>
        </div>

        {/* Product Video Window */}
        <div
          ref={windowRef}
          className={`z-10 ${
            useStickyPanZoom ? 'absolute left-1/2 overflow-hidden' : 'relative w-full mx-auto max-w-[1120px] px-4 sm:px-6 mt-10'
          }`}
        >
          <div className={`landing-window-frame h-full flex flex-col p-1.5 sm:p-2 ${useStickyPanZoom ? 'rounded-[inherit]' : ''}`}>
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
              fill={useStickyPanZoom}
              className="rounded-xl flex-1 min-h-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
