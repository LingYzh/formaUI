'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface RippleInstance {
  id: number;
  x: number;
  y: number;
  size: number;
  fading: boolean;
  tone?: RippleTone;
  customColor?: string;
}

export type RippleTone =
  | 'light'
  | 'accent'
  | 'neutral'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'violet';

const MIN_VISIBLE_MS = 240;
const FADE_OUT_MS = 380;

export function useRipple() {
  const [ripples, setRipples] = useState<RippleInstance[]>([]);
  const nextId = useRef(0);
  const timersRef = useRef<number[]>([]);
  const activePointersRef = useRef<Map<number, { id: number; createdAt: number }>>(new Map());

  const scheduleFadeAndRemove = useCallback((id: number, delayMs: number) => {
    const fadeTimer = window.setTimeout(() => {
      setRipples((prev) =>
        prev.map((item) => (item.id === id ? { ...item, fading: true } : item))
      );

      const removeTimer = window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, FADE_OUT_MS + 40);
      timersRef.current.push(removeTimer);
    }, Math.max(0, delayMs));

    timersRef.current.push(fadeTimer);
  }, []);

  useEffect(() => {
    const releasePointer = (pointerId: number) => {
      const entry = activePointersRef.current.get(pointerId);
      if (!entry) return;
      activePointersRef.current.delete(pointerId);
      const elapsed = performance.now() - entry.createdAt;
      scheduleFadeAndRemove(entry.id, MIN_VISIBLE_MS - elapsed);
    };

    const onPointerUp = (e: PointerEvent) => releasePointer(e.pointerId);
    const onPointerCancel = (e: PointerEvent) => releasePointer(e.pointerId);
    const onBlur = () => {
      activePointersRef.current.forEach((entry) => {
        scheduleFadeAndRemove(entry.id, 0);
      });
      activePointersRef.current.clear();
    };

    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerCancel, { passive: true });
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('blur', onBlur);
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
  }, [scheduleFadeAndRemove]);

  const triggerRipple = useCallback(
    (
      e: React.PointerEvent<HTMLElement>,
      toneOverride?: RippleTone,
      customColorOverride?: string
    ) => {
      const target = e.currentTarget;
      const rect = target.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Compute farthest corner distance so wave reaches full bounds smoothly
      const maxX = Math.max(x, rect.width - x);
      const maxY = Math.max(y, rect.height - y);
      const size = Math.ceil(Math.hypot(maxX, maxY) * 2.15);

      const id = nextId.current++;
      setRipples((prev) => [
        ...prev.slice(-4),
        { id, x, y, size, fading: false, tone: toneOverride, customColor: customColorOverride },
      ]);
      activePointersRef.current.set(e.pointerId, { id, createdAt: performance.now() });
    },
    []
  );

  return { ripples, triggerRipple };
}

function getRippleFillClass(tone: RippleTone): string {
  switch (tone) {
    case 'light':
      return 'bg-white/30 border-white/55';
    case 'neutral':
      return 'bg-zinc-900/12 border-zinc-900/25 dark:bg-white/16 dark:border-white/30';
    case 'emerald':
      return 'bg-emerald-500/20 border-emerald-500/45 dark:bg-emerald-400/22 dark:border-emerald-400/45';
    case 'amber':
      return 'bg-amber-500/22 border-amber-500/45 dark:bg-amber-400/22 dark:border-amber-400/45';
    case 'rose':
      return 'bg-rose-500/20 border-rose-500/45 dark:bg-rose-400/22 dark:border-rose-400/45';
    case 'violet':
      return 'bg-violet-500/20 border-violet-500/45 dark:bg-violet-400/22 dark:border-violet-400/45';
    case 'accent':
    default:
      return 'bg-[var(--forma-accent)]/20 border-[var(--forma-accent)]/45';
  }
}

export function RippleLayer({
  ripples,
  tone = 'accent',
  customColor,
}: {
  ripples: RippleInstance[];
  tone?: RippleTone;
  customColor?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      {ripples.map((ripple) => {
        const resolvedCustom = ripple.customColor ?? customColor;
        return (
          <span
            key={ripple.id}
            className={cn(
              'forma-ripple-wave absolute rounded-full border transition-opacity duration-[380ms] ease-out',
              !resolvedCustom && getRippleFillClass(ripple.tone ?? tone),
              ripple.fading ? 'opacity-0' : 'opacity-100'
            )}
            style={{
              left: `${ripple.x}px`,
              top: `${ripple.y}px`,
              width: `${ripple.size}px`,
              height: `${ripple.size}px`,
              ...(resolvedCustom
                ? {
                    backgroundColor: `color-mix(in srgb, ${resolvedCustom} 20%, transparent)`,
                    borderColor: `color-mix(in srgb, ${resolvedCustom} 45%, transparent)`,
                  }
                : undefined),
            }}
          />
        );
      })}
    </span>
  );
}

export function FormaRippleSurface({
  children,
  tone = 'accent',
  loading = false,
  disabled = false,
  className,
  onClick,
  asButton = false,
}: {
  children: React.ReactNode;
  tone?: RippleTone;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
  asButton?: boolean;
}) {
  const { ripples, triggerRipple } = useRipple();
  const isLocked = loading || disabled;

  const loadingOverlay = loading ? (
    <span
      aria-hidden="true"
      className="absolute inset-0 z-20 flex items-center justify-center bg-white/60 backdrop-blur-[1px] dark:bg-zinc-950/60"
    >
      <Loader2 className="h-4 w-4 animate-spin text-[var(--forma-accent)]" />
    </span>
  ) : null;

  if (asButton) {
    return (
      <button
        type="button"
        disabled={isLocked}
        aria-busy={loading || undefined}
        onPointerDown={(e) => {
          if (!isLocked) triggerRipple(e);
        }}
        onClick={() => {
          if (!isLocked) onClick?.();
        }}
        className={cn(
          'relative overflow-hidden',
          isLocked ? 'cursor-not-allowed opacity-70' : 'cursor-pointer',
          className
        )}
      >
        <RippleLayer ripples={ripples} tone={tone} />
        {children}
        {loadingOverlay}
      </button>
    );
  }

  return (
    <div
      aria-busy={loading || undefined}
      aria-disabled={isLocked || undefined}
      onPointerDown={(e) => {
        if (!isLocked) triggerRipple(e);
      }}
      onClick={() => {
        if (!isLocked) onClick?.();
      }}
      className={cn(
        'relative overflow-hidden',
        isLocked && 'pointer-events-none opacity-70',
        className
      )}
    >
      <RippleLayer ripples={ripples} tone={tone} />
      {children}
      {loadingOverlay}
    </div>
  );
}
