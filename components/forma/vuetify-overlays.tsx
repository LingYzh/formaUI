'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronRight, Loader2, Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FormaBackdrop } from './ui';
import { FormaScrollArea } from './scroll-area';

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
/*                         FormaMenu & FormaContextMenu                       */
/* -------------------------------------------------------------------------- */

export type FormaMenuEntry =
  | { type: 'divider'; id: string }
  | { type: 'label'; id: string; label: string }
  | {
      type?: 'item';
      id: string;
      label: string;
      icon?: React.ReactNode;
      shortcut?: string;
      danger?: boolean;
      disabled?: boolean;
      checked?: boolean;
      onSelect?: () => void;
      children?: FormaMenuEntry[];
    };

function MenuListSurface({
  items,
  onClose,
  className,
}: {
  items: FormaMenuEntry[];
  onClose: () => void;
  className?: string;
}) {
  const actionableIndices = items
    .map((item, idx) =>
      item.type !== 'divider' && item.type !== 'label' && !item.disabled ? idx : -1
    )
    .filter((i) => i >= 0);

  const [focusIdx, setFocusIdx] = useState<number>(actionableIndices[0] ?? -1);
  const [openSubId, setOpenSubId] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (actionableIndices.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const curPos = actionableIndices.indexOf(focusIdx);
        const nextPos = (curPos + 1) % actionableIndices.length;
        setFocusIdx(actionableIndices[nextPos]);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const curPos = actionableIndices.indexOf(focusIdx);
        const nextPos = (curPos - 1 + actionableIndices.length) % actionableIndices.length;
        setFocusIdx(actionableIndices[nextPos]);
      } else if (e.key === 'Enter' && focusIdx >= 0) {
        const entry = items[focusIdx];
        if (entry && entry.type !== 'divider' && entry.type !== 'label' && !entry.disabled) {
          e.preventDefault();
          if (entry.children?.length) {
            setOpenSubId(entry.id);
          } else {
            entry.onSelect?.();
            onClose();
          }
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [actionableIndices, focusIdx, items, onClose]);

  return (
    <div
      role="menu"
      className={cn(
        'min-w-[210px] rounded-[var(--forma-radius)] border border-zinc-200/90 bg-white/95 p-1 shadow-xl backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95',
        className
      )}
    >
      {items.map((entry, idx) => {
        if (entry.type === 'divider') {
          return (
            <div
              key={entry.id}
              role="separator"
              className="my-1 h-px bg-zinc-200/80 dark:bg-zinc-800"
            />
          );
        }
        if (entry.type === 'label') {
          return (
            <div
              key={entry.id}
              className="px-2.5 pt-2 pb-1 text-[11px] font-medium text-zinc-400 dark:text-zinc-500"
            >
              {entry.label}
            </div>
          );
        }

        const hasSub = Boolean(entry.children && entry.children.length > 0);
        const isFocused = idx === focusIdx;

        return (
          <div
            key={entry.id}
            className="relative"
            onMouseEnter={() => {
              if (!entry.disabled) setFocusIdx(idx);
              setOpenSubId(hasSub ? entry.id : null);
            }}
          >
            <button
              type="button"
              role="menuitem"
              disabled={entry.disabled}
              onClick={() => {
                if (entry.disabled) return;
                if (hasSub) {
                  setOpenSubId((prev) => (prev === entry.id ? null : entry.id));
                  return;
                }
                entry.onSelect?.();
                onClose();
              }}
              className={cn(
                'flex w-full items-center justify-between gap-3 rounded-[var(--forma-radius-sm)] px-2.5 py-2 text-left text-xs transition-colors',
                entry.disabled
                  ? 'cursor-not-allowed opacity-45'
                  : 'cursor-pointer',
                entry.danger
                  ? isFocused
                    ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
                    : 'text-rose-600 dark:text-rose-400'
                  : isFocused
                    ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-700 dark:text-zinc-300'
              )}
            >
              <span className="inline-flex min-w-0 items-center gap-2">
                {entry.checked !== undefined ? (
                  <span className="inline-flex h-3.5 w-3.5 items-center justify-center">
                    {entry.checked && (
                      <Check className="h-3.5 w-3.5 text-[var(--forma-accent)]" />
                    )}
                  </span>
                ) : (
                  entry.icon && (
                    <span className="shrink-0 opacity-80" aria-hidden="true">
                      {entry.icon}
                    </span>
                  )
                )}
                <span className="truncate">{entry.label}</span>
              </span>

              <span className="inline-flex shrink-0 items-center gap-1.5">
                {entry.shortcut && (
                  <kbd className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                    {entry.shortcut}
                  </kbd>
                )}
                {hasSub && <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />}
              </span>
            </button>

            <AnimatePresence>
              {hasSub && openSubId === entry.id && entry.children && (
                <motion.div
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -4 }}
                  transition={{ duration: 0.12 }}
                  className="absolute top-0 left-full z-50 pl-1.5"
                >
                  <MenuListSurface items={entry.children} onClose={onClose} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export interface FormaMenuProps {
  trigger: React.ReactNode;
  items: FormaMenuEntry[];
  align?: 'start' | 'end';
  /** Vuetify VMenu openOnHover: reveal menu on pointer hover as well as click */
  openOnHover?: boolean;
  loading?: boolean;
  className?: string;
}

export function FormaMenu({
  trigger,
  items,
  align = 'start',
  openOnHover = false,
  loading = false,
  className,
}: FormaMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  useEffect(() => clearHoverTimer, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => {
        if (!openOnHover || loading) return;
        clearHoverTimer();
        setOpen(true);
      }}
      onMouseLeave={() => {
        if (!openOnHover) return;
        clearHoverTimer();
        hoverTimerRef.current = window.setTimeout(() => setOpen(false), 150);
      }}
      className={cn('relative inline-flex', className)}
    >
      <div
        onClick={() => {
          if (!loading) setOpen((prev) => !prev);
        }}
        className={cn(loading && 'pointer-events-none opacity-60')}
      >
        {trigger}
      </div>

      <AnimatePresence>
        {open && !loading && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.96 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'absolute top-full z-50 mt-1.5',
              align === 'end' ? 'right-0' : 'left-0'
            )}
          >
            <MenuListSurface items={items} onClose={() => setOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FormaContextMenu({
  items,
  children,
  disabled = false,
  className,
}: {
  items: FormaMenuEntry[];
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const isClient = useIsClient();
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pos) return;
    const close = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setPos(null);
    };
    const closeOnScroll = () => setPos(null);
    document.addEventListener('mousedown', close);
    window.addEventListener('scroll', closeOnScroll, true);
    return () => {
      document.removeEventListener('mousedown', close);
      window.removeEventListener('scroll', closeOnScroll, true);
    };
  }, [pos]);

  return (
    <div
      onContextMenu={(e) => {
        if (disabled) return;
        e.preventDefault();
        const menuW = 228;
        const menuH = 260;
        const x = Math.min(e.clientX, window.innerWidth - menuW - 12);
        const y = Math.min(e.clientY, window.innerHeight - menuH - 12);
        setPos({ x: Math.max(12, x), y: Math.max(12, y) });
      }}
      className={className}
    >
      {children}

      {isClient &&
        createPortal(
          <AnimatePresence>
            {pos && (
              <motion.div
                ref={menuRef}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.12 }}
                style={{ left: pos.x, top: pos.y }}
                className="fixed z-[90]"
              >
                <MenuListSurface items={items} onClose={() => setPos(null)} />
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              FormaBottomSheet                              */
/* -------------------------------------------------------------------------- */

export interface FormaBottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  inset?: boolean;
  loading?: boolean;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function FormaBottomSheet({
  open,
  onClose,
  title,
  description,
  inset = false,
  loading = false,
  footer,
  children,
}: FormaBottomSheetProps) {
  return (
    <FormaBackdrop
      open={open}
      onClose={loading ? undefined : onClose}
      closeOnEsc={!loading}
      closeOnClick={!loading}
      blur="sm"
      animateContent={false}
      scrimExitDelay={0.18}
      className="items-end justify-center p-0 sm:p-4"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-busy={loading || undefined}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 360, damping: 34 }}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'relative z-10 flex max-h-[82vh] w-full flex-col overflow-hidden border border-zinc-200/90 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900',
          inset
            ? 'max-w-2xl rounded-t-[var(--forma-radius-lg)] sm:rounded-[var(--forma-radius-lg)]'
            : 'rounded-t-[var(--forma-radius-lg)] border-b-0'
        )}
      >
        {/* Drag Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <span className="h-1 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700" aria-hidden="true" />
        </div>

        {(title || description) && (
          <div className="flex items-start justify-between gap-4 border-b border-zinc-200/80 px-6 py-3.5 dark:border-zinc-800">
            <div>
              {title && (
                <h3 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  {title}
                </h3>
              )}
              {description && (
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
              )}
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              aria-label="关闭底部面板"
              className="rounded-[var(--forma-radius-sm)] p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-45 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <FormaScrollArea axis="y" size="sm" viewportClassName="max-h-[56vh] px-6 py-4">
          {children}
        </FormaScrollArea>

        {footer && (
          <div className="flex items-center justify-end gap-2.5 border-t border-zinc-200/80 px-6 py-3.5 dark:border-zinc-800">
            {footer}
          </div>
        )}
      </motion.div>
    </FormaBackdrop>
  );
}

/* -------------------------------------------------------------------------- */
/*                               FormaSpeedDial                               */
/* -------------------------------------------------------------------------- */

export interface SpeedDialAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  tone?: 'default' | 'accent' | 'danger';
}

export interface FormaSpeedDialProps {
  actions: SpeedDialAction[];
  direction?: 'up' | 'down' | 'left' | 'right';
  triggerLabel?: string;
  loading?: boolean;
  className?: string;
}

export function FormaSpeedDial({
  actions,
  direction = 'up',
  triggerLabel = '快捷操作',
  loading = false,
  className,
}: FormaSpeedDialProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const listPosClass =
    direction === 'up'
      ? 'bottom-full mb-3 left-1/2 -translate-x-1/2 flex-col-reverse items-center'
      : direction === 'down'
        ? 'top-full mt-3 left-1/2 -translate-x-1/2 flex-col items-center'
        : direction === 'left'
          ? 'right-full mr-3 top-1/2 -translate-y-1/2 flex-row-reverse items-center'
          : 'left-full ml-3 top-1/2 -translate-y-1/2 flex-row items-center';

  return (
    <div ref={rootRef} className={cn('relative inline-flex', className)}>
      <button
        type="button"
        disabled={loading}
        aria-expanded={open}
        aria-label={triggerLabel}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--forma-accent)] text-white shadow-lg transition-all duration-150 hover:bg-[var(--forma-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)] disabled:opacity-60 cursor-pointer'
        )}
      >
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <motion.span
            animate={{ rotate: open ? 45 : 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className="inline-flex"
          >
            <Plus className="h-5 w-5" />
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {open && !loading && (
          <div className={cn('absolute z-40 flex gap-2.5', listPosClass)}>
            {actions.map((action, idx) => (
              <motion.div
                key={action.id}
                initial={{
                  opacity: 0,
                  scale: 0.65,
                  y: direction === 'up' ? 10 : direction === 'down' ? -10 : 0,
                  x: direction === 'left' ? 10 : direction === 'right' ? -10 : 0,
                }}
                animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{
                  type: 'spring',
                  stiffness: 460,
                  damping: 26,
                  delay: idx * 0.035,
                }}
                className="group relative flex items-center"
              >
                <button
                  type="button"
                  onClick={() => {
                    action.onClick();
                    setOpen(false);
                  }}
                  aria-label={action.label}
                  className={cn(
                    'inline-flex h-10 w-10 items-center justify-center rounded-full border shadow-md transition-transform hover:scale-105 cursor-pointer',
                    action.tone === 'danger'
                      ? 'border-rose-200 bg-white text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:bg-zinc-900 dark:text-rose-400'
                      : action.tone === 'accent'
                        ? 'border-[var(--forma-accent)]/40 bg-white text-[var(--forma-accent)] hover:bg-[var(--forma-accent-soft)] dark:bg-zinc-900'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'
                  )}
                >
                  {action.icon}
                </button>
                <span
                  className={cn(
                    'pointer-events-none absolute whitespace-nowrap rounded-[var(--forma-radius-sm)] bg-zinc-900 px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 dark:bg-zinc-100 dark:text-zinc-900',
                    direction === 'up' || direction === 'down'
                      ? 'right-full mr-2'
                      : 'bottom-full mb-2 left-1/2 -translate-x-1/2'
                  )}
                >
                  {action.label}
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
