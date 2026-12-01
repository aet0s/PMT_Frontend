// client/src/components/Landing/HeroScene.jsx
// Lazy-loaded Three.js isometric stack of 5 thin rounded panels + instanced drifting dots.
// Colors are read from CSS custom properties at runtime. Includes ScrollTrigger camera dolly,
// IntersectionObserver + visibility pause, WebGL context loss handling, and complete disposal.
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
  MeshStandardMaterial,
  Mesh,
  InstancedMesh,
  SphereGeometry,
  Matrix4,
  Color,
} from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function createRoundedPanelGeometry(width, height, radius, depth) {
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
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
}

function readCssColor(varName, fallback) {
  const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return new Color(val || fallback);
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
    const width = container.clientWidth || 420;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 0.2, 6.2);

    const ambient = new AmbientLight(0xffffff, 1.45);
    scene.add(ambient);

    const keyLight = new DirectionalLight(0xffffff, 0.95);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const fillLight = new DirectionalLight(readCssColor('--color-primary-tint', 'rgb(239, 246, 255)'), 0.6);
    fillLight.position.set(-4, -2, 3);
    scene.add(fillLight);

    const stackGroup = new Group();
    stackGroup.rotation.set(0.88, 0.02, -0.58);
    scene.add(stackGroup);

    const surfaceColor = readCssColor('--color-surface', 'rgb(255, 255, 255)');
    const mutedColor = readCssColor('--color-surface-muted', 'rgb(248, 250, 252)');
    const tintColor = readCssColor('--color-primary-tint', 'rgb(239, 246, 255)');
    const primaryColor = readCssColor('--color-primary', 'rgb(37, 99, 235)');

    const panelGeo = createRoundedPanelGeometry(2.1, 1.5, 0.16, 0.055);
    const accentGeo = createRoundedPanelGeometry(0.45, 0.08, 0.03, 0.02);

    const layerConfigs = [
      { z: -0.72, color: mutedColor },
      { z: -0.36, color: tintColor },
      { z: 0.0, color: surfaceColor },
      { z: 0.36, color: mutedColor },
      { z: 0.72, color: surfaceColor },
    ];

    const materials = [];
    const panels = layerConfigs.map((cfg, idx) => {
      const mat = new MeshStandardMaterial({
        color: cfg.color,
        roughness: 0.85,
        metalness: 0.04,
      });
      materials.push(mat);
      const mesh = new Mesh(panelGeo, mat);
      mesh.position.set(0, 0, cfg.z);
      mesh.userData.baseZ = cfg.z;

      if (idx === 4) {
        const badgeMat = new MeshStandardMaterial({
          color: primaryColor,
          roughness: 0.6,
          metalness: 0.05,
        });
        materials.push(badgeMat);
        const badge = new Mesh(accentGeo, badgeMat);
        badge.position.set(-0.55, 0.44, 0.06);
        mesh.add(badge);
      }

      stackGroup.add(mesh);
      return mesh;
    });

    // Instanced drifting dots
    const dotCount = 12;
    const dotGeo = new SphereGeometry(0.035, 10, 10);
    const dotMat = new MeshStandardMaterial({
      color: primaryColor,
      roughness: 0.7,
      transparent: true,
      opacity: 0.35,
    });
    materials.push(dotMat);
    const dots = new InstancedMesh(dotGeo, dotMat, dotCount);
    const dotSeeds = Array.from({ length: dotCount }, (_, i) => ({
      x: Math.cos(i * 1.3) * 2.0,
      y: Math.sin(i * 1.7) * 1.4,
      z: (i % 3 - 1) * 0.6,
      speed: 0.4 + (i % 4) * 0.15,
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
      pointer.targetX = Math.max(-1, Math.min(1, nx)) * 0.12;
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
      pointer.currentX += (pointer.targetX - pointer.currentX) * 0.06;
      pointer.currentY += (pointer.targetY - pointer.currentY) * 0.06;

      // Exploded layers + camera dolly on scroll exit
      const p = scrollState.progress;
      stackGroup.rotation.x = 0.88 + pointer.currentY + p * 0.25;
      stackGroup.rotation.z = -0.58 + pointer.currentX - p * 0.22;
      stackGroup.position.y = Math.sin(t * 0.9) * 0.05 - p * 0.35;
      camera.position.z = 6.2 - p * 0.6;

      panels.forEach((panel, idx) => {
        const spread = 1 + p * 0.85;
        panel.position.z = panel.userData.baseZ * spread + Math.sin(t * 1.1 + idx * 0.5) * 0.015;
      });

      dotSeeds.forEach((d, idx) => {
        dummyMatrix.makeTranslation(
          d.x + Math.sin(t * d.speed + idx) * 0.08,
          d.y + Math.cos(t * d.speed + idx) * 0.08,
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
      accentGeo.dispose();
      dotGeo.dispose();
      materials.forEach((m) => m.dispose());
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
      }
    };
  }, [heroSectionRef, onReady, onFallback]);

  return <div ref={mountRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />;
}
