'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronRight,
  Clock,
  Copy,
  Loader2,
  Palette,
  Pipette,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { RippleLayer, useRipple } from './ripple';
import { FormaScrollArea } from './scroll-area';
import { FormaFieldFeedback, FormaPresenceCollapse } from './reveal';

/* -------------------------------------------------------------------------- */
/*                               Shared Helpers                               */
/* -------------------------------------------------------------------------- */

function usePopoverDismiss(
  ref: React.RefObject<HTMLElement | null>,
  open: boolean,
  onClose: () => void
) {
  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [ref, open, onClose]);
}

function pad2(n: number) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export function parseTimeParts(
  timeStr: string | undefined,
  fallback = { h: 9, m: 0, s: 0 }
): { h: number; m: number; s: number } {
  if (!timeStr) return fallback;
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(timeStr.trim());
  if (!match) return fallback;
  const h = Math.min(23, Math.max(0, Number(match[1])));
  const m = Math.min(59, Math.max(0, Number(match[2])));
  const s = match[3] ? Math.min(59, Math.max(0, Number(match[3]))) : 0;
  return { h, m, s };
}

export function formatTimeParts(
  parts: { h: number; m: number; s: number },
  showSeconds = false
) {
  return showSeconds
    ? `${pad2(parts.h)}:${pad2(parts.m)}:${pad2(parts.s)}`
    : `${pad2(parts.h)}:${pad2(parts.m)}`;
}

export function getCurrentTimeString(showSeconds = false) {
  const now = new Date();
  return formatTimeParts(
    { h: now.getHours(), m: now.getMinutes(), s: now.getSeconds() },
    showSeconds
  );
}

/* -------------------------------------------------------------------------- */
/*                       Reusable TimeColumnSelector                          */
/* -------------------------------------------------------------------------- */

export function TimeColumnSelector({
  value,
  onChange,
  showSeconds = false,
  minuteStep = 1,
  secondStep = 5,
  title,
  heightClassName = 'max-h-52',
}: {
  value: string;
  onChange: (next: string) => void;
  showSeconds?: boolean;
  minuteStep?: number;
  secondStep?: number;
  title?: string;
  heightClassName?: string;
}) {
  const parts = useMemo(() => parseTimeParts(value, { h: 9, m: 0, s: 0 }), [value]);

  const hours = useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);
  const minutes = useMemo(() => {
    const step = Math.max(1, Math.min(30, minuteStep));
    const list: number[] = [];
    for (let i = 0; i < 60; i += step) list.push(i);
    if (!list.includes(parts.m)) {
      list.push(parts.m);
      list.sort((a, b) => a - b);
    }
    return list;
  }, [minuteStep, parts.m]);

  const seconds = useMemo(() => {
    const step = Math.max(1, Math.min(30, secondStep));
    const list: number[] = [];
    for (let i = 0; i < 60; i += step) list.push(i);
    if (!list.includes(parts.s)) {
      list.push(parts.s);
      list.sort((a, b) => a - b);
    }
    return list;
  }, [secondStep, parts.s]);

  const commit = (next: Partial<{ h: number; m: number; s: number }>) => {
    const merged = { ...parts, ...next };
    onChange(formatTimeParts(merged, showSeconds));
  };

  return (
    <div className="flex flex-col">
      {title && (
        <div className="flex items-center justify-between border-b border-zinc-100 px-2.5 py-1.5 text-[11px] font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <span>{title}</span>
          <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
            {formatTimeParts(parts, showSeconds)}
          </span>
        </div>
      )}
      <div className="flex divide-x divide-zinc-100 dark:divide-zinc-800">
        {/* Hour column */}
        <div className="flex flex-col">
          <div className="py-1 text-center text-[10px] font-medium text-zinc-400">时</div>
          <FormaScrollArea
            axis="y"
            size="sm"
            peekOnMount={false}
            className="w-13"
            viewportClassName={cn('p-1', heightClassName)}
          >
            <div className="space-y-0.5">
              {hours.map((h) => {
                const active = h === parts.h;
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => commit({ h })}
                    className={cn(
                      'flex h-7 w-full items-center justify-center rounded-[var(--forma-radius-sm)] font-mono text-xs tabular-nums transition-colors cursor-pointer',
                      active
                        ? 'bg-[var(--forma-accent)] font-semibold text-white'
                        : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                    )}
                  >
                    {pad2(h)}
                  </button>
                );
              })}
            </div>
          </FormaScrollArea>
        </div>

        {/* Minute column */}
        <div className="flex flex-col">
          <div className="py-1 text-center text-[10px] font-medium text-zinc-400">分</div>
          <FormaScrollArea
            axis="y"
            size="sm"
            peekOnMount={false}
            className="w-13"
            viewportClassName={cn('p-1', heightClassName)}
          >
            <div className="space-y-0.5">
              {minutes.map((m) => {
                const active = m === parts.m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => commit({ m })}
                    className={cn(
                      'flex h-7 w-full items-center justify-center rounded-[var(--forma-radius-sm)] font-mono text-xs tabular-nums transition-colors cursor-pointer',
                      active
                        ? 'bg-[var(--forma-accent)] font-semibold text-white'
                        : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                    )}
                  >
                    {pad2(m)}
                  </button>
                );
              })}
            </div>
          </FormaScrollArea>
        </div>

        {/* Optional Second column */}
        <AnimatePresence initial={false}>
          {showSeconds && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 'auto', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col overflow-hidden"
            >
              <div className="py-1 text-center text-[10px] font-medium text-zinc-400">秒</div>
              <FormaScrollArea
                axis="y"
                size="sm"
                peekOnMount={false}
                className="w-13"
                viewportClassName={cn('p-1', heightClassName)}
              >
                <div className="space-y-0.5">
                  {seconds.map((s) => {
                    const active = s === parts.s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => commit({ s })}
                        className={cn(
                          'flex h-7 w-full items-center justify-center rounded-[var(--forma-radius-sm)] font-mono text-xs tabular-nums transition-colors cursor-pointer',
                          active
                            ? 'bg-[var(--forma-accent)] font-semibold text-white'
                            : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                        )}
                      >
                        {pad2(s)}
                      </button>
                    );
                  })}
                </div>
              </FormaScrollArea>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               FormaTimePicker                              */
/* -------------------------------------------------------------------------- */

const SINGLE_TIME_PRESETS = [
  { label: '09:00', value: '09:00' },
  { label: '12:00', value: '12:00' },
  { label: '14:30', value: '14:30' },
  { label: '18:00', value: '18:00' },
];

const RANGE_TIME_PRESETS: Array<{ label: string; value: [string, string] }> = [
  { label: '工作时段', value: ['09:00', '18:00'] },
  { label: '上午窗口', value: ['09:30', '12:00'] },
  { label: '下午窗口', value: ['14:00', '17:30'] },
  { label: '夜间维护', value: ['22:00', '23:30'] },
];

export function FormaTimePicker({
  label,
  required,
  mode = 'single',
  value = '',
  onChange,
  rangeValue,
  onRangeChange,
  onBlur,
  showSeconds = false,
  minuteStep = 1,
  placeholder,
  clearable = true,
  disabled = false,
  loading = false,
  errorText,
  helperText,
  className,
}: {
  label?: string;
  required?: boolean;
  mode?: 'single' | 'range';
  value?: string;
  onChange?: (val: string) => void;
  rangeValue?: [string, string];
  onRangeChange?: (range: [string, string]) => void;
  onBlur?: () => void;
  showSeconds?: boolean;
  minuteStep?: number;
  placeholder?: string;
  clearable?: boolean;
  disabled?: boolean;
  loading?: boolean;
  errorText?: string;
  helperText?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { ripples, triggerRipple } = useRipple();

  const isLocked = disabled || loading;
  const isOpen = open && !isLocked;

  const closePicker = useCallback(() => {
    if (open) {
      setOpen(false);
      onBlur?.();
    }
  }, [open, onBlur]);

  usePopoverDismiss(containerRef, isOpen, closePicker);

  const normalizedRange: [string, string] = useMemo(
    () => rangeValue ?? ['', ''],
    [rangeValue]
  );
  const hasValue =
    mode === 'range'
      ? Boolean(normalizedRange[0] || normalizedRange[1])
      : Boolean(value);

  const displayLabel = useMemo(() => {
    if (mode === 'range') {
      const [s, e] = normalizedRange;
      if (!s && !e) return '';
      return `${s || '--:--'} → ${e || '--:--'}`;
    }
    return value;
  }, [mode, normalizedRange, value]);

  const defaultPlaceholder =
    placeholder ??
    (mode === 'range'
      ? showSeconds
        ? '选择时间区间 (HH:mm:ss)'
        : '选择时间区间 (HH:mm – HH:mm)'
      : showSeconds
        ? '选择具体时间 (HH:mm:ss)'
        : '选择时间 (HH:mm)');

  const handleToggleOpen = () => {
    if (!open && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const neededWidth = mode === 'range' ? (showSeconds ? 360 : 280) : showSeconds ? 200 : 160;
      setAlignRight(rect.left + neededWidth > window.innerWidth - 16);
    }
    setOpen((prev) => !prev);
  };

  const updateRangeEnd = (idx: 0 | 1, nextTime: string) => {
    const current: [string, string] = [
      normalizedRange[0] || formatTimeParts({ h: 9, m: 0, s: 0 }, showSeconds),
      normalizedRange[1] || formatTimeParts({ h: 18, m: 0, s: 0 }, showSeconds),
    ];
    current[idx] = nextTime;
    // Keep chronological order when both are selected
    if (current[0] && current[1] && current[0] > current[1]) {
      if (idx === 0) current[1] = current[0];
      else current[0] = current[1];
    }
    onRangeChange?.(current);
  };

  const handleClear = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (mode === 'range') {
      onRangeChange?.(['', '']);
    } else {
      onChange?.('');
    }
  };

  return (
    <div ref={containerRef} className={cn('relative flex flex-col gap-1.5', className)}>
      {label && (
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </span>
      )}

      <button
        type="button"
        disabled={isLocked}
        aria-busy={loading || undefined}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onPointerDown={(e) => {
          if (!isLocked) triggerRipple(e);
        }}
        onClick={() => {
          if (!isLocked) handleToggleOpen();
        }}
        className={cn(
          'relative overflow-hidden flex h-10 w-full items-center justify-between gap-2 rounded-[var(--forma-radius)] border bg-white px-3 text-sm text-zinc-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)] dark:bg-zinc-900 dark:text-zinc-100',
          isLocked
            ? 'cursor-not-allowed bg-zinc-50 opacity-75 dark:bg-zinc-900/60'
            : 'cursor-pointer',
          errorText
            ? 'border-rose-500 dark:border-rose-500/80'
            : isOpen
              ? 'border-[var(--forma-accent)] ring-2 ring-[var(--forma-accent-ring)]'
              : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600'
        )}
      >
        <RippleLayer ripples={ripples} tone="accent" />
        <div className="relative z-10 flex min-w-0 items-center gap-2">
          {loading ? (
            <Loader2
              className="h-4 w-4 shrink-0 animate-spin text-[var(--forma-accent)]"
              aria-hidden="true"
            />
          ) : (
            <Clock className="h-4 w-4 shrink-0 text-zinc-400" />
          )}
          {mode === 'range' && hasValue ? (
            <span className="flex min-w-0 items-center gap-1 font-mono text-xs tabular-nums text-zinc-900 dark:text-zinc-100">
              <span className="truncate">{normalizedRange[0] || '--:--'}</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
              <span className="truncate">{normalizedRange[1] || '--:--'}</span>
            </span>
          ) : (
            <span
              className={cn(
                'truncate font-mono text-xs tabular-nums',
                hasValue ? 'text-zinc-900 dark:text-zinc-100' : 'font-sans text-sm text-zinc-400'
              )}
            >
              {displayLabel || defaultPlaceholder}
            </span>
          )}
        </div>

        <AnimatePresence>
          {clearable && hasValue && !isLocked && (
            <motion.span
              role="button"
              tabIndex={-1}
              initial={{ opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.75 }}
              transition={{ duration: 0.14 }}
              aria-label="清空时间"
              onClick={handleClear}
              className="relative z-10 rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'absolute top-full z-50 mt-1.5 w-max max-w-[min(92vw,480px)] overflow-hidden rounded-[var(--forma-radius-lg)] border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900',
              alignRight ? 'right-0' : 'left-0'
            )}
          >
            {mode === 'single' ? (
              <div>
                <TimeColumnSelector
                  title="选择时刻"
                  value={value || formatTimeParts({ h: 9, m: 0, s: 0 }, showSeconds)}
                  onChange={(next) => onChange?.(next)}
                  showSeconds={showSeconds}
                  minuteStep={minuteStep}
                />

                {/* Presets */}
                <div className="flex flex-wrap gap-1 border-t border-zinc-100 px-2.5 py-2 dark:border-zinc-800">
                  {SINGLE_TIME_PRESETS.map((preset) => {
                    const formatted = showSeconds ? `${preset.value}:00` : preset.value;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => onChange?.(formatted)}
                        className="rounded-[var(--forma-radius-sm)] border border-zinc-200 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-zinc-600 transition-colors hover:border-[var(--forma-accent)] hover:text-[var(--forma-accent)] dark:border-zinc-800 dark:text-zinc-400 cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between border-t border-zinc-100 px-2.5 py-2 text-xs dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => {
                      onChange?.(getCurrentTimeString(showSeconds));
                    }}
                    className="font-medium text-[var(--forma-accent)] hover:underline cursor-pointer"
                  >
                    此刻
                  </button>
                  <button
                    type="button"
                    onClick={closePicker}
                    className="rounded-[var(--forma-radius-sm)] bg-[var(--forma-accent)] px-2.5 py-1 text-[11px] font-medium text-white transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    确定
                  </button>
                </div>
              </div>
            ) : (
              <div>
                {/* Range header summary */}
                <div className="flex items-center justify-between gap-3 border-b border-zinc-100 bg-zinc-50/70 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    <span className="rounded bg-white px-2 py-0.5 text-zinc-900 shadow-2xs ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700">
                      {normalizedRange[0] || (showSeconds ? '09:00:00' : '09:00')}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                    <span className="rounded bg-white px-2 py-0.5 text-zinc-900 shadow-2xs ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700">
                      {normalizedRange[1] || (showSeconds ? '18:00:00' : '18:00')}
                    </span>
                  </div>
                  <span className="text-[11px] text-zinc-400">自动校准先后顺序</span>
                </div>

                {/* Dual Start / End Columns */}
                <FormaScrollArea axis="x" size="sm" peekOnMount={false}>
                  <div className="flex w-max divide-x divide-zinc-200 dark:divide-zinc-800">
                    <TimeColumnSelector
                      title="开始时间"
                      value={
                        normalizedRange[0] ||
                        formatTimeParts({ h: 9, m: 0, s: 0 }, showSeconds)
                      }
                      onChange={(next) => updateRangeEnd(0, next)}
                      showSeconds={showSeconds}
                      minuteStep={minuteStep}
                    />
                    <TimeColumnSelector
                      title="结束时间"
                      value={
                        normalizedRange[1] ||
                        formatTimeParts({ h: 18, m: 0, s: 0 }, showSeconds)
                      }
                      onChange={(next) => updateRangeEnd(1, next)}
                      showSeconds={showSeconds}
                      minuteStep={minuteStep}
                    />
                  </div>
                </FormaScrollArea>

                {/* Range presets */}
                <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-100 px-3 py-2 dark:border-zinc-800">
                  {RANGE_TIME_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        const s = showSeconds ? `${preset.value[0]}:00` : preset.value[0];
                        const e = showSeconds ? `${preset.value[1]}:00` : preset.value[1];
                        onRangeChange?.([s, e]);
                      }}
                      className="rounded-[var(--forma-radius-sm)] border border-zinc-200 px-2 py-0.5 text-[11px] text-zinc-600 transition-colors hover:border-[var(--forma-accent)] hover:text-[var(--forma-accent)] dark:border-zinc-800 dark:text-zinc-400 cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-zinc-100 px-3 py-2 text-xs dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => handleClear()}
                    className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
                  >
                    清除区间
                  </button>
                  <button
                    type="button"
                    onClick={closePicker}
                    className="rounded-[var(--forma-radius-sm)] bg-[var(--forma-accent)] px-3 py-1 text-[11px] font-medium text-white transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    确认区间
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <FormaFieldFeedback errorText={errorText} helperText={helperText} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Color Utilities                              */
/* -------------------------------------------------------------------------- */

interface HsvaColor {
  h: number; // 0..360
  s: number; // 0..100
  v: number; // 0..100
  a: number; // 0..1
}

type ColorFormat = 'HEX' | 'RGB' | 'HSL';

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

function hsvaToRgba({ h, s, v, a }: HsvaColor) {
  const sn = s / 100;
  const vn = v / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = vn - c;

  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (h < 60) [rp, gp, bp] = [c, x, 0];
  else if (h < 120) [rp, gp, bp] = [x, c, 0];
  else if (h < 180) [rp, gp, bp] = [0, c, x];
  else if (h < 240) [rp, gp, bp] = [0, x, c];
  else if (h < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];

  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
    a: Math.round(clamp01(a) * 100) / 100,
  };
}

function rgbaToHsva(r: number, g: number, b: number, a = 1): HsvaColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = 60 * (((gn - bn) / d) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / d + 2);
    else h = 60 * ((rn - gn) / d + 4);
  }
  if (h < 0) h += 360;

  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;

  return { h: Math.round(h), s: Math.round(s), v: Math.round(v), a: clamp01(a) };
}

function rgbaToHsl(r: number, g: number, b: number) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    else if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else h = ((rn - gn) / d + 4) * 60;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function toHexByte(n: number) {
  return Math.min(255, Math.max(0, Math.round(n)))
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
}

function formatHsva(hsva: HsvaColor, format: ColorFormat, showAlpha: boolean) {
  const { r, g, b, a } = hsvaToRgba(hsva);
  if (format === 'HEX') {
    const base = `#${toHexByte(r)}${toHexByte(g)}${toHexByte(b)}`;
    return showAlpha && a < 1 ? `${base}${toHexByte(a * 255)}` : base;
  }
  if (format === 'RGB') {
    return showAlpha && a < 1 ? `rgba(${r}, ${g}, ${b}, ${a})` : `rgb(${r}, ${g}, ${b})`;
  }
  const hsl = rgbaToHsl(r, g, b);
  return showAlpha && a < 1
    ? `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${a})`
    : `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
}

function parseColorString(input: string): HsvaColor | null {
  const str = input.trim();
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(str);
  if (hexMatch) {
    const hex = hexMatch[1];
    if (hex.length === 3) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      return rgbaToHsva(r, g, b, 1);
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return rgbaToHsva(r, g, b, a);
  }

  const rgbMatch =
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*([0-9.]+))?\s*\)$/i.exec(
      str
    );
  if (rgbMatch) {
    return rgbaToHsva(
      Math.min(255, Number(rgbMatch[1])),
      Math.min(255, Number(rgbMatch[2])),
      Math.min(255, Number(rgbMatch[3])),
      rgbMatch[4] !== undefined ? clamp01(Number(rgbMatch[4])) : 1
    );
  }

  return null;
}

const DEFAULT_COLOR_PRESETS = [
  '#2563EB',
  '#4F46E5',
  '#7C3AED',
  '#E11D48',
  '#EA580C',
  '#D97706',
  '#059669',
  '#0D9488',
  '#0284C7',
  '#18181B',
  '#52525B',
  '#A1A1AA',
];

const CHECKERBOARD_BG =
  'linear-gradient(45deg, rgba(161,161,170,0.28) 25%, transparent 25%), linear-gradient(-45deg, rgba(161,161,170,0.28) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(161,161,170,0.28) 75%), linear-gradient(-45deg, transparent 75%, rgba(161,161,170,0.28) 75%)';

/* -------------------------------------------------------------------------- */
/*                              FormaColorPicker                              */
/* -------------------------------------------------------------------------- */

export function FormaColorPicker({
  label,
  required,
  value,
  onChange,
  onBlur,
  showAlpha = false,
  hideEyeDropper = false,
  presets = DEFAULT_COLOR_PRESETS,
  placeholder = '选择颜色...',
  clearable = false,
  disabled = false,
  loading = false,
  errorText,
  helperText,
  className,
}: {
  label?: string;
  required?: boolean;
  value: string;
  onChange: (color: string) => void;
  onBlur?: () => void;
  showAlpha?: boolean;
  /** Vuetify 3.10+ hide-eye-dropper: hide screen eyedropper button */
  hideEyeDropper?: boolean;
  presets?: string[];
  placeholder?: string;
  clearable?: boolean;
  disabled?: boolean;
  loading?: boolean;
  errorText?: string;
  helperText?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const [format, setFormat] = useState<ColorFormat>('HEX');
  const [copied, setCopied] = useState(false);
  const [eyeDropperHint, setEyeDropperHint] = useState<string | null>(null);
  const [draftInput, setDraftInput] = useState<string | null>(null);

  const isLocked = disabled || loading;
  const isOpen = open && !isLocked;

  const parsedExternal = useMemo(
    () => parseColorString(value) ?? { h: 221, s: 84, v: 92, a: 1 },
    [value]
  );
  // Track local hue/saturation so achromatic colors (white/black/gray) preserve drag hue
  const [hsva, setHsva] = useState<HsvaColor>(parsedExternal);

  const containerRef = useRef<HTMLDivElement>(null);
  const svBoardRef = useRef<HTMLDivElement>(null);
  const hueBarRef = useRef<HTMLDivElement>(null);
  const alphaBarRef = useRef<HTMLDivElement>(null);
  const { ripples, triggerRipple } = useRipple();

  const closePicker = useCallback(() => {
    if (open) {
      setOpen(false);
      setDraftInput(null);
      onBlur?.();
    }
  }, [open, onBlur]);

  usePopoverDismiss(containerRef, isOpen, closePicker);

  const activeHsva = isOpen ? hsva : parsedExternal;
  const rgba = useMemo(() => hsvaToRgba(activeHsva), [activeHsva]);
  const solidHex = `#${toHexByte(rgba.r)}${toHexByte(rgba.g)}${toHexByte(rgba.b)}`;
  const previewCss = `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, ${showAlpha ? rgba.a : 1})`;
  const formattedText = formatHsva(activeHsva, format, showAlpha);

  const emitHsva = useCallback(
    (next: HsvaColor) => {
      setHsva(next);
      setDraftInput(null);
      onChange(formatHsva(next, format, showAlpha));
    },
    [format, onChange, showAlpha]
  );

  const updateSvFromClient = (clientX: number, clientY: number) => {
    const board = svBoardRef.current;
    if (!board) return;
    const rect = board.getBoundingClientRect();
    const s = Math.round(clamp01((clientX - rect.left) / rect.width) * 100);
    const v = Math.round((1 - clamp01((clientY - rect.top) / rect.height)) * 100);
    emitHsva({ ...hsva, s, v });
  };

  const updateHueFromClient = (clientX: number) => {
    const bar = hueBarRef.current;
    if (!bar) return;
    const rect = bar.getBoundingClientRect();
    const h = Math.round(clamp01((clientX - rect.left) / rect.width) * 360);
    emitHsva({ ...hsva, h: h >= 360 ? 359 : h });
  };

  const updateAlphaFromClient = (clientX: number) => {
    const bar = alphaBarRef.current;
    if (!bar) return;
    const rect = bar.getBoundingClientRect();
    const a = Math.round(clamp01((clientX - rect.left) / rect.width) * 100) / 100;
    emitHsva({ ...hsva, a });
  };

  const handleOpenToggle = () => {
    if (!open) {
      setHsva(parsedExternal);
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setAlignRight(rect.left + 296 > window.innerWidth - 16);
      }
    }
    setOpen((prev) => !prev);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const handleEyeDropper = async () => {
    type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> };
    const EyeDropperApi = (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper;
    if (!EyeDropperApi) {
      setEyeDropperHint('当前浏览器暂不支持原生屏幕吸管 API');
      window.setTimeout(() => setEyeDropperHint(null), 2200);
      return;
    }
    try {
      const picker = new EyeDropperApi();
      const result = await picker.open();
      const parsed = parseColorString(result.sRGBHex);
      if (parsed) {
        emitHsva({ ...parsed, a: showAlpha ? hsva.a : 1 });
      }
    } catch {
      // User cancelled eyedropper
    }
  };

  return (
    <div ref={containerRef} className={cn('relative flex flex-col gap-1.5', className)}>
      {label && (
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </span>
      )}

      <button
        type="button"
        disabled={isLocked}
        aria-busy={loading || undefined}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onPointerDown={(e) => {
          if (!isLocked) triggerRipple(e);
        }}
        onClick={() => {
          if (!isLocked) handleOpenToggle();
        }}
        className={cn(
          'relative overflow-hidden flex h-10 w-full items-center justify-between gap-2 rounded-[var(--forma-radius)] border bg-white px-3 text-sm text-zinc-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)] dark:bg-zinc-900 dark:text-zinc-100',
          isLocked
            ? 'cursor-not-allowed bg-zinc-50 opacity-75 dark:bg-zinc-900/60'
            : 'cursor-pointer',
          errorText
            ? 'border-rose-500 dark:border-rose-500/80'
            : isOpen
              ? 'border-[var(--forma-accent)] ring-2 ring-[var(--forma-accent-ring)]'
              : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600'
        )}
      >
        <RippleLayer ripples={ripples} tone="accent" />
        <div className="relative z-10 flex min-w-0 items-center gap-2.5">
          <span
            className="relative h-5 w-5 shrink-0 overflow-hidden rounded-[var(--forma-radius-sm)] border border-zinc-200 shadow-2xs dark:border-zinc-700"
            style={{
              backgroundImage: CHECKERBOARD_BG,
              backgroundSize: '8px 8px',
              backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0',
            }}
          >
            {value && (
              <span
                className="absolute inset-0 block"
                style={{ backgroundColor: previewCss }}
              />
            )}
          </span>
          <span
            className={cn(
              'truncate font-mono text-xs tabular-nums',
              value ? 'text-zinc-900 dark:text-zinc-100' : 'font-sans text-sm text-zinc-400'
            )}
          >
            {value ? formattedText : placeholder}
          </span>
        </div>

        <div className="relative z-10 flex shrink-0 items-center gap-1.5">
          {showAlpha && value && (
            <span className="font-mono text-[11px] tabular-nums text-zinc-400">
              {Math.round(activeHsva.a * 100)}%
            </span>
          )}
          <AnimatePresence>
            {clearable && value && !isLocked && (
              <motion.span
                role="button"
                tabIndex={-1}
                initial={{ opacity: 0, scale: 0.75 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.75 }}
                transition={{ duration: 0.14 }}
                aria-label="清空颜色"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange('');
                }}
                className="rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </motion.span>
            )}
          </AnimatePresence>
          {loading ? (
            <Loader2
              className="h-4 w-4 animate-spin text-[var(--forma-accent)]"
              aria-hidden="true"
            />
          ) : (
            <Palette className="h-4 w-4 text-zinc-400" />
          )}
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'absolute top-full z-50 mt-1.5 w-[292px] rounded-[var(--forma-radius-lg)] border border-zinc-200 bg-white p-3.5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900',
              alignRight ? 'right-0' : 'left-0'
            )}
          >
            {/* 2D Saturation / Brightness Board */}
            <div
              ref={svBoardRef}
              role="slider"
              tabIndex={0}
              aria-label="调整饱和度与明度"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={hsva.s}
              aria-valuetext={`饱和度 ${hsva.s}%，明度 ${hsva.v}%`}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                updateSvFromClient(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (e.buttons === 1) updateSvFromClient(e.clientX, e.clientY);
              }}
              style={{ backgroundColor: `hsl(${hsva.h}, 100%, 50%)` }}
              className="relative h-40 w-full cursor-crosshair overflow-hidden rounded-[var(--forma-radius)] border border-zinc-200/80 select-none dark:border-zinc-700/80"
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white to-transparent" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black to-transparent" />
              <span
                style={{
                  left: `${hsva.s}%`,
                  top: `${100 - hsva.v}%`,
                  backgroundColor: solidHex,
                }}
                className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.35),0_2px_6px_rgba(0,0,0,0.35)]"
              />
            </div>

            {/* Sliders: Hue + Optional Alpha */}
            <div className="mt-3.5 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <span className="w-8 shrink-0 text-[11px] text-zinc-500">色相</span>
                <div
                  ref={hueBarRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="调整色相"
                  aria-valuemin={0}
                  aria-valuemax={360}
                  aria-valuenow={hsva.h}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    updateHueFromClient(e.clientX);
                  }}
                  onPointerMove={(e) => {
                    if (e.buttons === 1) updateHueFromClient(e.clientX);
                  }}
                  style={{
                    background:
                      'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
                  }}
                  className="relative h-3.5 flex-1 cursor-pointer rounded-full select-none ring-1 ring-black/10"
                >
                  <span
                    style={{ left: `${(hsva.h / 360) * 100}%` }}
                    className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-transparent shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
                  />
                </div>
              </div>

              <FormaPresenceCollapse show={showAlpha}>
                <div className="flex items-center gap-2.5 pt-0.5">
                  <span className="w-8 shrink-0 text-[11px] text-zinc-500">透明</span>
                  <div
                    ref={alphaBarRef}
                    role="slider"
                    tabIndex={0}
                    aria-label="调整透明度"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(hsva.a * 100)}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      updateAlphaFromClient(e.clientX);
                    }}
                    onPointerMove={(e) => {
                      if (e.buttons === 1) updateAlphaFromClient(e.clientX);
                    }}
                    style={{
                      backgroundImage: CHECKERBOARD_BG,
                      backgroundSize: '8px 8px',
                      backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0',
                    }}
                    className="relative h-3.5 flex-1 cursor-pointer overflow-hidden rounded-full select-none ring-1 ring-black/10"
                  >
                    <div
                      className="pointer-events-none absolute inset-0 rounded-full"
                      style={{
                        background: `linear-gradient(to right, rgba(${rgba.r},${rgba.g},${rgba.b},0), rgb(${rgba.r},${rgba.g},${rgba.b}))`,
                      }}
                    />
                    <span
                      style={{ left: `${hsva.a * 100}%` }}
                      className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white/80 shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
                    />
                  </div>
                </div>
              </FormaPresenceCollapse>
            </div>

            {/* Format Switcher + Editable Color Value + Copy */}
            <div className="mt-3.5 flex items-center gap-1.5">
              <div className="flex shrink-0 rounded-[var(--forma-radius-sm)] border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-950">
                {(['HEX', 'RGB', 'HSL'] as ColorFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => {
                      setFormat(fmt);
                      setDraftInput(null);
                      onChange(formatHsva(hsva, fmt, showAlpha));
                    }}
                    className={cn(
                      'rounded-[calc(var(--forma-radius-sm)-2px)] px-1.5 py-1 font-mono text-[10px] font-medium transition-colors cursor-pointer',
                      format === fmt
                        ? 'bg-white text-zinc-900 shadow-2xs dark:bg-zinc-800 dark:text-zinc-100'
                        : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                    )}
                  >
                    {fmt}
                  </button>
                ))}
              </div>

              <input
                type="text"
                aria-label="颜色色值输入框"
                value={draftInput ?? formattedText}
                onChange={(e) => {
                  const raw = e.target.value;
                  setDraftInput(raw);
                  const parsed = parseColorString(raw);
                  if (parsed) {
                    setHsva(parsed);
                    onChange(formatHsva(parsed, format, showAlpha));
                  }
                }}
                onBlur={() => setDraftInput(null)}
                className="h-7 min-w-0 flex-1 rounded-[var(--forma-radius-sm)] border border-zinc-200 bg-zinc-50 px-2 font-mono text-[11px] tabular-nums text-zinc-800 focus:border-[var(--forma-accent)] focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:focus:bg-zinc-900"
              />

              {!hideEyeDropper && (
                <button
                  type="button"
                  aria-label="屏幕吸管取色"
                  title="屏幕吸管取色 (EyeDropper)"
                  onClick={() => void handleEyeDropper()}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--forma-radius-sm)] border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-[var(--forma-accent)] dark:border-zinc-800 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <Pipette className="h-3.5 w-3.5" />
                </button>
              )}

              <button
                type="button"
                aria-label="复制色值"
                onClick={handleCopy}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--forma-radius-sm)] border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
            {eyeDropperHint && (
              <p className="mt-1.5 text-[11px] text-amber-600 dark:text-amber-400">
                {eyeDropperHint}
              </p>
            )}

            {/* Preset Swatches */}
            {presets.length > 0 && (
              <div className="mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                <div className="mb-2 flex items-center justify-between text-[11px] text-zinc-500">
                  <span>推荐色板</span>
                  <span className="font-mono text-[10px] tabular-nums text-zinc-400">
                    H {hsva.h}° · S {hsva.s}% · V {hsva.v}%
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {presets.map((swatch) => {
                    const isActive = solidHex.toLowerCase() === swatch.toLowerCase();
                    return (
                      <button
                        key={swatch}
                        type="button"
                        aria-label={`选择颜色 ${swatch}`}
                        onClick={() => {
                          const parsed = parseColorString(swatch);
                          if (parsed) {
                            emitHsva({ ...parsed, a: showAlpha ? hsva.a : 1 });
                          }
                        }}
                        style={{ backgroundColor: swatch }}
                        className={cn(
                          'h-6 w-full rounded-[var(--forma-radius-sm)] border transition-transform hover:scale-105 cursor-pointer',
                          isActive
                            ? 'border-zinc-950 ring-2 ring-[var(--forma-accent)] ring-offset-1 dark:border-white dark:ring-offset-zinc-900'
                            : 'border-black/10 dark:border-white/15'
                        )}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <FormaFieldFeedback errorText={errorText} helperText={helperText} />
    </div>
  );
}
