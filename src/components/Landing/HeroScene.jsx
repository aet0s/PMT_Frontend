// client/src/components/Landing/HeroScene.jsx
// Lazy-loaded Three.js 3D stack of real TaskFlow PMT Kanban cards rendered via CanvasTexture.
// All colors are read from CSS custom properties at runtime (zero hexes in JS).
import React, { useEffect, useRef } from 'react';
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  AmbientLight,
  DirectionalLight,
  Group,
  BoxGeometry,
  EdgesGeometry,
  LineSegments,
  LineBasicMaterial,
  MeshStandardMaterial,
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

function createPmtCardTexture(cardData, palette) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  // Card background
  ctx.fillStyle = palette.surface;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top status bar
  ctx.fillStyle = cardData.accent;
  ctx.fillRect(0, 0, canvas.width, 10);

  // Task ID
  ctx.fillStyle = palette.muted;
  ctx.font = '600 20px Inter, sans-serif';
  ctx.fillText(cardData.taskId, 32, 54);

  // Status pill
  ctx.fillStyle = cardData.pillBg;
  drawRoundedRect(ctx, 322, 30, 158, 34, 17);
  ctx.fill();
  ctx.fillStyle = cardData.pillText;
  ctx.font = '600 17px Inter, sans-serif';
  ctx.fillText(cardData.status, 342, 53);

  // Card Title
  ctx.fillStyle = palette.text;
  ctx.font = '700 28px Inter, sans-serif';
  ctx.fillText(cardData.title, 32, 112);

  // Date pill
  ctx.fillStyle = cardData.dateBg;
  drawRoundedRect(ctx, 32, 140, 290, 36, 10);
  ctx.fill();
  ctx.fillStyle = cardData.dateText;
  ctx.font = '600 17px Inter, sans-serif';
  ctx.fillText(cardData.dates, 48, 164);

  // Progress / checklist bar
  ctx.fillStyle = palette.mutedBg;
  drawRoundedRect(ctx, 32, 206, 448, 14, 7);
  ctx.fill();
  ctx.fillStyle = cardData.accent;
  drawRoundedRect(ctx, 32, 206, Math.round(448 * cardData.progress), 14, 7);
  ctx.fill();

  // Divider
  ctx.fillStyle = palette.border;
  ctx.fillRect(32, 254, 448, 2);

  // Bottom row: checklist & avatar
  ctx.fillStyle = palette.secondary;
  ctx.font = '600 18px Inter, sans-serif';
  ctx.fillText(cardData.meta, 32, 304);

  // Avatar circle
  ctx.fillStyle = cardData.accent;
  ctx.beginPath();
  ctx.arc(452, 298, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.surface;
  ctx.font = '700 16px Inter, sans-serif';
  ctx.fillText(cardData.initials, 440, 304);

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
    const width = container.clientWidth || 480;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 0.15, 5.2);

    const primaryStr = readCssValue('--color-primary', 'rgb(37, 99, 235)');
    const indigoStr = readCssValue('--color-landing-indigo', 'rgb(79, 70, 229)');
    const cyanStr = readCssValue('--color-landing-cyan', 'rgb(14, 116, 144)');
    const successStr = readCssValue('--color-success', 'rgb(46, 139, 98)');
    const warningStr = readCssValue('--color-warning', 'rgb(181, 124, 20)');

    const palette = {
      surface: readCssValue('--color-surface', 'rgb(255, 255, 255)'),
      mutedBg: readCssValue('--color-surface-muted', 'rgb(248, 250, 252)'),
      border: readCssValue('--color-border', 'rgb(226, 232, 240)'),
      text: readCssValue('--color-text-primary', 'rgb(15, 23, 42)'),
      secondary: readCssValue('--color-text-secondary', 'rgb(71, 85, 105)'),
      muted: readCssValue('--color-text-muted', 'rgb(85, 99, 118)'),
    };

    const primaryColor = new Color(primaryStr);
    const cyanColor = new Color(readCssValue('--color-landing-cyan-bright', 'rgb(6, 182, 212)'));

    const ambient = new AmbientLight(0xffffff, 1.45);
    scene.add(ambient);

    const keyLight = new DirectionalLight(0xffffff, 0.85);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const stackGroup = new Group();
    stackGroup.rotation.set(0.84, 0.04, -0.54);
    scene.add(stackGroup);

    const cardSpecs = [
      {
        z: -0.84,
        taskId: 'TASK #08',
        status: 'Done',
        title: 'SSO & 2FA policy rollout',
        dates: '01 Dec -> 06 Dec',
        progress: 1.0,
        meta: 'Checklist 5/5 · Verified',
        initials: 'AK',
        accent: successStr,
        pillBg: readCssValue('--color-success-tint', 'rgb(229, 244, 236)'),
        pillText: readCssValue('--color-success-text', 'rgb(30, 99, 68)'),
        dateBg: readCssValue('--color-success-tint', 'rgb(229, 244, 236)'),
        dateText: readCssValue('--color-success-text', 'rgb(30, 99, 68)'),
      },
      {
        z: -0.42,
        taskId: 'TASK #11',
        status: 'Review',
        title: 'Audit log export & CSV',
        dates: '04 Dec -> 10 Dec',
        progress: 0.85,
        meta: 'Checklist 6/7 · 3 comments',
        initials: 'RM',
        accent: indigoStr,
        pillBg: readCssValue('--color-landing-wash-indigo', 'rgb(241, 242, 254)'),
        pillText: indigoStr,
        dateBg: readCssValue('--color-primary-tint', 'rgb(239, 246, 255)'),
        dateText: readCssValue('--color-primary-text', 'rgb(29, 78, 216)'),
      },
      {
        z: 0.0,
        taskId: 'TASK #14',
        status: 'In Progress',
        title: 'API gateway migration',
        dates: '08 Dec -> 14 Dec',
        progress: 0.72,
        meta: 'Checklist 4/5 · 2 files',
        initials: 'SP',
        accent: primaryStr,
        pillBg: readCssValue('--color-primary-tint', 'rgb(239, 246, 255)'),
        pillText: readCssValue('--color-primary-text', 'rgb(29, 78, 216)'),
        dateBg: readCssValue('--color-landing-wash-blue', 'rgb(240, 246, 255)'),
        dateText: readCssValue('--color-primary-text', 'rgb(29, 78, 216)'),
      },
      {
        z: 0.42,
        taskId: 'TASK #18',
        status: 'On track',
        title: 'Daily tracker team sync',
        dates: '10 Dec -> 15 Dec',
        progress: 0.55,
        meta: '22 members checked in',
        initials: 'NK',
        accent: cyanStr,
        pillBg: readCssValue('--color-info-tint', 'rgb(229, 241, 247)'),
        pillText: readCssValue('--color-info-text', 'rgb(32, 85, 109)'),
        dateBg: readCssValue('--color-info-tint', 'rgb(229, 241, 247)'),
        dateText: readCssValue('--color-info-text', 'rgb(32, 85, 109)'),
      },
      {
        z: 0.84,
        taskId: 'TASK #21',
        status: 'To Do',
        title: 'Role permissions matrix',
        dates: '12 Dec -> 18 Dec',
        progress: 0.35,
        meta: '8 system roles · RBAC',
        initials: 'VJ',
        accent: warningStr,
        pillBg: readCssValue('--color-warning-tint', 'rgb(251, 241, 219)'),
        pillText: readCssValue('--color-warning-text', 'rgb(122, 84, 8)'),
        dateBg: readCssValue('--color-warning-tint', 'rgb(251, 241, 219)'),
        dateText: readCssValue('--color-warning-text', 'rgb(122, 84, 8)'),
      },
    ];

    const panelGeo = new BoxGeometry(2.55, 1.8, 0.065);
    const edgeGeo = new EdgesGeometry(panelGeo, 20);
    const sideMat = new MeshStandardMaterial({
      color: new Color(palette.border),
      roughness: 0.6,
      metalness: 0.05,
    });
    const edgeMat = new LineBasicMaterial({
      color: primaryColor,
      transparent: true,
      opacity: 0.45,
    });

    const materials = [sideMat, edgeMat];
    const textures = [];

    const panels = cardSpecs.map((spec) => {
      const tex = createPmtCardTexture(spec, palette);
      textures.push(tex);
      const frontMat = new MeshStandardMaterial({
        map: tex,
        roughness: 0.45,
        metalness: 0.04,
      });
      materials.push(frontMat);

      const mesh = new Mesh(panelGeo, [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]);
      mesh.position.set(0, 0, spec.z);
      mesh.userData.baseZ = spec.z;
      mesh.add(new LineSegments(edgeGeo, edgeMat));
      stackGroup.add(mesh);
      return mesh;
    });

    // Subtle instanced drifting particles
    const dotCount = 12;
    const dotGeo = new SphereGeometry(0.036, 10, 10);
    const dotMat = new MeshStandardMaterial({
      color: primaryColor,
      emissive: cyanColor,
      emissiveIntensity: 0.3,
      roughness: 0.45,
      transparent: true,
      opacity: 0.45,
    });
    materials.push(dotMat);
    const dots = new InstancedMesh(dotGeo, dotMat, dotCount);
    const dotSeeds = Array.from({ length: dotCount }, (_, i) => ({
      x: Math.cos(i * 1.3) * 2.25,
      y: Math.sin(i * 1.65) * 1.55,
      z: ((i % 5) - 2) * 0.45,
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
      pointer.targetX = Math.max(-1, Math.min(1, nx)) * 0.15;
      pointer.targetY = Math.max(-1, Math.min(1, ny)) * 0.12;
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
      stackGroup.rotation.x = 0.84 + pointer.currentY + p * 0.28;
      stackGroup.rotation.z = -0.54 + pointer.currentX - p * 0.24;
      stackGroup.position.y = Math.sin(t * 0.95) * 0.06 - p * 0.35;
      camera.position.z = 5.2 - p * 0.65;

      panels.forEach((panel, idx) => {
        const spread = 1 + p * 0.9;
        panel.position.z = panel.userData.baseZ * spread + Math.sin(t * 1.15 + idx * 0.55) * 0.02;
      });

      dotSeeds.forEach((d, idx) => {
        dummyMatrix.makeTranslation(
          d.x + Math.sin(t * d.speed + idx) * 0.1,
          d.y + Math.cos(t * d.speed + idx) * 0.1,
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

      panelGeo.dispose();
      edgeGeo.dispose();
      dotGeo.dispose();
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
      }
    };
  }, [heroSectionRef, onReady, onFallback]);

  return <div ref={mountRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />;
}
