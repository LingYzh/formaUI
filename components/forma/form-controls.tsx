'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Loader2,
  Minus,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { RippleLayer, useRipple } from './ripple';
import { FormaScrollArea } from './scroll-area';
import {
  FormaAutoHeight,
  FormaFieldFeedback,
  FormaHorizontalCollapse,
  FormaPresenceCollapse,
} from './reveal';
import {
  FormaColorPicker,
  FormaTimePicker,
  TimeColumnSelector,
  getCurrentTimeString,
} from './pickers';

export { FormaTimePicker, FormaColorPicker };

/* -------------------------------------------------------------------------- */
/*                               Shared Helpers                               */
/* -------------------------------------------------------------------------- */

const FieldFeedback = FormaFieldFeedback;

function useClickOutside(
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

/* -------------------------------------------------------------------------- */
/*                              FormaMultiSelect                              */
/* -------------------------------------------------------------------------- */

export interface MultiSelectOption {
  value: string;
  label: string;
  meta?: string;
  disabled?: boolean;
}

export function FormaMultiSelect({
  label,
  required,
  value,
  onChange,
  onBlur,
  options,
  placeholder = '请选择一项或多项...',
  maxSelected,
  searchable = true,
  disabled = false,
  loading = false,
  errorText,
  helperText,
  className,
}: {
  label?: string;
  required?: boolean;
  value: string[];
  onChange: (next: string[]) => void;
  onBlur?: () => void;
  options: MultiSelectOption[];
  placeholder?: string;
  maxSelected?: number;
  searchable?: boolean;
  disabled?: boolean;
  loading?: boolean;
  errorText?: string;
  helperText?: string;
  className?: string;
}) {
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const isLocked = disabled || loading;
  const isOpen = open && !isLocked;

  const closeAndBlur = () => {
    if (open) {
      setOpen(false);
      setQuery('');
      onBlur?.();
    }
  };

  useClickOutside(containerRef, isOpen, closeAndBlur);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.meta?.toLowerCase().includes(q)
    );
  }, [options, query]);

  const selectedOptions = useMemo(
    () =>
      value
        .map((val) => options.find((o) => o.value === val))
        .filter((o): o is MultiSelectOption => Boolean(o)),
    [options, value]
  );

  const toggleOption = (optValue: string) => {
    if (value.includes(optValue)) {
      onChange(value.filter((v) => v !== optValue));
    } else {
      if (maxSelected && value.length >= maxSelected) return;
      onChange([...value, optValue]);
    }
  };

  const atLimit = Boolean(maxSelected && value.length >= maxSelected);

  return (
    <div ref={containerRef} className={cn('relative flex flex-col gap-1.5', className)}>
      {label && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {label}
            {required && <span className="ml-0.5 text-red-500">*</span>}
          </span>
          {maxSelected && (
            <span className="font-mono text-[11px] tabular-nums text-zinc-400">
              {value.length} / {maxSelected}
            </span>
          )}
        </div>
      )}

      <div
        role="combobox"
        aria-controls={listboxId}
        aria-expanded={isOpen}
        aria-disabled={isLocked || undefined}
        aria-busy={loading || undefined}
        aria-haspopup="listbox"
        tabIndex={isLocked ? -1 : 0}
        onClick={() => {
          if (!isLocked) setOpen((prev) => !prev);
        }}
        onKeyDown={(e) => {
          if (isLocked) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen((prev) => !prev);
          } else if (e.key === 'Backspace' && value.length > 0 && !isOpen) {
            onChange(value.slice(0, -1));
          }
        }}
        className={cn(
          'flex min-h-10 w-full items-center justify-between gap-2 rounded-[var(--forma-radius)] border bg-white px-2.5 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)] dark:bg-zinc-900',
          isLocked
            ? 'cursor-not-allowed bg-zinc-50 opacity-75 dark:bg-zinc-900/60'
            : 'cursor-pointer',
          errorText
            ? 'border-red-500 dark:border-red-500/80'
            : isOpen
              ? 'border-[var(--forma-accent)] ring-2 ring-[var(--forma-accent-ring)]'
              : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600'
        )}
      >
        <FormaAutoHeight duration={0.2} className="min-w-0 flex-1">
          <FormaScrollArea
            axis="y"
            size="sm"
            peekOnMount={false}
            className="min-w-0 w-full"
            viewportClassName="max-h-24"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {selectedOptions.length === 0 ? (
                <span className="px-0.5 text-zinc-400 dark:text-zinc-500">{placeholder}</span>
              ) : (
                <AnimatePresence initial={false} mode="popLayout">
                  {selectedOptions.map((opt) => (
                    <motion.span
                      layout
                      key={opt.value}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      className="inline-flex items-center gap-1 rounded-[var(--forma-radius-sm)] border border-zinc-200 bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                    >
                      <span className="max-w-[140px] truncate">{opt.label}</span>
                      <button
                        type="button"
                        disabled={isLocked}
                        aria-label={`移除 ${opt.label}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isLocked) onChange(value.filter((v) => v !== opt.value));
                        }}
                        className="text-zinc-400 transition-colors hover:text-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-zinc-100 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </motion.span>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </FormaScrollArea>
        </FormaAutoHeight>

        <div className="flex shrink-0 items-center gap-1">
          <AnimatePresence>
            {value.length > 0 && !isLocked && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.75 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.75 }}
                transition={{ duration: 0.14 }}
                aria-label="清空全部已选项"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange([]);
                }}
                className="rounded p-0.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </motion.button>
            )}
          </AnimatePresence>
          {loading ? (
            <Loader2
              className="h-4 w-4 animate-spin text-[var(--forma-accent)]"
              aria-hidden="true"
            />
          ) : (
            <ChevronDown
              className={cn(
                'h-4 w-4 text-zinc-400 transition-transform duration-150',
                isOpen && 'rotate-180'
              )}
            />
          )}
        </div>
      </div>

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
                <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="搜索标签项..."
                  className="w-full bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
                />
              </div>
            )}

            <FormaScrollArea axis="y" size="sm" viewportClassName="max-h-52">
              <ul id={listboxId} role="listbox" aria-multiselectable="true" className="p-1">
                {filtered.length === 0 ? (
                  <li className="px-3 py-4 text-center text-xs text-zinc-500">未找到匹配选项</li>
                ) : (
                  filtered.map((opt) => {
                    const checked = value.includes(opt.value);
                    const disabled = Boolean(opt.disabled || (!checked && atLimit));
                    return (
                      <li key={opt.value} role="option" aria-selected={checked}>
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => toggleOption(opt.value)}
                          className={cn(
                            'flex w-full items-center justify-between gap-2.5 rounded-[var(--forma-radius-sm)] px-2.5 py-2 text-left text-xs transition-colors',
                            disabled
                              ? 'opacity-45 cursor-not-allowed'
                              : checked
                                ? 'bg-[var(--forma-accent-soft)] font-medium text-[var(--forma-accent)] cursor-pointer'
                                : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer'
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={cn(
                                'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors',
                                checked
                                  ? 'border-transparent bg-[var(--forma-accent)] text-white'
                                  : 'border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-950'
                              )}
                            >
                              {checked && <Check className="h-3 w-3 stroke-[2.75]" />}
                            </span>
                            <span className="truncate">{opt.label}</span>
                          </div>
                          {opt.meta && (
                            <span className="shrink-0 font-mono text-[11px] text-zinc-400">
                              {opt.meta}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            </FormaScrollArea>

            <div className="flex items-center justify-between border-t border-zinc-100 px-3 py-2 text-[11px] dark:border-zinc-800">
              <span className="font-mono tabular-nums text-zinc-500">
                已选 {value.length} 项{maxSelected ? `（上限 ${maxSelected}）` : ''}
              </span>
              <div className="flex items-center gap-3">
                {!maxSelected && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange(options.filter((o) => !o.disabled).map((o) => o.value))
                    }
                    className="text-zinc-600 hover:text-[var(--forma-accent)] dark:text-zinc-400 cursor-pointer"
                  >
                    全选
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onChange([])}
                  className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
                >
                  清空
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <FieldFeedback errorText={errorText} helperText={helperText} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                             FormaGroupedSelect                             */
/* -------------------------------------------------------------------------- */

export interface GroupedSelectOption {
  value: string;
  label: string;
  description?: string;
  meta?: string;
  disabled?: boolean;
}

export interface GroupedSelectGroup {
  label: string;
  options: GroupedSelectOption[];
}

export function FormaGroupedSelect({
  label,
  required,
  value,
  onChange,
  groups,
  placeholder = '请选择配置项...',
  clearable = true,
  searchable = true,
  disabled = false,
  loading = false,
  errorText,
  helperText,
  className,
}: {
  label?: string;
  required?: boolean;
  value: string;
  onChange: (val: string) => void;
  groups: GroupedSelectGroup[];
  placeholder?: string;
  clearable?: boolean;
  searchable?: boolean;
  disabled?: boolean;
  loading?: boolean;
  errorText?: string;
  helperText?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const { ripples, triggerRipple } = useRipple();

  const isLocked = disabled || loading;
  const isOpen = open && !isLocked;

  useClickOutside(containerRef, isOpen, () => {
    setOpen(false);
    setQuery('');
  });

  const allOptions = useMemo(() => groups.flatMap((g) => g.options), [groups]);
  const selected = allOptions.find((o) => o.value === value);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((group) => ({
        ...group,
        options: group.options.filter(
          (o) =>
            o.label.toLowerCase().includes(q) ||
            o.description?.toLowerCase().includes(q) ||
            o.meta?.toLowerCase().includes(q) ||
            group.label.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.options.length > 0);
  }, [groups, query]);

  return (
    <div ref={containerRef} className={cn('relative flex flex-col gap-1.5', className)}>
      {label && (
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </span>
      )}

      <div className="relative">
        <button
          type="button"
          disabled={isLocked}
          aria-busy={loading || undefined}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          onPointerDown={(e) => {
            if (!isLocked) triggerRipple(e);
          }}
          onClick={() => {
            if (!isLocked) setOpen((prev) => !prev);
          }}
          className={cn(
            'relative overflow-hidden flex h-10 w-full items-center justify-between gap-2 rounded-[var(--forma-radius)] border bg-white px-3 text-sm text-zinc-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)] dark:bg-zinc-900 dark:text-zinc-100',
            isLocked
              ? 'cursor-not-allowed bg-zinc-50 opacity-75 dark:bg-zinc-900/60'
              : 'cursor-pointer',
            errorText
              ? 'border-red-500 dark:border-red-500/80'
              : isOpen
                ? 'border-[var(--forma-accent)] ring-2 ring-[var(--forma-accent-ring)]'
                : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600'
          )}
        >
          <RippleLayer ripples={ripples} tone="accent" />
          <div className="relative z-10 flex min-w-0 items-center gap-2">
            <span className={cn('truncate', !selected && 'text-zinc-400')}>
              {selected ? selected.label : placeholder}
            </span>
            {selected?.meta && (
              <span className="shrink-0 font-mono text-[11px] text-zinc-400">
                {selected.meta}
              </span>
            )}
          </div>
          <div className="relative z-10 flex shrink-0 items-center gap-1">
            {clearable && value && !isLocked && (
              <span
                role="button"
                tabIndex={-1}
                aria-label="清空已选项"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange('');
                }}
                className="rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </span>
            )}
            {loading ? (
              <Loader2
                className="h-4 w-4 animate-spin text-[var(--forma-accent)]"
                aria-hidden="true"
              />
            ) : (
              <ChevronDown
                className={cn(
                  'h-4 w-4 text-zinc-400 transition-transform duration-150',
                  isOpen && 'rotate-180'
                )}
              />
            )}
          </div>
        </button>
      </div>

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
                <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="按分组或名称筛选..."
                  className="w-full bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
                />
              </div>
            )}

            <FormaScrollArea axis="y" size="sm" viewportClassName="max-h-64">
              {filteredGroups.length === 0 ? (
                <div className="px-3 py-5 text-center text-xs text-zinc-500">未找到匹配选项</div>
              ) : (
                <div className="divide-y divide-zinc-100 p-1 dark:divide-zinc-800/80">
                  {filteredGroups.map((group) => (
                    <div key={group.label} className="py-1 first:pt-0 last:pb-0">
                      <div className="px-2.5 py-1.5 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">
                        {group.label}
                      </div>
                      <ul role="listbox" className="space-y-0.5">
                        {group.options.map((opt) => {
                          const active = opt.value === value;
                          return (
                            <li key={opt.value} role="option" aria-selected={active}>
                              <button
                                type="button"
                                disabled={opt.disabled}
                                onClick={() => {
                                  onChange(opt.value);
                                  setOpen(false);
                                  setQuery('');
                                }}
                                className={cn(
                                  'flex w-full items-start justify-between gap-2.5 rounded-[var(--forma-radius-sm)] px-2.5 py-2 text-left transition-colors',
                                  opt.disabled
                                    ? 'opacity-45 cursor-not-allowed'
                                    : active
                                      ? 'bg-[var(--forma-accent-soft)] text-[var(--forma-accent)] cursor-pointer'
                                      : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer'
                                )}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 text-xs font-medium">
                                    <span className="truncate">{opt.label}</span>
                                    {opt.meta && (
                                      <span className="font-mono text-[10px] text-zinc-400">
                                        {opt.meta}
                                      </span>
                                    )}
                                  </div>
                                  {opt.description && (
                                    <p className="mt-0.5 text-[11px] leading-snug text-zinc-500 dark:text-zinc-400">
                                      {opt.description}
                                    </p>
                                  )}
                                </div>
                                {active && <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </FormaScrollArea>
          </motion.div>
        )}
      </AnimatePresence>

      <FieldFeedback errorText={errorText} helperText={helperText} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               FormaCascader                                */
/* -------------------------------------------------------------------------- */

export interface CascaderNode {
  value: string;
  label: string;
  children?: CascaderNode[];
}

function resolveCascaderLabels(nodes: CascaderNode[], path: string[]): string[] {
  const labels: string[] = [];
  let level = nodes;
  for (const val of path) {
    const found = level.find((n) => n.value === val);
    if (!found) break;
    labels.push(found.label);
    level = found.children ?? [];
  }
  return labels;
}

export function FormaCascader({
  label,
  required,
  value,
  onChange,
  onBlur,
  options,
  placeholder = '请选择层级路径...',
  disabled = false,
  loading = false,
  errorText,
  helperText,
  className,
}: {
  label?: string;
  required?: boolean;
  value: string[];
  onChange: (path: string[]) => void;
  onBlur?: () => void;
  options: CascaderNode[];
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  errorText?: string;
  helperText?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const [activePath, setActivePath] = useState<string[]>(value);
  const containerRef = useRef<HTMLDivElement>(null);
  const { ripples, triggerRipple } = useRipple();

  const isLocked = disabled || loading;
  const isOpen = open && !isLocked;

  const handleClose = () => {
    if (open) {
      setOpen(false);
      onBlur?.();
    }
  };

  useClickOutside(containerRef, isOpen, handleClose);

  const selectedLabels = useMemo(
    () => resolveCascaderLabels(options, value),
    [options, value]
  );

  const activeLabels = useMemo(
    () => resolveCascaderLabels(options, activePath),
    [options, activePath]
  );

  // Build visible columns based on activePath
  const columns = useMemo(() => {
    const cols: CascaderNode[][] = [options];
    let currentLevel = options;
    for (const seg of activePath) {
      const node = currentLevel.find((n) => n.value === seg);
      if (node?.children && node.children.length > 0) {
        cols.push(node.children);
        currentLevel = node.children;
      } else {
        break;
      }
    }
    return cols;
  }, [options, activePath]);

  const handleSelectNode = (colIndex: number, node: CascaderNode) => {
    const nextPath = [...activePath.slice(0, colIndex), node.value];
    setActivePath(nextPath);
    if (!node.children || node.children.length === 0) {
      onChange(nextPath);
      setOpen(false);
      onBlur?.();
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
        aria-haspopup="listbox"
        onPointerDown={(e) => {
          if (!isLocked) triggerRipple(e);
        }}
        onClick={() => {
          if (isLocked) return;
          if (!open) {
            setActivePath(value);
            if (containerRef.current) {
              const rect = containerRef.current.getBoundingClientRect();
              setAlignRight(rect.left + 600 > window.innerWidth - 16);
            }
          }
          setOpen((prev) => !prev);
        }}
        className={cn(
          'relative overflow-hidden flex h-10 w-full items-center justify-between gap-2 rounded-[var(--forma-radius)] border bg-white px-3 text-sm text-zinc-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)] dark:bg-zinc-900 dark:text-zinc-100',
          isLocked
            ? 'cursor-not-allowed bg-zinc-50 opacity-75 dark:bg-zinc-900/60'
            : 'cursor-pointer',
          errorText
            ? 'border-red-500 dark:border-red-500/80'
            : isOpen
              ? 'border-[var(--forma-accent)] ring-2 ring-[var(--forma-accent-ring)]'
              : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600'
        )}
      >
        <RippleLayer ripples={ripples} tone="accent" />
        <span
          className={cn(
            'relative z-10 truncate',
            selectedLabels.length === 0 && 'text-zinc-400'
          )}
        >
          {selectedLabels.length > 0 ? selectedLabels.join(' / ') : placeholder}
        </span>
        <div className="relative z-10 flex shrink-0 items-center gap-1">
          <AnimatePresence>
            {value.length > 0 && !isLocked && (
              <motion.span
                role="button"
                tabIndex={-1}
                initial={{ opacity: 0, scale: 0.75 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.75 }}
                transition={{ duration: 0.14 }}
                aria-label="清空级联选择"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange([]);
                  setActivePath([]);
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
            <ChevronDown
              className={cn(
                'h-4 w-4 text-zinc-400 transition-transform duration-150',
                isOpen && 'rotate-180'
              )}
            />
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
              'absolute top-full z-50 mt-1.5 w-max min-w-[min(100%,340px)] max-w-[min(92vw,760px)] overflow-hidden rounded-[var(--forma-radius-lg)] border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900',
              alignRight ? 'right-0' : 'left-0'
            )}
          >
            {/* Active Path Header */}
            <div className="flex items-center justify-between gap-4 border-b border-zinc-100 bg-zinc-50/80 px-3.5 py-2 text-[11px] dark:border-zinc-800 dark:bg-zinc-950/60">
              <div className="flex min-w-0 items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                <span className="shrink-0">路径：</span>
                <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">
                  {activeLabels.length > 0 ? activeLabels.join(' / ') : '请选择第一级目录'}
                </span>
              </div>
              <span className="shrink-0 font-mono text-[10px] tabular-nums text-zinc-400">
                {columns.length} 级展开
              </span>
            </div>

            <FormaScrollArea axis="x" size="sm" peekOnMount={false}>
              <div className="flex w-max divide-x divide-zinc-100 dark:divide-zinc-800">
                <AnimatePresence initial={false}>
                  {columns.map((nodes, colIdx) => (
                    <motion.div
                      key={colIdx}
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 'auto', opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="shrink-0 overflow-hidden"
                    >
                      <FormaScrollArea
                        axis="y"
                        size="sm"
                        className="w-48 sm:w-52"
                        viewportClassName="max-h-72 p-1.5"
                      >
                        <ul className="space-y-0.5">
                          {nodes.map((node) => {
                            const isExpanded = activePath[colIdx] === node.value;
                            const isLeafSelected =
                              (!node.children || node.children.length === 0) &&
                              value[colIdx] === node.value &&
                              value.length === colIdx + 1;
                            const hasChildren = Boolean(node.children && node.children.length > 0);

                            return (
                              <li key={node.value}>
                                <button
                                  type="button"
                                  onClick={() => handleSelectNode(colIdx, node)}
                                  className={cn(
                                    'flex w-full items-center justify-between gap-2 rounded-[var(--forma-radius-sm)] px-2.5 py-2 text-left text-xs transition-colors cursor-pointer',
                                    isExpanded || isLeafSelected
                                      ? 'bg-[var(--forma-accent-soft)] font-medium text-[var(--forma-accent)]'
                                      : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                                  )}
                                >
                                  <span className="truncate">{node.label}</span>
                                  {hasChildren ? (
                                    <span className="flex shrink-0 items-center gap-1 opacity-75">
                                      <span className="font-mono text-[10px] tabular-nums">
                                        {node.children?.length}
                                      </span>
                                      <ChevronRight className="h-3.5 w-3.5" />
                                    </span>
                                  ) : isLeafSelected ? (
                                    <Check className="h-3.5 w-3.5 shrink-0" />
                                  ) : null}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </FormaScrollArea>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </FormaScrollArea>
          </motion.div>
        )}
      </AnimatePresence>

      <FieldFeedback errorText={errorText} helperText={helperText} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               FormaDatePicker                              */
/* -------------------------------------------------------------------------- */

const WEEKDAYS_ZH = ['一', '二', '三', '四', '五', '六', '日'];

function formatDateISO(year: number, monthIndex: number, day: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function splitDateTime(val: string | undefined): { date: string; time: string } {
  if (!val) return { date: '', time: '' };
  const trimmed = val.trim();
  const [datePart = '', timePart = ''] = trimmed.split(/\s+/);
  return { date: datePart, time: timePart };
}

function composeDateTime(
  date: string,
  time: string,
  showTime: boolean,
  showSeconds: boolean
) {
  if (!date) return '';
  if (!showTime) return date;
  const fallback = showSeconds ? '09:00:00' : '09:00';
  const normalizedTime = time
    ? showSeconds && time.length === 5
      ? `${time}:00`
      : !showSeconds && time.length >= 8
        ? time.slice(0, 5)
        : time
    : fallback;
  return `${date} ${normalizedTime}`;
}

function parseDateISO(value: string): { year: number; month: number; day: number } | null {
  const { date } = splitDateTime(value);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function buildMonthCells(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<{ day: number | null; iso: string | null }> = [];
  for (let i = 0; i < startOffset; i += 1) {
    cells.push({ day: null, iso: null });
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({ day: d, iso: formatDateISO(year, month, d) });
  }
  return cells;
}

function addDaysISO(baseDate: Date, delta: number) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + delta);
  return formatDateISO(d.getFullYear(), d.getMonth(), d.getDate());
}

export function FormaDatePicker({
  label,
  required,
  mode = 'single',
  value = '',
  onChange,
  rangeValue,
  onRangeChange,
  onBlur,
  minDate,
  maxDate,
  showTime = false,
  showSeconds = false,
  placeholder,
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
  onChange?: (isoDate: string) => void;
  rangeValue?: [string, string];
  onRangeChange?: (range: [string, string]) => void;
  onBlur?: () => void;
  minDate?: string;
  maxDate?: string;
  showTime?: boolean;
  showSeconds?: boolean;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  errorText?: string;
  helperText?: string;
  className?: string;
}) {
  const today = useMemo(() => {
    const d = new Date();
    return {
      dateObj: d,
      year: d.getFullYear(),
      month: d.getMonth(),
      day: d.getDate(),
      iso: formatDateISO(d.getFullYear(), d.getMonth(), d.getDate()),
    };
  }, []);

  const normalizedRange: [string, string] = useMemo(
    () => rangeValue ?? ['', ''],
    [rangeValue]
  );
  const singleParts = useMemo(() => splitDateTime(value), [value]);
  const startParts = useMemo(() => splitDateTime(normalizedRange[0]), [normalizedRange]);
  const endParts = useMemo(() => splitDateTime(normalizedRange[1]), [normalizedRange]);

  const parsedAnchor = useMemo(
    () => parseDateISO(mode === 'range' ? normalizedRange[0] : value),
    [mode, normalizedRange, value]
  );

  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const [viewYear, setViewYear] = useState(parsedAnchor?.year ?? today.year);
  const [viewMonth, setViewMonth] = useState(parsedAnchor?.month ?? today.month);
  const [hoverDate, setHoverDate] = useState<string | null>(null);
  const [rangeTimeTab, setRangeTimeTab] = useState<'start' | 'end'>('start');
  const [rangeTimeExpanded, setRangeTimeExpanded] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const { ripples, triggerRipple } = useRipple();

  const isLocked = disabled || loading;
  const isOpen = open && !isLocked;

  const closeCalendar = () => {
    if (open) {
      setOpen(false);
      setHoverDate(null);
      onBlur?.();
    }
  };

  useClickOutside(containerRef, isOpen, closeCalendar);

  const leftCells = useMemo(
    () => buildMonthCells(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const nextMonthInfo = useMemo(() => {
    const d = new Date(viewYear, viewMonth + 1, 1);
    return {
      year: d.getFullYear(),
      month: d.getMonth(),
      cells: buildMonthCells(d.getFullYear(), d.getMonth()),
    };
  }, [viewYear, viewMonth]);

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const hasValue =
    mode === 'range'
      ? Boolean(normalizedRange[0] || normalizedRange[1])
      : Boolean(value);

  const displayText = useMemo(() => {
    if (mode === 'range') {
      const [s, e] = normalizedRange;
      if (!s && !e) return '';
      return `${s || '开始日期'} → ${e || '结束日期'}`;
    }
    return value;
  }, [mode, normalizedRange, value]);

  const resolvedPlaceholder =
    placeholder ??
    (mode === 'range'
      ? showTime
        ? '选择日期时间区间...'
        : '选择日期区间 (开始 ~ 结束)'
      : showTime
        ? showSeconds
          ? '选择日期时间 (YYYY-MM-DD HH:mm:ss)'
          : '选择日期时间 (YYYY-MM-DD HH:mm)'
        : '选择日期 (YYYY-MM-DD)');

  const handleDayClick = (iso: string) => {
    if (mode === 'single') {
      const nextVal = composeDateTime(
        iso,
        singleParts.time || (showSeconds ? '09:00:00' : '09:00'),
        showTime,
        showSeconds
      );
      onChange?.(nextVal);
      if (!showTime) {
        setOpen(false);
        onBlur?.();
      }
      return;
    }

    // Range selection logic
    const defaultStartTime = startParts.time || (showSeconds ? '09:00:00' : '09:00');
    const defaultEndTime = endParts.time || (showSeconds ? '18:00:00' : '18:00');

    if (!startParts.date || (startParts.date && endParts.date)) {
      // Begin a fresh range
      onRangeChange?.([
        composeDateTime(iso, defaultStartTime, showTime, showSeconds),
        '',
      ]);
      setRangeTimeTab('start');
    } else {
      // Complete range, ordering chronologically
      let sDate = startParts.date;
      let eDate = iso;
      if (eDate < sDate) {
        [sDate, eDate] = [eDate, sDate];
      }
      onRangeChange?.([
        composeDateTime(sDate, defaultStartTime, showTime, showSeconds),
        composeDateTime(eDate, defaultEndTime, showTime, showSeconds),
      ]);
      if (!showTime) {
        setOpen(false);
        onBlur?.();
      } else {
        setRangeTimeExpanded(true);
      }
    }
  };

  const handleSingleTimeChange = (nextTime: string) => {
    const targetDate = singleParts.date || today.iso;
    onChange?.(composeDateTime(targetDate, nextTime, true, showSeconds));
  };

  const handleRangeTimeChange = (which: 'start' | 'end', nextTime: string) => {
    const sDate = startParts.date || today.iso;
    const eDate = endParts.date || sDate;
    const sTime = which === 'start' ? nextTime : startParts.time || (showSeconds ? '09:00:00' : '09:00');
    const eTime = which === 'end' ? nextTime : endParts.time || (showSeconds ? '18:00:00' : '18:00');
    onRangeChange?.([
      composeDateTime(sDate, sTime, true, showSeconds),
      composeDateTime(eDate, eTime, true, showSeconds),
    ]);
  };

  const applyRangePreset = (startOffset: number, endOffset: number) => {
    const sDate = addDaysISO(today.dateObj, startOffset);
    const eDate = addDaysISO(today.dateObj, endOffset);
    const sTime = startParts.time || (showSeconds ? '09:00:00' : '09:00');
    const eTime = endParts.time || (showSeconds ? '18:00:00' : '18:00');
    onRangeChange?.([
      composeDateTime(sDate, sTime, showTime, showSeconds),
      composeDateTime(eDate, eTime, showTime, showSeconds),
    ]);
    const parsed = parseDateISO(sDate);
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
    if (!showTime) {
      setOpen(false);
      onBlur?.();
    }
  };

  const renderMonthGrid = (
    year: number,
    month: number,
    cells: Array<{ day: number | null; iso: string | null }>,
    showPrev: boolean,
    showNext: boolean
  ) => {
    // Effective range endpoints including hover preview
    const effectiveStart =
      mode === 'range'
        ? startParts.date && !endParts.date && hoverDate
          ? hoverDate < startParts.date
            ? hoverDate
            : startParts.date
          : startParts.date
        : '';
    const effectiveEnd =
      mode === 'range'
        ? startParts.date && !endParts.date && hoverDate
          ? hoverDate < startParts.date
            ? startParts.date
            : hoverDate
          : endParts.date
        : '';

    return (
      <div className="w-[260px] shrink-0">
        <div className="flex items-center justify-between pb-2.5">
          {showPrev ? (
            <button
              type="button"
              aria-label="上个月"
              onClick={() => shiftMonth(-1)}
              className="flex h-7 w-7 items-center justify-center rounded-[var(--forma-radius-sm)] text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          ) : (
            <div className="h-7 w-7" />
          )}

          <span className="font-mono text-xs font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {year} 年 {String(month + 1).padStart(2, '0')} 月
          </span>

          {showNext ? (
            <button
              type="button"
              aria-label="下个月"
              onClick={() => shiftMonth(1)}
              className="flex h-7 w-7 items-center justify-center rounded-[var(--forma-radius-sm)] text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <div className="h-7 w-7" />
          )}
        </div>

        <div className="grid grid-cols-7 gap-0.5 text-center text-[11px] font-medium text-zinc-400">
          {WEEKDAYS_ZH.map((w) => (
            <div key={w} className="py-1">
              {w}
            </div>
          ))}
        </div>

        <div className="mt-0.5 grid grid-cols-7 gap-y-1">
          {cells.map((cell, idx) => {
            if (!cell.day || !cell.iso) {
              return <div key={`empty-${year}-${month}-${idx}`} className="h-8" />;
            }
            const iso = cell.iso;
            const isToday = today.iso === iso;
            const isDisabled = Boolean(
              (minDate && iso < minDate) || (maxDate && iso > maxDate)
            );

            const isSingleSelected = mode === 'single' && singleParts.date === iso;
            const isRangeStart = mode === 'range' && effectiveStart === iso;
            const isRangeEnd = mode === 'range' && effectiveEnd === iso;
            const isInRange =
              mode === 'range' &&
              Boolean(effectiveStart && effectiveEnd) &&
              iso > effectiveStart &&
              iso < effectiveEnd;

            return (
              <div
                key={iso}
                className={cn(
                  'relative flex h-8 items-center justify-center',
                  isInRange && 'bg-[var(--forma-accent-soft)]',
                  isRangeStart &&
                    effectiveEnd &&
                    effectiveStart !== effectiveEnd &&
                    'rounded-l-[var(--forma-radius-sm)] bg-[var(--forma-accent-soft)]',
                  isRangeEnd &&
                    effectiveStart &&
                    effectiveStart !== effectiveEnd &&
                    'rounded-r-[var(--forma-radius-sm)] bg-[var(--forma-accent-soft)]'
                )}
              >
                <button
                  type="button"
                  disabled={isDisabled}
                  onMouseEnter={() => {
                    if (mode === 'range' && startParts.date && !endParts.date && !isDisabled) {
                      setHoverDate(iso);
                    }
                  }}
                  onClick={() => handleDayClick(iso)}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-[var(--forma-radius-sm)] font-mono text-xs tabular-nums transition-colors',
                    isDisabled
                      ? 'text-zinc-300 dark:text-zinc-700 cursor-not-allowed'
                      : isSingleSelected || isRangeStart || isRangeEnd
                        ? 'bg-[var(--forma-accent)] font-semibold text-white cursor-pointer'
                        : isInRange
                          ? 'font-medium text-[var(--forma-accent)] hover:bg-[var(--forma-accent)]/15 cursor-pointer'
                          : isToday
                            ? 'border border-[var(--forma-accent)] font-medium text-[var(--forma-accent)] hover:bg-[var(--forma-accent-soft)] cursor-pointer'
                            : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer'
                  )}
                >
                  {cell.day}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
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
          if (isLocked) return;
          if (!open) {
            if (parsedAnchor) {
              setViewYear(parsedAnchor.year);
              setViewMonth(parsedAnchor.month);
            }
            if (containerRef.current) {
              const rect = containerRef.current.getBoundingClientRect();
              const estimatedW =
                mode === 'range' ? 580 : showTime ? (showSeconds ? 470 : 420) : 296;
              setAlignRight(rect.left + estimatedW > window.innerWidth - 16);
            }
          }
          setOpen((prev) => !prev);
        }}
        className={cn(
          'relative overflow-hidden flex h-10 w-full items-center justify-between gap-2 rounded-[var(--forma-radius)] border bg-white px-3 text-sm text-zinc-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)] dark:bg-zinc-900 dark:text-zinc-100',
          isLocked
            ? 'cursor-not-allowed bg-zinc-50 opacity-75 dark:bg-zinc-900/60'
            : 'cursor-pointer',
          errorText
            ? 'border-red-500 dark:border-red-500/80'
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
            <Calendar className="h-4 w-4 shrink-0 text-zinc-400" />
          )}
          {mode === 'range' && hasValue ? (
            <span className="flex min-w-0 items-center gap-1 font-mono text-xs tabular-nums text-zinc-900 dark:text-zinc-100">
              <span className="truncate">{normalizedRange[0] || '开始日期'}</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
              <span className="truncate">{normalizedRange[1] || '结束日期'}</span>
            </span>
          ) : (
            <span
              className={cn(
                'truncate font-mono text-xs tabular-nums',
                hasValue ? 'text-zinc-900 dark:text-zinc-100' : 'font-sans text-sm text-zinc-400'
              )}
            >
              {displayText || resolvedPlaceholder}
            </span>
          )}
        </div>

        <AnimatePresence>
          {hasValue && !isLocked && (
            <motion.span
              role="button"
              tabIndex={-1}
              initial={{ opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.75 }}
              transition={{ duration: 0.14 }}
              aria-label="清空日期"
              onClick={(e) => {
                e.stopPropagation();
                if (mode === 'range') onRangeChange?.(['', '']);
                else onChange?.('');
              }}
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
              'absolute top-full z-50 mt-1.5 w-max max-w-[min(94vw,760px)] overflow-hidden rounded-[var(--forma-radius-lg)] border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900',
              alignRight ? 'right-0' : 'left-0'
            )}
          >
            {/* Range summary & presets header */}
            {mode === 'range' && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 bg-zinc-50/75 px-3.5 py-2 dark:border-zinc-800 dark:bg-zinc-950/60">
                <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
                  <span className="rounded bg-white px-2 py-0.5 text-zinc-900 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700">
                    {normalizedRange[0] || '选择开始日期'}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                  <span className="rounded bg-white px-2 py-0.5 text-zinc-900 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700">
                    {normalizedRange[1] || '选择结束日期'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {[
                    { label: '未来 7 天', start: 0, end: 6 },
                    { label: '未来 14 天', start: 0, end: 13 },
                    { label: '未来 30 天', start: 0, end: 29 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => applyRangePreset(preset.start, preset.end)}
                      className="rounded-[var(--forma-radius-sm)] border border-zinc-200 bg-white px-2 py-0.5 text-[11px] text-zinc-600 transition-colors hover:border-[var(--forma-accent)] hover:text-[var(--forma-accent)] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Main calendar + optional side time columns */}
            <FormaScrollArea axis="x" size="sm" peekOnMount={false}>
              <div className="flex w-max items-stretch divide-x divide-zinc-100 dark:divide-zinc-800">
                <div className="flex gap-5 p-3.5">
                  {renderMonthGrid(
                    viewYear,
                    viewMonth,
                    leftCells,
                    true,
                    mode === 'single'
                  )}
                  {mode === 'range' && (
                    <div className="hidden border-l border-zinc-100 pl-5 sm:block dark:border-zinc-800">
                      {renderMonthGrid(
                        nextMonthInfo.year,
                        nextMonthInfo.month,
                        nextMonthInfo.cells,
                        false,
                        true
                      )}
                    </div>
                  )}
                </div>

                {/* Single mode inline time panel */}
                {mode === 'single' && showTime && (
                  <div className="flex flex-col justify-between bg-zinc-50/40 dark:bg-zinc-950/30">
                    <TimeColumnSelector
                      title="具体时间"
                      value={singleParts.time || (showSeconds ? '09:00:00' : '09:00')}
                      onChange={handleSingleTimeChange}
                      showSeconds={showSeconds}
                      heightClassName="max-h-[218px]"
                    />
                  </div>
                )}
              </div>
            </FormaScrollArea>

            {/* Range mode expandable start/end time selector */}
            <FormaPresenceCollapse show={mode === 'range' && showTime}>
              <div className="border-t border-zinc-100 bg-zinc-50/50 px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/40">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs">
                    <Clock className="h-3.5 w-3.5 text-zinc-400" />
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">区间时刻</span>
                    <button
                      type="button"
                      onClick={() => {
                        setRangeTimeTab('start');
                        setRangeTimeExpanded(true);
                      }}
                      className={cn(
                        'rounded-[var(--forma-radius-sm)] border px-2 py-0.5 font-mono text-[11px] tabular-nums transition-colors cursor-pointer',
                        rangeTimeExpanded && rangeTimeTab === 'start'
                          ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                          : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'
                      )}
                    >
                      开始 {startParts.time || (showSeconds ? '09:00:00' : '09:00')}
                    </button>
                    <ChevronRight className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => {
                        setRangeTimeTab('end');
                        setRangeTimeExpanded(true);
                      }}
                      className={cn(
                        'rounded-[var(--forma-radius-sm)] border px-2 py-0.5 font-mono text-[11px] tabular-nums transition-colors cursor-pointer',
                        rangeTimeExpanded && rangeTimeTab === 'end'
                          ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                          : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'
                      )}
                    >
                      结束 {endParts.time || (showSeconds ? '18:00:00' : '18:00')}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setRangeTimeExpanded((prev) => !prev)}
                    className="text-[11px] font-medium text-[var(--forma-accent)] hover:underline cursor-pointer"
                  >
                    {rangeTimeExpanded ? '收起时刻表' : '微调具体时刻'}
                  </button>
                </div>

                <FormaPresenceCollapse show={rangeTimeExpanded}>
                  <div className="mt-2.5 flex justify-center rounded-[var(--forma-radius)] border border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                    <TimeColumnSelector
                      title={rangeTimeTab === 'start' ? '设置开始时刻' : '设置结束时刻'}
                      value={
                        rangeTimeTab === 'start'
                          ? startParts.time || (showSeconds ? '09:00:00' : '09:00')
                          : endParts.time || (showSeconds ? '18:00:00' : '18:00')
                      }
                      onChange={(next) => handleRangeTimeChange(rangeTimeTab, next)}
                      showSeconds={showSeconds}
                      heightClassName="max-h-40"
                    />
                  </div>
                </FormaPresenceCollapse>
              </div>
            </FormaPresenceCollapse>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-zinc-100 px-3.5 py-2.5 text-xs dark:border-zinc-800">
              <div className="flex items-center gap-3">
                {mode === 'single' && (
                  <button
                    type="button"
                    disabled={Boolean(
                      (minDate && today.iso < minDate) || (maxDate && today.iso > maxDate)
                    )}
                    onClick={() => {
                      const next = composeDateTime(
                        today.iso,
                        showTime ? getCurrentTimeString(showSeconds) : '',
                        showTime,
                        showSeconds
                      );
                      onChange?.(next);
                      setViewYear(today.year);
                      setViewMonth(today.month);
                      if (!showTime) {
                        setOpen(false);
                        onBlur?.();
                      }
                    }}
                    className="font-medium text-[var(--forma-accent)] hover:underline disabled:opacity-40 cursor-pointer"
                  >
                    {showTime ? '此刻' : '选择今天'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (mode === 'range') onRangeChange?.(['', '']);
                    else onChange?.('');
                  }}
                  className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
                >
                  清除
                </button>
              </div>

              {(showTime || mode === 'range') && (
                <button
                  type="button"
                  onClick={closeCalendar}
                  className="rounded-[var(--forma-radius-sm)] bg-[var(--forma-accent)] px-3 py-1 text-[11px] font-medium text-white transition-opacity hover:opacity-90 cursor-pointer"
                >
                  确认
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <FieldFeedback errorText={errorText} helperText={helperText} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              FormaNumberInput                              */
/* -------------------------------------------------------------------------- */

function roundToPrecision(n: number, precision: number | undefined, allowDecimal: boolean) {
  if (!allowDecimal) return Math.round(n);
  if (precision === undefined) return Number(n.toFixed(10));
  const p = Math.max(0, Math.min(8, Math.floor(precision)));
  return Number(n.toFixed(p));
}

export type FormaNumberControlVariant = 'split' | 'stacked' | 'hidden';
export type FormaOtpDensity = 'compact' | 'comfortable' | 'default';

export function FormaNumberInput({
  label,
  required,
  value,
  onChange,
  onBlur,
  min = 0,
  max = 999999,
  step = 1,
  controls = true,
  controlVariant,
  allowDecimal = true,
  precision,
  decimalSeparator = '.',
  prefix,
  suffix,
  placeholder,
  disabled = false,
  loading = false,
  errorText,
  helperText,
  className,
}: {
  label?: string;
  required?: boolean;
  value: number;
  onChange: (next: number) => void;
  onBlur?: () => void;
  min?: number;
  max?: number;
  step?: number;
  controls?: boolean;
  /** Vuetify 3.8+ VNumberInput controlVariant: split (-/+ on sides), stacked (up/down on right), or hidden */
  controlVariant?: FormaNumberControlVariant;
  allowDecimal?: boolean;
  precision?: number;
  /** Vuetify 3.9+ VNumberInput decimalSeparator: '.' or ',' */
  decimalSeparator?: '.' | ',';
  prefix?: string;
  suffix?: string;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  errorText?: string;
  helperText?: string;
  className?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const minusRipple = useRipple();
  const plusRipple = useRipple();
  const isLocked = disabled || loading;
  const resolvedControlVariant: FormaNumberControlVariant =
    controlVariant ?? (controls ? 'split' : 'hidden');
  const showSplit = resolvedControlVariant === 'split';
  const showStacked = resolvedControlVariant === 'stacked';

  const effectivePrecision = !allowDecimal
    ? 0
    : precision !== undefined
      ? Math.max(0, Math.min(8, Math.floor(precision)))
      : undefined;

  const clampAndRound = (n: number) => {
    const clamped = Math.max(min, Math.min(max, n));
    return roundToPrecision(clamped, effectivePrecision, allowDecimal);
  };

  const adjust = (delta: number) => {
    if (isLocked) return;
    const stepDigits = String(step).includes('.') ? String(step).split('.')[1].length : 0;
    const p = effectivePrecision ?? (allowDecimal ? stepDigits : 0);
    const next = clampAndRound(Number((value + delta).toFixed(p)));
    setDraft(null);
    onChange(next);
  };

  const formattedIdleValue = useMemo(() => {
    if (!Number.isFinite(value)) return '';
    const base = !allowDecimal
      ? String(Math.round(value))
      : effectivePrecision !== undefined
        ? value.toFixed(effectivePrecision)
        : String(value);
    return decimalSeparator === ',' ? base.replace('.', ',') : base;
  }, [allowDecimal, decimalSeparator, effectivePrecision, value]);

  const handleInputChange = (raw: string) => {
    const allowNeg = min < 0;
    const normalized = decimalSeparator === ',' ? raw.replace(/,/g, '.') : raw;
    const pattern = allowDecimal
      ? allowNeg
        ? /^-?\d*\.?\d*$/
        : /^\d*\.?\d*$/
      : allowNeg
        ? /^-?\d*$/
        : /^\d*$/;

    if (!pattern.test(normalized)) return;

    if (allowDecimal && effectivePrecision !== undefined && normalized.includes('.')) {
      const decimals = normalized.split('.')[1] ?? '';
      if (decimals.length > effectivePrecision) return;
    }

    const displayDraft = decimalSeparator === ',' ? normalized.replace('.', ',') : normalized;
    setDraft(displayDraft);
    if (normalized === '' || normalized === '-' || normalized === '.' || normalized === '-.') return;
    const parsed = Number(normalized);
    if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
      onChange(roundToPrecision(parsed, effectivePrecision, allowDecimal));
    }
  };

  const isOutOfBounds = value < min || value > max;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <label htmlFor={id} className="font-medium text-zinc-700 dark:text-zinc-300">
            {label}
            {required && <span className="ml-0.5 text-red-500">*</span>}
          </label>
          <span className="font-mono text-[10px] tabular-nums text-zinc-400">
            {min} – {max}
            {!allowDecimal
              ? ' · 整数'
              : effectivePrecision !== undefined
                ? ` · ${effectivePrecision}位小数`
                : ''}
            {allowDecimal && decimalSeparator === ',' ? ' · 逗号小数' : ''}
          </span>
        </div>
      )}

      <div
        aria-busy={loading || undefined}
        className={cn(
          'flex h-10 items-stretch overflow-hidden rounded-[var(--forma-radius)] border bg-white transition-colors focus-within:border-[var(--forma-accent)] focus-within:ring-2 focus-within:ring-[var(--forma-accent-ring)] dark:bg-zinc-900',
          isLocked && 'bg-zinc-50 opacity-75 dark:bg-zinc-900/60',
          errorText || isOutOfBounds
            ? 'border-rose-500 dark:border-rose-500/80'
            : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600'
        )}
      >
        <FormaHorizontalCollapse show={showSplit}>
          <button
            type="button"
            aria-label="减少数值"
            disabled={isLocked || value <= min}
            onPointerDown={(e) => {
              if (!isLocked) minusRipple.triggerRipple(e);
            }}
            onClick={() => adjust(-step)}
            className="relative overflow-hidden flex h-full w-9 shrink-0 items-center justify-center border-r border-zinc-200 bg-zinc-50 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white cursor-pointer"
          >
            <RippleLayer ripples={minusRipple.ripples} tone="neutral" />
            <Minus className="relative z-10 h-3.5 w-3.5" />
          </button>
        </FormaHorizontalCollapse>

        <div className="flex min-w-0 flex-1 items-center gap-1.5 px-3">
          {prefix && (
            <span className="shrink-0 font-mono text-xs text-zinc-400 select-none">{prefix}</span>
          )}
          <input
            id={id}
            type="text"
            disabled={isLocked}
            inputMode={allowDecimal ? 'decimal' : 'numeric'}
            placeholder={placeholder}
            value={draft ?? formattedIdleValue}
            onChange={(e) => handleInputChange(e.target.value)}
            onBlur={() => {
              if (draft !== null) {
                const normalized = decimalSeparator === ',' ? draft.replace(/,/g, '.') : draft;
                const parsed = Number(normalized);
                onChange(
                  normalized.trim() === '' || Number.isNaN(parsed)
                    ? clampAndRound(min)
                    : clampAndRound(parsed)
                );
                setDraft(null);
              } else {
                const normalized = clampAndRound(value);
                if (normalized !== value) onChange(normalized);
              }
              onBlur?.();
            }}
            onKeyDown={(e) => {
              if (isLocked) return;
              if (!allowDecimal && (e.key === '.' || e.key === ',')) {
                e.preventDefault();
                return;
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                adjust(step);
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                adjust(-step);
              }
            }}
            className={cn(
              'w-full min-w-0 bg-transparent font-mono text-sm tabular-nums text-zinc-900 placeholder:text-zinc-400 focus:outline-none disabled:cursor-not-allowed dark:text-zinc-100',
              showSplit ? 'text-center' : 'text-left'
            )}
          />
          {loading ? (
            <Loader2
              className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--forma-accent)]"
              aria-hidden="true"
            />
          ) : (
            suffix && (
              <span className="shrink-0 font-mono text-xs text-zinc-400 select-none">{suffix}</span>
            )
          )}
        </div>

        <FormaHorizontalCollapse show={showSplit}>
          <button
            type="button"
            aria-label="增加数值"
            disabled={isLocked || value >= max}
            onPointerDown={(e) => {
              if (!isLocked) plusRipple.triggerRipple(e);
            }}
            onClick={() => adjust(step)}
            className="relative overflow-hidden flex h-full w-9 shrink-0 items-center justify-center border-l border-zinc-200 bg-zinc-50 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white cursor-pointer"
          >
            <RippleLayer ripples={plusRipple.ripples} tone="neutral" />
            <Plus className="relative z-10 h-3.5 w-3.5" />
          </button>
        </FormaHorizontalCollapse>

        <FormaHorizontalCollapse show={showStacked}>
          <div className="flex h-full w-8 shrink-0 flex-col border-l border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
            <button
              type="button"
              aria-label="增加数值"
              disabled={isLocked || value >= max}
              onClick={() => adjust(step)}
              className="flex flex-1 items-center justify-center border-b border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white cursor-pointer"
            >
              <ChevronUp className="h-3 w-3" />
            </button>
            <button
              type="button"
              aria-label="减少数值"
              disabled={isLocked || value <= min}
              onClick={() => adjust(-step)}
              className="flex flex-1 items-center justify-center text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white cursor-pointer"
            >
              <ChevronDown className="h-3 w-3" />
            </button>
          </div>
        </FormaHorizontalCollapse>
      </div>

      <FieldFeedback
        errorText={
          errorText ??
          (isOutOfBounds ? `数值需在 ${min} 至 ${max} 之间（失焦自动修正）` : undefined)
        }
        helperText={helperText}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                FormaOtpInput                               */
/* -------------------------------------------------------------------------- */

const OTP_DENSITY_CLASSES: Record<FormaOtpDensity, string> = {
  compact: 'h-9 w-8 text-sm',
  comfortable: 'h-10 w-9 text-[15px]',
  default: 'h-11 w-10 text-base',
};

export function FormaOtpInput({
  label,
  required,
  length = 6,
  value,
  onChange,
  onFinish,
  onBlur,
  masked = false,
  divider,
  density = 'default',
  disabled = false,
  loading = false,
  errorText,
  successText,
  helperText,
  className,
}: {
  label?: string;
  required?: boolean;
  length?: 4 | 6;
  value: string;
  onChange: (next: string) => void;
  /** Vuetify VOtpInput finish callback triggered once all slots are filled */
  onFinish?: (code: string) => void;
  onBlur?: () => void;
  /** Vuetify 3.12+ masked prop: obscure digits like password PIN */
  masked?: boolean;
  /** Vuetify VOtpInput divider character inserted at the midpoint (e.g. '-' or '·') */
  divider?: string;
  /** Vuetify 3.12+ density prop */
  density?: FormaOtpDensity;
  disabled?: boolean;
  loading?: boolean;
  errorText?: string;
  successText?: string;
  helperText?: string;
  className?: string;
}) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? '');
  const isLocked = disabled || loading;
  const midpoint = Math.floor(length / 2);

  const setCharAt = (index: number, char: string) => {
    if (isLocked) return;
    const arr = Array.from({ length }, (_, i) => value[i] ?? '');
    arr[index] = char;
    const next = arr.join('').slice(0, length);
    onChange(next);
    if (next.length === length && !arr.includes('')) {
      onFinish?.(next);
    }
  };

  return (
    <div aria-busy={loading || undefined} className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </span>
      )}

      <div className="flex items-center gap-2">
        {digits.map((digit, index) => (
          <React.Fragment key={index}>
            {divider && index === midpoint && (
              <span
                aria-hidden="true"
                className="px-0.5 font-mono text-sm font-medium text-zinc-400 select-none dark:text-zinc-500"
              >
                {divider}
              </span>
            )}
            <input
              ref={(el) => {
                inputsRef.current[index] = el;
              }}
              type={masked ? 'password' : 'text'}
              disabled={isLocked}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={1}
              aria-label={`第 ${index + 1} 位验证码`}
              value={digit}
              onChange={(e) => {
                if (isLocked) return;
                const cleaned = e.target.value.replace(/\D/g, '');
                if (!cleaned) {
                  setCharAt(index, '');
                  return;
                }
                setCharAt(index, cleaned[cleaned.length - 1]);
                if (index < length - 1) {
                  inputsRef.current[index + 1]?.focus();
                }
              }}
              onKeyDown={(e) => {
                if (isLocked) return;
                if (e.key === 'Backspace') {
                  if (digit) {
                    setCharAt(index, '');
                  } else if (index > 0) {
                    setCharAt(index - 1, '');
                    inputsRef.current[index - 1]?.focus();
                  }
                } else if (e.key === 'ArrowLeft' && index > 0) {
                  inputsRef.current[index - 1]?.focus();
                } else if (e.key === 'ArrowRight' && index < length - 1) {
                  inputsRef.current[index + 1]?.focus();
                }
              }}
              onPaste={(e) => {
                if (isLocked) return;
                e.preventDefault();
                const pasted = e.clipboardData
                  .getData('text')
                  .replace(/\D/g, '')
                  .slice(0, length);
                if (!pasted) return;
                onChange(pasted);
                if (pasted.length === length) {
                  onFinish?.(pasted);
                }
                const focusIndex = Math.min(pasted.length, length - 1);
                inputsRef.current[focusIndex]?.focus();
              }}
              onBlur={onBlur}
              className={cn(
                'rounded-[var(--forma-radius)] border bg-white p-0 pt-[1px] text-center font-mono leading-none font-semibold tabular-nums text-zinc-900 transition-colors focus:border-[var(--forma-accent)] focus:ring-2 focus:ring-[var(--forma-accent-ring)] focus:outline-none disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-70 dark:bg-zinc-900 dark:text-zinc-100 dark:disabled:bg-zinc-900/60',
                OTP_DENSITY_CLASSES[density],
                errorText
                  ? 'border-red-500 dark:border-red-500/80'
                  : successText
                    ? 'border-emerald-500 dark:border-emerald-500/80'
                    : digit
                      ? 'border-zinc-400 dark:border-zinc-600'
                      : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-700'
              )}
            />
          </React.Fragment>
        ))}
        {loading && (
          <Loader2
            className="h-4 w-4 shrink-0 animate-spin text-[var(--forma-accent)]"
            aria-hidden="true"
          />
        )}
      </div>

      <FieldFeedback errorText={errorText} successText={successText} helperText={helperText} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               FormaTagInput                                */
/* -------------------------------------------------------------------------- */

export function FormaTagInput({
  label,
  required,
  value,
  onChange,
  placeholder = '输入标签后按 Enter 添加...',
  maxTags = 8,
  suggestions,
  disabled = false,
  loading = false,
  errorText,
  helperText,
  className,
}: {
  label?: string;
  required?: boolean;
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  suggestions?: string[];
  disabled?: boolean;
  loading?: boolean;
  errorText?: string;
  helperText?: string;
  className?: string;
}) {
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const isLocked = disabled || loading;

  const commitTag = (raw: string) => {
    if (isLocked) return;
    const cleaned = raw.trim();
    if (!cleaned) return;
    if (value.includes(cleaned) || value.length >= maxTags) {
      setDraft('');
      return;
    }
    onChange([...value, cleaned]);
    setDraft('');
  };

  const unusedSuggestions = useMemo(
    () => (suggestions ?? []).filter((s) => !value.includes(s)),
    [suggestions, value]
  );

  return (
    <div aria-busy={loading || undefined} className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {label}
            {required && <span className="ml-0.5 text-red-500">*</span>}
          </span>
          <span className="font-mono text-[11px] tabular-nums text-zinc-400">
            {value.length} / {maxTags}
          </span>
        </div>
      )}

      <div
        onClick={() => {
          if (!isLocked) inputRef.current?.focus();
        }}
        className={cn(
          'relative min-h-10 rounded-[var(--forma-radius)] border bg-white transition-colors focus-within:border-[var(--forma-accent)] focus-within:ring-2 focus-within:ring-[var(--forma-accent-ring)] dark:bg-zinc-900',
          isLocked
            ? 'cursor-not-allowed bg-zinc-50 opacity-75 dark:bg-zinc-900/60'
            : 'cursor-text',
          errorText
            ? 'border-red-500 dark:border-red-500/80'
            : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600'
        )}
      >
        <FormaAutoHeight duration={0.2}>
          <FormaScrollArea
            axis="y"
            size="sm"
            peekOnMount={false}
            viewportClassName="max-h-28 px-2.5 py-1.5"
          >
            <div className="flex flex-wrap items-center gap-1.5 text-sm">
              <AnimatePresence initial={false} mode="popLayout">
                {value.map((tag) => (
                  <motion.span
                    layout
                    key={tag}
                    initial={{ opacity: 0, scale: 0.84 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-flex items-center gap-1 rounded-[var(--forma-radius-sm)] border border-zinc-200 bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      disabled={isLocked}
                      aria-label={`移除标签 ${tag}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isLocked) onChange(value.filter((t) => t !== tag));
                      }}
                      className="text-zinc-400 hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-zinc-100 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </motion.span>
                ))}
              </AnimatePresence>
              <input
                ref={inputRef}
                type="text"
                value={draft}
                disabled={isLocked || value.length >= maxTags}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (isLocked) return;
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    commitTag(draft);
                  } else if (e.key === 'Backspace' && draft === '' && value.length > 0) {
                    onChange(value.slice(0, -1));
                  }
                }}
                onBlur={() => {
                  if (!isLocked && draft.trim()) commitTag(draft);
                }}
                placeholder={value.length >= maxTags ? `已达上限 ${maxTags} 个` : placeholder}
                className="min-w-[120px] flex-1 bg-transparent py-0.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none disabled:cursor-not-allowed dark:text-zinc-100"
              />
              {loading && (
                <Loader2
                  className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--forma-accent)]"
                  aria-hidden="true"
                />
              )}
            </div>
          </FormaScrollArea>
        </FormaAutoHeight>
      </div>

      <FormaPresenceCollapse show={unusedSuggestions.length > 0 && value.length < maxTags}>
        <FormaAutoHeight duration={0.2}>
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px] text-zinc-500">
            <span>快捷推荐：</span>
            <AnimatePresence initial={false} mode="popLayout">
              {unusedSuggestions.slice(0, 5).map((item) => (
                <motion.button
                  layout
                  key={item}
                  type="button"
                  disabled={isLocked}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.15 }}
                  onClick={() => commitTag(item)}
                  className="rounded-[var(--forma-radius-sm)] border border-zinc-200 px-1.5 py-0.5 text-zinc-600 transition-colors hover:border-[var(--forma-accent)] hover:text-[var(--forma-accent)] disabled:cursor-not-allowed disabled:opacity-45 dark:border-zinc-800 dark:text-zinc-400 cursor-pointer"
                >
                  + {item}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </FormaAutoHeight>
      </FormaPresenceCollapse>

      <FieldFeedback errorText={errorText} helperText={helperText} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              FormaAffixInput                               */
/* -------------------------------------------------------------------------- */

export function FormaAffixInput({
  label,
  required,
  value,
  onChange,
  onBlur,
  placeholder,
  prefixAddon,
  suffixAddon,
  prefixOptions,
  prefixValue,
  onPrefixChange,
  disabled = false,
  loading = false,
  errorText,
  successText,
  helperText,
  className,
}: {
  label?: string;
  required?: boolean;
  value: string;
  onChange: (next: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  prefixAddon?: string;
  suffixAddon?: string;
  prefixOptions?: string[];
  prefixValue?: string;
  onPrefixChange?: (val: string) => void;
  disabled?: boolean;
  loading?: boolean;
  errorText?: string;
  successText?: string;
  helperText?: string;
  className?: string;
}) {
  const id = useId();
  const [prefixOpen, setPrefixOpen] = useState(false);
  const prefixRef = useRef<HTMLDivElement>(null);

  const isLocked = disabled || loading;
  const isPrefixOpen = prefixOpen && !isLocked;

  useClickOutside(prefixRef, isPrefixOpen, () => setPrefixOpen(false));

  const currentPrefix = prefixValue ?? prefixOptions?.[0] ?? '';

  return (
    <div aria-busy={loading || undefined} className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}

      <div
        className={cn(
          'relative flex h-10 items-stretch rounded-[var(--forma-radius)] border bg-white transition-colors focus-within:border-[var(--forma-accent)] focus-within:ring-2 focus-within:ring-[var(--forma-accent-ring)] dark:bg-zinc-900',
          isLocked && 'bg-zinc-50 opacity-75 dark:bg-zinc-900/60',
          errorText
            ? 'border-red-500 dark:border-red-500/80'
            : successText
              ? 'border-emerald-500 dark:border-emerald-500/80'
              : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600'
        )}
      >
        {prefixOptions && prefixOptions.length > 0 ? (
          <div ref={prefixRef} className="relative flex shrink-0">
            <button
              type="button"
              disabled={isLocked}
              aria-label="选择前缀"
              aria-expanded={isPrefixOpen}
              aria-haspopup="listbox"
              onClick={() => {
                if (!isLocked) setPrefixOpen((prev) => !prev);
              }}
              className="flex h-full items-center gap-1.5 rounded-l-[calc(var(--forma-radius)-1px)] border-r border-zinc-200 bg-zinc-50 px-2.5 font-mono text-xs text-zinc-700 transition-colors hover:bg-zinc-100 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <span>{currentPrefix}</span>
              <ChevronDown
                className={cn(
                  'h-3 w-3 text-zinc-400 transition-transform duration-150',
                  isPrefixOpen && 'rotate-180'
                )}
              />
            </button>

            <AnimatePresence>
              {isPrefixOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 3, scale: 0.98 }}
                  transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute top-full left-0 z-40 mt-1.5 min-w-full overflow-hidden rounded-[var(--forma-radius)] border border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <FormaScrollArea axis="y" size="sm" viewportClassName="max-h-44 p-1">
                    <ul role="listbox" className="space-y-0.5">
                      {prefixOptions.map((opt) => {
                        const active = opt === currentPrefix;
                        return (
                          <li key={opt} role="option" aria-selected={active}>
                            <button
                              type="button"
                              onClick={() => {
                                onPrefixChange?.(opt);
                                setPrefixOpen(false);
                              }}
                              className={cn(
                                'flex w-full items-center justify-between gap-2 rounded-[var(--forma-radius-sm)] px-2.5 py-1.5 text-left font-mono text-xs whitespace-nowrap transition-colors cursor-pointer',
                                active
                                  ? 'bg-[var(--forma-accent-soft)] font-medium text-[var(--forma-accent)]'
                                  : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                              )}
                            >
                              <span>{opt}</span>
                              {active && <Check className="h-3 w-3 shrink-0" />}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </FormaScrollArea>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : prefixAddon ? (
          <span className="flex shrink-0 items-center rounded-l-[calc(var(--forma-radius)-1px)] border-r border-zinc-200 bg-zinc-50 px-3 font-mono text-xs text-zinc-500 select-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
            {prefixAddon}
          </span>
        ) : null}

        <div className="relative flex min-w-0 flex-1 items-center">
          <input
            id={id}
            type="text"
            disabled={isLocked}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            placeholder={placeholder}
            className="h-full w-full min-w-0 bg-transparent px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none disabled:cursor-not-allowed dark:text-zinc-100"
          />
          {loading && (
            <Loader2 className="mr-2.5 h-3.5 w-3.5 shrink-0 animate-spin text-[var(--forma-accent)]" />
          )}
        </div>

        {suffixAddon && (
          <span className="flex shrink-0 items-center rounded-r-[calc(var(--forma-radius)-1px)] border-l border-zinc-200 bg-zinc-50 px-3 font-mono text-xs text-zinc-500 select-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
            {suffixAddon}
          </span>
        )}
      </div>

      <FieldFeedback
        errorText={errorText}
        successText={successText}
        helperText={helperText}
      />
    </div>
  );
}
