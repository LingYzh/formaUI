'use client';

import React, { useEffect, useRef } from 'react';
import { ACCENT_PRESETS, type AccentKey, useFormaTheme } from './theme-provider';

export type WaveFieldIntensity = 'standard' | 'vivid' | 'off';
export type WaveColorMode = 'accent' | 'aurora' | 'mono';

export interface WaveFieldConfig {
  intensity: WaveFieldIntensity;
  spacing: number; // 20 - 44 px
  dotSize: number; // 0.9 - 2.4 px
  waveSpeed: number; // 0.6 - 1.8 multiplier
  autoWave: boolean;
  colorMode: WaveColorMode;
}

export const DEFAULT_WAVE_CONFIG: WaveFieldConfig = {
  intensity: 'standard',
  spacing: 28,
  dotSize: 1.3,
  waveSpeed: 1,
  autoWave: true,
  colorMode: 'aurora',
};

interface WavePulse {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  strength: number;
  bandWidth: number;
  kind: 'click' | 'trail' | 'auto';
}

const AURORA_SECONDARY_PALETTE: Record<
  AccentKey,
  { light: [number, number, number]; dark: [number, number, number] }
> = {
  cobalt: { light: [14, 165, 233], dark: [129, 140, 248] },
  pine: { light: [16, 185, 129], dark: [52, 211, 153] },
  amber: { light: [234, 88, 12], dark: [251, 191, 36] },
  crimson: { light: [219, 39, 119], dark: [251, 113, 133] },
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function DotRippleField({
  config = DEFAULT_WAVE_CONFIG,
}: {
  config?: WaveFieldConfig;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { mode, accent } = useFormaTheme();

  const stateRef = useRef({ mode, accent, config });
  useEffect(() => {
    stateRef.current = { mode, accent, config };
  }, [mode, accent, config]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const mouse = {
      x: -9999,
      y: -9999,
      targetX: -9999,
      targetY: -9999,
      lastTrailX: -9999,
      lastTrailY: -9999,
      active: false,
      influence: 0, // Smooth 0..1 fade when entering / leaving viewport edges
      lastMoveTime: 0,
    };

    const pulses: WavePulse[] = [];
    let lastAutoWaveTime = performance.now() - 1200;
    let autoSeedIndex = 0;

    // Balanced interior anchor points (in normalized viewport coords) for organic auto ripples
    const autoAnchors: [number, number][] = [
      [0.24, 0.3],
      [0.74, 0.36],
      [0.5, 0.24],
      [0.32, 0.68],
      [0.7, 0.72],
      [0.52, 0.52],
    ];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const markPointerLeft = () => {
      mouse.active = false;
      mouse.lastTrailX = -9999;
      mouse.lastTrailY = -9999;
    };

    const handlePointerMove = (e: PointerEvent) => {
      // Defensive edge check: if pointer exits viewport bounds, treat as left immediately
      const isInsideBackdrop = (target: EventTarget | null) =>
        target instanceof Element && Boolean(target.closest('[data-forma-backdrop="true"]'));

      if (
        document.body.dataset.formaBackdropLock === 'true' ||
        isInsideBackdrop(e.target)
      ) {
        if (mouse.active) markPointerLeft();
        return;
      }

      if (
        e.clientX <= 0 ||
        e.clientY <= 0 ||
        e.clientX >= window.innerWidth - 1 ||
        e.clientY >= window.innerHeight - 1
      ) {
        markPointerLeft();
        return;
      }

      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      mouse.lastMoveTime = performance.now();

      if (!mouse.active) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.lastTrailX = e.clientX;
        mouse.lastTrailY = e.clientY;
        mouse.active = true;
      }

      const curCfg = stateRef.current.config;
      if (prefersReducedMotion || curCfg.intensity === 'off') return;

      const dx = e.clientX - mouse.lastTrailX;
      const dy = e.clientY - mouse.lastTrailY;
      const dist = Math.hypot(dx, dy);

      if (dist >= 44) {
        mouse.lastTrailX = e.clientX;
        mouse.lastTrailY = e.clientY;
        const boost = curCfg.intensity === 'vivid' ? 1.35 : 1;
        pulses.push({
          x: e.clientX,
          y: e.clientY,
          radius: 8,
          maxRadius: 215 * boost,
          speed: 3.3 * curCfg.waveSpeed,
          strength: 0.72 * boost,
          bandWidth: 48,
          kind: 'trail',
        });
        if (pulses.length > 20) pulses.shift();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (
        document.body.dataset.formaBackdropLock === 'true' ||
        (e.target instanceof Element && e.target.closest('[data-forma-backdrop="true"]'))
      ) {
        return;
      }
      const curCfg = stateRef.current.config;
      if (prefersReducedMotion || curCfg.intensity === 'off') return;
      const boost = curCfg.intensity === 'vivid' ? 1.35 : 1;
      pulses.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: 460 * boost,
        speed: 6.2 * curCfg.waveSpeed,
        strength: 1.35 * boost,
        bandWidth: 70,
        kind: 'click',
      });
      if (pulses.length > 24) pulses.shift();
    };

    // Reliable multi-browser viewport edge-exit detection
    const handleMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        markPointerLeft();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) markPointerLeft();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('pointerleave', markPointerLeft);
    document.addEventListener('mouseout', handleMouseOut);
    window.addEventListener('blur', markPointerLeft);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let frame = 0;

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      const { mode: curMode, accent: curAccent, config: curCfg } = stateRef.current;

      ctx.clearRect(0, 0, width, height);
      if (curCfg.intensity === 'off') return;

      frame += 1;
      const time = frame * 0.018 * curCfg.waveSpeed;
      const isDark = curMode === 'dark';
      const isVivid = curCfg.intensity === 'vivid';

      // Smoothly ramp mouse lens influence in/out so edge exits dissolve cleanly
      const targetInfluence = mouse.active ? 1 : 0;
      mouse.influence += (targetInfluence - mouse.influence) * (mouse.active ? 0.18 : 0.09);
      if (mouse.influence < 0.004 && !mouse.active) {
        mouse.influence = 0;
      }

      if (mouse.active) {
        mouse.x += (mouse.targetX - mouse.x) * 0.22;
        mouse.y += (mouse.targetY - mouse.y) * 0.22;
      }

      // Autonomous ripples whenever cursor is outside viewport or idle (> 2s)
      const isPointerIdle = !mouse.active || now - mouse.lastMoveTime > 2200;
      const autoIntervalMs = Math.max(1200, 2300 / curCfg.waveSpeed);
      if (
        !prefersReducedMotion &&
        curCfg.autoWave &&
        isPointerIdle &&
        now - lastAutoWaveTime >= autoIntervalMs
      ) {
        lastAutoWaveTime = now;
        const [ax, ay] = autoAnchors[autoSeedIndex % autoAnchors.length];
        autoSeedIndex += 1;
        const jitterX = (Math.sin(autoSeedIndex * 2.17) * 0.07) * width;
        const jitterY = (Math.cos(autoSeedIndex * 1.73) * 0.07) * height;
        const boost = isVivid ? 1.25 : 1;

        pulses.push({
          x: ax * width + jitterX,
          y: ay * height + jitterY,
          radius: 10,
          maxRadius: Math.min(width, height) * 0.62 * boost,
          speed: 3.1 * curCfg.waveSpeed,
          strength: 0.92 * boost,
          bandWidth: 74,
          kind: 'auto',
        });
        if (pulses.length > 24) pulses.shift();
      }

      // Advance expanding wave pulses
      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const p = pulses[i];
        p.radius += p.speed;
        p.speed *= 0.994;
        if (p.radius >= p.maxRadius) {
          pulses.splice(i, 1);
        }
      }

      const preset = ACCENT_PRESETS[curAccent];
      const [ar, ag, ab] =
        curCfg.colorMode === 'mono'
          ? isDark
            ? [228, 228, 231]
            : [39, 39, 42]
          : hexToRgb(isDark ? preset.darkHex : preset.hex);

      const auroraSecondary = AURORA_SECONDARY_PALETTE[curAccent];
      const [sr, sg, sb] =
        curCfg.colorMode === 'aurora'
          ? isDark
            ? auroraSecondary.dark
            : auroraSecondary.light
          : [ar, ag, ab];

      const [br, bg, bb] = isDark ? [161, 161, 170] : [113, 113, 122];

      const spacing = Math.max(20, Math.min(44, curCfg.spacing));
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const offsetX = ((width - (cols - 1) * spacing) / 2) | 0;
      const offsetY = ((height - (rows - 1) * spacing) / 2) | 0;

      const lensRadius = isVivid ? 240 : 195;
      const baseDotRadius = curCfg.dotSize * (isVivid ? 1.1 : 1);
      const baseAlpha = isDark ? (isVivid ? 0.27 : 0.2) : isVivid ? 0.25 : 0.18;

      for (let row = 0; row < rows; row += 1) {
        const gy = offsetY + row * spacing;
        for (let col = 0; col < cols; col += 1) {
          const gx = offsetX + col * spacing;

          let dxTotal = 0;
          let dyTotal = 0;
          let energy = 0;
          let spectralMix = 0;

          // Subtle ambient harmonic tide
          if (!prefersReducedMotion) {
            const ambient =
              Math.sin(gx * 0.011 + time) * Math.cos(gy * 0.011 - time * 0.8);
            energy += Math.max(0, ambient) * (isVivid ? 0.12 : 0.065);
          }

          // Smooth cursor-following magnetic wave lens (scaled by mouse.influence)
          if (mouse.influence > 0.004) {
            const mdx = gx - mouse.x;
            const mdy = gy - mouse.y;
            const mDist = Math.hypot(mdx, mdy);

            if (mDist < lensRadius) {
              const norm = 1 - mDist / lensRadius;
              const smooth = norm * norm * (3 - 2 * norm) * mouse.influence;
              const ringWave = prefersReducedMotion
                ? 0
                : Math.sin(mDist * 0.075 - time * 3.2) * 0.5 + 0.5;
              const push = smooth * (isVivid ? 11 : 7.5) * (0.65 + 0.35 * ringWave);

              if (mDist > 0.001) {
                dxTotal += (mdx / mDist) * push;
                dyTotal += (mdy / mDist) * push;
              }
              energy += smooth * (0.55 + 0.45 * ringWave);
              spectralMix += smooth * ringWave * 0.55;
            }
          }

          // Propagating trail, click, and autonomous idle wave rings
          for (let pIdx = 0; pIdx < pulses.length; pIdx += 1) {
            const p = pulses[pIdx];
            const pdx = gx - p.x;
            const pdy = gy - p.y;
            const pDist = Math.hypot(pdx, pdy);
            const delta = pDist - p.radius;

            if (Math.abs(delta) < p.bandWidth) {
              const progress = p.radius / p.maxRadius;
              // Smooth fade-in at spawn and smooth fade-out at tail
              const life = Math.sin(Math.min(1, progress * 4) * (Math.PI * 0.5)) * (1 - progress);
              const band = Math.cos((delta / p.bandWidth) * (Math.PI * 0.5));
              const waveFactor = band * band * life * p.strength;

              if (pDist > 0.001) {
                const displace =
                  waveFactor * (p.kind === 'click' ? 14 : p.kind === 'auto' ? 10 : 7.5);
                dxTotal += (pdx / pDist) * displace;
                dyTotal += (pdy / pDist) * displace;
              }
              energy +=
                waveFactor * (p.kind === 'click' ? 1.15 : p.kind === 'auto' ? 0.85 : 0.72);
              if (p.kind === 'click' || p.kind === 'auto') {
                spectralMix += waveFactor * 0.6;
              }
            }
          }

          const clampedEnergy = Math.min(1.4, energy);
          const dotRadius = baseDotRadius + clampedEnergy * (isVivid ? 2.3 : 1.8);
          const alpha = Math.min(
            0.92,
            baseAlpha + clampedEnergy * (isDark ? 0.65 : 0.62)
          );

          const colorT = Math.min(1, clampedEnergy * 0.95);
          const specT = Math.min(0.6, spectralMix);

          const targetR = ar * (1 - specT) + sr * specT;
          const targetG = ag * (1 - specT) + sg * specT;
          const targetB = ab * (1 - specT) + sb * specT;

          const r = Math.round(br + (targetR - br) * colorT);
          const g = Math.round(bg + (targetG - bg) * colorT);
          const b = Math.round(bb + (targetB - bb) * colorT);

          const drawX = gx + dxTotal;
          const drawY = gy + dyTotal;

          ctx.beginPath();
          ctx.arc(drawX, drawY, dotRadius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('pointerleave', markPointerLeft);
      document.removeEventListener('mouseout', handleMouseOut);
      window.removeEventListener('blur', markPointerLeft);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
