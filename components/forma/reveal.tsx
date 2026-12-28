'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Smoothly animates vertical container height whenever its inner content
 * grows or shrinks (e.g., wrapping tags in inputs, switching tabs, filtering lists,
 * or toggling card skeleton/content states), with zero initial-mount flash.
 */
export function FormaAutoHeight({
  children,
  className,
  contentClassName,
  duration = 0.22,
  disabled = false,
}: {
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  duration?: number;
  disabled?: boolean;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const lastHeightRef = useRef<number | null>(null);
  const [height, setHeight] = useState<number | 'auto'>('auto');
  const [animateChanges, setAnimateChanges] = useState(false);

  useEffect(() => {
    const el = contentRef.current;
    if (!el || disabled || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      // Use borderBoxSize when available so padding is included accurately
      const measured =
        entry.borderBoxSize && entry.borderBoxSize.length > 0
          ? entry.borderBoxSize[0].blockSize
          : el.getBoundingClientRect().height;
      const rounded = Math.ceil(measured);

      if (lastHeightRef.current === null) {
        lastHeightRef.current = rounded;
        setHeight(rounded);
        return;
      }

      if (Math.abs(rounded - lastHeightRef.current) > 0.5) {
        lastHeightRef.current = rounded;
        setAnimateChanges(true);
        setHeight(rounded);
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, [disabled]);

  if (disabled) {
    return (
      <div className={className}>
        <div className={cn('flow-root', contentClassName)}>{children}</div>
      </div>
    );
  }

  return (
    <motion.div
      initial={false}
      animate={{ height }}
      transition={{
        height: {
          duration: animateChanges ? duration : 0,
          ease: REVEAL_EASE,
        },
      }}
      className={cn('overflow-hidden', className)}
    >
      <div ref={contentRef} className={cn('flow-root', contentClassName)}>
        {children}
      </div>
    </motion.div>
  );
}

/**
 * Smoothly animates vertical container height (0 <-> auto) and opacity
 * when an element enters or exits, preventing jarring layout jumps.
 */
export function FormaPresenceCollapse({
  show,
  children,
  className,
  contentClassName,
  duration = 0.22,
}: {
  show: boolean;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  duration?: number;
}) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration, ease: REVEAL_EASE }}
          className={cn('overflow-hidden', className)}
        >
          <motion.div
            initial={{ y: -4 }}
            animate={{ y: 0 }}
            exit={{ y: -4 }}
            transition={{ duration: duration * 0.85, ease: REVEAL_EASE }}
            className={contentClassName}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Smoothly animates horizontal width (0 <-> auto) and opacity
 * for inline controls such as stepper buttons, clear icons, or status badges.
 */
export function FormaHorizontalCollapse({
  show,
  children,
  className,
  duration = 0.2,
}: {
  show: boolean;
  children: React.ReactNode;
  className?: string;
  duration?: number;
}) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 'auto', opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration, ease: REVEAL_EASE }}
          className={cn('flex shrink-0 overflow-hidden', className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Animated field feedback (error / success / helper text) that smoothly
 * expands and contracts container height without flex-gap snapping or
 * collapse-to-zero bouncing when transitioning between feedback states.
 */
export function FormaFieldFeedback({
  errorText,
  successText,
  helperText,
  className,
}: {
  errorText?: string;
  successText?: string;
  helperText?: string;
  className?: string;
}) {
  const activeType = errorText
    ? 'error'
    : successText
      ? 'success'
      : helperText
        ? 'helper'
        : null;
  const activeText = errorText ?? successText ?? helperText ?? '';

  return (
    <AnimatePresence initial={false}>
      {activeType && (
        <motion.div
          initial={{ height: 0, opacity: 0, marginTop: -6 }}
          animate={{ height: 'auto', opacity: 1, marginTop: 0 }}
          exit={{ height: 0, opacity: 0, marginTop: -6 }}
          transition={{ duration: 0.2, ease: REVEAL_EASE }}
          className={cn('overflow-hidden', className)}
        >
          <FormaAutoHeight duration={0.18}>
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={`${activeType}:${activeText}`}
                initial={{ opacity: 0, y: -2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 2 }}
                transition={{ duration: 0.14, ease: REVEAL_EASE }}
              >
                {activeType === 'error' ? (
                  <p className="flex items-center gap-1.5 pt-0.5 text-xs text-rose-600 dark:text-rose-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errorText}</span>
                  </p>
                ) : activeType === 'success' ? (
                  <p className="flex items-center gap-1.5 pt-0.5 text-xs text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{successText}</span>
                  </p>
                ) : (
                  <p className="pt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{helperText}</p>
                )}
              </motion.div>
            </AnimatePresence>
          </FormaAutoHeight>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
