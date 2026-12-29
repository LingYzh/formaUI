'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image, { type StaticImageData } from 'next/image';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Minus,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { RippleLayer, type RippleTone, useRipple } from './ripple';
import { FormaElementScrollOverlay, FormaScrollArea } from './scroll-area';
import { FormaAutoHeight, FormaFieldFeedback } from './reveal';
import { type FormaFieldVariant, useFormaDefaults } from './theme-provider';

function subscribeNoop() {
  return () => {};
}

function useIsClient() {
  return React.useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

/* -------------------------------------------------------------------------- */
/*                                 FormaButton                                */
/* -------------------------------------------------------------------------- */

export type FormaButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type FormaButtonSize = 'sm' | 'md' | 'lg';
export type FormaButtonColor = 'default' | 'accent' | 'emerald' | 'amber' | 'rose' | 'violet';

export type FormaButtonSpaced = 'start' | 'end' | 'both';

export interface FormaButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: FormaButtonVariant;
  size?: FormaButtonSize;
  color?: FormaButtonColor;
  customColor?: string;
  /** Vuetify 3.7+ toggle active state */
  active?: boolean;
  /** Vuetify 3.7+ activeColor: override semantic color while active */
  activeColor?: FormaButtonColor;
  /** Vuetify 3.10+ spaced: push leading/trailing icons apart from label */
  spaced?: FormaButtonSpaced;
  loading?: boolean;
  ripple?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const OUTLINE_COLOR_CLASSES: Record<FormaButtonColor, string> = {
  default:
    'bg-white/85 backdrop-blur-sm text-zinc-900 border border-zinc-200 hover:bg-white hover:border-zinc-300 dark:bg-zinc-900/80 dark:text-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800',
  accent:
    'bg-white/85 backdrop-blur-sm text-[var(--forma-accent)] border border-[var(--forma-accent)]/55 hover:bg-[var(--forma-accent-soft)] hover:border-[var(--forma-accent)] dark:bg-zinc-900/80 dark:border-[var(--forma-accent)]/60 dark:hover:bg-[var(--forma-accent-soft)]',
  emerald:
    'bg-white/85 backdrop-blur-sm text-emerald-700 border border-emerald-500/55 hover:bg-emerald-50/90 hover:border-emerald-500 dark:bg-zinc-900/80 dark:text-emerald-400 dark:border-emerald-500/50 dark:hover:bg-emerald-950/40 dark:hover:border-emerald-400',
  amber:
    'bg-white/85 backdrop-blur-sm text-amber-700 border border-amber-500/60 hover:bg-amber-50/90 hover:border-amber-500 dark:bg-zinc-900/80 dark:text-amber-400 dark:border-amber-500/50 dark:hover:bg-amber-950/40 dark:hover:border-amber-400',
  rose:
    'bg-white/85 backdrop-blur-sm text-rose-700 border border-rose-500/55 hover:bg-rose-50/90 hover:border-rose-500 dark:bg-zinc-900/80 dark:text-rose-400 dark:border-rose-500/50 dark:hover:bg-rose-950/40 dark:hover:border-rose-400',
  violet:
    'bg-white/85 backdrop-blur-sm text-violet-700 border border-violet-500/55 hover:bg-violet-50/90 hover:border-violet-500 dark:bg-zinc-900/80 dark:text-violet-400 dark:border-violet-500/50 dark:hover:bg-violet-950/40 dark:hover:border-violet-400',
};

const ACTIVE_COLOR_CLASSES: Record<FormaButtonColor, string> = {
  default:
    'bg-zinc-900 text-white border-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100',
  accent:
    'bg-[var(--forma-accent-soft)] text-[var(--forma-accent)] border-[var(--forma-accent)] ring-1 ring-[var(--forma-accent-ring)]',
  emerald:
    'bg-emerald-50 text-emerald-700 border-emerald-500 ring-1 ring-emerald-500/25 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-400',
  amber:
    'bg-amber-50 text-amber-700 border-amber-500 ring-1 ring-amber-500/25 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-400',
  rose:
    'bg-rose-50 text-rose-700 border-rose-500 ring-1 ring-rose-500/25 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-400',
  violet:
    'bg-violet-50 text-violet-700 border-violet-500 ring-1 ring-violet-500/25 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-400',
};

const GHOST_COLOR_CLASSES: Record<FormaButtonColor, string> = {
  default:
    'bg-transparent text-zinc-700 hover:bg-zinc-100/80 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100 border border-transparent',
  accent:
    'bg-transparent text-[var(--forma-accent)] hover:bg-[var(--forma-accent-soft)] border border-transparent',
  emerald:
    'bg-transparent text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/40 border border-transparent',
  amber:
    'bg-transparent text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/40 border border-transparent',
  rose:
    'bg-transparent text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 border border-transparent',
  violet:
    'bg-transparent text-violet-700 hover:bg-violet-50 dark:text-violet-400 dark:hover:bg-violet-950/40 border border-transparent',
};

export function FormaButton({
  variant = 'primary',
  size,
  color = 'default',
  customColor,
  active = false,
  activeColor,
  spaced,
  loading,
  disabled,
  ripple = true,
  leftIcon,
  rightIcon,
  className,
  style,
  children,
  type = 'button',
  onPointerDown,
  ...props
}: FormaButtonProps) {
  const defaults = useFormaDefaults();
  const resolvedSize = size ?? defaults.size ?? 'md';
  const resolvedLoading = loading ?? defaults.loading ?? false;
  const resolvedDisabled = disabled ?? defaults.disabled ?? false;
  const isDisabled = resolvedDisabled || resolvedLoading;
  const { ripples, triggerRipple } = useRipple();
  const effectiveColor: FormaButtonColor = active && activeColor ? activeColor : color;

  const variantClasses: Record<FormaButtonVariant, string> = {
    primary:
      'bg-[var(--forma-accent)] text-white hover:bg-[var(--forma-accent-hover)] border border-transparent',
    secondary:
      'bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 border border-transparent',
    outline: OUTLINE_COLOR_CLASSES[effectiveColor],
    ghost: GHOST_COLOR_CLASSES[effectiveColor],
    danger:
      'bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500 border border-transparent',
  };

  const sizeClasses: Record<FormaButtonSize, string> = {
    sm: 'h-[var(--forma-control-h-sm,34px)] px-3.5 text-xs gap-1.5',
    md: 'h-[var(--forma-control-h,40px)] px-4 text-sm gap-2',
    lg: 'h-[var(--forma-control-h-lg,46px)] px-6 text-base gap-2.5',
  };

  const spinnerClass =
    resolvedSize === 'sm' ? 'h-3.5 w-3.5' : resolvedSize === 'lg' ? 'h-4.5 w-4.5' : 'h-4 w-4';

  const rippleCustomColor =
    (variant === 'outline' || variant === 'ghost') && customColor ? customColor : undefined;

  const rippleTone: RippleTone =
    active && activeColor
      ? activeColor === 'default'
        ? 'light'
        : activeColor
      : variant === 'primary' || variant === 'danger' || variant === 'secondary'
        ? 'light'
        : effectiveColor === 'default'
          ? 'neutral'
          : effectiveColor;

  const customStyle: React.CSSProperties | undefined = customColor
    ? variant === 'outline'
      ? { ...style, borderColor: customColor, color: customColor }
      : variant === 'ghost'
        ? { ...style, color: customColor }
        : style
    : style;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={resolvedLoading || undefined}
      aria-pressed={active || undefined}
      style={customStyle}
      onPointerDown={(e) => {
        if (ripple && !isDisabled) triggerRipple(e, rippleTone, rippleCustomColor);
        onPointerDown?.(e);
      }}
      className={cn(
        'relative overflow-hidden inline-flex items-center justify-center font-medium whitespace-nowrap shrink-0 select-none rounded-[var(--forma-radius)] transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
        variantClasses[variant],
        active && ACTIVE_COLOR_CLASSES[activeColor ?? (color === 'default' ? 'accent' : color)],
        sizeClasses[resolvedSize],
        className
      )}
      {...props}
    >
      {ripple && (
        <RippleLayer ripples={ripples} tone={rippleTone} customColor={rippleCustomColor} />
      )}
      <span
        className={cn(
          'relative z-10 inline-flex items-center gap-[inherit]',
          spaced ? 'w-full' : 'justify-center',
          spaced === 'both' && 'justify-between',
          spaced === 'start' && 'justify-end',
          spaced === 'end' && 'justify-start'
        )}
      >
        {resolvedLoading ? (
          <Loader2
            className={cn(
              'animate-spin shrink-0',
              spinnerClass,
              spaced === 'start' && 'mr-auto'
            )}
            aria-hidden="true"
          />
        ) : (
          leftIcon && (
            <span className={cn('shrink-0', spaced === 'start' && 'mr-auto')}>{leftIcon}</span>
          )
        )}
        <span className={cn(spaced === 'end' && 'mr-auto')}>{children}</span>
        {!resolvedLoading && rightIcon && (
          <span className={cn('shrink-0', spaced === 'end' && 'ml-auto')}>{rightIcon}</span>
        )}
      </span>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                            FormaSegmentedControl                           */
/* -------------------------------------------------------------------------- */

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

function SegmentedTabButton({
  active,
  size,
  layoutGroupId,
  label,
  disabled = false,
  loading = false,
  onClick,
}: {
  active: boolean;
  size: 'sm' | 'md';
  layoutGroupId: string;
  label: string;
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
}) {
  const { ripples, triggerRipple } = useRipple();
  const isLocked = disabled || loading;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      disabled={isLocked}
      onPointerDown={(e) => {
        if (!isLocked) triggerRipple(e);
      }}
      onClick={() => {
        if (!isLocked) onClick();
      }}
      className={cn(
        'relative z-10 overflow-hidden inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--forma-accent)] rounded-[var(--forma-radius-sm)]',
        size === 'sm' ? 'h-7 px-2.5 text-xs' : 'h-8 px-3.5 text-xs',
        active
          ? 'text-zinc-900 dark:text-zinc-100'
          : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200',
        isLocked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
      )}
    >
      {active && (
        <motion.span
          layoutId={`segment-${layoutGroupId}`}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 -z-10 rounded-[var(--forma-radius-sm)] bg-white shadow-xs dark:bg-zinc-800"
        />
      )}
      <RippleLayer ripples={ripples} tone="accent" />
      <span className="relative z-10 inline-flex items-center gap-1">
        {loading && active && (
          <Loader2
            className="h-3 w-3 shrink-0 animate-spin text-[var(--forma-accent)]"
            aria-hidden="true"
          />
        )}
        <span>{label}</span>
      </span>
    </button>
  );
}

export function FormaSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  loading = false,
  disabled = false,
  className,
  ariaLabel = '分段选择器',
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (val: T) => void;
  size?: 'sm' | 'md';
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  const layoutGroupId = useId();
  const isLocked = loading || disabled;

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center gap-0.5 rounded-[var(--forma-radius)] border border-zinc-200/90 bg-zinc-100/80 backdrop-blur-sm p-1 dark:border-zinc-800 dark:bg-zinc-900/80',
        isLocked && 'opacity-75',
        className
      )}
    >
      {options.map((opt) => (
        <SegmentedTabButton
          key={opt.value}
          active={opt.value === value}
          size={size}
          layoutGroupId={layoutGroupId}
          label={opt.label}
          disabled={disabled}
          loading={loading}
          onClick={() => !isLocked && onChange(opt.value)}
        />
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 FormaInput                                 */
/* -------------------------------------------------------------------------- */

export type FormaInputIconColor = 'default' | 'accent' | 'emerald' | 'amber' | 'rose';

const INPUT_ICON_COLOR_CLASSES: Record<FormaInputIconColor, string> = {
  default: 'text-zinc-400 dark:text-zinc-500',
  accent: 'text-[var(--forma-accent)]',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  rose: 'text-rose-600 dark:text-rose-400',
};

export interface FormaInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  helperText?: string;
  errorText?: string;
  successText?: string;
  leftIcon?: React.ReactNode;
  /** Vuetify 3.8+ iconColor: customize leading icon tone */
  iconColor?: FormaInputIconColor;
  /** Vuetify 3.8+ glow: luminous accent focus halo and focused icon tint */
  glow?: boolean;
  /** Vuetify counter: show live character counter (true or explicit target cap) */
  counter?: boolean | number;
  clearable?: boolean;
  onClear?: () => void;
  loading?: boolean;
  variant?: FormaFieldVariant;
}

export function FormaInput({
  label,
  helperText,
  errorText,
  successText,
  leftIcon,
  iconColor = 'default',
  glow = false,
  counter = false,
  clearable = false,
  onClear,
  loading,
  variant,
  type = 'text',
  value,
  maxLength,
  onChange,
  onFocus,
  onBlur,
  disabled,
  readOnly,
  className,
  id,
  ...props
}: FormaInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(false);
  const defaults = useFormaDefaults();

  const resolvedVariant: FormaFieldVariant = variant ?? defaults.variant ?? 'outlined';
  const resolvedLoading = loading ?? defaults.loading ?? false;
  const resolvedDisabled = disabled ?? defaults.disabled ?? false;
  const resolvedReadOnly = readOnly ?? defaults.readOnly ?? false;
  const isLocked = Boolean(resolvedDisabled || resolvedLoading);
  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;
  const strValue = value !== undefined && value !== null ? String(value) : '';
  const hasValue = strValue.length > 0;

  const counterMax = typeof counter === 'number' ? counter : maxLength;
  const showCounter = Boolean(counter);
  const counterExceeded = counterMax !== undefined && strValue.length > counterMax;

  const variantClass =
    resolvedVariant === 'filled'
      ? 'rounded-[var(--forma-radius)] border border-transparent bg-zinc-100/90 focus:bg-white focus:ring-2 focus:ring-[var(--forma-accent-ring)] dark:bg-zinc-800/80 dark:focus:bg-zinc-900'
      : resolvedVariant === 'underlined'
        ? 'rounded-none border-0 border-b bg-transparent px-0.5 focus:ring-0'
        : 'rounded-[var(--forma-radius)] border bg-white focus:ring-2 focus:ring-[var(--forma-accent-ring)] dark:bg-zinc-900';

  const glowClass =
    glow && focused && !errorText && !isLocked
      ? resolvedVariant === 'underlined'
        ? 'shadow-[0_2px_10px_-2px_var(--forma-accent-ring)]'
        : 'shadow-[0_0_0_3px_var(--forma-accent-soft),0_4px_16px_-2px_var(--forma-accent-ring)]'
      : '';

  return (
    <div aria-busy={resolvedLoading || undefined} className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={inputId}
            className={cn(
              'text-xs font-medium transition-colors duration-150',
              glow && focused && !errorText
                ? 'text-[var(--forma-accent)]'
                : 'text-zinc-700 dark:text-zinc-300'
            )}
          >
            {label}
          </label>
          {resolvedReadOnly && !resolvedDisabled && (
            <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
              只读
            </span>
          )}
        </div>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className={cn(
              'pointer-events-none absolute transition-colors duration-150',
              glow && focused && !errorText
                ? 'text-[var(--forma-accent)]'
                : INPUT_ICON_COLOR_CLASSES[iconColor],
              resolvedVariant === 'underlined' ? 'left-0.5' : 'left-3'
            )}
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          type={resolvedType}
          value={value}
          maxLength={maxLength}
          onChange={onChange}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          disabled={isLocked}
          readOnly={resolvedReadOnly}
          aria-invalid={Boolean(errorText) || counterExceeded}
          aria-readonly={resolvedReadOnly || undefined}
          className={cn(
            'h-[var(--forma-control-h,40px)] w-full px-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition-[border-color,background-color,box-shadow] duration-150 focus:outline-none disabled:cursor-not-allowed disabled:bg-zinc-100/85 disabled:text-zinc-500 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:disabled:bg-zinc-900/60',
            variantClass,
            glowClass,
            resolvedReadOnly &&
              !resolvedDisabled &&
              resolvedVariant !== 'underlined' &&
              'bg-zinc-50/90 text-zinc-700 border-dashed dark:bg-zinc-900/75 dark:text-zinc-300',
            leftIcon && (resolvedVariant === 'underlined' ? 'pl-6' : 'pl-9'),
            (resolvedLoading || isPassword || (clearable && hasValue && !resolvedReadOnly)) && 'pr-9',
            errorText || counterExceeded
              ? 'border-rose-500 focus:border-rose-500 dark:border-rose-500'
              : successText
                ? 'border-emerald-600 focus:border-emerald-600 dark:border-emerald-500'
                : resolvedVariant === 'filled'
                  ? 'focus:border-[var(--forma-accent)]'
                  : 'border-zinc-200 focus:border-[var(--forma-accent)] dark:border-zinc-700'
          )}
          {...props}
        />
        {resolvedLoading ? (
          <Loader2
            className="pointer-events-none absolute right-3 h-4 w-4 animate-spin text-[var(--forma-accent)]"
            aria-hidden="true"
          />
        ) : (
          <>
            <AnimatePresence>
              {clearable && hasValue && !isLocked && !resolvedReadOnly && !isPassword && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.75 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.75 }}
                  transition={{ duration: 0.14 }}
                  onClick={onClear}
                  aria-label="清空输入"
                  className="absolute right-2.5 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </motion.button>
              )}
            </AnimatePresence>
            {isPassword && !isLocked && (
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? '隐藏密码' : '显示密码'}
                className="absolute right-2.5 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            )}
          </>
        )}
      </div>
      {showCounter ? (
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <FormaFieldFeedback
              errorText={errorText}
              successText={successText}
              helperText={helperText}
            />
          </div>
          <span
            className={cn(
              'shrink-0 font-mono text-[11px] leading-4 tabular-nums transition-colors',
              counterExceeded
                ? 'font-medium text-rose-600 dark:text-rose-400'
                : 'text-zinc-400 dark:text-zinc-500'
            )}
          >
            {counterMax !== undefined ? `${strValue.length} / ${counterMax}` : strValue.length}
          </span>
        </div>
      ) : (
        <FormaFieldFeedback
          errorText={errorText}
          successText={successText}
          helperText={helperText}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                FormaTextarea                               */
/* -------------------------------------------------------------------------- */

export interface FormaTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  maxLength?: number;
  loading?: boolean;
  variant?: FormaFieldVariant;
  /** Vuetify 3.8+ glow: luminous accent focus halo */
  glow?: boolean;
  /** Vuetify clearable: quick reset icon button */
  clearable?: boolean;
  onClear?: () => void;
  /** Smoothly auto-expand/contract textarea height as lines are added or removed */
  autoSize?: boolean | { minRows?: number; maxRows?: number };
}

export function FormaTextarea({
  label,
  helperText,
  maxLength,
  loading,
  variant,
  glow = false,
  clearable = false,
  onClear,
  autoSize = false,
  disabled,
  readOnly,
  value,
  onFocus,
  onBlur,
  style,
  className,
  id,
  ...props
}: FormaTextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mirrorRef = useRef<HTMLTextAreaElement>(null);
  const [autoHeight, setAutoHeight] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);
  const defaults = useFormaDefaults();
  const resolvedVariant: FormaFieldVariant = variant ?? defaults.variant ?? 'outlined';
  const resolvedLoading = loading ?? defaults.loading ?? false;
  const resolvedDisabled = disabled ?? defaults.disabled ?? false;
  const resolvedReadOnly = readOnly ?? defaults.readOnly ?? false;
  const currentLength = typeof value === 'string' ? value.length : 0;
  const isLocked = Boolean(resolvedDisabled || resolvedLoading);

  const autoSizeEnabled = Boolean(autoSize);
  const minRows = typeof autoSize === 'object' ? (autoSize.minRows ?? 3) : 3;
  const maxRows = typeof autoSize === 'object' ? (autoSize.maxRows ?? 8) : 8;
  // text-sm line-height 20px + vertical padding 20px + 2px border
  const minPx = Math.max(44, minRows * 20 + 22);
  const maxPx = Math.max(minPx, maxRows * 20 + 22);

  useEffect(() => {
    if (!autoSizeEnabled) return;
    const mirror = mirrorRef.current;
    if (!mirror) return;

    const measure = () => {
      mirror.style.height = '0px';
      const next = Math.max(minPx, Math.min(maxPx, mirror.scrollHeight + 2));
      setAutoHeight((prev) => (prev === next ? prev : next));
    };

    const rafId = window.requestAnimationFrame(measure);
    if (typeof ResizeObserver === 'undefined') {
      return () => window.cancelAnimationFrame(rafId);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(mirror);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [autoSizeEnabled, value, minPx, maxPx]);

  const sharedTypographyClasses = 'block w-full px-3 py-2.5 text-sm leading-5';
  const variantClass =
    resolvedVariant === 'filled'
      ? 'rounded-[var(--forma-radius)] border border-transparent bg-zinc-100/90 focus:border-[var(--forma-accent)] focus:bg-white focus:ring-2 focus:ring-[var(--forma-accent-ring)] dark:bg-zinc-800/80 dark:focus:bg-zinc-900'
      : resolvedVariant === 'underlined'
        ? 'rounded-none border-0 border-b border-zinc-200 bg-transparent px-0.5 focus:border-[var(--forma-accent)] focus:ring-0 dark:border-zinc-700'
        : 'rounded-[var(--forma-radius)] border border-zinc-200 bg-white focus:border-[var(--forma-accent)] focus:ring-2 focus:ring-[var(--forma-accent-ring)] dark:border-zinc-700 dark:bg-zinc-900';

  const glowClass =
    glow && focused && !isLocked
      ? resolvedVariant === 'underlined'
        ? 'shadow-[0_2px_10px_-2px_var(--forma-accent-ring)]'
        : 'shadow-[0_0_0_3px_var(--forma-accent-soft),0_4px_16px_-2px_var(--forma-accent-ring)]'
      : '';

  return (
    <div aria-busy={resolvedLoading || undefined} className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-center justify-between gap-2">
        {label && (
          <label
            htmlFor={textareaId}
            className={cn(
              'text-xs font-medium transition-colors duration-150',
              glow && focused ? 'text-[var(--forma-accent)]' : 'text-zinc-700 dark:text-zinc-300'
            )}
          >
            {label}
          </label>
        )}
        <div className="flex items-center gap-2">
          {resolvedReadOnly && !resolvedDisabled && (
            <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">只读</span>
          )}
          {resolvedLoading && (
            <Loader2
              className="h-3.5 w-3.5 animate-spin text-[var(--forma-accent)]"
              aria-hidden="true"
            />
          )}
          {maxLength && (
            <span
              className={cn(
                'font-mono text-xs tabular-nums',
                currentLength >= maxLength
                  ? 'font-medium text-amber-600 dark:text-amber-400'
                  : 'text-zinc-500 dark:text-zinc-400'
              )}
            >
              {currentLength} / {maxLength}
            </span>
          )}
        </div>
      </div>
      <div className="relative">
        {autoSizeEnabled && (
          <textarea
            ref={mirrorRef}
            aria-hidden="true"
            tabIndex={-1}
            readOnly
            value={typeof value === 'string' ? value : ''}
            className={cn(
              sharedTypographyClasses,
              clearable && 'pr-8',
              'pointer-events-none invisible absolute top-0 right-0 left-0 -z-10 overflow-hidden whitespace-pre-wrap break-words'
            )}
          />
        )}
        <textarea
          ref={textareaRef}
          id={textareaId}
          value={value}
          maxLength={maxLength}
          disabled={isLocked}
          readOnly={resolvedReadOnly}
          aria-readonly={resolvedReadOnly || undefined}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={
            autoSizeEnabled
              ? {
                  ...style,
                  height: autoHeight !== null ? `${autoHeight}px` : `${minPx}px`,
                }
              : style
          }
          className={cn(
            'forma-scrollbar-none text-zinc-900 placeholder:text-zinc-400 focus:outline-none disabled:cursor-not-allowed disabled:bg-zinc-100/85 disabled:text-zinc-500 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:disabled:bg-zinc-900/60',
            sharedTypographyClasses,
            clearable && 'pr-8',
            variantClass,
            glowClass,
            resolvedReadOnly &&
              !resolvedDisabled &&
              resolvedVariant !== 'underlined' &&
              'bg-zinc-50/90 text-zinc-700 border-dashed dark:bg-zinc-900/75 dark:text-zinc-300',
            autoSizeEnabled
              ? 'resize-none transition-[height,border-color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]'
              : 'min-h-[88px] resize-y transition-[border-color,background-color,box-shadow] duration-150'
          )}
          {...props}
        />
        <AnimatePresence>
          {clearable && currentLength > 0 && !isLocked && !resolvedReadOnly && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.75 }}
              transition={{ duration: 0.14 }}
              onClick={onClear}
              aria-label="清空多行输入"
              className="absolute top-2.5 right-2.5 rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </motion.button>
          )}
        </AnimatePresence>
        <FormaElementScrollOverlay
          targetRef={textareaRef}
          size="sm"
          contentKey={`${currentLength}:${autoHeight ?? 0}`}
        />
      </div>
      <FormaFieldFeedback helperText={helperText} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                     FormaSwitch / Checkbox / RadioGroup                    */
/* -------------------------------------------------------------------------- */

export function FormaSwitch({
  checked,
  onChange,
  label,
  description,
  size = 'md',
  disabled = false,
  loading = false,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
  loading?: boolean;
}) {
  const isLocked = disabled || loading;
  const isSm = size === 'sm';

  return (
    <label
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-start gap-3 select-none',
        isLocked ? 'cursor-not-allowed opacity-65' : 'cursor-pointer'
      )}
    >
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-busy={loading || undefined}
        disabled={isLocked}
        onClick={() => !isLocked && onChange(!checked)}
        className={cn(
          'relative mt-0.5 inline-flex shrink-0 items-center rounded-full border border-transparent transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
          isSm ? 'h-5 w-9' : 'h-6 w-11',
          checked
            ? 'bg-[var(--forma-accent)]'
            : 'bg-zinc-300 hover:bg-zinc-300/90 dark:bg-zinc-700 dark:hover:bg-zinc-600/90',
          isLocked ? 'cursor-not-allowed' : 'cursor-pointer'
        )}
      >
        <motion.span
          initial={false}
          animate={{ x: checked ? (isSm ? 18 : 22) : 2 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'inline-flex items-center justify-center rounded-full bg-white shadow-xs will-change-transform',
            isSm ? 'h-3.5 w-3.5' : 'h-4.5 w-4.5'
          )}
        >
          {loading && (
            <Loader2
              className={cn(
                'animate-spin text-[var(--forma-accent)]',
                isSm ? 'h-2 w-2' : 'h-2.5 w-2.5'
              )}
              aria-hidden="true"
            />
          )}
        </motion.span>
      </button>
      {(label || description) && (
        <span className="flex flex-col">
          {label && (
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{label}</span>
          )}
          {description && (
            <span className="text-xs text-zinc-500 dark:text-zinc-400">{description}</span>
          )}
        </span>
      )}
    </label>
  );
}

export function FormaCheckbox({
  checked,
  indeterminate = false,
  onChange,
  label,
  disabled = false,
  loading = false,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
}) {
  const isActive = checked || indeterminate;
  const isLocked = disabled || loading;
  const { ripples, triggerRipple } = useRipple();
  return (
    <label
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center gap-2.5 align-middle select-none',
        isLocked ? 'cursor-not-allowed opacity-65' : 'cursor-pointer'
      )}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={indeterminate ? 'mixed' : checked}
        aria-busy={loading || undefined}
        disabled={isLocked}
        onPointerDown={(e) => !isLocked && triggerRipple(e, isActive ? 'light' : 'accent')}
        onClick={() => !isLocked && onChange(!checked)}
        className={cn(
          'relative overflow-hidden inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-[var(--forma-radius-sm)] border leading-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
          isActive
            ? 'border-[var(--forma-accent)] bg-[var(--forma-accent)] text-white'
            : 'border-zinc-300 bg-white hover:border-zinc-400 dark:border-zinc-600 dark:bg-zinc-900',
          isLocked ? 'cursor-not-allowed' : 'cursor-pointer'
        )}
      >
        <RippleLayer ripples={ripples} tone={isActive ? 'light' : 'accent'} />
        <span className="relative z-10 flex h-3 w-3 items-center justify-center">
          {loading ? (
            <Loader2
              className={cn(
                'h-3 w-3 animate-spin',
                isActive ? 'text-white' : 'text-[var(--forma-accent)]'
              )}
              aria-hidden="true"
            />
          ) : indeterminate ? (
            <Minus
              className="h-3 w-3 stroke-[2.5] transition-all duration-150"
              aria-hidden="true"
            />
          ) : (
            <Check
              className={cn(
                'h-3 w-3 stroke-[2.5] transition-[opacity,transform,scale] duration-150 ease-out',
                checked ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
              )}
              aria-hidden="true"
            />
          )}
        </span>
      </button>
      {label && (
        <span className="text-sm leading-5 text-zinc-800 dark:text-zinc-200">{label}</span>
      )}
    </label>
  );
}

export type FormaRadioVariant = 'default' | 'card' | 'button';
export type FormaRadioOrientation = 'vertical' | 'horizontal';

export interface FormaRadioOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
}

function RadioDotIndicator({
  selected,
  loading,
}: {
  selected: boolean;
  loading: boolean;
}) {
  return (
    <span
      className={cn(
        'relative z-10 mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors duration-150',
        selected
          ? 'border-[var(--forma-accent)]'
          : 'border-zinc-300 group-hover:border-zinc-400 dark:border-zinc-600 dark:group-hover:border-zinc-500'
      )}
    >
      {loading && selected ? (
        <Loader2
          className="h-3 w-3 animate-spin text-[var(--forma-accent)]"
          aria-hidden="true"
        />
      ) : (
        <motion.span
          initial={false}
          animate={{ scale: selected ? 1 : 0, opacity: selected ? 1 : 0 }}
          transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="h-2.5 w-2.5 rounded-full bg-[var(--forma-accent)]"
        />
      )}
    </span>
  );
}

function RadioDefaultOption({
  selected,
  label,
  description,
  disabled = false,
  loading = false,
  onClick,
}: {
  selected: boolean;
  label: string;
  description?: string;
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
}) {
  const isLocked = disabled || loading;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={isLocked}
      onClick={() => {
        if (!isLocked) onClick();
      }}
      className={cn(
        'group inline-flex items-start gap-2.5 rounded-[var(--forma-radius-sm)] text-left select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
        isLocked ? 'cursor-not-allowed opacity-55' : 'cursor-pointer'
      )}
    >
      <RadioDotIndicator selected={selected} loading={loading} />
      <span className="flex flex-col">
        <span className="inline-grid">
          <span
            aria-hidden="true"
            className="invisible col-start-1 row-start-1 text-sm font-medium select-none"
          >
            {label}
          </span>
          <span
            className={cn(
              'col-start-1 row-start-1 text-sm transition-colors duration-150',
              selected
                ? 'font-medium text-zinc-950 dark:text-zinc-50'
                : 'font-normal text-zinc-700 group-hover:text-zinc-950 dark:text-zinc-300 dark:group-hover:text-zinc-100'
            )}
          >
            {label}
          </span>
        </span>
        {description && (
          <span className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{description}</span>
        )}
      </span>
    </button>
  );
}

function RadioCardOption({
  selected,
  label,
  description,
  disabled = false,
  loading = false,
  onClick,
}: {
  selected: boolean;
  label: string;
  description?: string;
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
}) {
  const { ripples, triggerRipple } = useRipple();
  const isLocked = disabled || loading;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={isLocked}
      onPointerDown={(e) => {
        if (!isLocked) triggerRipple(e, 'accent');
      }}
      onClick={() => {
        if (!isLocked) onClick();
      }}
      className={cn(
        'group relative overflow-hidden flex items-start gap-3 rounded-[var(--forma-radius)] border p-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
        selected
          ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)]'
          : 'border-zinc-200 bg-white/80 backdrop-blur-sm hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-zinc-700',
        isLocked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
      )}
    >
      <RippleLayer ripples={ripples} tone="accent" />
      <RadioDotIndicator selected={selected} loading={loading} />
      <span className="relative z-10 flex flex-col">
        <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{label}</span>
        {description && (
          <span className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{description}</span>
        )}
      </span>
    </button>
  );
}

function RadioButtonOption({
  selected,
  label,
  disabled = false,
  loading = false,
  onClick,
}: {
  selected: boolean;
  label: string;
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
}) {
  const { ripples, triggerRipple } = useRipple();
  const isLocked = disabled || loading;
  const showSpinner = loading && selected;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={isLocked}
      onPointerDown={(e) => {
        if (!isLocked) triggerRipple(e, 'accent');
      }}
      onClick={() => {
        if (!isLocked) onClick();
      }}
      className={cn(
        'relative overflow-hidden inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--forma-radius-sm)] border px-3.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
        selected
          ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100',
        isLocked ? 'cursor-not-allowed opacity-55' : 'cursor-pointer'
      )}
    >
      <RippleLayer ripples={ripples} tone="accent" />
      <span className="relative z-10 inline-flex items-center justify-center">
        <span className={cn(showSpinner && 'opacity-0')}>{label}</span>
        {showSpinner && (
          <Loader2
            className="absolute h-3.5 w-3.5 animate-spin text-[var(--forma-accent)]"
            aria-hidden="true"
          />
        )}
      </span>
    </button>
  );
}

export function FormaRadioGroup<T extends string>({
  options,
  value,
  onChange,
  name,
  variant = 'card',
  orientation = 'vertical',
  disabled = false,
  loading = false,
  className,
}: {
  options: FormaRadioOption<T>[];
  value: T;
  onChange: (val: T) => void;
  name: string;
  variant?: FormaRadioVariant;
  orientation?: FormaRadioOrientation;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}) {
  const isGroupLocked = disabled || loading;

  const containerClass =
    variant === 'button'
      ? orientation === 'horizontal'
        ? 'flex flex-wrap items-center gap-2'
        : 'flex flex-col gap-2'
      : variant === 'default'
        ? orientation === 'horizontal'
          ? 'flex flex-wrap items-start gap-x-6 gap-y-2.5'
          : 'flex flex-col gap-3'
        : orientation === 'horizontal'
          ? 'grid grid-cols-1 gap-2.5 sm:grid-cols-2'
          : 'flex flex-col gap-2.5';

  return (
    <div
      role="radiogroup"
      aria-label={name}
      aria-busy={loading || undefined}
      className={cn(containerClass, className)}
    >
      {options.map((opt) => {
        const optionDisabled = disabled || Boolean(opt.disabled);
        const handleSelect = () => {
          if (!isGroupLocked && !opt.disabled) onChange(opt.value);
        };

        if (variant === 'default') {
          return (
            <RadioDefaultOption
              key={opt.value}
              selected={opt.value === value}
              label={opt.label}
              description={opt.description}
              disabled={optionDisabled}
              loading={loading}
              onClick={handleSelect}
            />
          );
        }

        if (variant === 'button') {
          return (
            <RadioButtonOption
              key={opt.value}
              selected={opt.value === value}
              label={opt.label}
              disabled={optionDisabled}
              loading={loading}
              onClick={handleSelect}
            />
          );
        }

        return (
          <RadioCardOption
            key={opt.value}
            selected={opt.value === value}
            label={opt.label}
            description={opt.description}
            disabled={optionDisabled}
            loading={loading}
            onClick={handleSelect}
          />
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 FormaSelect                                */
/* -------------------------------------------------------------------------- */

export interface SelectOption {
  value: string;
  label: string;
  meta?: string;
}

function SelectOptionButton({
  opt,
  isSelected,
  onSelect,
}: {
  opt: SelectOption;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const { ripples, triggerRipple } = useRipple();
  return (
    <button
      type="button"
      onPointerDown={triggerRipple}
      onClick={onSelect}
      className={cn(
        'relative overflow-hidden flex w-full items-center justify-between gap-2 rounded-[var(--forma-radius-sm)] px-2.5 py-2 text-left text-sm transition-colors cursor-pointer',
        isSelected
          ? 'bg-[var(--forma-accent-soft)] font-medium text-[var(--forma-accent)]'
          : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
      )}
    >
      <RippleLayer ripples={ripples} tone="accent" />
      <span className="relative z-10 truncate">{opt.label}</span>
      <span className="relative z-10 flex items-center gap-2 shrink-0">
        {opt.meta && (
          <span className="font-mono text-xs tabular-nums text-zinc-400">{opt.meta}</span>
        )}
        {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
      </span>
    </button>
  );
}

export function FormaSelect({
  label,
  options,
  value,
  onChange,
  placeholder = '请选择选项',
  searchable = false,
  disabled = false,
  loading = false,
  className,
}: {
  label?: string;
  options: SelectOption[];
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  searchable?: boolean;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const { ripples, triggerRipple } = useRipple();

  const isLocked = disabled || loading;
  const isOpen = open && !isLocked;

  const selectedOption = options.find((o) => o.value === value);
  const filtered = searchable
    ? options.filter(
        (o) =>
          o.label.toLowerCase().includes(query.toLowerCase()) ||
          (o.meta && o.meta.toLowerCase().includes(query.toLowerCase()))
      )
    : options;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-busy={loading || undefined}
      className={cn('relative flex flex-col gap-1.5', className)}
    >
      {label && (
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
      )}
      <button
        type="button"
        disabled={isLocked}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onPointerDown={(e) => {
          if (!isLocked) triggerRipple(e);
        }}
        onClick={() => !isLocked && setOpen((prev) => !prev)}
        className={cn(
          'relative overflow-hidden flex h-10 w-full items-center justify-between gap-2 rounded-[var(--forma-radius)] border border-zinc-200 bg-white px-3 text-sm text-zinc-900 transition-colors hover:border-zinc-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100',
          isLocked
            ? 'cursor-not-allowed bg-zinc-100/80 opacity-70 hover:border-zinc-200 dark:bg-zinc-900/60'
            : 'cursor-pointer'
        )}
      >
        <RippleLayer ripples={ripples} tone="accent" />
        <span className={cn('relative z-10 truncate', !selectedOption && 'text-zinc-400')}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        {loading ? (
          <Loader2
            className="relative z-10 h-4 w-4 shrink-0 animate-spin text-[var(--forma-accent)]"
            aria-hidden="true"
          />
        ) : (
          <ChevronDown
            className={cn(
              'relative z-10 h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-150',
              isOpen && 'rotate-180'
            )}
          />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-full left-0 z-40 mt-1.5 w-full overflow-hidden rounded-[var(--forma-radius)] border border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
          >
            {searchable && (
              <div className="flex items-center gap-2 border-b border-zinc-100 px-3 py-2 dark:border-zinc-800">
                <Search className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="筛选选项..."
                  className="w-full bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
                />
              </div>
            )}
            <FormaScrollArea axis="y" size="sm" viewportClassName="max-h-56">
              <ul role="listbox" className="p-1">
                {filtered.length === 0 ? (
                  <li className="px-3 py-4 text-center text-xs text-zinc-500">未找到匹配选项</li>
                ) : (
                  filtered.map((opt) => {
                    const isSelected = opt.value === value;
                    return (
                      <li key={opt.value} role="option" aria-selected={isSelected}>
                        <SelectOptionButton
                          opt={opt}
                          isSelected={isSelected}
                          onSelect={() => {
                            onChange(opt.value);
                            setOpen(false);
                            setQuery('');
                          }}
                        />
                      </li>
                    );
                  })
                )}
              </ul>
            </FormaScrollArea>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 FormaSlider                                */
/* -------------------------------------------------------------------------- */

export type FormaSliderVariant = 'default' | 'switch';
export type FormaSliderThumbLabel = 'drag' | 'hover' | 'always' | 'never';

export interface FormaSliderMark {
  value: number;
  label?: string;
}

export function FormaSlider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  variant = 'default',
  showTicks = false,
  marks,
  showValueTooltip = true,
  thumbLabel,
  disabled = false,
  loading = false,
  onChange,
}: {
  label?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  variant?: FormaSliderVariant;
  showTicks?: boolean;
  marks?: FormaSliderMark[];
  showValueTooltip?: boolean;
  /** Vuetify 3.12+ thumbLabel: show floating value badge on drag, hover, always, or never */
  thumbLabel?: FormaSliderThumbLabel;
  disabled?: boolean;
  loading?: boolean;
  onChange: (val: number) => void;
}) {
  const id = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [detentKick, setDetentKick] = useState(false);
  const detentTimerRef = useRef<number | null>(null);
  const resolvedThumbLabel: FormaSliderThumbLabel =
    thumbLabel ?? (showValueTooltip ? 'drag' : 'never');
  const shouldShowThumbTooltip =
    resolvedThumbLabel === 'always' ||
    (resolvedThumbLabel === 'hover' && (hovered || dragging || focused)) ||
    (resolvedThumbLabel === 'drag' && dragging);

  const isLocked = disabled || loading;
  const span = max - min;
  const clampedValue = Math.max(min, Math.min(max, value));
  const ratio = span > 0 ? Math.max(0, Math.min(1, (clampedValue - min) / span)) : 0;
  const isSwitchStyle = variant === 'switch';

  const stepDecimals = (() => {
    const s = String(step);
    const dot = s.indexOf('.');
    return dot === -1 ? 0 : s.length - dot - 1;
  })();

  // Build detent ticks from explicit marks or clean step intervals
  const tickValues: number[] = (() => {
    if (marks && marks.length > 0) {
      return marks
        .map((m) => m.value)
        .filter((v) => v >= min && v <= max);
    }
    if (!showTicks || step <= 0 || span <= 0) return [];
    const count = Math.round(span / step);
    if (count <= 0 || count > 20) {
      // Fallback to 4 balanced segments (5 ticks) when step is fine-grained
      return [0, 0.25, 0.5, 0.75, 1].map((r) => min + r * span);
    }
    return Array.from({ length: count + 1 }, (_, i) => {
      const raw = min + i * step;
      return stepDecimals > 0 ? Number(raw.toFixed(stepDecimals)) : Math.round(raw);
    });
  })();

  const hasDetents = tickValues.length > 0;

  // Physical spring + damping MotionValues
  const targetRatio = useMotionValue(ratio);
  const springRatio = useSpring(
    targetRatio,
    hasDetents
      ? { stiffness: 380, damping: 26, mass: 0.65 }
      : { stiffness: 620, damping: 38, mass: 0.42 }
  );

  // Elastic rubber-band overscroll at edges & subtle magnetic resistance between detents
  const edgeOverscrollTarget = useMotionValue(0);
  const edgeOverscrollX = useSpring(edgeOverscrollTarget, {
    stiffness: 340,
    damping: 19,
    mass: 0.55,
  });

  const detentPullTarget = useMotionValue(0);
  const detentPullX = useSpring(detentPullTarget, {
    stiffness: 420,
    damping: 24,
    mass: 0.5,
  });

  // Sync imperative targetRatio whenever controlled value updates
  useEffect(() => {
    targetRatio.set(ratio);
  }, [ratio, targetRatio]);

  useEffect(() => {
    return () => {
      if (detentTimerRef.current !== null) window.clearTimeout(detentTimerRef.current);
    };
  }, []);

  const defaultThumbLeft = useTransform(springRatio, (r) => `${Math.max(0, Math.min(1, r)) * 100}%`);
  const switchThumbLeft = useTransform(
    springRatio,
    (r) => `calc(12px + (100% - 24px) * ${Math.max(0, Math.min(1, r))})`
  );
  const switchFillWidth = useTransform(
    springRatio,
    (r) => `calc(24px + (100% - 24px) * ${Math.max(0, Math.min(1, r))})`
  );
  const defaultFillScaleX = useTransform(springRatio, (r) => Math.max(0, Math.min(1, r)));

  const triggerDetentFeedback = () => {
    if (!hasDetents) return;
    setDetentKick(true);
    if (detentTimerRef.current !== null) window.clearTimeout(detentTimerRef.current);
    detentTimerRef.current = window.setTimeout(() => {
      setDetentKick(false);
    }, 130);
  };

  const commitValue = (nextVal: number) => {
    if (nextVal !== value) {
      triggerDetentFeedback();
      onChange(nextVal);
    }
  };

  const updateFromClientX = (clientX: number, isPointerMove = false) => {
    if (isLocked || !trackRef.current || span <= 0) return;
    const rect = trackRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;

    // For switch-style track, map pointer into the inset knob travel zone (12px each side)
    const pad = isSwitchStyle ? 12 : 0;
    const usableWidth = Math.max(1, rect.width - pad * 2);
    const unclampedRatio = (clientX - rect.left - pad) / usableWidth;

    // Hyperbolic rubber-band resistance when dragging past min/max bounds
    if (isPointerMove && (unclampedRatio < 0 || unclampedRatio > 1)) {
      const overflow = unclampedRatio < 0 ? unclampedRatio : unclampedRatio - 1;
      const resistedPx = Math.sign(overflow) * (1 - 1 / (1 + Math.abs(overflow) * 2.6)) * 8;
      edgeOverscrollTarget.set(resistedPx);
    } else {
      edgeOverscrollTarget.set(0);
    }

    const nextRatio = Math.max(0, Math.min(1, unclampedRatio));
    const rawValue = min + nextRatio * span;

    let snapped: number;
    if (marks && marks.length > 0 && step <= 0) {
      snapped = marks.reduce(
        (closest, m) =>
          Math.abs(m.value - rawValue) < Math.abs(closest - rawValue) ? m.value : closest,
        marks[0].value
      );
    } else if (step > 0) {
      snapped = min + Math.round((rawValue - min) / step) * step;
    } else {
      snapped = rawValue;
    }

    const clamped = Math.max(min, Math.min(max, snapped));
    const normalized =
      stepDecimals > 0 ? Number(clamped.toFixed(stepDecimals)) : Math.round(clamped);

    // Subtle damped magnetic pull toward pointer while locked on a discrete detent
    if (isPointerMove && hasDetents && unclampedRatio >= 0 && unclampedRatio <= 1) {
      const snappedRatio = (normalized - min) / span;
      const deltaPx = (nextRatio - snappedRatio) * usableWidth;
      const pull = Math.sign(deltaPx) * Math.min(4.5, Math.abs(deltaPx) * 0.14);
      detentPullTarget.set(pull);
    } else {
      detentPullTarget.set(0);
    }

    commitValue(normalized);
  };

  const releaseDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    edgeOverscrollTarget.set(0);
    detentPullTarget.set(0);
    setDragging(false);
  };

  return (
    <div
      aria-busy={loading || undefined}
      className={cn('flex flex-col gap-2 select-none', isLocked && 'opacity-65')}
    >
      <div className="flex items-center justify-between text-xs">
        {label && (
          <label htmlFor={id} className="font-medium text-zinc-700 dark:text-zinc-300">
            {label}
          </label>
        )}
        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
          {loading && (
            <Loader2
              className="h-3 w-3 animate-spin text-[var(--forma-accent)]"
              aria-hidden="true"
            />
          )}
          <span>
            {value}
            {unit}
          </span>
        </span>
      </div>

      <motion.div
        ref={trackRef}
        style={{ x: edgeOverscrollX }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onPointerDown={(e) => {
          if (isLocked || e.button !== 0) return;
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          updateFromClientX(e.clientX, false);
          inputRef.current?.focus({ preventScroll: true });
        }}
        onPointerMove={(e) => {
          if (!dragging || isLocked) return;
          updateFromClientX(e.clientX, true);
        }}
        onPointerUp={releaseDrag}
        onPointerCancel={releaseDrag}
        className={cn(
          'relative flex items-center touch-none',
          isSwitchStyle ? 'h-7' : 'h-6',
          isLocked ? 'cursor-not-allowed' : 'cursor-pointer'
        )}
      >
        {isSwitchStyle ? (
          /* Switch-style pill track with spring-damped capsule fill & distinct key to prevent flash */
          <div
            key="switch-track"
            className={cn(
              'relative h-6 w-full overflow-hidden rounded-full border border-zinc-200/80 bg-zinc-200/95 transition-colors duration-150 dark:border-zinc-700/80 dark:bg-zinc-800',
              focused && 'ring-2 ring-[var(--forma-accent-ring)]'
            )}
          >
            {/* Filled accent capsule smoothly wrapping the handle via MotionValue (zero CSS flash) */}
            <motion.div
              className={cn(
                'absolute top-0 bottom-0 left-0 rounded-full bg-[var(--forma-accent)] transition-opacity duration-150 will-change-[width]',
                ratio === 0 ? 'opacity-20' : 'opacity-100'
              )}
              style={{ width: switchFillWidth }}
            />

            {/* Inside-track detent dots for tactile step feel */}
            {tickValues.map((tv) => {
              const tRatio = span > 0 ? Math.max(0, Math.min(1, (tv - min) / span)) : 0;
              const passed = tv <= clampedValue;
              return (
                <span
                  key={tv}
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-150',
                    passed ? 'bg-white/65' : 'bg-zinc-400/70 dark:bg-zinc-600'
                  )}
                  style={{ left: `calc(12px + (100% - 24px) * ${tRatio})` }}
                />
              );
            })}
          </div>
        ) : (
          /* Standard hairline track + GPU spring scaleX fill bar + detent dots */
          <div
            key="default-track"
            className="relative h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800"
          >
            <div className="h-full w-full overflow-hidden rounded-full">
              <motion.div
                className="h-full w-full origin-left bg-[var(--forma-accent)] will-change-transform"
                style={{ scaleX: defaultFillScaleX }}
              />
            </div>

            {tickValues.map((tv) => {
              const tPct = span > 0 ? Math.max(0, Math.min(1, (tv - min) / span)) * 100 : 0;
              const isCurrent = tv === clampedValue;
              const passed = tv <= clampedValue;
              return (
                <span
                  key={tv}
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-150',
                    isCurrent
                      ? 'h-2.5 w-2.5 border-[var(--forma-accent)] bg-white dark:bg-zinc-950'
                      : passed
                        ? 'h-2 w-2 border-[var(--forma-accent)] bg-[var(--forma-accent)]'
                        : 'h-2 w-2 border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-900'
                  )}
                  style={{ left: `${tPct}%` }}
                />
              );
            })}
          </div>
        )}

        {/* Accessible native range input for keyboard navigation & screen readers */}
        <input
          ref={inputRef}
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={clampedValue}
          disabled={isLocked}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => !isLocked && commitValue(Number(e.target.value))}
          className="sr-only"
        />

        {/* Floating live readout tooltip locked to spring thumb position */}
        <AnimatePresence>
          {shouldShowThumbTooltip && (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute -top-7 z-20"
              style={{ left: isSwitchStyle ? switchThumbLeft : defaultThumbLeft, x: detentPullX }}
            >
              <motion.span
                initial={{ opacity: 0, y: 4, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 2, scale: 0.94 }}
                transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="block -translate-x-1/2 whitespace-nowrap rounded-[var(--forma-radius-sm)] bg-zinc-900 px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900"
              >
                {clampedValue}
                {unit}
              </motion.span>
            </motion.span>
          )}
        </AnimatePresence>

        {/* Tactile spring-damped thumb handle (keyed per variant for zero transition bleed) */}
        {isSwitchStyle ? (
          <motion.span
            key="switch-thumb"
            aria-hidden="true"
            animate={{
              scaleX: detentKick ? 1.18 : dragging ? 1.08 : 1,
              scaleY: detentKick ? 0.94 : dragging ? 1.04 : 1,
            }}
            transition={{ type: 'spring', stiffness: 520, damping: 24, mass: 0.5 }}
            className={cn(
              'pointer-events-none absolute top-1/2 -ml-[9px] -mt-[9px] h-4.5 w-4.5 rounded-full bg-white shadow-sm ring-1 ring-black/8',
              dragging && 'shadow-md'
            )}
            style={{ left: switchThumbLeft, x: detentPullX }}
          />
        ) : (
          <motion.span
            key="default-thumb"
            aria-hidden="true"
            animate={{
              scale: detentKick ? 1.2 : dragging ? 1.14 : 1,
            }}
            transition={{ type: 'spring', stiffness: 520, damping: 24, mass: 0.5 }}
            className={cn(
              'pointer-events-none absolute top-1/2 -ml-2 -mt-2 h-4 w-4 rounded-full border-2 border-[var(--forma-accent)] bg-white shadow-xs transition-shadow duration-150 dark:bg-zinc-950',
              dragging && 'shadow-sm ring-4 ring-[var(--forma-accent)]/20',
              !dragging && focused && 'ring-4 ring-[var(--forma-accent)]/25'
            )}
            style={{ left: defaultThumbLeft, x: detentPullX }}
          />
        )}
      </motion.div>

      {/* Clickable named detent marks or min/max range footer */}
      {marks && marks.length > 0 ? (
        <div className="relative h-5 w-full">
          {marks.map((mark, idx) => {
            const mRatio = span > 0 ? Math.max(0, Math.min(1, (mark.value - min) / span)) : 0;
            const isFirst = idx === 0;
            const isLast = idx === marks.length - 1;
            const isActive = mark.value === clampedValue;
            return (
              <button
                key={mark.value}
                type="button"
                disabled={isLocked}
                onClick={() => !isLocked && commitValue(mark.value)}
                className={cn(
                  'absolute top-0 font-mono text-[11px] tabular-nums whitespace-nowrap transition-colors duration-150',
                  isFirst
                    ? 'translate-x-0 text-left'
                    : isLast
                      ? '-translate-x-full text-right'
                      : '-translate-x-1/2 text-center',
                  isActive
                    ? 'font-semibold text-[var(--forma-accent)]'
                    : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200',
                  isLocked ? 'cursor-not-allowed' : 'cursor-pointer'
                )}
                style={{
                  left: isSwitchStyle
                    ? isFirst
                      ? '0%'
                      : isLast
                        ? '100%'
                        : `calc(12px + (100% - 24px) * ${mRatio})`
                    : `${mRatio * 100}%`,
                }}
              >
                {mark.label ?? `${mark.value}${unit}`}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex justify-between font-mono text-[11px] tabular-nums text-zinc-400">
          <span>
            {min}
            {unit}
          </span>
          <span>
            {max}
            {unit}
          </span>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  FormaTabs                                 */
/* -------------------------------------------------------------------------- */

export type FormaTabsVariant = 'line' | 'pill' | 'card' | 'vertical';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
  content: React.ReactNode;
}

function TabTriggerButton({
  tab,
  variant,
  isActive,
  groupId,
  disabled = false,
  loading = false,
  onClick,
}: {
  tab: TabItem;
  variant: FormaTabsVariant;
  isActive: boolean;
  groupId: string;
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
}) {
  const { ripples, triggerRipple } = useRipple();
  const isLocked = disabled || loading || Boolean(tab.disabled);

  const variantButtonClass =
    variant === 'pill'
      ? cn(
          'relative z-10 overflow-hidden inline-flex items-center gap-1.5 rounded-[var(--forma-radius-sm)] px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
          isActive
            ? 'text-zinc-950 dark:text-white'
            : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
        )
      : variant === 'card'
        ? cn(
            'relative overflow-hidden inline-flex items-center gap-1.5 rounded-t-[var(--forma-radius)] border border-b-0 px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)] -mb-px',
            isActive
              ? 'z-10 border-zinc-200 bg-white text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white'
              : 'border-transparent bg-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
          )
        : variant === 'vertical'
          ? cn(
              'relative overflow-hidden flex w-full items-center justify-between gap-2 rounded-[var(--forma-radius-sm)] px-3 py-2 text-left text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
              isActive
                ? 'bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                : 'text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100'
            )
          : cn(
              'relative overflow-hidden inline-flex items-center gap-1.5 px-1.5 pb-3 pt-1 text-sm font-medium whitespace-nowrap shrink-0 rounded-t-[var(--forma-radius-sm)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
              isActive
                ? 'text-zinc-950 dark:text-white'
                : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
            );

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      disabled={isLocked}
      onPointerDown={(e) => {
        if (!isLocked) triggerRipple(e, 'accent');
      }}
      onClick={() => {
        if (!isLocked) onClick();
      }}
      className={cn(
        variantButtonClass,
        isLocked ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
      )}
    >
      {variant === 'pill' && isActive && (
        <motion.span
          layoutId={`tab-pill-${groupId}`}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 -z-10 rounded-[var(--forma-radius-sm)] bg-white shadow-xs dark:bg-zinc-800"
        />
      )}
      <RippleLayer ripples={ripples} tone="accent" />
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {loading && isActive ? (
          <Loader2
            className="h-3.5 w-3.5 animate-spin text-[var(--forma-accent)]"
            aria-hidden="true"
          />
        ) : (
          tab.icon && <span className="shrink-0 opacity-85">{tab.icon}</span>
        )}
        <span>{tab.label}</span>
      </span>
      {tab.badge !== undefined && (
        <span
          className={cn(
            'relative z-10 font-mono text-[11px] tabular-nums',
            isActive ? 'text-[var(--forma-accent)]' : 'text-zinc-400 dark:text-zinc-500'
          )}
        >
          {tab.badge}
        </span>
      )}
      {variant === 'line' && isActive && (
        <motion.span
          layoutId={`tab-underline-${groupId}`}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="absolute right-0 bottom-0 left-0 h-0.5 bg-[var(--forma-accent)]"
        />
      )}
      {variant === 'vertical' && isActive && (
        <motion.span
          layoutId={`tab-vbar-${groupId}`}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-[var(--forma-accent)]"
        />
      )}
    </button>
  );
}

export function FormaTabs({
  tabs,
  defaultTabId,
  activeId: controlledActiveId,
  onChange,
  variant = 'line',
  loading = false,
  disabled = false,
  className,
}: {
  tabs: TabItem[];
  defaultTabId?: string;
  activeId?: string;
  onChange?: (id: string) => void;
  variant?: FormaTabsVariant;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const [internalActiveId, setInternalActiveId] = useState(defaultTabId ?? tabs[0]?.id);
  const currentId = controlledActiveId ?? internalActiveId;
  const groupId = useId();
  const activeTab = tabs.find((t) => t.id === currentId) ?? tabs[0];
  const isLocked = loading || disabled;

  const handleSelect = (id: string) => {
    if (isLocked) return;
    if (controlledActiveId === undefined) setInternalActiveId(id);
    onChange?.(id);
  };

  if (variant === 'vertical') {
    return (
      <div
        aria-busy={loading || undefined}
        className={cn('grid w-full grid-cols-1 gap-4 sm:grid-cols-[168px_minmax(0,1fr)]', className)}
      >
        <div
          role="tablist"
          aria-orientation="vertical"
          className="flex flex-col gap-1 border-b border-zinc-200 pb-3 sm:border-r sm:border-b-0 sm:pr-3 sm:pb-0 dark:border-zinc-800"
        >
          {tabs.map((tab) => (
            <TabTriggerButton
              key={tab.id}
              tab={tab}
              variant="vertical"
              isActive={tab.id === activeTab?.id}
              groupId={groupId}
              disabled={disabled}
              loading={loading}
              onClick={() => handleSelect(tab.id)}
            />
          ))}
        </div>
        {activeTab && (
          <FormaAutoHeight duration={0.22}>
            <div
              className={cn(
                'relative min-w-0 transition-opacity duration-150',
                loading && 'pointer-events-none opacity-55 select-none'
              )}
            >
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={activeTab.id}
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -4 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                >
                  {activeTab.content}
                </motion.div>
              </AnimatePresence>
            </div>
          </FormaAutoHeight>
        )}
      </div>
    );
  }

  return (
    <div aria-busy={loading || undefined} className={cn('w-full', className)}>
      <div
        role="tablist"
        className={cn(
          variant === 'pill'
            ? 'inline-flex flex-wrap items-center gap-1 rounded-[var(--forma-radius)] border border-zinc-200/90 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900/80'
            : variant === 'card'
              ? 'flex flex-wrap items-end gap-1 border-b border-zinc-200 dark:border-zinc-800'
              : 'flex flex-wrap items-center gap-4 border-b border-zinc-200 dark:border-zinc-800'
        )}
      >
        {tabs.map((tab) => (
          <TabTriggerButton
            key={tab.id}
            tab={tab}
            variant={variant}
            isActive={tab.id === activeTab?.id}
            groupId={groupId}
            disabled={disabled}
            loading={loading}
            onClick={() => handleSelect(tab.id)}
          />
        ))}
      </div>
      {activeTab && (
        <FormaAutoHeight duration={0.22}>
          <div
            className={cn(
              'relative transition-opacity duration-150',
              variant === 'card'
                ? 'rounded-b-[var(--forma-radius)] rounded-tr-[var(--forma-radius)] border border-t-0 border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900'
                : 'pt-4',
              loading && 'pointer-events-none opacity-55 select-none'
            )}
          >
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={activeTab.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeTab.content}
              </motion.div>
            </AnimatePresence>
          </div>
        </FormaAutoHeight>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               FormaAccordion                               */
/* -------------------------------------------------------------------------- */

export interface AccordionItem {
  id: string;
  title: string;
  summary?: string;
  content: React.ReactNode;
}

function AccordionHeaderButton({
  item,
  isOpen,
  disabled = false,
  loading = false,
  onToggle,
}: {
  item: AccordionItem;
  isOpen: boolean;
  disabled?: boolean;
  loading?: boolean;
  onToggle: () => void;
}) {
  const { ripples, triggerRipple } = useRipple();
  const isLocked = disabled || loading;
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      disabled={isLocked}
      onPointerDown={(e) => {
        if (!isLocked) triggerRipple(e);
      }}
      onClick={() => {
        if (!isLocked) onToggle();
      }}
      className={cn(
        'relative overflow-hidden flex w-full items-center justify-between gap-4 px-2 py-3.5 text-left rounded-[var(--forma-radius-sm)] transition-colors hover:text-[var(--forma-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
        isLocked ? 'cursor-not-allowed opacity-65' : 'cursor-pointer'
      )}
    >
      <RippleLayer ripples={ripples} tone="accent" />
      <div className="relative z-10 min-w-0">
        <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{item.title}</div>
        {item.summary && (
          <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{item.summary}</div>
        )}
      </div>
      {loading && isOpen ? (
        <Loader2
          className="relative z-10 h-4 w-4 shrink-0 animate-spin text-[var(--forma-accent)]"
          aria-hidden="true"
        />
      ) : (
        <ChevronDown
          className={cn(
            'relative z-10 h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
            isOpen && 'rotate-180 text-zinc-900 dark:text-zinc-100'
          )}
        />
      )}
    </button>
  );
}

export function FormaAccordion({
  items,
  defaultOpenId,
  loading = false,
  disabled = false,
}: {
  items: AccordionItem[];
  defaultOpenId?: string;
  loading?: boolean;
  disabled?: boolean;
}) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? items[0]?.id ?? null);
  const isLocked = loading || disabled;

  return (
    <div
      aria-busy={loading || undefined}
      className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800"
    >
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <AccordionHeaderButton
              item={item}
              isOpen={isOpen}
              disabled={disabled}
              loading={loading}
              onToggle={() => !isLocked && setOpenId(isOpen ? null : item.id)}
            />
            <div
              aria-hidden={!isOpen}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              )}
            >
              <div className="min-h-0 overflow-hidden">
                <div
                  className={cn(
                    'px-2 pb-4 text-sm leading-relaxed text-zinc-600 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:text-zinc-400',
                    isOpen ? 'translate-y-0' : '-translate-y-1.5',
                    loading && 'pointer-events-none opacity-55'
                  )}
                >
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               FormaBackdrop                                */
/* -------------------------------------------------------------------------- */

export type FormaBackdropTone = 'dark' | 'light' | 'tinted';
export type FormaBackdropBlur = 'none' | 'sm' | 'md' | 'lg';
export type FormaBackdropAlign = 'center' | 'end' | 'start';

let activeScrollLocks = 0;
let savedHtmlOverflow = '';
let savedBodyOverflow = '';

function acquireBackdropScrollLock() {
  if (typeof document === 'undefined') return;
  if (activeScrollLocks === 0) {
    savedHtmlOverflow = document.documentElement.style.overflow;
    savedBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.dataset.formaBackdropLock = 'true';
  }
  activeScrollLocks += 1;
}

function releaseBackdropScrollLock() {
  if (typeof document === 'undefined') return;
  activeScrollLocks = Math.max(0, activeScrollLocks - 1);
  if (activeScrollLocks === 0) {
    document.documentElement.style.overflow = savedHtmlOverflow;
    document.body.style.overflow = savedBodyOverflow;
    delete document.body.dataset.formaBackdropLock;
  }
}

const BACKDROP_TONE_CLASSES: Record<FormaBackdropTone, string> = {
  dark: 'bg-zinc-950/50 dark:bg-black/65',
  light: 'bg-white/65 dark:bg-zinc-950/70',
  tinted: 'bg-zinc-950/40 dark:bg-[#090B10]/70',
};

const BACKDROP_BLUR_CLASSES: Record<FormaBackdropBlur, string> = {
  none: '',
  sm: 'backdrop-blur-[2px]',
  md: 'backdrop-blur-md',
  lg: 'backdrop-blur-xl',
};

const BACKDROP_ALIGN_CLASSES: Record<FormaBackdropAlign, string> = {
  center: 'items-center justify-center p-4 sm:p-6',
  end: 'items-stretch justify-end',
  start: 'items-stretch justify-start',
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface FormaBackdropProps {
  open: boolean;
  onClose?: () => void;
  closeOnClick?: boolean;
  closeOnEsc?: boolean;
  lockScroll?: boolean;
  portal?: boolean;
  tone?: FormaBackdropTone;
  blur?: FormaBackdropBlur;
  align?: FormaBackdropAlign;
  zIndex?: number;
  role?: React.AriaRole;
  ariaModal?: boolean;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  className?: string;
  scrimClassName?: string;
  /** Delay (in seconds) before the scrim starts fading out so foreground content disappears first. */
  scrimExitDelay?: number;
  /** Automatically animate foreground children in/out before the scrim fades out (set false when child uses its own motion wrapper). */
  animateContent?: boolean;
  children?: React.ReactNode;
}

export function FormaBackdrop({
  open,
  onClose,
  closeOnClick = true,
  closeOnEsc = true,
  lockScroll = true,
  portal = true,
  tone = 'dark',
  blur = 'sm',
  align = 'center',
  zIndex = 60,
  role,
  ariaModal,
  ariaLabel,
  ariaLabelledBy,
  className,
  scrimClassName,
  scrimExitDelay,
  animateContent = true,
  children,
}: FormaBackdropProps) {
  const isClient = useIsClient();
  const containerRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const scrollLockedRef = useRef(false);

  const hasChildren = React.Children.count(children) > 0;
  const resolvedScrimExitDelay = scrimExitDelay ?? (hasChildren ? 0.16 : 0);

  // Lock page scroll while open and keep locked until exit finishes (or prop/unmount disables it)
  useEffect(() => {
    if (open && portal && lockScroll) {
      if (!scrollLockedRef.current) {
        acquireBackdropScrollLock();
        scrollLockedRef.current = true;
      }
    } else if ((!portal || !lockScroll) && scrollLockedRef.current) {
      releaseBackdropScrollLock();
      scrollLockedRef.current = false;
    }
  }, [open, portal, lockScroll]);

  useEffect(() => {
    return () => {
      if (scrollLockedRef.current) {
        releaseBackdropScrollLock();
        scrollLockedRef.current = false;
      }
    };
  }, []);

  const handleExitComplete = () => {
    if (!open && scrollLockedRef.current) {
      releaseBackdropScrollLock();
      scrollLockedRef.current = false;
    }
  };

  // Block wheel and touch scroll directly on the scrim surface (covers both portal and contained modes)
  useEffect(() => {
    if (!open) return;
    const scrim = scrimRef.current;
    if (!scrim) return;

    const blockScroll = (e: Event) => {
      if (lockScroll || !portal) {
        e.preventDefault();
      }
      e.stopPropagation();
    };

    scrim.addEventListener('wheel', blockScroll, { passive: false });
    scrim.addEventListener('touchmove', blockScroll, { passive: false });
    return () => {
      scrim.removeEventListener('wheel', blockScroll);
      scrim.removeEventListener('touchmove', blockScroll);
    };
  }, [open, lockScroll, portal]);

  // Isolate keyboard focus & handle Escape key cleanly
  useEffect(() => {
    if (!open || !portal) return;

    const prevFocused = document.activeElement as HTMLElement | null;

    const rafId = window.requestAnimationFrame(() => {
      const root = containerRef.current;
      if (root && !root.contains(document.activeElement)) {
        root.focus({ preventScroll: true });
      }
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (closeOnEsc && onClose) {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }
        return;
      }

      if (e.key === 'Tab') {
        const root = containerRef.current;
        if (!root) return;
        const focusables = Array.from(
          root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);

        if (focusables.length === 0) {
          e.preventDefault();
          root.focus({ preventScroll: true });
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const current = document.activeElement as HTMLElement | null;

        if (!current || !root.contains(current)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus({ preventScroll: true });
          return;
        }

        if (e.shiftKey && (current === first || current === root)) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!e.shiftKey && current === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', handleKeyDown, true);
      if (prevFocused && prevFocused.isConnected) {
        prevFocused.focus({ preventScroll: true });
      }
    };
  }, [open, portal, closeOnEsc, onClose]);

  const content = (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {open && (
        <motion.div
          key="forma-backdrop-root"
          ref={containerRef}
          data-forma-backdrop="true"
          tabIndex={portal ? -1 : undefined}
          role={role}
          aria-modal={ariaModal}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 1, transition: { duration: resolvedScrimExitDelay + 0.16 } }}
          style={{ zIndex }}
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            portal ? 'fixed inset-0' : 'absolute inset-0',
            'pointer-events-auto flex overscroll-none outline-none',
            BACKDROP_ALIGN_CLASSES[align],
            className
          )}
        >
          {/* Dimmed Isolation Scrim — holds until foreground content exits completely, then fades out */}
          <motion.div
            ref={scrimRef}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
            }}
            exit={{
              opacity: 0,
              transition: {
                delay: resolvedScrimExitDelay,
                duration: 0.16,
                ease: [0.4, 0, 1, 1],
              },
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
            }}
            onMouseDown={(e) => {
              e.stopPropagation();
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (closeOnClick && onClose) {
                onClose();
              }
            }}
            className={cn(
              portal ? 'fixed inset-0 z-0' : 'absolute inset-0 z-0',
              'select-none touch-none',
              tone === 'tinted' && 'bg-[radial-gradient(circle_at_center,var(--forma-accent-soft)_0%,rgba(9,11,16,0.58)_100%)]',
              BACKDROP_TONE_CLASSES[tone],
              BACKDROP_BLUR_CLASSES[blur],
              closeOnClick && onClose ? 'cursor-pointer' : 'cursor-default',
              scrimClassName
            )}
          />
          {hasChildren &&
            (animateContent ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                  transition: { duration: 0.2, delay: 0.04, ease: [0.16, 1, 0.3, 1] },
                }}
                exit={{
                  opacity: 0,
                  scale: 0.96,
                  y: 6,
                  transition: { duration: 0.15, ease: [0.4, 0, 1, 1] },
                }}
                className="pointer-events-none relative z-10 flex w-full justify-center [&>*]:pointer-events-auto"
              >
                {children}
              </motion.div>
            ) : (
              children
            ))}
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (portal) {
    if (!isClient) return null;
    return createPortal(content, document.body);
  }

  return content;
}

/* -------------------------------------------------------------------------- */
/*                           FormaModal & FormaDrawer                         */
/* -------------------------------------------------------------------------- */

export function FormaModal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  closeOnBackdrop = true,
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  closeOnBackdrop?: boolean;
  loading?: boolean;
}) {
  const titleId = useId();

  return (
    <FormaBackdrop
      open={open}
      onClose={loading ? undefined : onClose}
      closeOnClick={closeOnBackdrop && !loading}
      closeOnEsc={!loading}
      lockScroll={true}
      portal={true}
      tone="dark"
      blur="sm"
      align="center"
      animateContent={false}
      scrimExitDelay={0.16}
      role="dialog"
      ariaModal={true}
      ariaLabelledBy={titleId}
    >
      <motion.div
        aria-busy={loading || undefined}
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
          transition: { duration: 0.2, delay: 0.04, ease: [0.16, 1, 0.3, 1] },
        }}
        exit={{
          opacity: 0,
          scale: 0.96,
          y: 6,
          transition: { duration: 0.15, ease: [0.4, 0, 1, 1] },
        }}
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-[var(--forma-radius-lg)] border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
      >
        {loading && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[2px] overflow-hidden"
          >
            <div className="forma-progress-indeterminate h-full w-1/3 bg-[var(--forma-accent)]" />
          </div>
        )}
        <div className="relative z-10 flex shrink-0 items-start justify-between gap-4 border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="min-w-0">
            <h3
              id={titleId}
              className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
            >
              {title}
            </h3>
            {description && (
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
            )}
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => !loading && onClose()}
            aria-label="关闭弹窗"
            className="shrink-0 rounded-[var(--forma-radius-sm)] p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin text-[var(--forma-accent)]" /> : <X className="h-4 w-4" />}
          </button>
        </div>

        <FormaScrollArea
          axis="y"
          className="min-h-0 flex-auto"
          viewportClassName={cn('px-6 py-5 transition-opacity duration-150', loading && 'pointer-events-none opacity-60')}
        >
          {children}
        </FormaScrollArea>

        {footer && (
          <div className="relative z-10 flex shrink-0 items-center justify-end gap-2.5 border-t border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
            {footer}
          </div>
        )}
      </motion.div>
    </FormaBackdrop>
  );
}

export function FormaDrawer({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  closeOnBackdrop = true,
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  closeOnBackdrop?: boolean;
  loading?: boolean;
}) {
  const titleId = useId();

  return (
    <FormaBackdrop
      open={open}
      onClose={loading ? undefined : onClose}
      closeOnClick={closeOnBackdrop && !loading}
      closeOnEsc={!loading}
      lockScroll={true}
      portal={true}
      tone="dark"
      blur="sm"
      align="end"
      animateContent={false}
      scrimExitDelay={0.2}
      role="dialog"
      ariaModal={true}
      ariaLabelledBy={titleId}
    >
      <motion.div
        aria-busy={loading || undefined}
        initial={{ x: '100%' }}
        animate={{
          x: 0,
          transition: { duration: 0.24, delay: 0.04, ease: [0.16, 1, 0.3, 1] },
        }}
        exit={{
          x: '100%',
          transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
        }}
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex h-full max-h-screen w-full max-w-md flex-col overflow-hidden border-l border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
      >
        {loading && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[2px] overflow-hidden"
          >
            <div className="forma-progress-indeterminate h-full w-1/3 bg-[var(--forma-accent)]" />
          </div>
        )}
        <div className="relative z-10 flex shrink-0 items-start justify-between gap-4 border-b border-zinc-200 bg-white px-6 py-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="min-w-0">
            <h3
              id={titleId}
              className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
            >
              {title}
            </h3>
            {description && (
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
            )}
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => !loading && onClose()}
            aria-label="关闭抽屉"
            className="shrink-0 rounded-[var(--forma-radius-sm)] p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin text-[var(--forma-accent)]" /> : <X className="h-4 w-4" />}
          </button>
        </div>

        <FormaScrollArea
          axis="y"
          className="min-h-0 flex-1"
          viewportClassName={cn('px-6 py-5 transition-opacity duration-150', loading && 'pointer-events-none opacity-60')}
        >
          {children}
        </FormaScrollArea>

        {footer && (
          <div className="relative z-10 flex shrink-0 items-center justify-end gap-2.5 border-t border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
            {footer}
          </div>
        )}
      </motion.div>
    </FormaBackdrop>
  );
}

/* -------------------------------------------------------------------------- */
/*                         FormaTooltip & FormaPopover                        */
/* -------------------------------------------------------------------------- */

export type FormaPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'right';

interface PlacementConfig {
  positionClass: string;
  arrowClass: string;
  motionOffset: { x: number; y: number };
}

const PLACEMENT_CONFIG: Record<FormaPlacement, PlacementConfig> = {
  top: {
    positionClass: 'bottom-full left-1/2 mb-2.5 -translate-x-1/2',
    arrowClass: 'top-full left-1/2 -mt-1 -translate-x-1/2 border-r border-b',
    motionOffset: { x: 0, y: 4 },
  },
  'top-start': {
    positionClass: 'bottom-full left-0 mb-2.5',
    arrowClass: 'top-full left-4 -mt-1 border-r border-b',
    motionOffset: { x: 0, y: 4 },
  },
  'top-end': {
    positionClass: 'bottom-full right-0 mb-2.5',
    arrowClass: 'top-full right-4 -mt-1 border-r border-b',
    motionOffset: { x: 0, y: 4 },
  },
  bottom: {
    positionClass: 'top-full left-1/2 mt-2.5 -translate-x-1/2',
    arrowClass: 'bottom-full left-1/2 -mb-1 -translate-x-1/2 border-t border-l',
    motionOffset: { x: 0, y: -4 },
  },
  'bottom-start': {
    positionClass: 'top-full left-0 mt-2.5',
    arrowClass: 'bottom-full left-4 -mb-1 border-t border-l',
    motionOffset: { x: 0, y: -4 },
  },
  'bottom-end': {
    positionClass: 'top-full right-0 mt-2.5',
    arrowClass: 'bottom-full right-4 -mb-1 border-t border-l',
    motionOffset: { x: 0, y: -4 },
  },
  left: {
    positionClass: 'right-full top-1/2 mr-2.5 -translate-y-1/2',
    arrowClass: 'left-full top-1/2 -ml-1 -translate-y-1/2 border-t border-r',
    motionOffset: { x: 4, y: 0 },
  },
  right: {
    positionClass: 'left-full top-1/2 ml-2.5 -translate-y-1/2',
    arrowClass: 'right-full top-1/2 -mr-1 -translate-y-1/2 border-b border-l',
    motionOffset: { x: -4, y: 0 },
  },
};

export function FormaTooltip({
  content,
  placement = 'top',
  arrow = true,
  interactive = false,
  closeDelay = 130,
  children,
}: {
  content: React.ReactNode;
  placement?: FormaPlacement;
  arrow?: boolean;
  /** Vuetify 3.8+ interactive: allow hovering/clicking/selecting inside tooltip content */
  interactive?: boolean;
  closeDelay?: number;
  children: React.ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const cfg = PLACEMENT_CONFIG[placement];

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => clearCloseTimer, []);

  const openTip = () => {
    clearCloseTimer();
    setVisible(true);
  };

  const scheduleClose = () => {
    clearCloseTimer();
    if (interactive) {
      closeTimerRef.current = window.setTimeout(() => setVisible(false), closeDelay);
    } else {
      setVisible(false);
    }
  };

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={openTip}
      onMouseLeave={scheduleClose}
      onFocus={openTip}
      onBlur={scheduleClose}
    >
      {children}
      <AnimatePresence>
        {visible && (
          <motion.span
            role="tooltip"
            onMouseEnter={interactive ? openTip : undefined}
            onMouseLeave={interactive ? scheduleClose : undefined}
            initial={{ opacity: 0, x: cfg.motionOffset.x, y: cfg.motionOffset.y }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: cfg.motionOffset.x * 0.5, y: cfg.motionOffset.y * 0.5 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'absolute z-50 whitespace-nowrap rounded-[var(--forma-radius-sm)] bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-white shadow-md dark:bg-zinc-100 dark:text-zinc-900',
              interactive ? 'pointer-events-auto select-text' : 'pointer-events-none',
              cfg.positionClass
            )}
          >
            {/* Invisible hover bridge so cursor can glide from trigger into interactive tooltip */}
            {interactive && (
              <span
                aria-hidden="true"
                className="absolute -inset-2.5 -z-10"
              />
            )}
            {content}
            {arrow && (
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute h-2 w-2 rotate-45 border-transparent bg-zinc-900 dark:bg-zinc-100',
                  cfg.arrowClass
                )}
              />
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

export function FormaPopover({
  trigger,
  title,
  placement = 'bottom-start',
  arrow = false,
  widthClassName = 'w-72',
  loading = false,
  disabled = false,
  children,
}: {
  trigger: React.ReactNode;
  title?: string;
  placement?: FormaPlacement;
  arrow?: boolean;
  widthClassName?: string;
  loading?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const cfg = PLACEMENT_CONFIG[placement];

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (!loading && ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (!loading && e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [loading]);

  return (
    <div ref={ref} aria-busy={loading || undefined} className="relative inline-flex">
      <div
        onClick={() => {
          if (!disabled && (!loading || open)) setOpen((p) => !p);
        }}
        className={cn(disabled && 'pointer-events-none opacity-60')}
      >
        {trigger}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{
              opacity: 0,
              x: cfg.motionOffset.x * 1.4,
              y: cfg.motionOffset.y * 1.4,
              scale: 0.98,
            }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              x: cfg.motionOffset.x * 0.8,
              y: cfg.motionOffset.y * 0.8,
              scale: 0.98,
            }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'absolute z-50 rounded-[var(--forma-radius-lg)] border border-zinc-200 bg-white p-4 shadow-lg dark:border-zinc-800 dark:bg-zinc-900',
              widthClassName,
              cfg.positionClass
            )}
          >
            {arrow && (
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute h-2.5 w-2.5 rotate-45 border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
                  cfg.arrowClass
                )}
              />
            )}
            {loading && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] overflow-hidden rounded-t-[var(--forma-radius-lg)]"
              >
                <div className="forma-progress-indeterminate h-full w-1/3 bg-[var(--forma-accent)]" />
              </div>
            )}
            {title && (
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {loading && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--forma-accent)]" />
                  )}
                  <span>{title}</span>
                </span>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => !loading && setOpen(false)}
                  aria-label="关闭气泡"
                  className="text-zinc-400 hover:text-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <div className={cn(loading && 'pointer-events-none opacity-60')}>{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 FormaAlert                                 */
/* -------------------------------------------------------------------------- */

export function FormaAlert({
  variant = 'info',
  title,
  description,
  action,
  loading = false,
}: {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title: string;
  description?: string;
  action?: React.ReactNode;
  loading?: boolean;
}) {
  const styles = {
    info: {
      box: 'border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/80',
      icon: 'text-[var(--forma-accent)]',
      Icon: Info,
    },
    success: {
      box: 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/70 dark:bg-emerald-950/30',
      icon: 'text-emerald-600 dark:text-emerald-400',
      Icon: CheckCircle2,
    },
    warning: {
      box: 'border-amber-200 bg-amber-50/70 dark:border-amber-900/70 dark:bg-amber-950/30',
      icon: 'text-amber-600 dark:text-amber-400',
      Icon: AlertTriangle,
    },
    error: {
      box: 'border-rose-200 bg-rose-50/70 dark:border-rose-900/70 dark:bg-rose-950/30',
      icon: 'text-rose-600 dark:text-rose-400',
      Icon: XCircle,
    },
  }[variant];

  const IconComp = styles.Icon;

  return (
    <div
      role="status"
      aria-busy={loading || undefined}
      className={cn(
        'flex items-start justify-between gap-4 rounded-[var(--forma-radius)] border p-4',
        styles.box
      )}
    >
      <div className="flex items-start gap-3">
        {loading ? (
          <Loader2
            className={cn('mt-0.5 h-4 w-4 shrink-0 animate-spin', styles.icon)}
            aria-hidden="true"
          />
        ) : (
          <IconComp className={cn('mt-0.5 h-4 w-4 shrink-0', styles.icon)} aria-hidden="true" />
        )}
        <div className="min-w-0">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{title}</p>
          {description && (
            <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {description}
            </p>
          )}
        </div>
      </div>
      {action && (
        <div className={cn('shrink-0', loading && 'pointer-events-none opacity-60')}>
          {action}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                      FormaAvatar / Progress / Skeleton                     */
/* -------------------------------------------------------------------------- */

export function FormaAvatar({
  src,
  alt,
  initials,
  size = 'md',
  loading = false,
}: {
  src?: StaticImageData | string;
  alt: string;
  initials: string;
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  const dims = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-xs',
    lg: 'h-12 w-12 text-sm',
  }[size];

  const pxSize = size === 'sm' ? 32 : size === 'md' ? 40 : 48;

  if (loading) {
    return (
      <span
        aria-busy="true"
        aria-label={`${alt} 加载中`}
        className={cn(
          'inline-flex shrink-0 animate-pulse rounded-full bg-zinc-200/85 dark:bg-zinc-800',
          dims
        )}
      />
    );
  }

  if (!src || failed) {
    return (
      <span
        aria-label={alt}
        className={cn(
          'inline-flex shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
          dims
        )}
      >
        {initials}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 overflow-hidden rounded-full border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800',
        dims
      )}
    >
      <Image
        src={src}
        alt={alt}
        width={pxSize}
        height={pxSize}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </span>
  );
}

export function FormaProgress({
  value,
  label,
  showValue = true,
  loading = false,
}: {
  value: number;
  label?: string;
  showValue?: boolean;
  loading?: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div aria-busy={loading || undefined} className="w-full">
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
          {showValue && (
            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-zinc-600 dark:text-zinc-400">
              {loading && (
                <Loader2 className="h-3 w-3 animate-spin text-[var(--forma-accent)]" />
              )}
              <span>{loading ? '同步中...' : `${clamped}%`}</span>
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={loading ? undefined : clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
      >
        {loading ? (
          <div className="forma-progress-indeterminate h-full w-1/2 rounded-full bg-[var(--forma-accent)]" />
        ) : (
          <div
            className="h-full rounded-full bg-[var(--forma-accent)] transition-[width] duration-200 ease-out"
            style={{ width: `${clamped}%` }}
          />
        )}
      </div>
    </div>
  );
}

export function FormaSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-[var(--forma-radius-sm)] bg-zinc-200/80 dark:bg-zinc-800',
        className
      )}
    />
  );
}
