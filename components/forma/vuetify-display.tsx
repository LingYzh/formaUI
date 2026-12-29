'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronRight,
  FileText,
  Folder,
  FolderOpen,
  Inbox,
  Loader2,
  Lock,
  Search,
  SearchX,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { FormaButton, FormaCheckbox, FormaInput } from './ui';
import { FormaPresenceCollapse } from './reveal';

/* -------------------------------------------------------------------------- */
/*                                 FormaBadge                                 */
/* -------------------------------------------------------------------------- */

export type FormaBadgeColor = 'accent' | 'rose' | 'emerald' | 'amber' | 'sky' | 'zinc';
export type FormaBadgePlacement = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

export interface FormaBadgeProps {
  content?: number | string;
  dot?: boolean;
  max?: number;
  color?: FormaBadgeColor;
  placement?: FormaBadgePlacement;
  bordered?: boolean;
  showZero?: boolean;
  hidden?: boolean;
  children: React.ReactNode;
  className?: string;
}

const BADGE_COLORS: Record<FormaBadgeColor, string> = {
  accent: 'bg-[var(--forma-accent)] text-white',
  rose: 'bg-rose-500 text-white',
  emerald: 'bg-emerald-500 text-white',
  amber: 'bg-amber-500 text-white',
  sky: 'bg-sky-500 text-white',
  zinc: 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-900',
};

const BADGE_PLACEMENTS: Record<FormaBadgePlacement, string> = {
  'top-right': '-top-1.5 -right-1.5',
  'top-left': '-top-1.5 -left-1.5',
  'bottom-right': '-bottom-1.5 -right-1.5',
  'bottom-left': '-bottom-1.5 -left-1.5',
};

const DOT_PLACEMENTS: Record<FormaBadgePlacement, string> = {
  'top-right': '-top-0.5 -right-0.5',
  'top-left': '-top-0.5 -left-0.5',
  'bottom-right': '-bottom-0.5 -right-0.5',
  'bottom-left': '-bottom-0.5 -left-0.5',
};

export function FormaBadge({
  content,
  dot = false,
  max = 99,
  color = 'rose',
  placement = 'top-right',
  bordered = true,
  showZero = false,
  hidden = false,
  children,
  className,
}: FormaBadgeProps) {
  const isZero = typeof content === 'number' && content === 0;
  const visible =
    !hidden && (dot || (content !== undefined && content !== '' && (!isZero || showZero)));

  const formatted =
    typeof content === 'number' && content > max ? `${max}+` : content;

  return (
    <span className={cn('relative inline-flex shrink-0 align-middle', className)}>
      {children}
      <AnimatePresence>
        {visible && (
          <motion.span
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 520, damping: 28 }}
            className={cn(
              'pointer-events-none absolute z-20 inline-flex items-center justify-center rounded-full font-mono text-[10px] font-semibold leading-none tabular-nums',
              BADGE_COLORS[color],
              bordered && 'ring-2 ring-white dark:ring-zinc-950',
              dot
                ? cn('h-2.5 w-2.5', DOT_PLACEMENTS[placement])
                : cn('min-w-[18px] h-[18px] px-1', BADGE_PLACEMENTS[placement])
            )}
          >
            {!dot && formatted}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                             FormaSkeletonLoader                            */
/* -------------------------------------------------------------------------- */

export type SkeletonPreset =
  | 'card'
  | 'article'
  | 'list-item-avatar'
  | 'table-row'
  | 'profile'
  | 'stats';

export interface FormaSkeletonLoaderProps {
  preset?: SkeletonPreset;
  loading?: boolean;
  animation?: 'shimmer' | 'pulse' | 'none';
  repeat?: number;
  children?: React.ReactNode;
  className?: string;
}

function Bone({
  animation,
  className,
}: {
  animation: 'shimmer' | 'pulse' | 'none';
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-[var(--forma-radius-sm)] bg-zinc-200/85 dark:bg-zinc-800/90',
        animation === 'shimmer' && 'forma-shimmer',
        animation === 'pulse' && 'animate-pulse',
        className
      )}
    />
  );
}

function renderPresetBlock(preset: SkeletonPreset, animation: 'shimmer' | 'pulse' | 'none') {
  switch (preset) {
    case 'card':
      return (
        <div className="overflow-hidden rounded-[var(--forma-radius-lg)] border border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <Bone animation={animation} className="h-36 w-full rounded-none" />
          <div className="space-y-3 p-4">
            <Bone animation={animation} className="h-4 w-3/5" />
            <div className="space-y-1.5">
              <Bone animation={animation} className="h-3 w-full" />
              <Bone animation={animation} className="h-3 w-4/5" />
            </div>
            <div className="flex items-center justify-between pt-1">
              <Bone animation={animation} className="h-7 w-20" />
              <Bone animation={animation} className="h-7 w-16" />
            </div>
          </div>
        </div>
      );
    case 'article':
      return (
        <div className="space-y-3 rounded-[var(--forma-radius-lg)] border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <Bone animation={animation} className="h-5 w-2/3" />
          <Bone animation={animation} className="h-3 w-1/3" />
          <div className="space-y-2 pt-2">
            <Bone animation={animation} className="h-3 w-full" />
            <Bone animation={animation} className="h-3 w-full" />
            <Bone animation={animation} className="h-3 w-5/6" />
          </div>
        </div>
      );
    case 'list-item-avatar':
      return (
        <div className="flex items-center gap-3 rounded-[var(--forma-radius)] border border-zinc-200/75 bg-white px-3.5 py-3 dark:border-zinc-800 dark:bg-zinc-900">
          <Bone animation={animation} className="h-10 w-10 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Bone animation={animation} className="h-3.5 w-36" />
            <Bone animation={animation} className="h-3 w-56 max-w-full" />
          </div>
          <Bone animation={animation} className="h-6 w-14 shrink-0" />
        </div>
      );
    case 'table-row':
      return (
        <div className="grid grid-cols-[24px_1.5fr_1fr_1fr_80px] items-center gap-4 border-b border-zinc-200/70 px-3 py-3 dark:border-zinc-800">
          <Bone animation={animation} className="h-4 w-4" />
          <Bone animation={animation} className="h-3.5 w-3/4" />
          <Bone animation={animation} className="h-3.5 w-2/3" />
          <Bone animation={animation} className="h-3.5 w-1/2" />
          <Bone animation={animation} className="ml-auto h-3.5 w-12" />
        </div>
      );
    case 'profile':
      return (
        <div className="flex flex-col items-center gap-3 rounded-[var(--forma-radius-lg)] border border-zinc-200/80 bg-white p-6 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <Bone animation={animation} className="h-16 w-16 rounded-full" />
          <Bone animation={animation} className="h-4 w-28" />
          <Bone animation={animation} className="h-3 w-44" />
          <div className="mt-2 flex gap-2">
            <Bone animation={animation} className="h-8 w-20" />
            <Bone animation={animation} className="h-8 w-20" />
          </div>
        </div>
      );
    case 'stats':
      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="space-y-2.5 rounded-[var(--forma-radius)] border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <Bone animation={animation} className="h-3 w-20" />
              <Bone animation={animation} className="h-7 w-24" />
              <Bone animation={animation} className="h-2.5 w-28" />
            </div>
          ))}
        </div>
      );
  }
}

export function FormaSkeletonLoader({
  preset = 'card',
  loading = true,
  animation = 'shimmer',
  repeat = 1,
  children,
  className,
}: FormaSkeletonLoaderProps) {
  return (
    <div aria-busy={loading || undefined} className={className}>
      <AnimatePresence mode="wait" initial={false}>
        {loading ? (
          <motion.div
            key={`sk-${preset}-${repeat}`}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="space-y-3"
          >
            {Array.from({ length: Math.max(1, repeat) }).map((_, i) => (
              <React.Fragment key={i}>{renderPresetBlock(preset, animation)}</React.Fragment>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="sk-content"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               FormaTreeView                                */
/* -------------------------------------------------------------------------- */

export interface FormaTreeNode {
  id: string;
  label: string;
  meta?: string;
  children?: FormaTreeNode[];
  hasLazyChildren?: boolean;
  disabled?: boolean;
}

export type FormaTreeIndentColor = 'zinc' | 'accent' | 'emerald' | 'amber';

export interface FormaTreeViewProps {
  nodes: FormaTreeNode[];
  selectable?: boolean;
  selectedIds?: string[];
  onSelectChange?: (ids: string[]) => void;
  activeId?: string | null;
  onActivate?: (node: FormaTreeNode) => void;
  searchable?: boolean;
  defaultExpandedIds?: string[];
  /** Vuetify 3.12+ indent-lines: show vertical hierarchy guide rails */
  indentLines?: boolean;
  /** Vuetify 3.12+ indent-lines-color */
  indentLinesColor?: FormaTreeIndentColor;
  /** Vuetify 3.12+ indent-lines-opacity (0.15 - 1) */
  indentLinesOpacity?: number;
  onLazyLoad?: (node: FormaTreeNode) => Promise<FormaTreeNode[]>;
  loading?: boolean;
  className?: string;
}

const TREE_INDENT_COLOR_CLASS: Record<FormaTreeIndentColor, string> = {
  zinc: 'bg-zinc-300 dark:bg-zinc-700',
  accent: 'bg-[var(--forma-accent)]',
  emerald: 'bg-emerald-500 dark:bg-emerald-400',
  amber: 'bg-amber-500 dark:bg-amber-400',
};

function collectLeafIds(node: FormaTreeNode): string[] {
  if (!node.children || node.children.length === 0) return [node.id];
  return node.children.flatMap(collectLeafIds);
}

function filterTree(nodes: FormaTreeNode[], q: string): { filtered: FormaTreeNode[]; expandIds: string[] } {
  if (!q) return { filtered: nodes, expandIds: [] };
  const expandIds: string[] = [];
  const walk = (list: FormaTreeNode[]): FormaTreeNode[] => {
    const out: FormaTreeNode[] = [];
    for (const item of list) {
      const selfMatch =
        item.label.toLowerCase().includes(q) || (item.meta?.toLowerCase().includes(q) ?? false);
      const childMatches = item.children ? walk(item.children) : [];
      if (selfMatch || childMatches.length > 0) {
        if (childMatches.length > 0) expandIds.push(item.id);
        out.push({
          ...item,
          children: childMatches.length > 0 ? childMatches : item.children,
        });
      }
    }
    return out;
  };
  return { filtered: walk(nodes), expandIds };
}

function TreeLabelHighlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-[2px] bg-[var(--forma-accent-soft)] px-0.5 font-semibold text-[var(--forma-accent)]">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

export function FormaTreeView({
  nodes,
  selectable = true,
  selectedIds = [],
  onSelectChange,
  activeId = null,
  onActivate,
  searchable = true,
  defaultExpandedIds = [],
  indentLines = true,
  indentLinesColor = 'zinc',
  indentLinesOpacity = 0.65,
  onLazyLoad,
  loading = false,
  className,
}: FormaTreeViewProps) {
  const [lazyChildrenMap, setLazyChildrenMap] = useState<Record<string, FormaTreeNode[]>>({});
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(defaultExpandedIds));
  const [lazyLoadingIds, setLazyLoadingIds] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState('');

  const treeData = useMemo(() => {
    const mergeLazy = (list: FormaTreeNode[]): FormaTreeNode[] =>
      list.map((n) => {
        const loaded = lazyChildrenMap[n.id];
        if (loaded) {
          return { ...n, children: mergeLazy(loaded), hasLazyChildren: false };
        }
        if (n.children) {
          return { ...n, children: mergeLazy(n.children) };
        }
        return n;
      });
    return mergeLazy(nodes);
  }, [nodes, lazyChildrenMap]);

  const { filtered, expandIds: searchExpandIds } = useMemo(
    () => filterTree(treeData, query.trim().toLowerCase()),
    [treeData, query]
  );

  const effectiveExpanded = useMemo(() => {
    if (!query.trim()) return expanded;
    return new Set([...expanded, ...searchExpandIds]);
  }, [expanded, query, searchExpandIds]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const toggleExpand = async (node: FormaTreeNode) => {
    if (loading) return;
    const isOpen = effectiveExpanded.has(node.id);
    if (isOpen) {
      setExpanded((prev) => {
        const next = new Set(prev);
        next.delete(node.id);
        return next;
      });
      return;
    }

    if (node.hasLazyChildren && (!node.children || node.children.length === 0) && onLazyLoad) {
      setLazyLoadingIds((prev) => new Set(prev).add(node.id));
      try {
        const loaded = await onLazyLoad(node);
        setLazyChildrenMap((prev) => ({ ...prev, [node.id]: loaded }));
        setExpanded((prev) => new Set(prev).add(node.id));
      } finally {
        setLazyLoadingIds((prev) => {
          const next = new Set(prev);
          next.delete(node.id);
          return next;
        });
      }
      return;
    }

    setExpanded((prev) => new Set(prev).add(node.id));
  };

  const toggleCheck = (node: FormaTreeNode) => {
    if (!onSelectChange || loading || node.disabled) return;
    const leaves = collectLeafIds(node);
    const allChecked = leaves.every((id) => selectedSet.has(id));
    const next = new Set(selectedSet);
    if (allChecked) {
      leaves.forEach((id) => next.delete(id));
    } else {
      leaves.forEach((id) => next.add(id));
    }
    onSelectChange(Array.from(next));
  };

  const renderNode = (node: FormaTreeNode, depth: number) => {
    const hasKids = Boolean((node.children && node.children.length > 0) || node.hasLazyChildren);
    const isOpen = effectiveExpanded.has(node.id);
    const isLazyBusy = lazyLoadingIds.has(node.id);
    const isActive = activeId === node.id;

    const leaves = collectLeafIds(node);
    const checkedCount = leaves.filter((id) => selectedSet.has(id)).length;
    const isChecked = leaves.length > 0 && checkedCount === leaves.length;
    const isIndeterminate = checkedCount > 0 && checkedCount < leaves.length;

    return (
      <div key={node.id}>
        <div
          style={{ paddingLeft: `${depth * 18 + 8}px` }}
          className={cn(
            'group relative flex items-center gap-1.5 rounded-[var(--forma-radius-sm)] pr-2.5 py-1.5 text-xs transition-colors',
            isActive
              ? 'bg-[var(--forma-accent-soft)] text-[var(--forma-accent)] font-medium'
              : 'text-zinc-700 hover:bg-zinc-100/80 dark:text-zinc-300 dark:hover:bg-zinc-800/70',
            (node.disabled || loading) && 'opacity-55'
          )}
        >
          {indentLines &&
            depth > 0 &&
            Array.from({ length: depth }, (_, level) => (
              <span
                key={level}
                aria-hidden="true"
                style={{
                  left: `${level * 18 + 17}px`,
                  opacity: Math.max(0.15, Math.min(1, indentLinesOpacity)),
                }}
                className={cn(
                  'pointer-events-none absolute top-0 bottom-0 w-px',
                  TREE_INDENT_COLOR_CLASS[indentLinesColor]
                )}
              />
            ))}
          <button
            type="button"
            disabled={!hasKids || loading}
            onClick={() => hasKids && toggleExpand(node)}
            aria-label={isOpen ? `收起 ${node.label}` : `展开 ${node.label}`}
            className={cn(
              'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[var(--forma-radius-sm)] text-zinc-400 transition-colors hover:bg-zinc-200/70 dark:hover:bg-zinc-700',
              hasKids ? 'cursor-pointer' : 'pointer-events-none opacity-0'
            )}
          >
            {isLazyBusy ? (
              <Loader2 className="h-3 w-3 animate-spin text-[var(--forma-accent)]" />
            ) : (
              <ChevronRight
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-150',
                  isOpen && 'rotate-90'
                )}
              />
            )}
          </button>

          {selectable && (
            <FormaCheckbox
              checked={isChecked}
              indeterminate={isIndeterminate}
              disabled={node.disabled || loading}
              onChange={() => toggleCheck(node)}
            />
          )}

          <button
            type="button"
            disabled={node.disabled || loading}
            onClick={() => {
              onActivate?.(node);
              if (hasKids) void toggleExpand(node);
            }}
            className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
          >
            {hasKids ? (
              isOpen ? (
                <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[var(--forma-accent)]" />
              ) : (
                <Folder className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
              )
            ) : (
              <FileText className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            )}
            <span className="truncate">
              <TreeLabelHighlight text={node.label} query={query} />
            </span>
            {node.meta && (
              <span className="ml-auto shrink-0 font-mono text-[11px] text-zinc-400">
                {node.meta}
              </span>
            )}
          </button>
        </div>

        {node.children && node.children.length > 0 && (
          <FormaPresenceCollapse show={isOpen}>
            <div>{node.children.map((child) => renderNode(child, depth + 1))}</div>
          </FormaPresenceCollapse>
        )}
      </div>
    );
  };

  return (
    <div
      aria-busy={loading || undefined}
      className={cn(
        'rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white/90 p-3 dark:border-zinc-800 dark:bg-zinc-900/85',
        className
      )}
    >
      {searchable && (
        <div className="mb-2.5">
          <FormaInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="检索目录节点、权限项或模块名..."
            leftIcon={<Search className="h-3.5 w-3.5" />}
            clearable
            onClear={() => setQuery('')}
            loading={loading}
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="py-8 text-center text-xs text-zinc-500">未找到匹配的树形节点</div>
      ) : (
        <div role="tree" className="space-y-0.5">
          {filtered.map((n) => renderNode(n, 0))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               FormaTimeline                                */
/* -------------------------------------------------------------------------- */

export type TimelineTone = 'default' | 'accent' | 'success' | 'warning' | 'danger';

export interface FormaTimelineItem {
  id: string;
  time: string;
  title: string;
  description?: string;
  tone?: TimelineTone;
  /** Vuetify 3.8+ per-item side override in alternate layout ('start' = left, 'end' = right) */
  side?: 'start' | 'end';
  icon?: React.ReactNode;
  extra?: React.ReactNode;
}

export interface FormaTimelineProps {
  items: FormaTimelineItem[];
  align?: 'left' | 'alternate' | 'compact';
  loading?: boolean;
  className?: string;
}

const TIMELINE_TONE: Record<TimelineTone, string> = {
  default: 'border-zinc-300 bg-white text-zinc-600 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-300',
  accent: 'border-[var(--forma-accent)] bg-[var(--forma-accent)] text-white',
  success: 'border-emerald-500 bg-emerald-500 text-white',
  warning: 'border-amber-500 bg-amber-500 text-white',
  danger: 'border-rose-500 bg-rose-500 text-white',
};

export function FormaTimeline({
  items,
  align = 'left',
  loading = false,
  className,
}: FormaTimelineProps) {
  if (loading) {
    return <FormaSkeletonLoader preset="list-item-avatar" repeat={3} className={className} />;
  }

  return (
    <ol className={cn('relative space-y-5', className)}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        const tone = item.tone ?? 'default';
        const isRightAlt =
          align === 'alternate' &&
          (item.side ? item.side === 'end' : idx % 2 === 1);

        if (align === 'alternate') {
          return (
            <li key={item.id} className="relative grid grid-cols-[1fr_28px_1fr] items-start gap-3">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="absolute top-6 bottom-[-24px] left-1/2 w-px -translate-x-1/2 bg-zinc-200 dark:bg-zinc-800"
                />
              )}

              <div className={cn('pt-0.5', isRightAlt ? 'text-right' : 'text-right')}>
                {isRightAlt ? (
                  <span className="font-mono text-xs tabular-nums text-zinc-400">{item.time}</span>
                ) : (
                  <div className="rounded-[var(--forma-radius)] border border-zinc-200/80 bg-white p-3.5 text-left dark:border-zinc-800 dark:bg-zinc-900">
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {item.title}
                    </p>
                    {item.description && (
                      <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                        {item.description}
                      </p>
                    )}
                    {item.extra && <div className="mt-2">{item.extra}</div>}
                  </div>
                )}
              </div>

              <div className="relative z-10 flex justify-center pt-1">
                <span
                  className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-full border-2 shadow-xs',
                    TIMELINE_TONE[tone]
                  )}
                >
                  {item.icon ? (
                    <span className="scale-75">{item.icon}</span>
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  )}
                </span>
              </div>

              <div className="pt-0.5">
                {isRightAlt ? (
                  <div className="rounded-[var(--forma-radius)] border border-zinc-200/80 bg-white p-3.5 text-left dark:border-zinc-800 dark:bg-zinc-900">
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {item.title}
                    </p>
                    {item.description && (
                      <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                        {item.description}
                      </p>
                    )}
                    {item.extra && <div className="mt-2">{item.extra}</div>}
                  </div>
                ) : (
                  <span className="font-mono text-xs tabular-nums text-zinc-400">{item.time}</span>
                )}
              </div>
            </li>
          );
        }

        return (
          <li key={item.id} className="relative flex gap-3.5">
            {!isLast && (
              <span
                aria-hidden="true"
                className="absolute top-6 bottom-[-24px] left-[11px] w-px bg-zinc-200 dark:bg-zinc-800"
              />
            )}
            <span
              className={cn(
                'relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2',
                TIMELINE_TONE[tone]
              )}
            >
              {item.icon ? (
                <span className="scale-75">{item.icon}</span>
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
              )}
            </span>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{item.title}</p>
                <span className="font-mono text-[11px] tabular-nums text-zinc-400">
                  {item.time}
                </span>
              </div>
              {align !== 'compact' && item.description && (
                <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {item.description}
                </p>
              )}
              {item.extra && <div className="mt-2">{item.extra}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */
/*                               FormaEmptyState                              */
/* -------------------------------------------------------------------------- */

export interface FormaEmptyStateProps {
  tone?: 'default' | 'search' | 'error' | 'locked';
  icon?: React.ReactNode;
  title: string;
  description?: string;
  primaryAction?: { label: string; onClick: () => void; loading?: boolean };
  secondaryAction?: { label: string; onClick: () => void };
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function FormaEmptyState({
  tone = 'default',
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  size = 'md',
  className,
}: FormaEmptyStateProps) {
  const DefaultIcon =
    tone === 'search'
      ? SearchX
      : tone === 'error'
        ? AlertTriangle
        : tone === 'locked'
          ? Lock
          : Inbox;

  const toneBg =
    tone === 'error'
      ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-400'
      : tone === 'locked'
        ? 'border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-400'
        : 'border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400';

  const pad = size === 'sm' ? 'py-6 px-4' : size === 'lg' ? 'py-14 px-8' : 'py-10 px-6';

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-[var(--forma-radius-lg)] border border-dashed border-zinc-200/90 bg-white/75 text-center dark:border-zinc-800 dark:bg-zinc-900/50',
        pad,
        className
      )}
    >
      <div
        className={cn(
          'flex h-12 w-12 items-center justify-center rounded-[var(--forma-radius-lg)] border',
          toneBg
        )}
      >
        {icon ?? <DefaultIcon className="h-5 w-5" />}
      </div>
      <h4 className="mt-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</h4>
      {description && (
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          {description}
        </p>
      )}
      {(primaryAction || secondaryAction) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {primaryAction && (
            <FormaButton
              size="sm"
              loading={primaryAction.loading}
              onClick={primaryAction.onClick}
            >
              {primaryAction.label}
            </FormaButton>
          )}
          {secondaryAction && (
            <FormaButton size="sm" variant="outline" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </FormaButton>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                FormaDivider                                */
/* -------------------------------------------------------------------------- */

export interface FormaDividerProps {
  orientation?: 'horizontal' | 'vertical';
  label?: string;
  labelAlign?: 'left' | 'center' | 'right';
  variant?: 'solid' | 'dashed' | 'dotted';
  inset?: boolean;
  className?: string;
}

export function FormaDivider({
  orientation = 'horizontal',
  label,
  labelAlign = 'center',
  variant = 'solid',
  inset = false,
  className,
}: FormaDividerProps) {
  const borderStyle =
    variant === 'dashed'
      ? 'border-dashed'
      : variant === 'dotted'
        ? 'border-dotted'
        : 'border-solid';

  if (orientation === 'vertical') {
    return (
      <span
        role="separator"
        aria-orientation="vertical"
        className={cn(
          'inline-block self-stretch border-l border-zinc-200 dark:border-zinc-800',
          borderStyle,
          inset && 'my-1.5',
          className
        )}
      />
    );
  }

  if (!label) {
    return (
      <hr
        className={cn(
          'border-0 border-t border-zinc-200 dark:border-zinc-800',
          borderStyle,
          inset && 'mx-4',
          className
        )}
      />
    );
  }

  return (
    <div
      role="separator"
      className={cn('flex items-center gap-3', inset && 'mx-4', className)}
    >
      <span
        className={cn(
          'border-t border-zinc-200 dark:border-zinc-800',
          borderStyle,
          labelAlign === 'left' ? 'w-6 shrink-0' : 'flex-1'
        )}
      />
      <span className="shrink-0 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {label}
      </span>
      <span
        className={cn(
          'border-t border-zinc-200 dark:border-zinc-800',
          borderStyle,
          labelAlign === 'right' ? 'w-6 shrink-0' : 'flex-1'
        )}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                             FormaVirtualScroll                             */
/* -------------------------------------------------------------------------- */

export interface FormaVirtualScrollProps<T> {
  items: T[];
  itemHeight: number;
  height: number;
  overscan?: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  scrollToIndex?: number | null;
  loading?: boolean;
  className?: string;
}

export function FormaVirtualScroll<T>({
  items,
  itemHeight,
  height,
  overscan = 5,
  renderItem,
  scrollToIndex = null,
  loading = false,
  className,
}: FormaVirtualScrollProps<T>) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);

  useEffect(() => {
    if (scrollToIndex === null || scrollToIndex === undefined || !viewportRef.current) return;
    const clamped = Math.max(0, Math.min(items.length - 1, scrollToIndex));
    viewportRef.current.scrollTo({ top: clamped * itemHeight, behavior: 'smooth' });
  }, [scrollToIndex, itemHeight, items.length]);

  const totalHeight = items.length * itemHeight;
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const visibleCount = Math.ceil(height / itemHeight) + overscan * 2;
  const endIndex = Math.min(items.length - 1, startIndex + visibleCount);

  const visibleSlice: { item: T; index: number }[] = [];
  for (let i = startIndex; i <= endIndex; i += 1) {
    visibleSlice.push({ item: items[i], index: i });
  }

  return (
    <div
      aria-busy={loading || undefined}
      className={cn(
        'relative overflow-hidden rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white dark:border-zinc-800 dark:bg-zinc-900',
        className
      )}
    >
      <div
        ref={viewportRef}
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        style={{ height }}
        className="overflow-y-auto"
      >
        <div style={{ height: totalHeight, position: 'relative' }}>
          {visibleSlice.map(({ item, index }) => (
            <div
              key={index}
              style={{
                position: 'absolute',
                top: index * itemHeight,
                left: 0,
                right: 0,
                height: itemHeight,
              }}
            >
              {renderItem(item, index)}
            </div>
          ))}
        </div>
      </div>

      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/60 backdrop-blur-[1px] dark:bg-zinc-950/60">
          <div className="inline-flex items-center gap-2 rounded-[var(--forma-radius)] border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--forma-accent)]" />
            <span>同步虚拟列表数据源...</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               FormaSparkline                               */
/* -------------------------------------------------------------------------- */

export interface FormaSparklineProps {
  data: number[];
  labels?: string[];
  variant?: 'line' | 'area' | 'bar';
  smooth?: boolean;
  color?: string;
  width?: number;
  height?: number;
  interactive?: boolean;
  unit?: string;
  className?: string;
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function FormaSparkline({
  data,
  labels,
  variant = 'area',
  smooth = true,
  color = 'var(--forma-accent)',
  width = 220,
  height = 56,
  interactive = true,
  unit = '',
  className,
}: FormaSparklineProps) {
  const rawGradId = useId();
  const gradId = `spark-${rawGradId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const safeData = data.length > 0 ? data : [0];
  const minVal = Math.min(...safeData);
  const maxVal = Math.max(...safeData);
  const span = Math.max(1e-6, maxVal - minVal);
  const padX = 6;
  const padY = 6;
  const innerW = Math.max(1, width - padX * 2);
  const innerH = Math.max(1, height - padY * 2);

  const points = safeData.map((v, idx) => {
    const x =
      safeData.length === 1
        ? width / 2
        : padX + (idx / (safeData.length - 1)) * innerW;
    const y = padY + (1 - (v - minVal) / span) * innerH;
    return { x, y, v };
  });

  const linePath = smooth
    ? buildSmoothPath(points)
    : points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`
      : '';

  const activePoint = hoverIdx !== null ? points[hoverIdx] : null;
  const barW = Math.max(3, innerW / safeData.length - 3);

  return (
    <div className={cn('relative inline-flex flex-col', className)}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        onMouseLeave={() => setHoverIdx(null)}
        onMouseMove={(e) => {
          if (!interactive || safeData.length === 0) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * width;
          const ratio = Math.max(0, Math.min(1, (relX - padX) / innerW));
          const idx = Math.round(ratio * (safeData.length - 1));
          setHoverIdx(idx);
        }}
        className="overflow-visible select-none"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {variant === 'bar' ? (
          points.map((p, idx) => {
            const barH = Math.max(2, height - padY - p.y);
            const active = hoverIdx === idx;
            return (
              <rect
                key={idx}
                x={p.x - barW / 2}
                y={p.y}
                width={barW}
                height={barH}
                rx={2}
                fill={color}
                fillOpacity={hoverIdx === null ? 0.78 : active ? 1 : 0.35}
                className="transition-opacity duration-100"
              />
            );
          })
        ) : (
          <>
            {variant === 'area' && areaPath && (
              <path d={areaPath} fill={`url(#${gradId})`} />
            )}
            <path
              d={linePath}
              fill="none"
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {activePoint && (
              <>
                <line
                  x1={activePoint.x}
                  x2={activePoint.x}
                  y1={padY}
                  y2={height - padY}
                  stroke={color}
                  strokeOpacity={0.35}
                  strokeDasharray="2 2"
                />
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r={3.5}
                  fill={color}
                  stroke="white"
                  strokeWidth={1.5}
                />
              </>
            )}
          </>
        )}
      </svg>

      {interactive && activePoint && hoverIdx !== null && (
        <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[var(--forma-radius-sm)] bg-zinc-900 px-2 py-0.5 font-mono text-[10px] tabular-nums text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900">
          {labels?.[hoverIdx] ? `${labels[hoverIdx]} · ` : `#${hoverIdx + 1} · `}
          {activePoint.v}
          {unit}
        </div>
      )}
    </div>
  );
}
