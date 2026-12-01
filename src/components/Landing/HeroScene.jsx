// client/src/components/Landing/HeroScene.jsx
// Lazy-loaded Three.js translucent blue/indigo/cyan isometric panel stack with glowing edge lines
// and drifting instanced particles. Colors are read from CSS custom properties at runtime.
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
  EdgesGeometry,
  LineSegments,
  LineBasicMaterial,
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

    const primaryColor = readCssColor('--color-primary', 'rgb(37, 99, 235)');
    const indigoColor = readCssColor('--color-landing-indigo', 'rgb(79, 70, 229)');
    const cyanColor = readCssColor('--color-landing-cyan-bright', 'rgb(6, 182, 212)');
    const tintBlue = readCssColor('--color-primary-tint', 'rgb(239, 246, 255)');
    const washIndigo = readCssColor('--color-landing-wash-indigo', 'rgb(241, 242, 254)');
    const washCyan = readCssColor('--color-landing-wash-cyan', 'rgb(236, 250, 253)');

    const ambient = new AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new DirectionalLight(0xffffff, 1.1);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new DirectionalLight(primaryColor, 0.9);
    rimLight.position.set(-4, -3, 3);
    scene.add(rimLight);

    const stackGroup = new Group();
    stackGroup.rotation.set(0.84, 0.04, -0.56);
    scene.add(stackGroup);

    const panelGeo = createRoundedPanelGeometry(2.45, 1.75, 0.18, 0.06);
    const edgeGeo = new EdgesGeometry(panelGeo, 24);
    const accentGeo = createRoundedPanelGeometry(0.62, 0.1, 0.04, 0.025);

    const layerConfigs = [
      { z: -0.84, color: washIndigo, edge: indigoColor, opacity: 0.88 },
      { z: -0.42, color: tintBlue, edge: primaryColor, opacity: 0.9 },
      { z: 0.0, color: washCyan, edge: cyanColor, opacity: 0.92 },
      { z: 0.42, color: tintBlue, edge: primaryColor, opacity: 0.94 },
      { z: 0.84, color: washIndigo, edge: indigoColor, opacity: 0.96 },
    ];

    const materials = [];
    const panels = layerConfigs.map((cfg, idx) => {
      const mat = new MeshStandardMaterial({
        color: cfg.color,
        roughness: 0.35,
        metalness: 0.12,
        transparent: true,
        opacity: cfg.opacity,
        emissive: cfg.edge,
        emissiveIntensity: 0.06,
      });
      materials.push(mat);

      const mesh = new Mesh(panelGeo, mat);
      mesh.position.set(0, 0, cfg.z);
      mesh.userData.baseZ = cfg.z;

      const lineMat = new LineBasicMaterial({
        color: cfg.edge,
        transparent: true,
        opacity: 0.55,
      });
      materials.push(lineMat);
      const edges = new LineSegments(edgeGeo, lineMat);
      mesh.add(edges);

      if (idx === 4) {
        const badgeMat = new MeshStandardMaterial({
          color: primaryColor,
          roughness: 0.3,
          metalness: 0.1,
          emissive: primaryColor,
          emissiveIntensity: 0.25,
        });
        materials.push(badgeMat);
        const badge = new Mesh(accentGeo, badgeMat);
        badge.position.set(-0.62, 0.52, 0.065);
        mesh.add(badge);
      }

      stackGroup.add(mesh);
      return mesh;
    });

    // Instanced drifting particles
    const dotCount = 16;
    const dotGeo = new SphereGeometry(0.04, 10, 10);
    const dotMat = new MeshStandardMaterial({
      color: primaryColor,
      emissive: cyanColor,
      emissiveIntensity: 0.4,
      roughness: 0.4,
      transparent: true,
      opacity: 0.55,
    });
    materials.push(dotMat);
    const dots = new InstancedMesh(dotGeo, dotMat, dotCount);
    const dotSeeds = Array.from({ length: dotCount }, (_, i) => ({
      x: Math.cos(i * 1.15) * 2.2,
      y: Math.sin(i * 1.55) * 1.55,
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
      pointer.targetX = Math.max(-1, Math.min(1, nx)) * 0.16;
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
      stackGroup.rotation.z = -0.56 + pointer.currentX - p * 0.24;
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
