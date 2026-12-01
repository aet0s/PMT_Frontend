// client/src/hooks/useWebGLCapable.js
import { useState, useEffect } from 'react';

export function evaluateWebGLCapability({
  reducedMotion = false,
  minWidth = 768
} = {}) {
  if (typeof window === 'undefined') return false;
  if (reducedMotion) return false;
  if (window.innerWidth < minWidth) return false;

  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (conn && conn.saveData) return false;
  if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency < 2) {
    return false;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return false;
    const loseExt = typeof gl.getExtension === 'function' ? gl.getExtension('WEBGL_lose_context') : null;
    if (loseExt && typeof loseExt.loseContext === 'function') {
      loseExt.loseContext();
    }
    return true;
  } catch {
    return false;
  }
}

export function useWebGLCapable(reducedMotion = false) {
  const [capable, setCapable] = useState(false);

  useEffect(() => {
    const check = () => {
      setCapable(evaluateWebGLCapability({ reducedMotion }));
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [reducedMotion]);

  return capable;
}
