// client/src/components/Landing/FlowLineOverlay.jsx
// Continuous vector flow line weaving from Hero through every section to the Final CTA check node.
// Maps scroll position 1:1 to exact section anchor path lengths so the line never lags behind fast scrolling.

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

export function buildFlowPathData(points, isMobile) {
  if (!points || points.length < 2) {
    return { d: '', nodes: [] };
  }

  if (isMobile) {
    const first = points[0];
    const last = points[points.length - 1];
    const x = 18;
    const d = `M ${x} ${first.y} L ${x} ${last.y}`;
    return {
      d,
      nodes: points.map((p) => ({ ...p, x })),
    };
  }

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const dy = curr.y - prev.y;
    // The incoming and outgoing handles are vertical at each anchor. Matching
    // tangents make neighbouring Bézier segments C1-continuous S-curves.
    const handle = Math.max(72, Math.min(260, Math.abs(dy) * 0.46));
    const cp1y = prev.y + handle;
    const cp2y = curr.y - handle;
    d += ` C ${prev.x.toFixed(1)} ${cp1y.toFixed(1)}, ${curr.x.toFixed(1)} ${cp2y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }

  return { d, nodes: points };
}

export default function FlowLineOverlay({ containerRef, reducedMotion }) {
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const [geom, setGeom] = useState({ width: 1440, height: 4000, d: '', nodes: [] });

  useEffect(() => {
    const container = containerRef?.current;
    if (!container) return undefined;

    let rafId = null;

    const measure = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = container.getBoundingClientRect();
        const width = Math.max(container.clientWidth, 320);
        const height = Math.max(container.scrollHeight, 1000);
        const isMobile = window.innerWidth < 768;

        const anchors = Array.from(container.querySelectorAll('[data-flow-anchor]'));
        const points = anchors.map((el, idx) => {
          const r = el.getBoundingClientRect();
          const relY = r.top - rect.top + Math.min(r.height * 0.18, 40);
          const side = el.getAttribute('data-flow-side');
          let relX = width * 0.5;
          if (!isMobile) {
            if (side === 'left') relX = Math.max(36, width * 0.055);
            else if (side === 'right') relX = Math.min(width - 36, width * 0.945);
            else if (side === 'center') relX = width * 0.5;
            else relX = idx % 2 === 0 ? width * 0.06 : width * 0.94;
          } else {
            relX = 18;
          }
          return {
            id: el.getAttribute('data-flow-anchor') || `node-${idx}`,
            x: relX,
            y: Math.max(isMobile ? 104 : 40, Math.min(height - 40, relY)),
            isShield: el.getAttribute('data-flow-anchor') === 'security',
            isCheck: el.getAttribute('data-flow-anchor') === 'cta',
          };
        });

        const { d, nodes } = buildFlowPathData(points, isMobile);
        setGeom((prev) =>
          prev.width === width && prev.height === height && prev.d === d
            ? prev
            : { width, height, d, nodes }
        );
      });
    };

    measure();

    let resizeTimer = null;
    const debouncedMeasure = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(measure, 150);
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(debouncedMeasure) : null;
    if (ro) ro.observe(container);
    window.addEventListener('resize', debouncedMeasure, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', debouncedMeasure);
    };
  }, [containerRef]);

  useEffect(() => {
    const pathEl = pathRef.current;
    const container = containerRef?.current;
    if (!pathEl || !container || !geom.d || reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      // Map vertical viewport focal point directly to the closest SVG path length
      // so the stroke never lags behind fast scrolling or pinned sections.
      const totalLen = pathEl.getTotalLength();
      const sampleCount = 120;
      const samples = [];
      for (let i = 0; i <= sampleCount; i++) {
        const len = (i / sampleCount) * totalLen;
        const pt = pathEl.getPointAtLength(len);
        samples.push({ len, y: pt.y });
      }

      const containerTop = container.getBoundingClientRect().top + window.scrollY;
      pathEl.style.strokeDasharray = `${totalLen} ${totalLen}`;
      pathEl.style.strokeDashoffset = `${totalLen}`;

      ScrollTrigger.create({
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        // No scrub interpolation: write the stroke directly from each scroll
        // update so Lenis/native fast scrolling cannot make it visibly lag.
        onUpdate: () => {
          const focalY = Math.max(0, window.scrollY - containerTop + window.innerHeight * 0.52);
          let targetLen = totalLen;
          for (let i = 0; i < samples.length; i++) {
            if (samples[i].y >= focalY) {
              if (i === 0) {
                targetLen = samples[0].len;
              } else {
                const prev = samples[i - 1];
                const curr = samples[i];
                const t = (focalY - prev.y) / Math.max(1, curr.y - prev.y);
                targetLen = prev.len + t * (curr.len - prev.len);
              }
              break;
            }
          }
          const offset = Math.max(0, totalLen - targetLen);
          pathEl.style.strokeDashoffset = `${offset.toFixed(1)}`;
        },
      });

      const nodeEls = svgRef.current?.querySelectorAll('[data-flow-node]');
      nodeEls?.forEach((nodeEl) => {
        gsap.fromTo(
          nodeEl,
          { scale: 0.7, opacity: 0.4, transformOrigin: 'center center' },
          {
            scale: 1,
            opacity: 1,
            duration: 0.35,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: nodeEl,
              start: 'top 65%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, svgRef);

    return () => ctx.revert();
  }, [geom.d, containerRef, reducedMotion]);

  if (!geom.d) return null;

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      width={geom.width}
      height={geom.height}
      viewBox={`0 0 ${geom.width} ${geom.height}`}
      fill="none"
      className="pointer-events-none absolute inset-0 w-full h-full z-0 overflow-visible"
    >
      <defs>
        <linearGradient id="tf-flow-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.65" />
          <stop offset="48%" stopColor="var(--color-landing-indigo)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--color-landing-cyan)" stopOpacity="0.7" />
        </linearGradient>
      </defs>

      {/* Faint guide track */}
      <path
        d={geom.d}
        stroke="url(#tf-flow-gradient)"
        strokeWidth="1.5"
        strokeDasharray="5 7"
        strokeOpacity={reducedMotion ? '0.22' : '0.14'}
        strokeLinecap="round"
      />

      {/* Animated primary flow stroke */}
      <path
        ref={pathRef}
        d={geom.d}
        stroke="url(#tf-flow-gradient)"
        strokeWidth="2.5"
        strokeOpacity={reducedMotion ? '0.28' : '0.72'}
        strokeLinecap="round"
      />

      {/* Section anchor nodes */}
      {geom.nodes.map((node) => (
        <g key={node.id} data-flow-node={node.id} transform={`translate(${node.x}, ${node.y})`}>
          {node.isCheck ? (
            <>
              <circle r="16" fill="var(--color-primary-tint)" stroke="var(--color-primary)" strokeWidth="2" />
              <path
                d="M -6 0.5 L -1.5 5 L 7 -4.5"
                stroke="var(--color-primary)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          ) : node.isShield ? (
            <>
              <circle r="15" fill="var(--color-landing-wash-indigo)" stroke="var(--color-landing-indigo)" strokeWidth="1.8" />
              <path
                d="M 0 -7 L 6 -4.5 V 1 C 6 4.8 3.2 7.5 0 8.5 C -3.2 7.5 -6 4.8 -6 1 V -4.5 Z"
                fill="none"
                stroke="var(--color-landing-indigo)"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </>
          ) : (
            <>
              <circle r="10" fill="var(--color-surface)" stroke="var(--color-primary)" strokeWidth="2" strokeOpacity="0.45" />
              <circle r="4" fill="var(--color-primary)" />
            </>
          )}
        </g>
      ))}
    </svg>
  );
}
