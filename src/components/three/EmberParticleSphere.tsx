'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { prefersReducedMotion } from '@/lib/motion';

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface EmberParticle {
  bx: number;
  by: number;
  bz: number;
  burstX: number;
  burstY: number;
  burstZ: number;
  size: number;
  phase: number;
  layer: number;
  colorIndex: number;
  alpha: number;
}

const NOIR_STOPS: Array<[string, string]> = [
  ['rgba(128, 22, 14, 0.95)', 'rgba(80, 10, 8, 0)'],
  ['rgba(196, 48, 34, 0.95)', 'rgba(130, 20, 16, 0)'],
  ['rgba(232, 82, 46, 1)', 'rgba(181, 46, 35, 0)'],
  ['rgba(255, 134, 68, 1)', 'rgba(217, 72, 40, 0)'],
  ['rgba(255, 206, 160, 1)', 'rgba(255, 122, 69, 0)'],
  ['rgba(255, 248, 240, 1)', 'rgba(255, 168, 120, 0)'],
];

const CLIENT_STOPS: Array<[string, string]> = [
  ['rgba(67, 48, 46, 0.95)', 'rgba(67, 48, 46, 0)'],
  ['rgba(122, 84, 79, 0.95)', 'rgba(122, 84, 79, 0)'],
  ['rgba(193, 219, 232, 0.95)', 'rgba(193, 219, 232, 0)'],
  ['rgba(255, 241, 181, 0.95)', 'rgba(255, 241, 181, 0)'],
  ['rgba(255, 246, 206, 0.95)', 'rgba(255, 246, 206, 0)'],
  ['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0)'],
];

function createGlowSprites(stops: Array<[string, string]>): HTMLCanvasElement[] {
  return stops.map(([inner, outer]) => {
    const c = document.createElement('canvas');
    c.width = 24;
    c.height = 24;
    const gctx = c.getContext('2d');
    if (gctx) {
      const grad = gctx.createRadialGradient(12, 12, 0, 12, 12, 12);
      grad.addColorStop(0, inner);
      grad.addColorStop(0.32, inner);
      grad.addColorStop(1, outer);
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 24, 24);
    }
    return c;
  });
}

function buildParticles(count: number, seed: number): EmberParticle[] {
  const rand = seededRandom(seed);
  const items: EmberParticle[] = [];

  for (let i = 0; i < count; i++) {
    const u = rand();
    const v = rand();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);

    const pick = rand();
    let r: number;
    let layer: number;
    if (pick < 0.66) {
      r = 0.87 + rand() * 0.15;
      layer = 0.15;
    } else if (pick < 0.90) {
      r = 0.24 + Math.pow(rand(), 0.56) * 0.64;
      layer = 0.45;
    } else {
      r = 1.03 + rand() * 0.36;
      layer = 0.92;
    }

    const sinPhi = Math.sin(phi);
    const bx = r * sinPhi * Math.cos(theta);
    const by = r * Math.cos(phi);
    const bz = r * sinPhi * Math.sin(theta);

    const burstScale = 1.85 + rand() * 2.0;
    const tone = rand();
    let colorIndex = 2;
    if (layer > 0.78) colorIndex = tone > 0.5 ? 2 : 1;
    else if (tone < 0.14) colorIndex = 0;
    else if (tone < 0.38) colorIndex = 1;
    else if (tone < 0.68) colorIndex = 2;
    else if (tone < 0.86) colorIndex = 3;
    else if (tone < 0.95) colorIndex = 4;
    else colorIndex = 5;

    items.push({
      bx,
      by,
      bz,
      burstX: bx * burstScale,
      burstY: by * burstScale,
      burstZ: bz * burstScale * 0.5,
      size: colorIndex === 5 ? 7.8 + rand() * 4.5 : colorIndex >= 3 ? 5.6 + rand() * 3.8 : 4.2 + rand() * 3.0,
      phase: rand() * Math.PI * 2,
      layer,
      colorIndex,
      alpha: layer > 0.78 ? 0.38 + rand() * 0.36 : 0.48 + rand() * 0.5,
    });
  }

  return items;
}

export function EmberParticleFallback({ variant = 'hero' }: { variant?: 'hero' | 'closing' }) {
  return (
    <div className={`ember-fallback ember-fallback--${variant}`} aria-hidden="true">
      <div className="ember-fallback__glow" />
      <svg viewBox="0 0 420 420" fill="none">
        <defs>
          <radialGradient id={`emberGrad-${variant}`} cx="42%" cy="38%" r="58%">
            <stop offset="0%" stopColor="#FFE8D6" stopOpacity="0.9" />
            <stop offset="32%" stopColor="#FF7A45" stopOpacity="0.65" />
            <stop offset="68%" stopColor="#B52E23" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#080808" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="210" cy="210" r="158" fill={`url(#emberGrad-${variant})`} opacity="0.55" />
        <circle cx="210" cy="210" r="144" stroke="#E0522B" strokeWidth="1" strokeDasharray="2 7" opacity="0.8" />
        <circle cx="210" cy="210" r="118" stroke="#FF9B6A" strokeWidth="1.2" strokeDasharray="1 5" opacity="0.7" />
        <ellipse cx="210" cy="210" rx="188" ry="62" stroke="#D94828" strokeWidth="0.9" strokeDasharray="2 9" opacity="0.48" transform="rotate(-18 210 210)" />
      </svg>
    </div>
  );
}

/**
 * Ultra-fast 3D perspective-projected glowing particle sphere using pre-baked additive sprites.
 * Runs effortlessly at 60fps across desktop, mobile, and headless Chrome with zero WebGL limits.
 */
export function EmberParticleSphere({
  variant = 'hero',
  scrollProgress = 0,
}: {
  variant?: 'hero' | 'closing';
  scrollProgress?: number;
  fallback?: ReactNode;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollRef = useRef(scrollProgress);

  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    let isClientPalette = document.documentElement.dataset.palette === 'client';
    const noirSprites = createGlowSprites(NOIR_STOPS);
    const clientSprites = createGlowSprites(CLIENT_STOPS);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let active = true;
    let intro = reduced || variant === 'closing' ? 1 : 0.72;
    let time = 0;
    let lastTs = performance.now();
    let targetPx = 0;
    let targetPy = 0;
    let smoothPx = 0;
    let smoothPy = 0;
    let smoothScroll = 0;

    const count =
      variant === 'hero'
        ? (window.innerWidth < 768 ? 1600 : 3200)
        : (window.innerWidth < 768 ? 1100 : 2000);
    const particles = buildParticles(count, variant === 'hero' ? 4219 : 8817);

    const rand = seededRandom(variant === 'hero' ? 7711 : 5507);
    const halo = Array.from({ length: variant === 'hero' ? 220 : 120 }, () => {
      const a = rand() * Math.PI * 2;
      const rr = 1.25 + rand() * 0.42;
      return {
        x: Math.cos(a) * rr,
        y: (rand() - 0.5) * 0.16,
        z: Math.sin(a) * rr,
        s: 3.4 + rand() * 3.0,
      };
    });

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (!reduced) {
        time += dt;
        if (intro < 1) intro = Math.min(1, intro + dt * 0.9);
      }
      smoothPx += (targetPx - smoothPx) * Math.min(1, dt * 4);
      smoothPy += (targetPy - smoothPy) * Math.min(1, dt * 4);
      smoothScroll += (scrollRef.current - smoothScroll) * Math.min(1, dt * 6);

      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.5;
      const baseRadius = Math.min(width, height) * (variant === 'hero' ? 0.34 : 0.37);
      const introEase = 1 - Math.pow(1 - intro, 3);
      const sprites = isClientPalette ? clientSprites : noirSprites;

      const glow = ctx.createRadialGradient(cx, cy, baseRadius * 0.05, cx, cy, baseRadius * 1.55);
      if (isClientPalette) {
        glow.addColorStop(0, 'rgba(255, 241, 181, 0.25)');
        glow.addColorStop(0.55, 'rgba(193, 219, 232, 0.12)');
        glow.addColorStop(1, 'rgba(255, 241, 181, 0)');
      } else {
        glow.addColorStop(0, 'rgba(224, 79, 47, 0.30)');
        glow.addColorStop(0.45, 'rgba(155, 32, 20, 0.18)');
        glow.addColorStop(0.78, 'rgba(92, 16, 12, 0.05)');
        glow.addColorStop(1, 'rgba(8, 8, 8, 0)');
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = isClientPalette ? 'source-over' : 'lighter';

      const rotY = time * 0.2 + smoothPx * 0.55;
      const rotX = Math.sin(time * 0.32) * 0.1 + 0.16 - smoothPy * 0.38;
      const cyR = Math.cos(rotY);
      const syR = Math.sin(rotY);
      const cxR = Math.cos(rotX);
      const sxR = Math.sin(rotX);
      const camZ = 3.9;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const wobble = reduced ? 0 : Math.sin(p.bx * 3.1 + time * 1.1 + p.phase) * (0.03 + p.layer * 0.035);
        let x = p.bx * (1 + wobble);
        let y = p.by * (1 + wobble);
        let z = p.bz * (1 + wobble);

        if (introEase < 0.999) {
          x = p.burstX + (x - p.burstX) * introEase;
          y = p.burstY + (y - p.burstY) * introEase;
          z = p.burstZ + (z - p.burstZ) * introEase;
        }

        if (smoothScroll > 0.002) {
          const disp = smoothScroll * (0.55 + p.layer * 1.1);
          x += p.bx * disp;
          y += p.by * disp - smoothScroll * 0.18;
          z += p.bz * disp;
        }

        const x1 = cyR * x + syR * z;
        const z1 = -syR * x + cyR * z;
        const y2 = cxR * y - sxR * z1;
        const z2 = sxR * y + cxR * z1;

        const persp = camZ / (camZ - z2);
        if (persp <= 0.15) continue;

        const sx = cx + x1 * baseRadius * persp;
        const sy = cy + y2 * baseRadius * persp;
        const depth = Math.max(0.24, Math.min(1, (z2 + 1.35) / 2.4));
        const dSize = p.size * persp * (0.7 + depth * 0.45);
        ctx.globalAlpha = Math.min(1, p.alpha * depth * (1 - smoothScroll * 0.55));
        ctx.drawImage(sprites[p.colorIndex], sx - dSize * 0.5, sy - dSize * 0.5, dSize, dSize);
      }

      ctx.globalAlpha = Math.max(0, 0.34 * (1 - smoothScroll * 0.7));
      const hSprite = sprites[2];
      for (let i = 0; i < halo.length; i++) {
        const h = halo[i];
        const x1 = cyR * h.x + syR * h.z;
        const z1 = -syR * h.x + cyR * h.z;
        const y2 = cxR * h.y - sxR * z1;
        const z2 = sxR * h.y + cxR * z1;
        const persp = camZ / (camZ - z2);
        if (persp <= 0.15) continue;
        const sx = cx + x1 * baseRadius * persp;
        const sy = cy + y2 * baseRadius * persp;
        const d = h.s * persp;
        ctx.drawImage(hSprite, sx - d * 0.5, sy - d * 0.5, d, d);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      if (!reduced && active) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetPx = (e.clientX / window.innerWidth - 0.5) * 2;
      targetPy = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    resize();
    drawFrame(performance.now());

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let obs: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window) {
      obs = new IntersectionObserver(
        ([entry]) => {
          active = entry.isIntersecting;
          if (active && !reduced) {
            lastTs = performance.now();
            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(drawFrame);
          } else {
            cancelAnimationFrame(rafId);
          }
        },
        { rootMargin: '120px 0px' },
      );
      obs.observe(wrap);
    }

    const paletteObs = new MutationObserver(() => {
      isClientPalette = document.documentElement.dataset.palette === 'client';
      if (reduced) drawFrame(performance.now());
    });
    paletteObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette'] });

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      obs?.disconnect();
      paletteObs.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [variant]);

  return (
    <div ref={wrapRef} className={`ember-stage ember-stage--${variant}`} aria-hidden="true">
      <canvas ref={canvasRef} className="ember-stage__canvas" />
    </div>
  );
}
