'use client';

import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Loader2, Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RippleLayer, useRipple } from './ripple';
import { FormaAutoHeight } from './reveal';

export type FormaTagColor =
  | 'default'
  | 'accent'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'violet'
  | 'sky';

export type FormaTagVariant = 'soft' | 'outline' | 'solid' | 'dot';
export type FormaTagSize = 'sm' | 'md' | 'lg';
export type FormaTagRadius = 'default' | 'full';

const TAG_SOFT_CLASSES: Record<FormaTagColor, string> = {
  default:
    'bg-zinc-100/90 text-zinc-700 border-zinc-200/90 dark:bg-zinc-800/85 dark:text-zinc-200 dark:border-zinc-700/80',
  accent:
    'bg-[var(--forma-accent-soft)] text-[var(--forma-accent)] border-[var(--forma-accent)]/25',
  emerald:
    'bg-emerald-50 text-emerald-700 border-emerald-200/90 dark:bg-emerald-950/45 dark:text-emerald-300 dark:border-emerald-800/70',
  amber:
    'bg-amber-50 text-amber-800 border-amber-200/90 dark:bg-amber-950/45 dark:text-amber-300 dark:border-amber-800/70',
  rose:
    'bg-rose-50 text-rose-700 border-rose-200/90 dark:bg-rose-950/45 dark:text-rose-300 dark:border-rose-800/70',
  violet:
    'bg-violet-50 text-violet-700 border-violet-200/90 dark:bg-violet-950/45 dark:text-violet-300 dark:border-violet-800/70',
  sky:
    'bg-sky-50 text-sky-700 border-sky-200/90 dark:bg-sky-950/45 dark:text-sky-300 dark:border-sky-800/70',
};

const TAG_OUTLINE_CLASSES: Record<FormaTagColor, string> = {
  default:
    'bg-white/85 text-zinc-700 border-zinc-200 dark:bg-zinc-900/80 dark:text-zinc-200 dark:border-zinc-700',
  accent:
    'bg-white/85 text-[var(--forma-accent)] border-[var(--forma-accent)]/55 dark:bg-zinc-900/80 dark:border-[var(--forma-accent)]/60',
  emerald:
    'bg-white/85 text-emerald-700 border-emerald-500/50 dark:bg-zinc-900/80 dark:text-emerald-400 dark:border-emerald-500/50',
  amber:
    'bg-white/85 text-amber-700 border-amber-500/55 dark:bg-zinc-900/80 dark:text-amber-400 dark:border-amber-500/50',
  rose:
    'bg-white/85 text-rose-700 border-rose-500/50 dark:bg-zinc-900/80 dark:text-rose-400 dark:border-rose-500/50',
  violet:
    'bg-white/85 text-violet-700 border-violet-500/50 dark:bg-zinc-900/80 dark:text-violet-400 dark:border-violet-500/50',
  sky:
    'bg-white/85 text-sky-700 border-sky-500/50 dark:bg-zinc-900/80 dark:text-sky-400 dark:border-sky-500/50',
};

const TAG_SOLID_CLASSES: Record<FormaTagColor, string> = {
  default: 'bg-zinc-900 text-white border-transparent dark:bg-zinc-100 dark:text-zinc-900',
  accent: 'bg-[var(--forma-accent)] text-white border-transparent',
  emerald: 'bg-emerald-600 text-white border-transparent dark:bg-emerald-500',
  amber: 'bg-amber-500 text-zinc-950 border-transparent',
  rose: 'bg-rose-600 text-white border-transparent dark:bg-rose-500',
  violet: 'bg-violet-600 text-white border-transparent dark:bg-violet-500',
  sky: 'bg-sky-600 text-white border-transparent dark:bg-sky-500',
};

const TAG_DOT_COLORS: Record<FormaTagColor, string> = {
  default: 'bg-zinc-400 dark:bg-zinc-500',
  accent: 'bg-[var(--forma-accent)]',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  violet: 'bg-violet-500',
  sky: 'bg-sky-500',
};

const TAG_SIZE_CLASSES: Record<FormaTagSize, string> = {
  sm: 'h-5.5 px-2 text-[11px] gap-1',
  md: 'h-6.5 px-2.5 text-xs gap-1.5',
  lg: 'h-7.5 px-3 text-xs gap-1.5',
};

/* -------------------------------------------------------------------------- */
/*                                  FormaTag                                  */
/* -------------------------------------------------------------------------- */

export interface FormaTagProps {
  children: React.ReactNode;
  variant?: FormaTagVariant;
  color?: FormaTagColor;
  size?: FormaTagSize;
  radius?: FormaTagRadius;
  bordered?: boolean;
  icon?: React.ReactNode;
  pulse?: boolean;
  closable?: boolean;
  onClose?: () => void;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

export function FormaTag({
  children,
  variant = 'soft',
  color = 'default',
  size = 'md',
  radius = 'default',
  bordered = true,
  icon,
  pulse = false,
  closable = false,
  onClose,
  loading = false,
  disabled = false,
  className,
}: FormaTagProps) {
  const isLocked = disabled || loading;

  const variantClass =
    variant === 'solid'
      ? TAG_SOLID_CLASSES[color]
      : variant === 'outline'
        ? TAG_OUTLINE_CLASSES[color]
        : variant === 'dot'
          ? 'bg-white/90 text-zinc-700 border-zinc-200 dark:bg-zinc-900/90 dark:text-zinc-200 dark:border-zinc-800'
          : TAG_SOFT_CLASSES[color];

  return (
    <span
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex shrink-0 items-center font-medium whitespace-nowrap select-none transition-colors duration-150',
        bordered ? 'border' : 'border border-transparent',
        radius === 'full' ? 'rounded-full' : 'rounded-[var(--forma-radius-sm)]',
        TAG_SIZE_CLASSES[size],
        variantClass,
        isLocked && 'opacity-60',
        className
      )}
    >
      {loading ? (
        <Loader2 className="h-3 w-3 shrink-0 animate-spin" aria-hidden="true" />
      ) : variant === 'dot' ? (
        <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
          {pulse && (
            <span
              className={cn(
                'absolute inline-flex h-full w-full animate-ping rounded-full opacity-60',
                TAG_DOT_COLORS[color]
              )}
            />
          )}
          <span className={cn('relative inline-flex h-1.5 w-1.5 rounded-full', TAG_DOT_COLORS[color])} />
        </span>
      ) : (
        icon && <span className="shrink-0 opacity-85">{icon}</span>
      )}

      <span>{children}</span>

      {closable && (
        <button
          type="button"
          disabled={isLocked}
          aria-label="移除标签"
          onClick={(e) => {
            e.stopPropagation();
            if (!isLocked) onClose?.();
          }}
          className={cn(
            '-mr-0.5 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full opacity-65 transition-all hover:opacity-100 focus-visible:outline-2 focus-visible:outline-[var(--forma-accent)]',
            variant === 'solid'
              ? 'hover:bg-white/20'
              : 'hover:bg-zinc-900/10 dark:hover:bg-white/15',
            isLocked ? 'cursor-not-allowed' : 'cursor-pointer'
          )}
        >
          <X className="h-2.5 w-2.5" aria-hidden="true" />
        </button>
      )}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  FormaChip                                 */
/* -------------------------------------------------------------------------- */

export interface FormaChipProps {
  children: React.ReactNode;
  selected?: boolean;
  onClick?: () => void;
  avatar?: React.ReactNode;
  icon?: React.ReactNode;
  count?: number | string;
  removable?: boolean;
  onRemove?: () => void;
  variant?: 'outline' | 'soft';
  size?: 'sm' | 'md';
  radius?: FormaTagRadius;
  hideSelectedCheck?: boolean;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

export function FormaChip({
  children,
  selected = false,
  onClick,
  avatar,
  icon,
  count,
  removable = false,
  onRemove,
  variant = 'outline',
  size = 'md',
  radius = 'full',
  hideSelectedCheck = false,
  loading = false,
  disabled = false,
  className,
}: FormaChipProps) {
  const { ripples, triggerRipple } = useRipple();
  const isLocked = disabled || loading;
  const isInteractive = Boolean(onClick) && !isLocked;

  const sizeClass =
    size === 'sm'
      ? cn('h-7 text-xs gap-1.5', avatar ? 'pl-1 pr-2.5' : 'px-2.5')
      : cn('h-8 text-xs gap-1.5', avatar ? 'pl-1.5 pr-3' : 'px-3');

  const baseTone = selected
    ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
    : variant === 'soft'
      ? 'border-transparent bg-zinc-100/90 text-zinc-700 hover:bg-zinc-200/75 dark:bg-zinc-800/85 dark:text-zinc-200 dark:hover:bg-zinc-800'
      : 'border-zinc-200 bg-white/90 text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100';

  const content = (
    <>
      {isInteractive && <RippleLayer ripples={ripples} tone="accent" />}
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {loading ? (
          <Loader2
            className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--forma-accent)]"
            aria-hidden="true"
          />
        ) : avatar ? (
          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-200 text-[10px] font-semibold text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
            {avatar}
          </span>
        ) : selected && !hideSelectedCheck ? (
          <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />
        ) : (
          icon && <span className="shrink-0 opacity-85">{icon}</span>
        )}
        <span>{children}</span>
        {count !== undefined && (
          <span
            className={cn(
              'font-mono text-[11px] tabular-nums',
              selected ? 'text-[var(--forma-accent)]' : 'text-zinc-400 dark:text-zinc-500'
            )}
          >
            {count}
          </span>
        )}
      </span>
      {removable && (
        <span
          role="button"
          tabIndex={isLocked ? -1 : 0}
          aria-label="移除芯片"
          onClick={(e) => {
            e.stopPropagation();
            if (!isLocked) onRemove?.();
          }}
          onKeyDown={(e) => {
            if (isLocked) return;
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              onRemove?.();
            }
          }}
          className={cn(
            'relative z-10 -mr-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full opacity-65 transition-all hover:bg-zinc-900/10 hover:opacity-100 dark:hover:bg-white/15',
            isLocked ? 'pointer-events-none' : 'cursor-pointer'
          )}
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </span>
      )}
    </>
  );

  const sharedClass = cn(
    'relative overflow-hidden inline-flex shrink-0 items-center font-medium whitespace-nowrap select-none border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
    radius === 'full' ? 'rounded-full' : 'rounded-[var(--forma-radius-sm)]',
    sizeClass,
    baseTone,
    isLocked ? 'cursor-not-allowed opacity-55' : onClick ? 'cursor-pointer' : 'cursor-default',
    className
  );

  if (onClick) {
    return (
      <button
        type="button"
        disabled={isLocked}
        aria-pressed={selected}
        aria-busy={loading || undefined}
        onPointerDown={(e) => {
          if (isInteractive) triggerRipple(e, 'accent');
        }}
        onClick={() => {
          if (isInteractive) onClick();
        }}
        className={sharedClass}
      >
        {content}
      </button>
    );
  }

  return (
    <span aria-busy={loading || undefined} className={sharedClass}>
      {content}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                                FormaTagGroup                               */
/* -------------------------------------------------------------------------- */

export interface FormaTagGroupItem {
  id: string;
  label: string;
  color?: FormaTagColor;
  icon?: React.ReactNode;
}

export function FormaTagGroup({
  items,
  variant = 'soft',
  size = 'md',
  radius = 'default',
  closable = false,
  onRemove,
  addable = false,
  onAdd,
  addPlaceholder = '输入新标签...',
  maxVisible,
  loading = false,
  className,
}: {
  items: FormaTagGroupItem[];
  variant?: FormaTagVariant;
  size?: FormaTagSize;
  radius?: FormaTagRadius;
  closable?: boolean;
  onRemove?: (id: string) => void;
  addable?: boolean;
  onAdd?: (label: string) => void;
  addPlaceholder?: string;
  maxVisible?: number;
  loading?: boolean;
  className?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const shouldSlice =
    !expanded && maxVisible !== undefined && maxVisible > 0 && items.length > maxVisible;
  const visibleItems = shouldSlice ? items.slice(0, maxVisible) : items;
  const hiddenCount = shouldSlice ? items.length - maxVisible : 0;

  const commitAdd = () => {
    const cleaned = draft.trim();
    if (cleaned) onAdd?.(cleaned);
    setDraft('');
    setAdding(false);
  };

  return (
    <FormaAutoHeight duration={0.2} className={className}>
      <div className="flex flex-wrap items-center gap-2">
        <AnimatePresence initial={false} mode="popLayout">
          {visibleItems.map((tag) => (
            <motion.div
              layout
              key={tag.id}
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.82 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <FormaTag
                variant={variant}
                color={tag.color ?? 'default'}
                size={size}
                radius={radius}
                icon={tag.icon}
                closable={closable}
                loading={loading}
                onClose={() => onRemove?.(tag.id)}
              >
                {tag.label}
              </FormaTag>
            </motion.div>
          ))}
        </AnimatePresence>

        {hiddenCount > 0 && (
          <button
            type="button"
            disabled={loading}
            onClick={() => setExpanded(true)}
            className="inline-flex h-6.5 items-center rounded-[var(--forma-radius-sm)] border border-dashed border-zinc-300 px-2 font-mono text-[11px] font-medium tabular-nums text-zinc-500 transition-colors hover:border-[var(--forma-accent)] hover:text-[var(--forma-accent)] dark:border-zinc-700 dark:text-zinc-400 cursor-pointer"
          >
            +{hiddenCount} 更多
          </button>
        )}

        {expanded && maxVisible !== undefined && items.length > maxVisible && (
          <button
            type="button"
            disabled={loading}
            onClick={() => setExpanded(false)}
            className="inline-flex h-6.5 items-center rounded-[var(--forma-radius-sm)] px-1.5 text-[11px] font-medium text-zinc-400 transition-colors hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
          >
            收起
          </button>
        )}

        {addable && (
          adding ? (
            <input
              ref={inputRef}
              autoFocus
              type="text"
              value={draft}
              disabled={loading}
              placeholder={addPlaceholder}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitAdd}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitAdd();
                } else if (e.key === 'Escape') {
                  setDraft('');
                  setAdding(false);
                }
              }}
              className={cn(
                'h-6.5 w-28 border border-[var(--forma-accent)] bg-white px-2 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[var(--forma-accent-ring)] dark:bg-zinc-900 dark:text-zinc-100',
                radius === 'full' ? 'rounded-full' : 'rounded-[var(--forma-radius-sm)]'
              )}
            />
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setAdding(true);
                window.setTimeout(() => inputRef.current?.focus(), 0);
              }}
              className={cn(
                'inline-flex h-6.5 items-center gap-1 border border-dashed border-zinc-300 px-2 text-xs font-medium text-zinc-500 transition-colors hover:border-[var(--forma-accent)] hover:text-[var(--forma-accent)] disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-400 cursor-pointer',
                radius === 'full' ? 'rounded-full' : 'rounded-[var(--forma-radius-sm)]'
              )}
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>新增标签</span>
            </button>
          )
        )}
      </div>
    </FormaAutoHeight>
  );
}
