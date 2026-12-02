// client/src/components/Landing/SmartVideo.jsx
// Viewport-aware, bandwidth-respecting video player for Landing V3.
// - Always renders the poster <img> underneath until <video> plays (never a blank frame).
// - Calls video.load() when proximity triggers <source> injection.
// - Coordinates globally so at most 2 videos play simultaneously.
// - Reduced motion, saveData, or 2g connections render poster image only.

import React, { useEffect, useRef, useState } from 'react';

const activeVideos = new Set();
const MAX_ACTIVE_VIDEOS = 2;

export function getActiveVideoCount() {
  return activeVideos.size;
}

export function shouldUsePosterOnly(reducedMotion) {
  if (reducedMotion) return true;
  if (typeof navigator === 'undefined') return false;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return false;
  if (conn.saveData) return true;
  if (conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g') return true;
  return false;
}

function registerPlaying(el) {
  if (activeVideos.has(el)) return;
  if (activeVideos.size >= MAX_ACTIVE_VIDEOS) {
    const oldest = activeVideos.values().next().value;
    if (oldest && oldest !== el) {
      try {
        oldest.pause();
      } catch {}
      activeVideos.delete(oldest);
    }
  }
  activeVideos.add(el);
}

function unregisterPlaying(el) {
  activeVideos.delete(el);
}

export default function SmartVideo({
  clipName,
  poster,
  alt,
  className = '',
  reducedMotion = false,
  width = 1280,
  height = 800,
  decorative = false,
  fill = false,
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [inProximity, setInProximity] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [posterOnly, setPosterOnly] = useState(() => shouldUsePosterOnly(reducedMotion));

  useEffect(() => {
    setPosterOnly(shouldUsePosterOnly(reducedMotion));
  }, [reducedMotion]);

  useEffect(() => {
    if (posterOnly) return undefined;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting;
        setInProximity(visible);
      },
      { rootMargin: '150% 0px 150% 0px', threshold: 0.01 }
    );

    io.observe(node);
    return () => io.disconnect();
  }, [posterOnly]);

  useEffect(() => {
    if (posterOnly) return undefined;
    const vid = videoRef.current;
    if (!vid) return undefined;

    if (inProximity && !document.hidden) {
      if (vid.readyState === 0) {
        vid.load();
      }
      registerPlaying(vid);
      vid.play().catch(() => {});
    } else {
      vid.pause();
      unregisterPlaying(vid);
    }

    const onVisChange = () => {
      if (document.hidden) {
        vid.pause();
        unregisterPlaying(vid);
      } else if (inProximity) {
        registerPlaying(vid);
        vid.play().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVisChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [posterOnly, inProximity]);

  useEffect(() => {
    return () => {
      const vid = videoRef.current;
      if (vid) {
        try {
          vid.pause();
          vid.removeAttribute('src');
          vid.load();
        } catch {}
        unregisterPlaying(vid);
      }
    };
  }, []);

  const webmSrc = `/landing-media/videos/${clipName}.webm`;
  const mp4Src = `/landing-media/videos/${clipName}.mp4`;
  const posterSrc = poster || `/landing-media/posters/${clipName}.webp`;

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-surface-muted ${fill ? 'w-full h-full min-h-0' : ''} ${className}`}
      style={fill ? undefined : { aspectRatio: `${width} / ${height}` }}
    >
      {/* Always-present poster layer until video plays cleanly */}
      <img
        src={posterSrc}
        alt={decorative ? '' : alt}
        aria-hidden={decorative ? 'true' : undefined}
        width={width}
        height={height}
        loading="eager"
        decoding="async"
        className={`w-full h-full ${fill ? 'object-contain' : 'object-cover object-top'} block transition-opacity duration-300 ${
          !posterOnly && videoReady ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {!posterOnly && (
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          width={width}
          height={height}
          onPlaying={() => setVideoReady(true)}
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full ${fill ? 'object-contain' : 'object-cover object-top'} block transition-opacity duration-300 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {inProximity && (
            <>
              <source src={webmSrc} type="video/webm" />
              <source src={mp4Src} type="video/mp4" />
            </>
          )}
        </video>
      )}
    </div>
  );
}
