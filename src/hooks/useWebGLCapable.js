// client/src/hooks/useWebGLCapable.js
// Gates the lazy Three.js hero scene on viewport >= 768px, WebGL support, !reducedMotion, and !saveData.
import { useState, useEffect } from 'react';

export function checkWebGLSupport() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('experimental-webgl');
    if (!gl) return false;
    const loseExt = gl.getExtension('WEBGL_lose_context');
    if (loseExt) loseExt.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function evaluateWebGLCapability(reducedMotion) {
  if (typeof window === 'undefined') return false;
  if (reducedMotion) return false;
  if (window.innerWidth < 768) return false;
  const conn = typeof navigator !== 'undefined' ? navigator.connection : null;
  if (conn && conn.saveData) return false;
  return checkWebGLSupport();
}

export function useWebGLCapable(reducedMotion) {
  const [capable, setCapable] = useState(false);

  useEffect(() => {
    const evaluate = () => {
      setCapable(evaluateWebGLCapability(reducedMotion));
    };

    evaluate();
    window.addEventListener('resize', evaluate, { passive: true });
    return () => window.removeEventListener('resize', evaluate);
  }, [reducedMotion]);

  return capable;
}
