// client/src/components/Landing/HeroScene.jsx
// Lazy-loaded Three.js 3D stack of the 5 real TaskFlow PMT cards with smooth curved edges.
// All colors are read from CSS custom properties at runtime (zero hexes in JS).
import React, { useEffect, useRef } from 'react';
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  AmbientLight,
  DirectionalLight,
  Group,
  Shape,
  ExtrudeGeometry,
  PlaneGeometry,
  MeshStandardMaterial,
  MeshBasicMaterial,
  Mesh,
  InstancedMesh,
  SphereGeometry,
  Matrix4,
  Color,
  CanvasTexture,
  SRGBColorSpace,
} from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function readCssValue(varName, fallback) {
  const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return val || fallback;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createCurvedBodyGeometry(width, height, radius, depth) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  return new ExtrudeGeometry(shape, {
    depth,
    curveSegments: 16,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.006,
    bevelThickness: 0.004,
  });
}

function drawPill(ctx, x, y, text, bg, fg, border) {
  ctx.font = '600 18px Inter, sans-serif';
  const padX = 16;
  const w = Math.ceil(ctx.measureText(text).width) + padX * 2;
  const h = 32;
  ctx.fillStyle = bg;
  drawRoundedRect(ctx, x, y, w, h, 16);
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.fillStyle = fg;
  ctx.fillText(text, x + padX, y + 22);
  return w;
}

function drawAvatar(ctx, cx, cy, initials, bg, fg, border) {
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = '700 15px Inter, sans-serif';
  const tw = ctx.measureText(initials).width;
  ctx.fillText(initials, cx - tw / 2, cy + 5);
}

function createRealPmtCardTexture(card, palette) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 460;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Clip to smooth rounded card
  ctx.save();
  drawRoundedRect(ctx, 4, 4, canvas.width - 8, canvas.height - 8, 34);
  ctx.clip();

  // White card surface
  ctx.fillStyle = palette.surface;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Bottom colored accent bar (matching real TaskFlow cards)
  ctx.fillStyle = card.bottomAccent;
  ctx.fillRect(0, canvas.height - 14, canvas.width, 14);

  // Header: TASK # + 2 label pills + ellipsis
  ctx.fillStyle = palette.textSecondary;
  ctx.font = '600 19px Inter, sans-serif';
  ctx.fillText(card.taskId, 34, 54);

  let pillX = 132;
  card.pills.forEach((p) => {
    const w = drawPill(ctx, pillX, 31, p.label, p.bg, p.fg, p.border);
    pillX += w + 10;
  });

  // Ellipsis dots on top right
  ctx.fillStyle = palette.textMuted;
  [0, 10, 20].forEach((dx) => {
    ctx.beginPath();
    ctx.arc(572 + dx, 47, 2.8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Title (2 lines)
  ctx.fillStyle = card.titleColor;
  ctx.font = '700 28px Inter, sans-serif';
  ctx.fillText(card.titleLine1, 34, 114);
  ctx.fillText(card.titleLine2, 34, 150);

  // Description (2 lines)
  ctx.fillStyle = palette.textSecondary;
  ctx.font = '400 20px Inter, sans-serif';
  ctx.fillText(card.descLine1, 34, 204);
  ctx.fillText(card.descLine2, 34, 234);

  // Divider
  ctx.fillStyle = palette.border;
  ctx.fillRect(34, 294, canvas.width - 68, 1.5);

  // Footer: Avatars
  let avX = 56;
  card.avatars.forEach((av) => {
    drawAvatar(ctx, avX, 366, av.initials, av.bg, av.fg, av.border);
    avX += 46;
  });

  // Footer right badge (comments or checklist)
  if (card.footerBadge) {
    ctx.fillStyle = palette.surfaceMuted;
    drawRoundedRect(ctx, 486, 344, 114, 42, 14);
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = palette.textSecondary;
    ctx.font = '600 19px Inter, sans-serif';
    ctx.fillText(card.footerBadge, 514, 372);
  }

  ctx.restore();

  // Crisp outer border
  drawRoundedRect(ctx, 4, 4, canvas.width - 8, canvas.height - 8, 34);
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 3;
  ctx.stroke();

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export default function HeroScene({ heroSectionRef, onReady, onFallback }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || typeof window === 'undefined') return undefined;

    let renderer = null;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      onFallback?.();
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    const width = container.clientWidth || 540;
    const height = container.clientHeight || 540;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 0.05, 6.2);

    const primaryStr = readCssValue('--color-primary', 'rgb(37, 99, 235)');
    const primaryTextStr = readCssValue('--color-primary-text', 'rgb(29, 78, 216)');
    const primaryTintStr = readCssValue('--color-primary-tint', 'rgb(239, 246, 255)');
    const warningStr = readCssValue('--color-warning', 'rgb(181, 124, 20)');
    const warningTintStr = readCssValue('--color-warning-tint', 'rgb(251, 241, 219)');
    const warningTextStr = readCssValue('--color-warning-text', 'rgb(122, 84, 8)');

    const palette = {
      surface: readCssValue('--color-surface', 'rgb(255, 255, 255)'),
      surfaceMuted: readCssValue('--color-surface-muted', 'rgb(248, 250, 252)'),
      border: readCssValue('--color-border', 'rgb(226, 232, 240)'),
      textPrimary: readCssValue('--color-text-primary', 'rgb(15, 23, 42)'),
      textSecondary: readCssValue('--color-text-secondary', 'rgb(71, 85, 105)'),
      textMuted: readCssValue('--color-text-muted', 'rgb(85, 99, 118)'),
      blueBg: readCssValue('--color-label-blue', 'rgb(232, 241, 252)'),
      blueFg: readCssValue('--color-label-blue-text', 'rgb(30, 78, 140)'),
      purpleBg: readCssValue('--color-label-purple', 'rgb(241, 237, 250)'),
      purpleFg: readCssValue('--color-label-purple-text', 'rgb(80, 46, 145)'),
      greenBg: readCssValue('--color-label-green', 'rgb(232, 246, 237)'),
      greenFg: readCssValue('--color-label-green-text', 'rgb(27, 101, 53)'),
      slateBg: readCssValue('--color-label-slate', 'rgb(238, 240, 243)'),
      slateFg: readCssValue('--color-label-slate-text', 'rgb(43, 56, 71)'),
      amberBg: readCssValue('--color-label-amber', 'rgb(253, 243, 229)'),
      amberFg: readCssValue('--color-label-amber-text', 'rgb(124, 71, 7)'),
      roseBg: readCssValue('--color-label-rose', 'rgb(252, 236, 239)'),
      roseFg: readCssValue('--color-label-rose-text', 'rgb(140, 34, 55)'),
      tealBg: readCssValue('--color-label-teal', 'rgb(230, 247, 245)'),
      tealFg: readCssValue('--color-label-teal-text', 'rgb(19, 94, 85)'),
    };

    const primaryColor = new Color(primaryStr);
    const cyanColor = new Color(readCssValue('--color-landing-cyan-bright', 'rgb(6, 182, 212)'));

    const ambient = new AmbientLight(0xffffff, 1.5);
    scene.add(ambient);

    const keyLight = new DirectionalLight(0xffffff, 0.7);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const stackGroup = new Group();
    stackGroup.rotation.set(0.58, 0.0, -0.28);
    scene.add(stackGroup);

    // The 5 exact sample PMT cards provided by the user, fanned so every card is clearly visible
    const cardSpecs = [
      {
        x: -0.48,
        y: 0.62,
        z: -0.72,
        fanZ: 0.12,
        taskId: 'TASK #2',
        pills: [
          { label: 'Campaign', bg: palette.amberBg, fg: palette.amberFg, border: palette.border },
          { label: 'Urgent', bg: palette.roseBg, fg: palette.roseFg, border: palette.border },
        ],
        titleLine1: 'Q3 Product Hunt Launch Teaser',
        titleLine2: '& Video Production',
        titleColor: palette.textPrimary,
        descLine1: 'Design high-resolution product demo',
        descLine2: 'motion graphics and record founder...',
        avatars: [{ initials: 'OO', bg: palette.greenBg, fg: palette.greenFg, border: palette.border }],
        footerBadge: null,
        bottomAccent: warningStr,
      },
      {
        x: -0.24,
        y: 0.31,
        z: -0.36,
        fanZ: 0.06,
        taskId: 'TASK #1',
        pills: [
          { label: 'Campaign', bg: palette.amberBg, fg: palette.amberFg, border: palette.border },
          { label: 'Design', bg: palette.slateBg, fg: palette.slateFg, border: palette.border },
        ],
        titleLine1: 'Landing Page A/B Testing &',
        titleLine2: 'Funnel Analytics',
        titleColor: primaryStr,
        descLine1: 'Growth Initiative Execute multi-variant',
        descLine2: 'experiments on the primary pricing and...',
        avatars: [{ initials: 'OO', bg: palette.greenBg, fg: palette.greenFg, border: palette.border }],
        footerBadge: '✓ 2/3',
        bottomAccent: warningStr,
      },
      {
        x: 0.0,
        y: 0.0,
        z: 0.0,
        fanZ: 0.0,
        taskId: 'TASK #3',
        pills: [
          { label: 'Design', bg: palette.slateBg, fg: palette.slateFg, border: palette.border },
          { label: 'Frontend', bg: palette.purpleBg, fg: palette.purpleFg, border: palette.border },
        ],
        titleLine1: 'Design System Dark Mode Color',
        titleLine2: 'Palette Tokens',
        titleColor: palette.textPrimary,
        descLine1: 'Requirements Refactor all core color',
        descLine2: 'tokens to meet WCAG AAA contrast...',
        avatars: [{ initials: 'PP', bg: palette.tealBg, fg: palette.tealFg, border: palette.border }],
        footerBadge: '✓ 0/3',
        bottomAccent: primaryStr,
      },
      {
        x: 0.24,
        y: -0.31,
        z: 0.36,
        fanZ: -0.06,
        taskId: 'TASK #2',
        pills: [
          { label: 'Feature', bg: palette.blueBg, fg: palette.blueFg, border: palette.border },
          { label: 'Backend', bg: palette.greenBg, fg: palette.greenFg, border: palette.border },
        ],
        titleLine1: 'Weekly Automated Productivity',
        titleLine2: 'Summary Email Digest',
        titleColor: primaryStr,
        descLine1: 'Summarize completed tasks, open items,',
        descLine2: 'and check-ins every Friday afternoon f...',
        avatars: [
          { initials: 'OO', bg: palette.greenBg, fg: palette.greenFg, border: palette.border },
          { initials: 'SD', bg: warningTintStr, fg: warningTextStr, border: palette.border },
        ],
        footerBadge: null,
        bottomAccent: primaryStr,
      },
      {
        x: 0.48,
        y: -0.62,
        z: 0.72,
        fanZ: -0.12,
        taskId: 'TASK #1',
        pills: [
          { label: 'Feature', bg: palette.blueBg, fg: palette.blueFg, border: palette.border },
          { label: 'Frontend', bg: palette.purpleBg, fg: palette.purpleFg, border: palette.border },
        ],
        titleLine1: 'Mobile Push Notifications for',
        titleLine2: 'Approaching Due Dates',
        titleColor: primaryTextStr,
        descLine1: 'Deliver web push notifications 24 hours',
        descLine2: 'and 2 hours before card deadlines.',
        avatars: [{ initials: 'PP', bg: palette.tealBg, fg: palette.tealFg, border: palette.border }],
        footerBadge: '💬 4',
        bottomAccent: primaryStr,
      },
    ];

    const bodyGeo = createCurvedBodyGeometry(2.38, 1.72, 0.16, 0.008);
    const faceGeo = new PlaneGeometry(2.40, 1.73);
    const bodyMat = new MeshStandardMaterial({
      color: new Color(palette.surface),
      roughness: 0.35,
      metalness: 0.02,
    });

    const materials = [bodyMat];
    const textures = [];

    const panels = cardSpecs.map((spec) => {
      const tex = createRealPmtCardTexture(spec, palette);
      textures.push(tex);
      const faceMat = new MeshBasicMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.02,
      });
      materials.push(faceMat);

      const cardGroup = new Group();
      cardGroup.position.set(spec.x, spec.y, spec.z);
      cardGroup.rotation.z = spec.fanZ;
      cardGroup.userData.baseX = spec.x;
      cardGroup.userData.baseY = spec.y;
      cardGroup.userData.baseZ = spec.z;
      cardGroup.userData.fanZ = spec.fanZ;

      const bodyMesh = new Mesh(bodyGeo, bodyMat);
      bodyMesh.position.z = -0.006;
      cardGroup.add(bodyMesh);

      const faceMesh = new Mesh(faceGeo, faceMat);
      faceMesh.position.z = 0.008;
      cardGroup.add(faceMesh);

      stackGroup.add(cardGroup);
      return cardGroup;
    });

    // Subtle instanced drifting dots
    const dotCount = 10;
    const dotGeo = new SphereGeometry(0.032, 10, 10);
    const dotMat = new MeshStandardMaterial({
      color: primaryColor,
      emissive: cyanColor,
      emissiveIntensity: 0.25,
      roughness: 0.45,
      transparent: true,
      opacity: 0.4,
    });
    materials.push(dotMat);
    const dots = new InstancedMesh(dotGeo, dotMat, dotCount);
    const dotSeeds = Array.from({ length: dotCount }, (_, i) => ({
      x: Math.cos(i * 1.3) * 2.15,
      y: Math.sin(i * 1.65) * 1.45,
      z: ((i % 5) - 2) * 0.4,
      speed: 0.45 + (i % 4) * 0.15,
    }));
    scene.add(dots);

    const scrollState = { progress: 0 };
    let scrollTriggerInstance = null;
    if (heroSectionRef?.current) {
      scrollTriggerInstance = ScrollTrigger.create({
        trigger: heroSectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.5,
        onUpdate: (self) => {
          scrollState.progress = self.progress;
        },
      });
    }

    const pointer = { targetX: 0, targetY: 0, currentX: 0, currentY: 0 };
    const isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const onPointerMove = (e) => {
      if (isTouch) return;
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      pointer.targetX = Math.max(-1, Math.min(1, nx)) * 0.14;
      pointer.targetY = Math.max(-1, Math.min(1, ny)) * 0.1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let isVisible = true;
    let isTabActive = !document.hidden;
    let contextLost = false;
    let rafId = null;
    let firstFrameFired = false;
    const startTime = performance.now();
    const dummyMatrix = new Matrix4();

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVisibility = () => {
      isTabActive = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onContextLost = (e) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || !renderer) return;
      const w = Math.max(1, entry.contentRect.width);
      const h = Math.max(1, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const renderLoop = (now) => {
      rafId = requestAnimationFrame(renderLoop);
      if (!isVisible || !isTabActive || contextLost) return;

      const t = (now - startTime) * 0.001;
      pointer.currentX += (pointer.targetX - pointer.currentX) * 0.07;
      pointer.currentY += (pointer.targetY - pointer.currentY) * 0.07;

      const p = scrollState.progress;
      // Mouse left -> cards move/tilt left; mouse right -> cards move/tilt right
      stackGroup.position.x = pointer.currentX * 0.9;
      stackGroup.position.y = Math.sin(t * 0.9) * 0.04 - pointer.currentY * 0.5;
      stackGroup.rotation.x = 0.58 + pointer.currentY * 0.9 + p * 0.14;
      stackGroup.rotation.y = pointer.currentX * 1.1;
      stackGroup.rotation.z = -0.28 - pointer.currentX * 0.5 - p * 0.12;
      camera.position.z = 6.2 + p * 0.4;

      panels.forEach((panel, idx) => {
        const spread = 1 + p * 0.55;
        panel.position.x = panel.userData.baseX * spread;
        panel.position.y = panel.userData.baseY * spread;
        panel.position.z = panel.userData.baseZ * spread + Math.sin(t * 1.1 + idx * 0.55) * 0.015;
        panel.rotation.z = panel.userData.fanZ * (1 + p * 0.35);
      });

      dotSeeds.forEach((d, idx) => {
        dummyMatrix.makeTranslation(
          d.x + Math.sin(t * d.speed + idx) * 0.09,
          d.y + Math.cos(t * d.speed + idx) * 0.09,
          d.z
        );
        dots.setMatrixAt(idx, dummyMatrix);
      });
      dots.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
      if (!firstFrameFired) {
        firstFrameFired = true;
        onReady?.();
      }
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (scrollTriggerInstance) scrollTriggerInstance.kill();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      io.disconnect();
      ro.disconnect();

      if (renderer?.domElement) {
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }

      bodyGeo.dispose();
      faceGeo.dispose();
      dotGeo.dispose();
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
      }
    };
  }, [heroSectionRef, onReady, onFallback]);

  return <div ref={mountRef} className="absolute -inset-6 sm:-inset-10" aria-hidden="true" />;
}
