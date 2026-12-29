'use client';

import React, { createContext, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { RippleLayer, useRipple } from './ripple';
import { FormaAutoHeight, FormaPresenceCollapse } from './reveal';

/* -------------------------------------------------------------------------- */
/*                           FormaRow & FormaCol                              */
/* -------------------------------------------------------------------------- */

interface RowContextValue {
  gutterX: number;
  gutterY: number;
  columns: number;
}

const RowContext = createContext<RowContextValue>({
  gutterX: 0,
  gutterY: 0,
  columns: 24,
});

export type RowAlign = 'top' | 'middle' | 'bottom' | 'stretch';
export type RowJustify =
  | 'start'
  | 'end'
  | 'center'
  | 'space-between'
  | 'space-around'
  | 'space-evenly';

export interface FormaRowProps extends React.HTMLAttributes<HTMLDivElement> {
  gutter?: number | [number, number];
  columns?: 12 | 24;
  align?: RowAlign;
  justify?: RowJustify;
  wrap?: boolean;
}

export function FormaRow({
  gutter = 0,
  columns = 24,
  align = 'stretch',
  justify = 'start',
  wrap = true,
  className,
  style,
  children,
  ...props
}: FormaRowProps) {
  const gutterX = Array.isArray(gutter) ? gutter[0] : gutter;
  const gutterY = Array.isArray(gutter) ? gutter[1] : gutter;

  const alignClass: Record<RowAlign, string> = {
    top: 'items-start',
    middle: 'items-center',
    bottom: 'items-end',
    stretch: 'items-stretch',
  };

  const justifyClass: Record<RowJustify, string> = {
    start: 'justify-start',
    end: 'justify-end',
    center: 'justify-center',
    'space-between': 'justify-between',
    'space-around': 'justify-around',
    'space-evenly': 'justify-evenly',
  };

  const mergedStyle = {
    ...(gutterX > 0 ? { marginLeft: -gutterX / 2, marginRight: -gutterX / 2 } : {}),
    ...(gutterY > 0 ? { rowGap: `${gutterY}px` } : {}),
    ['--forma-row-cols' as string]: columns,
    ...style,
  } as React.CSSProperties;

  return (
    <RowContext.Provider value={{ gutterX, gutterY, columns }}>
      <div
        className={cn(
          'flex min-w-0',
          wrap ? 'flex-wrap' : 'flex-nowrap',
          alignClass[align],
          justifyClass[justify],
          className
        )}
        style={mergedStyle}
        {...props}
      >
        {children}
      </div>
    </RowContext.Provider>
  );
}

export type ResponsiveColSpec = number | { span?: number; offset?: number };

export interface FormaColProps extends React.HTMLAttributes<HTMLDivElement> {
  span?: number;
  offset?: number;
  order?: number;
  flex?: string | number;
  sm?: ResponsiveColSpec;
  md?: ResponsiveColSpec;
  lg?: ResponsiveColSpec;
}

function normalizeSpec(spec?: ResponsiveColSpec) {
  if (spec === undefined) return { span: undefined, offset: undefined };
  if (typeof spec === 'number') return { span: spec, offset: undefined };
  return { span: spec.span, offset: spec.offset };
}

export function FormaCol({
  span,
  offset = 0,
  order,
  flex,
  sm,
  md,
  lg,
  className,
  style,
  children,
  ...props
}: FormaColProps) {
  const { gutterX, columns } = useContext(RowContext);

  const smSpec = normalizeSpec(sm);
  const mdSpec = normalizeSpec(md);
  const lgSpec = normalizeSpec(lg);

  const useGridClass = flex === undefined;
  const resolvedSpan = span ?? columns;

  const colStyle: React.CSSProperties = {
    ...(gutterX > 0 ? { paddingLeft: gutterX / 2, paddingRight: gutterX / 2 } : {}),
    ...(order !== undefined ? { order } : {}),
    ...(flex !== undefined
      ? {
          flex:
            typeof flex === 'number'
              ? `${flex} ${flex} auto`
              : /^\d+(\.\d+)?(px|rem|em|%)$/.test(flex.trim())
                ? `0 0 ${flex}`
                : flex,
        }
      : {
          ['--forma-col-span' as string]: Math.max(0, Math.min(columns, resolvedSpan)),
          ['--forma-col-offset' as string]: Math.max(0, Math.min(columns - 1, offset)),
          ...(smSpec.span !== undefined
            ? { ['--forma-col-sm' as string]: Math.max(0, Math.min(columns, smSpec.span)) }
            : {}),
          ...(smSpec.offset !== undefined
            ? { ['--forma-col-offset-sm' as string]: Math.max(0, smSpec.offset) }
            : {}),
          ...(mdSpec.span !== undefined
            ? { ['--forma-col-md' as string]: Math.max(0, Math.min(columns, mdSpec.span)) }
            : {}),
          ...(mdSpec.offset !== undefined
            ? { ['--forma-col-offset-md' as string]: Math.max(0, mdSpec.offset) }
            : {}),
          ...(lgSpec.span !== undefined
            ? { ['--forma-col-lg' as string]: Math.max(0, Math.min(columns, lgSpec.span)) }
            : {}),
          ...(lgSpec.offset !== undefined
            ? { ['--forma-col-offset-lg' as string]: Math.max(0, lgSpec.offset) }
            : {}),
        }),
    ...style,
  };

  return (
    <div
      className={cn(
        'min-w-0 box-border transition-[flex-basis,max-width,margin-left,padding] duration-200 ease-out',
        useGridClass && 'forma-col',
        className
      )}
      style={colStyle}
      {...props}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 FormaCard                                  */
/* -------------------------------------------------------------------------- */

export type FormaCardVariant = 'outlined' | 'elevated' | 'glass' | 'subtle';
export type FormaCardPadding = 'none' | 'sm' | 'md' | 'lg';

export function FormaCard({
  variant = 'outlined',
  padding = 'md',
  hoverable = false,
  interactive = false,
  selected = false,
  loading = false,
  collapsible = false,
  defaultCollapsed = false,
  title,
  subtitle,
  extra,
  cover,
  footer,
  onClick,
  className,
  children,
}: {
  variant?: FormaCardVariant;
  padding?: FormaCardPadding;
  hoverable?: boolean;
  interactive?: boolean;
  selected?: boolean;
  loading?: boolean;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  extra?: React.ReactNode;
  cover?: React.ReactNode;
  footer?: React.ReactNode;
  onClick?: () => void;
  className?: string;
  children?: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const { ripples, triggerRipple } = useRipple();

  const variantClasses: Record<FormaCardVariant, string> = {
    outlined:
      'border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
    elevated:
      'border border-zinc-200/70 bg-white shadow-md shadow-zinc-900/[0.04] dark:border-zinc-800/80 dark:bg-zinc-900 dark:shadow-black/30',
    glass:
      'border border-zinc-200/75 bg-white/65 backdrop-blur-md dark:border-zinc-800/75 dark:bg-zinc-900/60',
    subtle:
      'border border-zinc-200/70 bg-zinc-50/90 dark:border-zinc-800/70 dark:bg-zinc-950/75',
  };

  const padClasses: Record<FormaCardPadding, { header: string; body: string; footer: string }> = {
    none: { header: 'px-4 py-3', body: 'p-0', footer: 'px-4 py-3' },
    sm: { header: 'px-3.5 py-2.5', body: 'p-3.5', footer: 'px-3.5 py-2.5' },
    md: { header: 'px-5 py-3.5', body: 'p-5', footer: 'px-5 py-3.5' },
    lg: { header: 'px-6 py-4', body: 'p-6', footer: 'px-6 py-4' },
  };

  const hasHeader = Boolean(title || subtitle || extra || collapsible);
  const pads = padClasses[padding];

  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive && !loading ? 0 : undefined}
      aria-pressed={interactive ? selected : undefined}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onPointerDown={interactive && !loading ? triggerRipple : undefined}
      onClick={interactive && !loading ? onClick : undefined}
      onKeyDown={
        interactive && !loading
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      className={cn(
        'relative overflow-hidden rounded-[var(--forma-radius-lg)] transition-[translate,transform,box-shadow,border-color,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
        variantClasses[variant],
        hoverable &&
          !loading &&
          'hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg hover:shadow-zinc-900/[0.05] dark:hover:border-zinc-700 dark:hover:shadow-black/35',
        interactive &&
          (loading
            ? 'cursor-not-allowed select-none opacity-80'
            : 'cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]'),
        selected &&
          'border-[var(--forma-accent)] ring-2 ring-[var(--forma-accent-ring)] dark:border-[var(--forma-accent)]',
        className
      )}
    >
      {interactive && !loading && <RippleLayer ripples={ripples} tone="accent" />}

      {/* Selected indicator */}
      <AnimatePresence>
        {selected && (
          <motion.span
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-2.5 z-20 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--forma-accent)] text-white shadow-xs"
          >
            <Check className="h-3 w-3 stroke-[2.75]" />
          </motion.span>
        )}
      </AnimatePresence>

      {/* Optional Cover Slot */}
      {cover && <div className="relative z-10 overflow-hidden">{cover}</div>}

      {/* Header Slot */}
      {hasHeader && (
        <div
          className={cn(
            'relative z-10 flex items-start justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800/80',
            pads.header,
            selected && !extra && !collapsible && 'pr-10'
          )}
        >
          <div className="min-w-0">
            {title && (
              <div className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                {title}
              </div>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
            )}
          </div>
          <div className={cn('flex shrink-0 items-center gap-2', selected && 'pr-6', loading && 'pointer-events-none opacity-60')}>
            {extra}
            {collapsible && (
              <button
                type="button"
                disabled={loading}
                aria-expanded={!collapsed}
                aria-label={collapsed ? '展开卡片内容' : '收起卡片内容'}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!loading) setCollapsed((prev) => !prev);
                }}
                className="flex h-7 w-7 items-center justify-center rounded-[var(--forma-radius-sm)] text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-45 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
              >
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    collapsed && '-rotate-90'
                  )}
                />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Body + Footer (smoothly collapsible) */}
      <FormaPresenceCollapse show={!collapsed}>
        <div className={cn('relative z-10', pads.body)}>
          <FormaAutoHeight duration={0.22}>
            <AnimatePresence mode="wait" initial={false}>
              {loading ? (
                <motion.div
                  key="skeleton"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3"
                >
                  <div className="h-3.5 w-2/5 animate-pulse rounded bg-zinc-200/80 dark:bg-zinc-800" />
                  <div className="h-3 w-full animate-pulse rounded bg-zinc-200/70 dark:bg-zinc-800/80" />
                  <div className="h-3 w-4/5 animate-pulse rounded bg-zinc-200/70 dark:bg-zinc-800/80" />
                </motion.div>
              ) : (
                <motion.div
                  key="content"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  {children}
                </motion.div>
              )}
            </AnimatePresence>
          </FormaAutoHeight>
        </div>

        {footer && (
          <div
            className={cn(
              'relative z-10 border-t border-zinc-100 bg-zinc-50/50 dark:border-zinc-800/80 dark:bg-zinc-950/40',
              pads.footer
            )}
          >
            {footer}
          </div>
        )}
      </FormaPresenceCollapse>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                         Multi-Variant FormaProgress                        */
/* -------------------------------------------------------------------------- */

export type FormaProgressVariant =
  | 'line'
  | 'buffer'
  | 'steps'
  | 'circle'
  | 'dashboard'
  | 'multi';
export type FormaProgressStatus = 'default' | 'success' | 'warning' | 'error';
export type FormaProgressSize = 'sm' | 'md' | 'lg';

export interface ProgressSegment {
  id: string;
  label: string;
  value: number;
  color: string;
}

const STATUS_COLOR_MAP: Record<FormaProgressStatus, { bg: string; cssColor: string; text: string }> = {
  default: {
    bg: 'bg-[var(--forma-accent)]',
    cssColor: 'var(--forma-accent)',
    text: 'text-[var(--forma-accent)]',
  },
  success: {
    bg: 'bg-emerald-500',
    cssColor: '#10b981',
    text: 'text-emerald-600 dark:text-emerald-400',
  },
  warning: {
    bg: 'bg-amber-500',
    cssColor: '#f59e0b',
    text: 'text-amber-600 dark:text-amber-400',
  },
  error: {
    bg: 'bg-rose-500',
    cssColor: '#f43f5e',
    text: 'text-rose-600 dark:text-rose-400',
  },
};

export function FormaMultiProgress({
  value = 0,
  bufferValue,
  label,
  sublabel,
  variant = 'line',
  status = 'default',
  size = 'md',
  showValue = true,
  striped = false,
  indeterminate = false,
  loading = false,
  labelPosition = 'top',
  steps = 8,
  chunkGap = 'sm',
  diameter = 108,
  strokeWidth = 9,
  segments,
  className,
}: {
  value?: number;
  bufferValue?: number;
  label?: string;
  sublabel?: string;
  variant?: FormaProgressVariant;
  status?: FormaProgressStatus;
  size?: FormaProgressSize;
  showValue?: boolean;
  striped?: boolean;
  indeterminate?: boolean;
  loading?: boolean;
  labelPosition?: 'top' | 'right' | 'inside';
  steps?: number;
  /** Vuetify 3.10+ visual chunk separation gap for stacked/steps progress bars */
  chunkGap?: 'none' | 'sm' | 'md';
  diameter?: number;
  strokeWidth?: number;
  segments?: ProgressSegment[];
  className?: string;
}) {
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);
  const isIndeterminate = indeterminate || loading;
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const clampedBuffer = Math.max(
    clamped,
    Math.min(100, Math.round(bufferValue ?? Math.min(100, clamped + 18)))
  );

  const resolvedStatus: FormaProgressStatus =
    status === 'default' && clamped === 100 && !isIndeterminate ? 'default' : status;
  const palette = STATUS_COLOR_MAP[resolvedStatus];

  const trackHeightClass: Record<FormaProgressSize, string> = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: labelPosition === 'inside' ? 'h-5' : 'h-3.5',
  };

  const statusIcon =
    resolvedStatus === 'success' ? (
      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
    ) : resolvedStatus === 'error' ? (
      <X className="h-3.5 w-3.5 stroke-[2.5]" />
    ) : resolvedStatus === 'warning' ? (
      <AlertTriangle className="h-3.5 w-3.5" />
    ) : null;

  /* 1. Circle & Dashboard Arc (pure CSS conic-gradient + radial mask — zero custom SVG) */
  if (variant === 'circle' || variant === 'dashboard') {
    const isDashboard = variant === 'dashboard';
    const maxDeg = isDashboard ? 270 : 360;
    const fillDeg = isIndeterminate ? maxDeg * 0.35 : (clamped / 100) * maxDeg;
    const trackColor = 'rgba(161, 161, 170, 0.24)';

    const gradient = isDashboard
      ? `conic-gradient(from -135deg, ${palette.cssColor} 0deg ${fillDeg}deg, ${trackColor} ${fillDeg}deg 270deg, transparent 270deg 360deg)`
      : `conic-gradient(from 0deg, ${palette.cssColor} 0deg ${fillDeg}deg, ${trackColor} ${fillDeg}deg 360deg)`;

    const ringMask = `radial-gradient(farthest-side, transparent calc(100% - ${strokeWidth}px - 0.5px), #000 calc(100% - ${strokeWidth}px))`;

    return (
      <div className={cn('inline-flex shrink-0 flex-col items-center gap-2', className)}>
        <div
          role="progressbar"
          aria-valuenow={isIndeterminate ? undefined : clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label ?? '环形进度'}
          style={{ width: diameter, height: diameter }}
          className="relative flex shrink-0 items-center justify-center rounded-full"
        >
          <div
            aria-hidden="true"
            style={{
              background: gradient,
              maskImage: ringMask,
              WebkitMaskImage: ringMask,
            }}
            className={cn(
              'absolute inset-0 rounded-full transition-[background] duration-300',
              isIndeterminate && 'animate-spin'
            )}
          />
          <div className="relative z-10 flex flex-col items-center justify-center px-2 text-center">
            {!isIndeterminate && (
              <>
                {statusIcon && resolvedStatus !== 'default' && clamped >= 100 ? (
                  <span className={palette.text}>{statusIcon}</span>
                ) : (
                  <span className="font-mono text-base font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                    {clamped}%
                  </span>
                )}
                {sublabel && (
                  <span className="mt-0.5 text-[10px] text-zinc-500 dark:text-zinc-400">
                    {sublabel}
                  </span>
                )}
              </>
            )}
          </div>
        </div>
        {label && (
          <span className="whitespace-nowrap text-xs font-medium text-zinc-700 dark:text-zinc-300">
            {label}
          </span>
        )}
      </div>
    );
  }

  /* 2. Multi-Segment Proportion Bar */
  if (variant === 'multi' && segments && segments.length > 0) {
    const total = Math.max(
      100,
      segments.reduce((acc, s) => acc + Math.max(0, s.value), 0)
    );
    const usedTotal = segments.reduce((acc, s) => acc + Math.max(0, s.value), 0);

    return (
      <div className={cn('w-full space-y-2.5', className)}>
        {(label || showValue) && (
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
            {showValue && (
              <span className="font-mono tabular-nums text-zinc-600 dark:text-zinc-400">
                {Math.min(100, Math.round(usedTotal))}% 已占用
              </span>
            )}
          </div>
        )}

        <div
          role="progressbar"
          aria-valuenow={Math.min(100, Math.round(usedTotal))}
          aria-valuemin={0}
          aria-valuemax={100}
          className={cn(
            'flex w-full overflow-hidden rounded-full bg-zinc-200/85 p-0.5 dark:bg-zinc-800',
            chunkGap === 'none' ? 'gap-0' : chunkGap === 'md' ? 'gap-1.5' : 'gap-0.5',
            size === 'sm' ? 'h-2.5' : size === 'lg' ? 'h-4' : 'h-3'
          )}
        >
          {segments.map((seg) => {
            const pct = (Math.max(0, seg.value) / total) * 100;
            const dimmed = hoveredSegment !== null && hoveredSegment !== seg.id;
            return (
              <div
                key={seg.id}
                onMouseEnter={() => setHoveredSegment(seg.id)}
                onMouseLeave={() => setHoveredSegment(null)}
                style={{ width: `${pct}%`, backgroundColor: seg.color }}
                className={cn(
                  'h-full transition-[width,opacity] duration-200 cursor-pointer',
                  chunkGap === 'none' ? 'first:rounded-l-full last:rounded-r-full' : 'rounded-full',
                  dimmed ? 'opacity-35' : 'opacity-100'
                )}
                title={`${seg.label}: ${seg.value}%`}
              />
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          {segments.map((seg) => {
            const active = hoveredSegment === seg.id;
            return (
              <button
                key={seg.id}
                type="button"
                onMouseEnter={() => setHoveredSegment(seg.id)}
                onMouseLeave={() => setHoveredSegment(null)}
                className={cn(
                  'inline-flex items-center gap-1.5 transition-opacity cursor-pointer',
                  hoveredSegment && !active ? 'opacity-45' : 'opacity-100'
                )}
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="text-zinc-600 dark:text-zinc-400">{seg.label}</span>
                <span className="font-mono font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
                  {seg.value}%
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  /* 3. Segmented Steps Progress */
  if (variant === 'steps') {
    const count = Math.max(2, Math.min(20, steps));
    const exactFilled = (clamped / 100) * count;

    return (
      <div className={cn('w-full', className)}>
        {(label || showValue) && (
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
            {showValue && (
              <span className="font-mono tabular-nums text-zinc-600 dark:text-zinc-400">
                {Math.round(exactFilled)} / {count} · {clamped}%
              </span>
            )}
          </div>
        )}
        <div
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          className={cn(
            'flex w-full',
            chunkGap === 'none' ? 'gap-0.5' : chunkGap === 'md' ? 'gap-2.5' : 'gap-1.5'
          )}
        >
          {Array.from({ length: count }, (_, idx) => {
            const fillRatio = Math.max(0, Math.min(1, exactFilled - idx));
            return (
              <div
                key={idx}
                className={cn(
                  'relative flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800',
                  size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2'
                )}
              >
                <div
                  style={{ width: `${fillRatio * 100}%` }}
                  className={cn(
                    'h-full rounded-full transition-[width] duration-200 ease-out',
                    palette.bg,
                    striped && 'forma-progress-striped'
                  )}
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* 4. Linear & Buffer Progress */
  const barNode = (
    <div
      role="progressbar"
      aria-valuenow={isIndeterminate ? undefined : clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        'relative w-full overflow-hidden rounded-full bg-zinc-200/90 dark:bg-zinc-800',
        trackHeightClass[size]
      )}
    >
      {variant === 'buffer' && !isIndeterminate && (
        <div
          style={{ width: `${clampedBuffer}%` }}
          className="absolute inset-y-0 left-0 rounded-full bg-[var(--forma-accent)]/25 transition-[width] duration-300 ease-out"
        />
      )}

      {isIndeterminate ? (
        <div
          className={cn(
            'forma-progress-indeterminate h-full w-1/2 rounded-full',
            palette.bg
          )}
        />
      ) : (
        <div
          style={{ width: `${clamped}%` }}
          className={cn(
            'relative flex h-full items-center justify-end rounded-full transition-[width] duration-250 ease-out',
            palette.bg,
            striped && 'forma-progress-striped'
          )}
        >
          {labelPosition === 'inside' && size === 'lg' && showValue && clamped >= 14 && (
            <span className="pr-2 font-mono text-[10px] font-semibold tabular-nums text-white">
              {clamped}%
            </span>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div aria-busy={loading || undefined} className={cn('w-full', className)}>
      {labelPosition === 'top' && (label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
          {showValue && (
            <span
              className={cn(
                'inline-flex items-center gap-1 font-mono tabular-nums',
                resolvedStatus !== 'default'
                  ? palette.text
                  : 'text-zinc-600 dark:text-zinc-400'
              )}
            >
              {statusIcon}
              <span>
                {isIndeterminate
                  ? '同步中...'
                  : variant === 'buffer'
                    ? `${clamped}% · 缓冲 ${clampedBuffer}%`
                    : `${clamped}%`}
              </span>
            </span>
          )}
        </div>
      )}

      {labelPosition === 'right' ? (
        <div className="flex items-center gap-3">
          {label && (
            <span className="shrink-0 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {label}
            </span>
          )}
          <div className="min-w-0 flex-1">{barNode}</div>
          {showValue && (
            <span
              className={cn(
                'inline-flex w-11 shrink-0 items-center justify-end gap-1 font-mono text-xs tabular-nums',
                resolvedStatus !== 'default'
                  ? palette.text
                  : 'text-zinc-600 dark:text-zinc-400'
              )}
            >
              {statusIcon}
              <span>{isIndeterminate ? '...' : `${clamped}%`}</span>
            </span>
          )}
        </div>
      ) : (
        barNode
      )}
    </div>
  );
}
