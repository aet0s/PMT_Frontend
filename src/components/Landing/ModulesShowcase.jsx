// client/src/components/Landing/ModulesShowcase.jsx
// Interactive 9-module list: desktop hover/focus reveals a smooth cursor-following screenshot preview
// while inline SVG line art draws; mobile uses an accessible accordion.

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import gsap from 'gsap';
import { MODULES_LIST } from '../../lib/landingDataV3';

function ModuleLineGlyph({ type, active }) {
  const strokeClass = active ? 'text-primary' : 'text-text-muted';
  const paths = {
    board: <><rect x="3" y="4" width="18" height="16" rx="3" /><line x1="9" y1="4" x2="9" y2="20" /><line x1="15" y1="4" x2="15" y2="20" /></>,
    tasks: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8 12l2.5 2.5L16 9" /></>,
    tracker: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>,
    notes: <><path d="M5 4h14v11l-5 5H5z" /><path d="M14 15v5" /></>,
    roles: <><circle cx="9" cy="9" r="3" /><path d="M4 19c0-3 2.5-5 5-5s5 2 5 5" /><path d="M16 11l2 2 3-4" /></>,
    audit: <><path d="M6 4h12v16H6z" /><line x1="9" y1="9" x2="15" y2="9" /><line x1="9" y1="13" x2="15" y2="13" /></>,
    bell: <><path d="M18 16H6l1.5-2.5V10a4.5 4.5 0 019 0v3.5z" /><path d="M10 19a2 2 0 004 0" /></>,
    reports: <><line x1="5" y1="19" x2="19" y2="19" /><rect x="7" y="11" width="2.5" height="6" rx="1" /><rect x="11" y="7" width="2.5" height="10" rx="1" /><rect x="15" y="9" width="2.5" height="8" rx="1" /></>,
    shield: <><path d="M12 3l7 3v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6z" /><path d="M9.5 12l2 2 3.5-4" /></>,
  };

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 transition-colors duration-200 ${strokeClass}`}
      aria-hidden="true"
    >
      {paths[type] || paths.board}
    </svg>
  );
}

export default function ModulesShowcase({ reducedMotion }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [openMobileIdx, setOpenMobileIdx] = useState(0);
  const previewRef = useRef(null);
  const xToRef = useRef(null);
  const yToRef = useRef(null);

  useEffect(() => {
    const el = previewRef.current;
    if (!el || reducedMotion) return undefined;
    const finePointer =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return undefined;

    xToRef.current = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
    yToRef.current = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

    return () => {
      xToRef.current = null;
      yToRef.current = null;
    };
  }, [reducedMotion]);

  const handleMouseMove = (e) => {
    if (reducedMotion || !xToRef.current || !yToRef.current) return;
    xToRef.current(Math.min(window.innerWidth - 380, e.clientX + 28));
    yToRef.current(Math.max(88, Math.min(window.innerHeight - 260, e.clientY - 120)));
  };

  const activeModule = hoveredIdx !== null ? MODULES_LIST[hoveredIdx] : null;

  return (
    <section
      id="modules"
      data-flow-anchor="modules"
      data-flow-side="left"
      onMouseMove={handleMouseMove}
      className="relative z-10 py-20 lg:py-28"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="landing-font-mono text-[12px] tracking-[0.14em] uppercase text-primary-text font-semibold mb-3">
              Integrated modules
            </p>
            <h2 className="text-[34px] leading-[1.08] tracking-[-0.03em] sm:text-[50px] lg:text-[56px] font-extrabold text-text-primary text-balance">
              Everything your delivery office <span className="font-light landing-gradient-text">actually uses.</span>
            </h2>
          </div>

          {/* Floating real workspace screenshot cutout */}
          <div className="hidden xl:block w-[280px] rounded-2xl border border-border bg-surface p-1.5 landing-shadow-v3 -rotate-2">
            <img
              src="/landing-media/screenshots/home-workspaces.webp"
              alt="Northwind Delivery Studio workspaces with icons and team members"
              width={1440}
              height={900}
              loading="lazy"
              decoding="async"
              className="rounded-xl w-full h-auto block"
            />
          </div>
        </div>

        {/* Desktop interactive list */}
        <div className="hidden md:block border-t border-border-strong/70">
          {MODULES_LIST.map((mod, idx) => {
            const isActive = hoveredIdx === idx;
            return (
              <div
                key={mod.id}
                tabIndex={0}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                className="group border-b border-border-strong/70 py-6 px-3 grid grid-cols-12 items-center gap-4 transition-colors duration-150 hover:bg-surface/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl cursor-default"
              >
                <div className="col-span-1 landing-font-mono text-[13px] text-text-muted">
                  0{idx + 1}
                </div>
                <div className="col-span-4 flex items-center gap-3.5">
                  <ModuleLineGlyph type={mod.iconType} active={isActive} />
                  <h3 className="text-[22px] lg:text-[26px] font-bold tracking-[-0.02em] text-text-primary group-hover:text-primary transition-colors">
                    {mod.title}
                  </h3>
                </div>
                <div className="col-span-7 flex items-center justify-between gap-4">
                  <p className="text-[15px] leading-[22px] text-text-secondary">
                    {mod.description}
                  </p>
                  <span className="landing-font-mono text-[11px] uppercase tracking-[0.1em] text-primary-text bg-primary-tint px-2.5 py-1 rounded-full shrink-0 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                    Preview
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop cursor-following floating preview */}
        {!reducedMotion && (
          <div
            ref={previewRef}
            aria-hidden="true"
            className={`hidden md:block fixed top-0 left-0 z-40 w-[350px] pointer-events-none rounded-2xl border border-border bg-surface p-2 landing-shadow-v3 transition-opacity duration-200 ${
              activeModule ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {activeModule && (
              <>
                <img
                  src={activeModule.screenshot}
                  alt=""
                  width={1440}
                  height={900}
                  className="w-full h-auto rounded-xl object-cover"
                />
                <div className="px-2 pt-2 pb-1 flex items-center justify-between">
                  <span className="text-[12px] font-bold text-text-primary">{activeModule.title}</span>
                  <span className="landing-font-mono text-[10px] text-text-muted">{activeModule.tagline}</span>
                </div>
              </>
            )}
          </div>
        )}

        {/* Mobile accordion */}
        <div className="md:hidden border-t border-border-strong/70">
          {MODULES_LIST.map((mod, idx) => {
            const isOpen = openMobileIdx === idx;
            return (
              <div key={mod.id} className="border-b border-border-strong/70">
                <button
                  type="button"
                  onClick={() => setOpenMobileIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <ModuleLineGlyph type={mod.iconType} active={isOpen} />
                    <span className="text-[18px] font-bold text-text-primary">{mod.title}</span>
                  </div>
                  <ChevronDown
                    className={`w-4.5 h-4.5 text-text-secondary transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: reducedMotion ? 0 : 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 space-y-3">
                        <p className="text-[14px] leading-[21px] text-text-secondary">{mod.description}</p>
                        <img
                          src={mod.screenshot}
                          alt={`${mod.title} screen preview`}
                          width={1440}
                          height={900}
                          loading="lazy"
                          className="w-full h-auto rounded-2xl border border-border"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
