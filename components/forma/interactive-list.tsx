'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, Reorder, motion, useDragControls } from 'motion/react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  GripVertical,
  Inbox,
  Loader2,
  Pin,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { FormaScrollArea } from './scroll-area';
import { FormaAutoHeight, FormaPresenceCollapse } from './reveal';
import { FormaMultiProgress } from './layout-kit';

export interface InteractiveListItem {
  id: string;
  title: string;
  subtitle?: string;
  category?: string;
  meta?: string;
  status: 'todo' | 'in_progress' | 'done';
  pinned?: boolean;
  starred?: boolean;
  details?: string;
  progress?: number;
  tags?: string[];
}

export type FormaListVariant = 'divided' | 'bordered' | 'detached';
export type FormaListDensity = 'compact' | 'default' | 'spacious';

type FilterTab = 'all' | 'active' | 'done' | 'starred';

const ITEM_EASE = [0.22, 1, 0.36, 1] as const;

function ListRow({
  item,
  variant,
  density,
  reorderable,
  selectable,
  expandable,
  selected,
  expanded,
  locked = false,
  onToggleSelect,
  onToggleExpand,
  onToggleDone,
  onTogglePin,
  onToggleStar,
  onDelete,
}: {
  item: InteractiveListItem;
  variant: FormaListVariant;
  density: FormaListDensity;
  reorderable: boolean;
  selectable: boolean;
  expandable: boolean;
  selected: boolean;
  expanded: boolean;
  locked?: boolean;
  onToggleSelect: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onToggleDone: (id: string) => void;
  onTogglePin: (id: string) => void;
  onToggleStar: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const dragControls = useDragControls();
  const [dragging, setDragging] = useState(false);

  const padClass: Record<FormaListDensity, string> = {
    compact: 'px-3 py-2',
    default: 'px-3.5 py-3',
    spacious: 'px-4 py-3.5',
  };

  const rowSurfaceClass =
    variant === 'detached'
      ? cn(
          'rounded-[var(--forma-radius)] border bg-white dark:bg-zinc-900',
          selected
            ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)]/40'
            : 'border-zinc-200/85 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700'
        )
      : cn(
          'bg-white dark:bg-zinc-900',
          selected
            ? 'bg-[var(--forma-accent-soft)]/50'
            : 'hover:bg-zinc-50/90 dark:hover:bg-zinc-800/45'
        );

  const isDone = item.status === 'done';

  const rowInner = (
    <div
      className={cn(
        'group relative transition-colors duration-150',
        rowSurfaceClass,
        dragging &&
          'z-30 rounded-[var(--forma-radius)] border border-[var(--forma-accent)]/60 bg-white shadow-lg shadow-zinc-900/10 dark:bg-zinc-900 dark:shadow-black/50'
      )}
    >
      <div className={cn('flex items-center gap-2.5', padClass[density])}>
        {/* Drag Handle */}
        {reorderable && (
          <button
            type="button"
            disabled={locked}
            aria-label={`拖拽排序：${item.title}`}
            onPointerDown={(e) => {
              if (!locked) dragControls.start(e);
            }}
            className={cn(
              'flex h-6 w-5 shrink-0 touch-none items-center justify-center rounded text-zinc-300 transition-colors dark:text-zinc-600',
              locked
                ? 'cursor-not-allowed opacity-40'
                : 'hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300 cursor-grab active:cursor-grabbing'
            )}
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>
        )}

        {/* Multi-select Checkbox */}
        {selectable && (
          <button
            type="button"
            disabled={locked}
            role="checkbox"
            aria-checked={selected}
            aria-label={`选中 ${item.title}`}
            onClick={() => onToggleSelect(item.id)}
            className={cn(
              'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors',
              locked ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
              selected
                ? 'border-transparent bg-[var(--forma-accent)] text-white'
                : 'border-zinc-300 bg-white hover:border-zinc-400 dark:border-zinc-600 dark:bg-zinc-950'
            )}
          >
            {selected && <Check className="h-3 w-3 stroke-[2.75]" />}
          </button>
        )}

        {/* Status Toggle Button */}
        <button
          type="button"
          disabled={locked}
          aria-label={isDone ? '标记为进行中' : '标记为已完成'}
          onClick={() => onToggleDone(item.id)}
          className={cn(
            'shrink-0 transition-colors',
            locked ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
            isDone
              ? 'text-emerald-600 dark:text-emerald-400'
              : item.status === 'in_progress'
                ? 'text-[var(--forma-accent)]'
                : 'text-zinc-300 hover:text-zinc-500 dark:text-zinc-600 dark:hover:text-zinc-400'
          )}
        >
          {isDone ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Circle className="h-4 w-4" />
          )}
        </button>

        {/* Main Content */}
        <button
          type="button"
          disabled={locked}
          onClick={() => expandable && !locked && onToggleExpand(item.id)}
          className={cn(
            'min-w-0 flex-1 text-left',
            locked ? 'cursor-not-allowed' : expandable ? 'cursor-pointer' : 'cursor-default'
          )}
        >
          <div className="flex items-center gap-2">
            {item.pinned && (
              <Pin
                className="h-3 w-3 shrink-0 text-[var(--forma-accent)]"
                aria-label="已置顶"
              />
            )}
            <span
              className={cn(
                'truncate text-sm font-medium transition-colors',
                isDone
                  ? 'text-zinc-400 line-through dark:text-zinc-500'
                  : 'text-zinc-900 dark:text-zinc-100'
              )}
            >
              {item.title}
            </span>
            {item.category && (
              <span className="hidden shrink-0 rounded-[4px] border border-zinc-200/80 bg-zinc-50 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 sm:inline-block dark:border-zinc-700/80 dark:bg-zinc-800/80 dark:text-zinc-400">
                {item.category}
              </span>
            )}
          </div>

          {item.subtitle && density !== 'compact' && (
            <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
              {item.subtitle}
            </p>
          )}
        </button>

        {/* Meta + Hover / Inline Actions */}
        <div className="flex shrink-0 items-center gap-1">
          {item.meta && (
            <span className="mr-1 hidden font-mono text-[11px] tabular-nums text-zinc-400 md:inline">
              {item.meta}
            </span>
          )}

          <button
            type="button"
            disabled={locked}
            aria-label={item.pinned ? '取消置顶' : '置顶该项'}
            onClick={() => onTogglePin(item.id)}
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-[var(--forma-radius-sm)] transition-colors',
              locked ? 'cursor-not-allowed opacity-40' : 'cursor-pointer',
              item.pinned
                ? 'bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                : 'text-zinc-400 opacity-60 hover:bg-zinc-100 hover:text-zinc-700 hover:opacity-100 group-hover:opacity-100 dark:hover:bg-zinc-800 dark:hover:text-zinc-200'
            )}
          >
            <Pin className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            disabled={locked}
            aria-label={item.starred ? '取消星标' : '加星标'}
            onClick={() => onToggleStar(item.id)}
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-[var(--forma-radius-sm)] transition-colors',
              locked ? 'cursor-not-allowed opacity-40' : 'cursor-pointer',
              item.starred
                ? 'text-amber-500 hover:bg-amber-500/10'
                : 'text-zinc-400 opacity-60 hover:bg-zinc-100 hover:text-amber-500 hover:opacity-100 group-hover:opacity-100 dark:hover:bg-zinc-800'
            )}
          >
            <Star className={cn('h-3.5 w-3.5', item.starred && 'fill-amber-400')} />
          </button>

          <button
            type="button"
            disabled={locked}
            aria-label={`删除 ${item.title}`}
            onClick={() => onDelete(item.id)}
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-[var(--forma-radius-sm)] text-zinc-400 opacity-60 transition-colors',
              locked
                ? 'cursor-not-allowed opacity-40'
                : 'hover:bg-rose-50 hover:text-rose-600 hover:opacity-100 group-hover:opacity-100 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 cursor-pointer'
            )}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>

          {expandable && (
            <button
              type="button"
              disabled={locked}
              aria-expanded={expanded}
              aria-label={expanded ? '收起详情' : '展开详情'}
              onClick={() => onToggleExpand(item.id)}
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-[var(--forma-radius-sm)] text-zinc-400 transition-colors',
                locked
                  ? 'cursor-not-allowed opacity-40'
                  : 'hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer'
              )}
            >
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-200',
                  expanded && 'rotate-180'
                )}
              />
            </button>
          )}
        </div>
      </div>

      {/* Smoothly Expanding Row Details */}
      <FormaPresenceCollapse show={expandable && expanded}>
        <div className="border-t border-zinc-100 bg-zinc-50/70 px-4 py-3 text-xs dark:border-zinc-800/80 dark:bg-zinc-950/50">
          <div className="space-y-2.5 pl-6">
            {item.details && (
              <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
                {item.details}
              </p>
            )}
            {item.progress !== undefined && (
              <FormaMultiProgress
                label="当前子任务完成度"
                value={isDone ? 100 : item.progress}
                size="sm"
                status={isDone ? 'success' : 'default'}
                labelPosition="right"
              />
            )}
            {item.tags && item.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-[4px] border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </FormaPresenceCollapse>
    </div>
  );

  if (reorderable) {
    return (
      <Reorder.Item
        value={item}
        dragListener={false}
        dragControls={dragControls}
        onDragStart={() => setDragging(true)}
        onDragEnd={() => setDragging(false)}
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.22, ease: ITEM_EASE }}
        className="list-none overflow-hidden"
      >
        {rowInner}
      </Reorder.Item>
    );
  }

  return (
    <motion.li
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.22, ease: ITEM_EASE }}
      className="list-none overflow-hidden"
    >
      {rowInner}
    </motion.li>
  );
}

export function FormaInteractiveList({
  items,
  onChange,
  variant = 'bordered',
  density = 'default',
  reorderable = true,
  selectable = true,
  expandable = true,
  allowCreate = true,
  searchable = true,
  loading = false,
  maxHeightClassName = 'max-h-[420px]',
  className,
}: {
  items: InteractiveListItem[];
  onChange: (next: InteractiveListItem[]) => void;
  variant?: FormaListVariant;
  density?: FormaListDensity;
  reorderable?: boolean;
  selectable?: boolean;
  expandable?: boolean;
  allowCreate?: boolean;
  searchable?: boolean;
  loading?: boolean;
  maxHeightClassName?: string;
  className?: string;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterTab>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id ?? null);
  const [newTitle, setNewTitle] = useState('');

  // Keep pinned items first while preserving manual order within pinned/unpinned groups
  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'active' && item.status === 'done') return false;
      if (filter === 'done' && item.status !== 'done') return false;
      if (filter === 'starred' && !item.starred) return false;
      if (q) {
        const hit =
          item.title.toLowerCase().includes(q) ||
          item.subtitle?.toLowerCase().includes(q) ||
          item.category?.toLowerCase().includes(q) ||
          item.tags?.some((t) => t.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [items, filter, query]);

  const canReorderNow = !loading && reorderable && filter === 'all' && query.trim() === '';

  const activeSelectedIds = useMemo(
    () => selectedIds.filter((id) => items.some((i) => i.id === id)),
    [selectedIds, items]
  );

  const allVisibleSelected =
    visibleItems.length > 0 &&
    visibleItems.every((item) => activeSelectedIds.includes(item.id));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const created: InteractiveListItem = {
      id: `item-${Date.now()}`,
      title: trimmed,
      subtitle: '刚刚由动态列表快捷创建，可拖拽排序或点击展开详情',
      category: '新增任务',
      meta: '刚刚',
      status: 'in_progress',
      progress: 20,
      details: '这是新创建的列表条目，支持多选批处理、置顶、星标收藏与平滑展开/移除动画。',
      tags: ['Dynamic', 'FormaList'],
    };
    onChange([created, ...items]);
    setNewTitle('');
    setExpandedId(created.id);
  };

  const toggleSelect = (id: string) => {
    if (loading) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (loading) return;
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleItems.map((i) => i.id));
    }
  };

  const toggleDone = (id: string) => {
    if (loading) return;
    onChange(
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'done' ? 'in_progress' : 'done',
              progress: item.status === 'done' ? 60 : 100,
            }
          : item
      )
    );
  };

  const togglePin = (id: string) => {
    if (loading) return;
    const toggled = items.map((item) =>
      item.id === id ? { ...item, pinned: !item.pinned } : item
    );
    // Float pinned items gracefully to top
    const pinned = toggled.filter((i) => i.pinned);
    const others = toggled.filter((i) => !i.pinned);
    onChange([...pinned, ...others]);
  };

  const toggleStar = (id: string) => {
    if (loading) return;
    onChange(
      items.map((item) =>
        item.id === id ? { ...item, starred: !item.starred } : item
      )
    );
  };

  const deleteItem = (id: string) => {
    if (loading) return;
    onChange(items.filter((item) => item.id !== id));
    setSelectedIds((prev) => prev.filter((x) => x !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const batchComplete = () => {
    if (loading) return;
    const set = new Set(activeSelectedIds);
    onChange(
      items.map((item) =>
        set.has(item.id) ? { ...item, status: 'done', progress: 100 } : item
      )
    );
    setSelectedIds([]);
  };

  const batchPin = () => {
    if (loading) return;
    const set = new Set(activeSelectedIds);
    const updated = items.map((item) =>
      set.has(item.id) ? { ...item, pinned: true } : item
    );
    onChange([...updated.filter((i) => i.pinned), ...updated.filter((i) => !i.pinned)]);
    setSelectedIds([]);
  };

  const batchDelete = () => {
    if (loading) return;
    const set = new Set(activeSelectedIds);
    onChange(items.filter((item) => !set.has(item.id)));
    setSelectedIds([]);
  };

  const stats = useMemo(() => {
    const done = items.filter((i) => i.status === 'done').length;
    const starred = items.filter((i) => i.starred).length;
    return { total: items.length, active: items.length - done, done, starred };
  }, [items]);

  return (
    <div aria-busy={loading || undefined} className={cn('w-full space-y-3', className)}>
      {/* Top Toolbar: Filter Tabs + Search */}
      {searchable && (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div
            className={cn(
              'flex flex-wrap items-center gap-1 rounded-[var(--forma-radius)] border border-zinc-200/80 bg-zinc-100/70 p-1 text-xs dark:border-zinc-800 dark:bg-zinc-900/70',
              loading && 'opacity-70'
            )}
          >
            {(
              [
                { id: 'all', label: `全部 ${stats.total}` },
                { id: 'active', label: `进行中 ${stats.active}` },
                { id: 'done', label: `已完成 ${stats.done}` },
                { id: 'starred', label: `星标 ${stats.starred}` },
              ] as Array<{ id: FilterTab; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                disabled={loading}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  'rounded-[var(--forma-radius-sm)] px-2.5 py-1 font-medium tabular-nums transition-colors',
                  loading ? 'cursor-not-allowed' : 'cursor-pointer',
                  filter === tab.id
                    ? 'bg-white text-zinc-900 shadow-2xs dark:bg-zinc-800 dark:text-zinc-100'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative flex min-w-[180px] flex-1 items-center sm:max-w-[220px]">
            {loading ? (
              <Loader2 className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 animate-spin text-[var(--forma-accent)]" />
            ) : (
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400" />
            )}
            <input
              type="text"
              disabled={loading}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="筛选标题、分类或标签..."
              className="h-8 w-full rounded-[var(--forma-radius)] border border-zinc-200 bg-white pr-7 pl-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-[var(--forma-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--forma-accent-ring)] disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-70 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:disabled:bg-zinc-900/60"
            />
            <AnimatePresence>
              {query && !loading && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.75 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.75 }}
                  onClick={() => setQuery('')}
                  aria-label="清空列表搜索"
                  className="absolute right-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Quick Inline Add Bar */}
      <FormaPresenceCollapse show={allowCreate}>
        <form onSubmit={handleCreate} className="flex items-center gap-2">
          <input
            type="text"
            disabled={loading}
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="输入新条目名称，按 Enter 动态插入顶部..."
            className="h-9 min-w-0 flex-1 rounded-[var(--forma-radius)] border border-zinc-200 bg-white px-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-[var(--forma-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--forma-accent-ring)] disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-70 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:disabled:bg-zinc-900/60"
          />
          <button
            type="submit"
            disabled={loading || !newTitle.trim()}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[var(--forma-radius)] bg-[var(--forma-accent)] px-3 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            <span>新增条目</span>
          </button>
        </form>
      </FormaPresenceCollapse>

      {/* Smoothly Appearing Batch Action Bar */}
      <FormaPresenceCollapse show={selectable && activeSelectedIds.length > 0}>
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--forma-radius)] border border-[var(--forma-accent)]/30 bg-[var(--forma-accent-soft)] px-3.5 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium text-[var(--forma-accent)]">
            <span className="font-mono tabular-nums">
              已选中 {activeSelectedIds.length} 项
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={batchComplete}
              className="rounded-[var(--forma-radius-sm)] bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-800 shadow-2xs transition-colors hover:text-[var(--forma-accent)] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-900 dark:text-zinc-200 cursor-pointer"
            >
              批量完成
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={batchPin}
              className="rounded-[var(--forma-radius-sm)] bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-800 shadow-2xs transition-colors hover:text-[var(--forma-accent)] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-900 dark:text-zinc-200 cursor-pointer"
            >
              批量置顶
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={batchDelete}
              className="rounded-[var(--forma-radius-sm)] bg-rose-600 px-2.5 py-1 text-[11px] font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              批量删除
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => setSelectedIds([])}
              className="px-1.5 py-1 text-[11px] text-zinc-500 hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:text-zinc-100 cursor-pointer"
            >
              取消
            </button>
          </div>
        </div>
      </FormaPresenceCollapse>

      {/* List Container */}
      <div
        className={cn(
          'relative overflow-hidden rounded-[var(--forma-radius-lg)]',
          variant === 'bordered' &&
            'border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
          variant === 'divided' &&
            'border-y border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
          variant === 'detached' && 'bg-transparent'
        )}
      >
        {/* Top Indeterminate Progress Bar when loading */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute top-0 right-0 left-0 z-30 h-0.5 overflow-hidden bg-zinc-200/70 dark:bg-zinc-800"
            >
              <motion.div
                className="h-full w-1/3 rounded-full bg-[var(--forma-accent)]"
                animate={{ x: ['-100%', '340%'] }}
                transition={{ duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* List Meta Header */}
        <div
          className={cn(
            'flex items-center justify-between gap-2 px-3.5 py-2 text-[11px] text-zinc-500 dark:text-zinc-400',
            variant !== 'detached' &&
              'border-b border-zinc-100 bg-zinc-50/70 dark:border-zinc-800/80 dark:bg-zinc-950/40'
          )}
        >
          <div className="flex items-center gap-2.5">
            {selectable && (
              <button
                type="button"
                disabled={loading}
                role="checkbox"
                aria-checked={allVisibleSelected}
                aria-label="全选当前列表"
                onClick={toggleSelectAll}
                className={cn(
                  'flex h-4 w-4 items-center justify-center rounded-[4px] border transition-colors',
                  loading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                  allVisibleSelected
                    ? 'border-transparent bg-[var(--forma-accent)] text-white'
                    : 'border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-900'
                )}
              >
                {allVisibleSelected && <Check className="h-3 w-3 stroke-[2.75]" />}
              </button>
            )}
            <span>
              共 <strong className="font-mono tabular-nums text-zinc-800 dark:text-zinc-200">{visibleItems.length}</strong> 条记录
            </span>
          </div>
          <span>
            {loading
              ? '异步加载中，已锁定交互'
              : canReorderNow
                ? '按住左侧把手可拖拽排序'
                : reorderable
                  ? '切换至「全部」并清空搜索即可拖拽排序'
                  : '已关闭拖拽排序'}
          </span>
        </div>

        {/* Scrollable Rows */}
        <div className="relative">
          <FormaAutoHeight duration={0.22}>
            <FormaScrollArea
              axis="y"
              size="sm"
              peekOnMount={false}
            viewportClassName={cn(
              maxHeightClassName,
              variant === 'detached' ? 'p-1 pr-2' : '',
              loading && 'pointer-events-none select-none opacity-60 transition-opacity'
            )}
          >
            {visibleItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                <Inbox className="h-8 w-8 text-zinc-300 dark:text-zinc-700" />
                <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  当前筛选条件下暂无列表项
                </p>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setQuery('');
                    setFilter('all');
                  }}
                  className="text-xs font-medium text-[var(--forma-accent)] hover:underline disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  重置筛选条件
                </button>
              </div>
            ) : canReorderNow ? (
              <Reorder.Group
                axis="y"
                values={items}
                onReorder={onChange}
                className={cn(
                  variant === 'detached'
                    ? 'space-y-2'
                    : 'divide-y divide-zinc-100 dark:divide-zinc-800/80'
                )}
              >
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <ListRow
                      key={item.id}
                      item={item}
                      variant={variant}
                      density={density}
                      reorderable={true}
                      selectable={selectable}
                      expandable={expandable}
                      selected={activeSelectedIds.includes(item.id)}
                      expanded={expandedId === item.id}
                      locked={loading}
                      onToggleSelect={toggleSelect}
                      onToggleExpand={(id) =>
                        setExpandedId((prev) => (prev === id ? null : id))
                      }
                      onToggleDone={toggleDone}
                      onTogglePin={togglePin}
                      onToggleStar={toggleStar}
                      onDelete={deleteItem}
                    />
                  ))}
                </AnimatePresence>
              </Reorder.Group>
            ) : (
              <ul
                className={cn(
                  variant === 'detached'
                    ? 'space-y-2'
                    : 'divide-y divide-zinc-100 dark:divide-zinc-800/80'
                )}
              >
                <AnimatePresence initial={false}>
                  {visibleItems.map((item) => (
                    <ListRow
                      key={item.id}
                      item={item}
                      variant={variant}
                      density={density}
                      reorderable={false}
                      selectable={selectable}
                      expandable={expandable}
                      selected={activeSelectedIds.includes(item.id)}
                      expanded={expandedId === item.id}
                      locked={loading}
                      onToggleSelect={toggleSelect}
                      onToggleExpand={(id) =>
                        setExpandedId((prev) => (prev === id ? null : id))
                      }
                      onToggleDone={toggleDone}
                      onTogglePin={togglePin}
                      onToggleStar={toggleStar}
                      onDelete={deleteItem}
                    />
                  ))}
                </AnimatePresence>
              </ul>
            )}
            </FormaScrollArea>
          </FormaAutoHeight>

          {/* Interaction-blocking Async Overlay */}
          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="absolute inset-0 z-20 flex items-center justify-center bg-white/35 backdrop-blur-[1px] cursor-wait dark:bg-zinc-950/35"
              >
                <div className="flex items-center gap-2 rounded-[var(--forma-radius)] border border-zinc-200/90 bg-white/95 px-3.5 py-2 text-xs font-medium text-zinc-700 shadow-md dark:border-zinc-700/80 dark:bg-zinc-900/95 dark:text-zinc-200">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--forma-accent)]" />
                  <span>异步请求同步中...</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
