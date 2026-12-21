'use client';

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/motion';

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  ember: boolean;
  twinkle: number;
}

/**
 * Lightweight Canvas2D swirling white/ember dust field (zero WebGL context slots).
 * Recreates the atmospheric starry particle mist from reference frames 11 & 14.
 */
export function AmbientStarfield({
  density = 95,
  className = '',
}: {
  density?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    let rafId = 0;
    let active = true;

    const seed = () => {
      const count = width < 640 ? Math.floor(density * 0.55) : density;
      particles = Array.from({ length: count }, (_, idx) => {
        // Cluster slightly toward upper-right diagonal matching Frame 14 composition
        const bias = idx % 3 === 0;
        const x = bias ? width * (0.42 + Math.random() * 0.58) : Math.random() * width;
        const y = bias ? Math.random() * height * 0.85 : Math.random() * height;
        return {
          x,
          y,
          r: 0.7 + Math.random() * 1.9,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -0.05 - Math.random() * 0.14,
          alpha: 0.2 + Math.random() * 0.65,
          ember: Math.random() < 0.18,
          twinkle: Math.random() * Math.PI * 2,
        };
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -6) { p.y = height + 6; p.x = Math.random() * width; }
          if (p.x < -6) p.x = width + 6;
          if (p.x > width + 6) p.x = -6;
        }
        const flicker = reduced ? 1 : 0.7 + 0.3 * Math.sin(time * 0.0014 + p.twinkle);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.ember
          ? `rgba(217, 72, 40, ${(p.alpha * flicker).toFixed(3)})`
          : `rgba(245, 245, 243, ${(p.alpha * flicker * 0.85).toFixed(3)})`;
        ctx.fill();
      }
      if (!reduced && active) {
        rafId = requestAnimationFrame(draw);
      }
    };

    resize();
    draw(0);

    const onResize = () => {
      resize();
      if (reduced) draw(0);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let obs: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window) {
      obs = new IntersectionObserver(([entry]) => {
        active = entry.isIntersecting;
        if (active && !reduced) {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(draw);
        } else {
          cancelAnimationFrame(rafId);
        }
      }, { rootMargin: '80px 0px' });
      obs.observe(canvas);
    }

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      obs?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [density]);

  return <canvas ref={canvasRef} className={`ambient-starfield ${className}`} aria-hidden="true" />;
}
