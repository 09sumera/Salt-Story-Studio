'use client';

import { useEffect, useRef } from 'react';
import type { KitchenVisual } from '@/data/kitchen-services';
import { prefersReducedMotion } from '@/lib/motion';

export type MorphShape = 'overview' | KitchenVisual;

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeSprite(inner: string, outer: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 20;
  c.height = 20;
  const gctx = c.getContext('2d');
  if (gctx) {
    const grad = gctx.createRadialGradient(10, 10, 0, 10, 10, 10);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.36, inner);
    grad.addColorStop(1, outer);
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 20, 20);
  }
  return c;
}

function sampleBoxEdge(rand: () => number, w: number, h: number, d: number, cx = 0, cy = 0, cz = 0): [number, number, number] {
  const edge = Math.floor(rand() * 12);
  const t = rand() - 0.5;
  const sx = edge % 2 === 0 ? -0.5 : 0.5;
  const sy = edge % 4 < 2 ? -0.5 : 0.5;
  if (edge < 4) return [cx + t * w, cy + sy * h, cz + sx * d];
  if (edge < 8) return [cx + sx * w, cy + t * h, cz + sy * d];
  return [cx + sx * w, cy + sy * h, cz + t * d];
}

function buildShapes(count: number): Record<MorphShape, Float32Array> {
  const rand = seededRandom(9973);
  const overview = new Float32Array(count * 3);
  const identity = new Float32Array(count * 3);
  const social = new Float32Array(count * 3);
  const content = new Float32Array(count * 3);
  const graphic = new Float32Array(count * 3);
  const digital = new Float32Array(count * 3);
  const performance = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const u = rand();
    const v = rand();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);

    {
      const r = rand() < 0.74 ? 1.02 + (rand() - 0.5) * 0.14 : 1.18 + rand() * 0.34;
      overview[i3] = r * Math.sin(phi) * Math.cos(theta);
      overview[i3 + 1] = r * Math.cos(phi);
      overview[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }

    {
      if (i < count * 0.54) {
        const r = 0.72 + (rand() - 0.5) * 0.06;
        identity[i3] = r * Math.sin(phi) * Math.cos(theta);
        identity[i3 + 1] = r * Math.cos(phi);
        identity[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      } else {
        const a = rand() * Math.PI * 2;
        const ring = i % 2 === 0;
        const r = ring ? 1.15 + (rand() - 0.5) * 0.09 : 1.38 + (rand() - 0.5) * 0.08;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        identity[i3] = ring ? x : x * 0.8 + z * 0.25;
        identity[i3 + 1] = ring ? z * 0.34 : x * 0.42 - z * 0.28;
        identity[i3 + 2] = z * 0.9;
      }
    }

    {
      const card = i % 3;
      const offsetX = card === 0 ? -0.78 : card === 1 ? 0 : 0.78;
      const offsetZ = card === 0 ? -0.25 : card === 1 ? 0.22 : -0.16;
      const tilt = card === 0 ? -0.25 : card === 1 ? 0.02 : 0.26;
      const [bx, by, bz] = sampleBoxEdge(rand, 0.74, 1.02, 0.04, 0, 0, 0);
      const fill = rand() < 0.35;
      const px = fill ? (rand() - 0.5) * 0.65 : bx;
      const py = fill ? (rand() - 0.5) * 0.9 : by;
      const pz = fill ? (rand() - 0.5) * 0.03 : bz;
      social[i3] = px * Math.cos(tilt) + pz * Math.sin(tilt) + offsetX;
      social[i3 + 1] = py;
      social[i3 + 2] = -px * Math.sin(tilt) + pz * Math.cos(tilt) + offsetZ;
    }

    {
      if (i < count * 0.58) {
        const a = rand() * Math.PI * 2;
        const r = 1.08 + (rand() - 0.5) * 0.16;
        content[i3] = Math.cos(a) * r;
        content[i3 + 1] = Math.sin(a) * r;
        content[i3 + 2] = (rand() - 0.5) * 0.14;
      } else {
        const v0 = [-0.36, 0.52];
        const v1 = [-0.36, -0.52];
        const v2 = [0.60, 0];
        const r1 = Math.sqrt(rand());
        const r2 = rand();
        if (rand() < 0.48) {
          const edge = Math.floor(rand() * 3);
          const t = rand();
          const a = edge === 0 ? v0 : edge === 1 ? v1 : v2;
          const b = edge === 0 ? v1 : edge === 1 ? v2 : v0;
          content[i3] = a[0] + (b[0] - a[0]) * t + (rand() - 0.5) * 0.04;
          content[i3 + 1] = a[1] + (b[1] - a[1]) * t + (rand() - 0.5) * 0.04;
          content[i3 + 2] = (rand() - 0.5) * 0.08;
        } else {
          content[i3] = (1 - r1) * v0[0] + r1 * (1 - r2) * v1[0] + r1 * r2 * v2[0];
          content[i3 + 1] = (1 - r1) * v0[1] + r1 * (1 - r2) * v1[1] + r1 * r2 * v2[1];
          content[i3 + 2] = (rand() - 0.5) * 0.08;
        }
      }
    }

    {
      const layer = i % 3;
      const ox = (layer - 1) * 0.46;
      const oy = (layer - 1) * -0.1;
      const oz = (layer - 1) * 0.32;
      const px = (rand() - 0.5) * 0.78;
      const py = (rand() - 0.5) * 1.15;
      const gridSnap = rand() < 0.55;
      graphic[i3] = (gridSnap ? Math.round(px * 4) / 4 : px) + ox;
      graphic[i3 + 1] = py + oy;
      graphic[i3 + 2] = oz + (rand() - 0.5) * 0.04;
    }

    {
      if (i < count * 0.56) {
        const [bx, by, bz] = sampleBoxEdge(rand, 1.75, 1.06, 0.04, 0, 0.42, -0.32);
        const inside = rand() < 0.38;
        const sx = inside ? (rand() - 0.5) * 1.56 : bx;
        const sy = inside ? 0.42 + (rand() - 0.5) * 0.9 : by;
        const sz = inside ? -0.32 + (rand() - 0.5) * 0.03 : bz;
        digital[i3] = sx;
        digital[i3 + 1] = sy;
        digital[i3 + 2] = sz - (sy + 0.08) * 0.22;
      } else {
        const [bx, by, bz] = sampleBoxEdge(rand, 1.75, 0.05, 1.05, 0, -0.14, 0.22);
        const keyDot = rand() < 0.45;
        digital[i3] = keyDot ? (rand() - 0.5) * 1.5 : bx;
        digital[i3 + 1] = keyDot ? -0.12 + (rand() - 0.5) * 0.02 : by;
        digital[i3 + 2] = keyDot ? 0.16 + (rand() - 0.5) * 0.78 : bz;
      }
    }

    {
      if (i < count * 0.7) {
        const bar = i % 5;
        const barH = 0.44 + bar * 0.28;
        const cx = -1.1 + bar * 0.55;
        performance[i3] = cx + (rand() - 0.5) * 0.22;
        performance[i3 + 1] = -0.72 + rand() * barH;
        performance[i3 + 2] = (rand() - 0.5) * 0.18;
      } else {
        const t = rand();
        performance[i3] = -1.25 + t * 2.5;
        performance[i3 + 1] = -0.6 + Math.pow(t, 1.35) * 1.5 + (rand() - 0.5) * 0.08;
        performance[i3 + 2] = 0.3 + (rand() - 0.5) * 0.12;
      }
    }
  }

  return { overview, identity, social, content, graphic, digital, performance };
}

/**
 * Ultra-fast pre-baked sprite 3D particle morph stage.
 * Exact reference Frames 09 (laptop), 10 (play ring), and 11 (swirling nebula).
 */
export function KitchenParticleMorph({ shape }: { shape: MorphShape }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shapeRef = useRef<MorphShape>(shape);

  useEffect(() => {
    shapeRef.current = shape;
  }, [shape]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    const count = window.innerWidth < 768 ? 900 : 1850;
    const shapes = buildShapes(count);
    const live = new Float32Array(shapes[shapeRef.current]);
    const rand = seededRandom(3137);
    const isEmber = Array.from({ length: count }, () => rand() < 0.17);
    const sizes = Array.from({ length: count }, () => 4.2 + rand() * 4.2);

    const whiteSprite = makeSprite('rgba(245, 245, 243, 0.95)', 'rgba(245, 245, 243, 0)');
    const emberSprite = makeSprite('rgba(232, 82, 46, 0.95)', 'rgba(181, 46, 35, 0)');

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let active = true;
    let time = 0;
    let lastTs = performance.now();
    let rotY = 0;
    let rotX = 0.08;
    let px = 0;
    let py = 0;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!reduced) time += dt;

      const currentShape = shapeRef.current;
      const target = shapes[currentShape];
      const lerp = reduced ? 1 : Math.min(1, dt * 5.2);
      for (let i = 0; i < live.length; i++) {
        live[i] += (target[i] - live[i]) * lerp;
      }

      const targetY =
        currentShape === 'digital' ? -0.36 + px * 0.25 :
        currentShape === 'content' ? px * 0.22 :
        time * 0.16 + px * 0.35;
      const targetX =
        currentShape === 'digital' ? 0.22 - py * 0.18 :
        currentShape === 'content' ? -py * 0.15 :
        0.1 + Math.sin(time * 0.25) * 0.08 - py * 0.2;

      rotY += (targetY - rotY) * Math.min(1, dt * 3.5);
      rotX += (targetX - rotX) * Math.min(1, dt * 3.5);

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      const cx = currentShape === 'overview' ? width * 0.5 : width * 0.32;
      const cy = height * 0.48;
      const scale = Math.min(width, height) * 0.34;
      const cyR = Math.cos(rotY);
      const syR = Math.sin(rotY);
      const cxR = Math.cos(rotX);
      const sxR = Math.sin(rotX);
      const camZ = 4.1;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const x = live[i3];
        const y = live[i3 + 1];
        const z = live[i3 + 2];

        const x1 = cyR * x + syR * z;
        const z1 = -syR * x + cyR * z;
        const y2 = cxR * y - sxR * z1;
        const z2 = sxR * y + cxR * z1;

        const persp = camZ / (camZ - z2);
        if (persp <= 0.2) continue;

        const sx = cx + x1 * scale * persp;
        const sy = cy - y2 * scale * persp;
        const depth = Math.max(0.22, Math.min(1, (z2 + 1.3) / 2.4));
        const d = sizes[i] * persp;
        ctx.globalAlpha = (currentShape === 'overview' ? 0.56 : 0.78) * depth;
        ctx.drawImage(isEmber[i] ? emberSprite : whiteSprite, sx - d * 0.5, sy - d * 0.5, d, d);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      if (!reduced && active) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    resize();
    draw(performance.now());
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });

    let obs: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window) {
      obs = new IntersectionObserver(
        ([entry]) => {
          active = entry.isIntersecting;
          if (active && !reduced) {
            lastTs = performance.now();
            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(draw);
          } else {
            cancelAnimationFrame(rafId);
          }
        },
        { rootMargin: '100px 0px' },
      );
      obs.observe(wrap);
    }

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      obs?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
    };
  }, []);

  return (
    <div ref={wrapRef} className="kitchen-particle-bg" aria-hidden="true">
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
}
