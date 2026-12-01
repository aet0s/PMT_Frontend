// client/src/components/Landing/HeroScene.jsx
import React, { useEffect, useRef } from 'react';
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Group,
  Mesh,
  BoxGeometry,
  EdgesGeometry,
  LineSegments,
  LineBasicMaterial,
  MeshStandardMaterial,
  AmbientLight,
  DirectionalLight,
  Points,
  BufferGeometry,
  Float32BufferAttribute,
  PointsMaterial,
  Color,
  Vector2
} from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function readCssColor(varName, fallbackName) {
  const styles = getComputedStyle(document.documentElement);
  const raw = styles.getPropertyValue(varName).trim() || styles.getPropertyValue(fallbackName || '').trim();
  return new Color(raw || undefined);
}

/**
 * Lightweight, tree-shaken Three.js scene:
 * - Stack of 5 board card panels in an isometric composition + subtle drifting particles.
 * - Reads all colors from CSS custom properties (no hex literals).
 * - Pauses rAF when off-screen (IntersectionObserver) or tab hidden.
 * - Full geometry/material/renderer disposal and WebGL context release on unmount.
 */
export default function HeroScene({ heroRef, onReady }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return undefined;

    let renderer;
    try {
      renderer = new WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power'
      });
    } catch {
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth || 520, container.clientHeight || 420);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(
      34,
      (container.clientWidth || 520) / (container.clientHeight || 420),
      0.1,
      50
    );
    camera.position.set(0.4, 0.35, 8.8);

    const surfaceColor = readCssColor('--color-surface');
    const mutedColor = readCssColor('--color-surface-muted');
    const borderColor = readCssColor('--color-border-strong');
    const primaryTintColor = readCssColor('--color-primary-tint');
    const primaryColor = readCssColor('--color-primary');
    const mutedTextColor = readCssColor('--color-text-muted');

    const ambientLight = new AmbientLight(surfaceColor, 1.35);
    scene.add(ambientLight);

    const keyLight = new DirectionalLight(surfaceColor, 0.9);
    keyLight.position.set(4, 6, 8);
    scene.add(keyLight);

    const fillLight = new DirectionalLight(primaryTintColor, 0.45);
    fillLight.position.set(-5, -2, 4);
    scene.add(fillLight);

    const stackGroup = new Group();
    stackGroup.rotation.set(0.18, -0.34, 0.06);
    scene.add(stackGroup);

    const geometries = [];
    const materials = [];

    const panelSpecs = [
      { pos: [0.35, 0.72, -1.25], size: [2.75, 1.75, 0.06], fill: mutedColor, edge: borderColor },
      { pos: [-0.25, 0.36, -0.65], size: [2.85, 1.8, 0.06], fill: primaryTintColor, edge: borderColor },
      { pos: [0.22, 0.0, -0.05], size: [2.85, 1.8, 0.065], fill: surfaceColor, edge: borderColor },
      { pos: [-0.18, -0.45, 0.55], size: [2.9, 1.75, 0.07], fill: surfaceColor, edge: primaryColor },
      { pos: [0.68, -0.82, 0.95], size: [1.45, 0.85, 0.055], fill: primaryTintColor, edge: primaryColor }
    ];

    const panels = panelSpecs.map((spec, idx) => {
      const boxGeo = new BoxGeometry(...spec.size);
      const boxMat = new MeshStandardMaterial({
        color: spec.fill,
        roughness: 0.92,
        metalness: 0.02
      });
      const mesh = new Mesh(boxGeo, boxMat);

      const edgesGeo = new EdgesGeometry(boxGeo);
      const edgesMat = new LineBasicMaterial({
        color: spec.edge,
        transparent: true,
        opacity: idx >= 3 ? 0.9 : 0.65
      });
      const wireframe = new LineSegments(edgesGeo, edgesMat);
      mesh.add(wireframe);

      mesh.position.set(...spec.pos);
      mesh.userData.baseY = spec.pos[1];
      mesh.userData.phase = idx * 1.15;

      geometries.push(boxGeo, edgesGeo);
      materials.push(boxMat, edgesMat);
      stackGroup.add(mesh);
      return mesh;
    });

    // Subtle drifting particles
    const particleCount = 28;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3.0;
    }
    const particleGeo = new BufferGeometry();
    particleGeo.setAttribute('position', new Float32BufferAttribute(positions, 3));
    const particleMat = new PointsMaterial({
      color: mutedTextColor,
      size: 0.045,
      transparent: true,
      opacity: 0.45
    });
    const particles = new Points(particleGeo, particleMat);
    geometries.push(particleGeo);
    materials.push(particleMat);
    scene.add(particles);

    const pointer = new Vector2(0, 0);
    const targetPointer = new Vector2(0, 0);
    const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches;

    const onPointerMove = (e) => {
      if (isTouch) return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      targetPointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };

    if (!isTouch) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    // ScrollTrigger camera dolly when scrolling out of hero
    const scrollState = { progress: 0 };
    const stCtx = gsap.context(() => {
      if (heroRef?.current) {
        ScrollTrigger.create({
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
          onUpdate: (self) => {
            scrollState.progress = self.progress;
          }
        });
      }
    });

    let inView = true;
    let tabVisible = !document.hidden;
    let contextLost = false;
    let rafId = 0;
    let readyCalled = false;
    const startTime = performance.now();

    const renderFrame = (now) => {
      rafId = 0;
      if (!inView || !tabVisible || contextLost) return;

      const t = (now - startTime) * 0.001;
      pointer.lerp(targetPointer, 0.06);

      const baseRotY = -0.34 + scrollState.progress * 0.38;
      const baseRotX = 0.18 - scrollState.progress * 0.16;

      stackGroup.rotation.y = baseRotY + (isTouch ? Math.sin(t * 0.4) * 0.06 : pointer.x * 0.12);
      stackGroup.rotation.x = baseRotX + (isTouch ? Math.cos(t * 0.35) * 0.04 : pointer.y * 0.08);

      camera.position.z = 8.8 - scrollState.progress * 0.9;
      camera.position.y = 0.35 + scrollState.progress * 0.45;

      for (let i = 0; i < panels.length; i += 1) {
        const panel = panels[i];
        panel.position.y = panel.userData.baseY + Math.sin(t * 0.8 + panel.userData.phase) * 0.045;
      }

      particles.rotation.y = t * 0.03;

      renderer.render(scene, camera);

      if (!readyCalled) {
        readyCalled = true;
        onReady?.();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (!rafId && inView && tabVisible && !contextLost) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        if (inView) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      if (tabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      }
    });
    ro.observe(container);

    const onContextLost = (e) => {
      e.preventDefault();
      contextLost = true;
      stopLoop();
    };
    const onContextRestored = () => {
      contextLost = false;
      startLoop();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      ro.disconnect();
      stCtx.revert();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (!isTouch) {
        window.removeEventListener('pointermove', onPointerMove);
      }
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      try {
        renderer.forceContextLoss();
      } catch {}
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [heroRef, onReady]);

  return <div ref={containerRef} className="w-full h-full" aria-hidden="true" />;
}
