'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type StaticImageData } from 'next/image';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Columns3,
  Loader2,
  MoreHorizontal,
  Pin,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  FormaAvatar,
  FormaButton,
  FormaCheckbox,
  FormaInput,
  FormaPopover,
  FormaSegmentedControl,
  FormaSkeleton,
} from './ui';
import { FormaPagination } from './pagination';
import { FormaAutoHeight, FormaPresenceCollapse } from './reveal';
import { FormaScrollArea } from './scroll-area';
import { FormaSparkline } from './vuetify-display';
import { cn } from '@/lib/utils';

export type MemberStatus = 'active' | 'pending' | 'paused';

export interface MemberRow {
  id: string;
  name: string;
  email: string;
  initials: string;
  avatar?: StaticImageData;
  role: string;
  department?: string;
  status: MemberStatus;
  commits: number;
  lastActive: string;
  lastActiveMinutes?: number;
}

export type TableViewState = 'populated' | 'loading' | 'empty';
export type TableSortField = 'name' | 'commits' | 'lastActive';
export type TableSortDir = 'asc' | 'desc';
export type TablePaginationMode = 'client' | 'server';
export type TableGroupBy = 'none' | 'department' | 'status';
export type TableColumnKey =
  | 'expand'
  | 'selection'
  | 'member'
  | 'department'
  | 'role'
  | 'status'
  | 'commits'
  | 'lastActive'
  | 'actions';

export interface TableQueryState {
  page: number;
  pageSize: number;
  search: string;
  status: 'all' | MemberStatus;
  sortBy: TableSortField;
  sortDir: TableSortDir;
}

export interface FormaDataTablePaginationConfig {
  /** 'client' handles filtering, sorting & slicing locally; 'server' delegates to backend via onQueryChange */
  mode?: TablePaginationMode;
  /** Controlled 1-based page number */
  page?: number;
  /** Default 1-based page number in uncontrolled mode */
  defaultPage?: number;
  /** Controlled page size */
  pageSize?: number;
  /** Default page size in uncontrolled mode */
  defaultPageSize?: number;
  /** Total item count (required in server mode) */
  total?: number;
  /** Page size choices */
  pageSizeOptions?: number[];
  /** Toggle individual sub-controls in the pagination bar */
  showPager?: boolean;
  showSizeChanger?: boolean;
  showQuickJumper?: boolean;
  showTotal?: boolean;
  showEdges?: boolean;
  simple?: boolean;
  hideOnSinglePage?: boolean;
  onPageChange?: (page: number, pageSize: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export interface FormaDataTableProps {
  rows: MemberRow[];
  viewState?: TableViewState;
  /** Unified async loading lock: prevents accidental edits/clicks during async operations */
  loading?: boolean;
  /** Non-blocking refetch indicator (ideal for server-side page/sort transitions) */
  isFetching?: boolean;
  /** Optional server error message with retry affordance */
  error?: string | null;
  onRetry?: () => void;
  /** Controlled query values for server mode (optional; uncontrolled defaults provided) */
  query?: Partial<Omit<TableQueryState, 'page' | 'pageSize'>>;
  /** Unified callback fired whenever page, pageSize, search, status, or sort changes */
  onQueryChange?: (next: TableQueryState) => void;
  /** Pagination config; pass `false` to disable pagination */
  pagination?: false | FormaDataTablePaginationConfig;
  /** Columns pinned to the left edge during horizontal scrolling */
  pinnedLeft?: TableColumnKey[];
  /** Columns pinned to the right edge during horizontal scrolling */
  pinnedRight?: TableColumnKey[];
  /** Enable expandable detail drawer per row */
  expandable?: boolean;
  /** Group visible rows by department or status */
  groupBy?: TableGroupBy;
  /** Vuetify 3.10+ group-summary: show per-group aggregation footer row when grouped */
  showGroupSummary?: boolean;
  /** Show column visibility toggle popover in the toolbar */
  showColumnConfig?: boolean;
  onRowAction?: (row: MemberRow) => void;
  onAddFirst?: () => void;
  compact?: boolean;
  className?: string;
}

const DEFAULT_COLUMN_ORDER: TableColumnKey[] = [
  'expand',
  'selection',
  'member',
  'department',
  'role',
  'status',
  'commits',
  'lastActive',
  'actions',
];

const TOGGLEABLE_COLUMNS: { key: TableColumnKey; label: string }[] = [
  { key: 'department', label: '部门' },
  { key: 'role', label: '角色' },
  { key: 'status', label: '状态' },
  { key: 'commits', label: '本月提交' },
  { key: 'lastActive', label: '最近活跃' },
];

const COLUMN_WIDTHS: Record<TableColumnKey, number> = {
  expand: 38,
  selection: 46,
  member: 214,
  department: 116,
  role: 156,
  status: 104,
  commits: 108,
  lastActive: 116,
  actions: 72,
};

function deriveRowSparkline(row: MemberRow): number[] {
  const base = Math.max(4, Math.round(row.commits / 7));
  const seed = row.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return Array.from({ length: 7 }, (_, i) => {
    const wave = Math.sin((seed + i * 1.3) * 0.9) * Math.max(2, base * 0.38);
    return Math.max(1, Math.round(base + wave));
  });
}

const DEFAULT_PAGINATION: Required<
  Pick<
    FormaDataTablePaginationConfig,
    | 'mode'
    | 'defaultPage'
    | 'defaultPageSize'
    | 'pageSizeOptions'
    | 'showPager'
    | 'showSizeChanger'
    | 'showQuickJumper'
    | 'showTotal'
    | 'showEdges'
    | 'simple'
    | 'hideOnSinglePage'
  >
> = {
  mode: 'client',
  defaultPage: 1,
  defaultPageSize: 5,
  pageSizeOptions: [5, 8, 10, 20],
  showPager: true,
  showSizeChanger: true,
  showQuickJumper: false,
  showTotal: true,
  showEdges: false,
  simple: false,
  hideOnSinglePage: false,
};

export function FormaDataTable({
  rows,
  viewState = 'populated',
  loading = false,
  isFetching = false,
  error = null,
  onRetry,
  query,
  onQueryChange,
  pagination,
  pinnedLeft = ['selection', 'member'],
  pinnedRight = ['actions'],
  expandable = true,
  groupBy = 'none',
  showGroupSummary = true,
  showColumnConfig = true,
  onRowAction,
  onAddFirst,
  compact = false,
  className,
}: FormaDataTableProps) {
  const paginationEnabled = pagination !== false;
  const pConfig = pagination === false ? undefined : { ...DEFAULT_PAGINATION, ...pagination };
  const mode: TablePaginationMode = pConfig?.mode ?? 'client';
  const isServer = mode === 'server';
  const isBusy = loading || isFetching;

  const [internalSearch, setInternalSearch] = useState(query?.search ?? '');
  const [internalStatus, setInternalStatus] = useState<'all' | MemberStatus>(
    query?.status ?? 'all'
  );
  const [internalSortBy, setInternalSortBy] = useState<TableSortField>(
    query?.sortBy ?? 'commits'
  );
  const [internalSortDir, setInternalSortDir] = useState<TableSortDir>(
    query?.sortDir ?? 'desc'
  );
  const [internalPage, setInternalPage] = useState(pConfig?.defaultPage ?? 1);
  const [internalPageSize, setInternalPageSize] = useState(pConfig?.defaultPageSize ?? 5);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const lastSelectedIdRef = useRef<string | null>(null);
  const shiftPressedRef = useRef(false);
  const [expandedRowIds, setExpandedRowIds] = useState<string[]>([]);
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([]);
  const [hiddenColumns, setHiddenColumns] = useState<TableColumnKey[]>([]);

  // Horizontal scroll edge flags for directional sticky shadows
  const [scrollShadow, setScrollShadow] = useState({ left: false, right: false });
  const handleScrollStateChange = useCallback(
    ({ scrollLeft, maxScrollLeft }: { scrollLeft: number; maxScrollLeft: number }) => {
      const nextLeft = scrollLeft > 1;
      const nextRight = maxScrollLeft - scrollLeft > 1;
      setScrollShadow((prev) =>
        prev.left === nextLeft && prev.right === nextRight
          ? prev
          : { left: nextLeft, right: nextRight }
      );
    },
    []
  );

  // Ordered columns + sticky offset math
  const columnLayout = useMemo(() => {
    const activeColumns = DEFAULT_COLUMN_ORDER.filter((k) => {
      if (k === 'expand' && !expandable) return false;
      if (hiddenColumns.includes(k)) return false;
      return true;
    });

    const effectivePinnedLeft = expandable
      ? Array.from(new Set<TableColumnKey>(['expand', ...pinnedLeft]))
      : pinnedLeft;

    const leftSet = new Set<TableColumnKey>(
      effectivePinnedLeft.filter((k) => activeColumns.includes(k))
    );
    const rightSet = new Set<TableColumnKey>(
      pinnedRight.filter((key) => !leftSet.has(key) && activeColumns.includes(key))
    );

    const orderedLeft = activeColumns.filter((k) => leftSet.has(k));
    const orderedCenter = activeColumns.filter(
      (k) => !leftSet.has(k) && !rightSet.has(k)
    );
    const orderedRight = activeColumns.filter((k) => rightSet.has(k));
    const ordered = [...orderedLeft, ...orderedCenter, ...orderedRight];

    const leftOffsets: Partial<Record<TableColumnKey, number>> = {};
    let accLeft = 0;
    for (const key of orderedLeft) {
      leftOffsets[key] = accLeft;
      accLeft += COLUMN_WIDTHS[key];
    }

    const rightOffsets: Partial<Record<TableColumnKey, number>> = {};
    let accRight = 0;
    for (let i = orderedRight.length - 1; i >= 0; i -= 1) {
      const key = orderedRight[i];
      rightOffsets[key] = accRight;
      accRight += COLUMN_WIDTHS[key];
    }

    const totalWidth = ordered.reduce((sum, key) => sum + COLUMN_WIDTHS[key], 0);

    return {
      ordered,
      leftSet,
      rightSet,
      leftOffsets,
      rightOffsets,
      lastLeftKey: orderedLeft[orderedLeft.length - 1] ?? null,
      firstRightKey: orderedRight[0] ?? null,
      totalWidth,
    };
  }, [pinnedLeft, pinnedRight, expandable, hiddenColumns]);

  // Active values
  const activeStatus = query?.status ?? internalStatus;
  const activeSortBy = query?.sortBy ?? internalSortBy;
  const activeSortDir = query?.sortDir ?? internalSortDir;
  const activePageSize = pConfig?.pageSize ?? internalPageSize;
  const requestedPage = pConfig?.page ?? internalPage;

  const [searchDraft, setSearchDraft] = useState(query?.search ?? '');
  const activeSearch = isServer ? searchDraft : (query?.search ?? internalSearch);

  const prevControlledSearchRef = useRef(query?.search);
  useEffect(() => {
    if (query?.search !== undefined && query.search !== prevControlledSearchRef.current) {
      prevControlledSearchRef.current = query.search;
      setSearchDraft(query.search);
      setInternalSearch(query.search);
    }
  }, [query?.search]);

  const debounceTimerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const emitQuery = (patch: Partial<TableQueryState>) => {
    const next: TableQueryState = {
      page: patch.page ?? requestedPage,
      pageSize: patch.pageSize ?? activePageSize,
      search: patch.search ?? (query?.search ?? internalSearch),
      status: patch.status ?? activeStatus,
      sortBy: patch.sortBy ?? activeSortBy,
      sortDir: patch.sortDir ?? activeSortDir,
    };
    onQueryChange?.(next);
  };

  const handleSearchChange = (value: string) => {
    if (isBusy) return;
    setSearchDraft(value);
    if (!isServer) {
      setInternalSearch(value);
      setInternalPage(1);
      pConfig?.onPageChange?.(1, activePageSize);
      emitQuery({ search: value, page: 1 });
      return;
    }

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      setInternalSearch(value);
      setInternalPage(1);
      pConfig?.onPageChange?.(1, activePageSize);
      emitQuery({ search: value, page: 1 });
    }, 260);
  };

  const handleSearchClear = () => {
    if (isBusy) return;
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    setSearchDraft('');
    setInternalSearch('');
    setInternalPage(1);
    pConfig?.onPageChange?.(1, activePageSize);
    emitQuery({ search: '', page: 1 });
  };

  const handleStatusChange = (nextStatus: 'all' | MemberStatus) => {
    if (isBusy) return;
    setInternalStatus(nextStatus);
    setInternalPage(1);
    pConfig?.onPageChange?.(1, activePageSize);
    emitQuery({ status: nextStatus, page: 1 });
  };

  const toggleSort = (col: TableSortField) => {
    if (isBusy) return;
    const nextDir: TableSortDir =
      activeSortBy === col ? (activeSortDir === 'asc' ? 'desc' : 'asc') : 'desc';
    setInternalSortBy(col);
    setInternalSortDir(nextDir);
    setInternalPage(1);
    pConfig?.onPageChange?.(1, activePageSize);
    emitQuery({ sortBy: col, sortDir: nextDir, page: 1 });
  };

  const handlePageChange = (nextPage: number) => {
    if (isBusy) return;
    setInternalPage(nextPage);
    pConfig?.onPageChange?.(nextPage, activePageSize);
    emitQuery({ page: nextPage });
  };

  const handlePageSizeChange = (nextSize: number) => {
    if (isBusy) return;
    setInternalPageSize(nextSize);
    setInternalPage(1);
    pConfig?.onPageSizeChange?.(nextSize);
    pConfig?.onPageChange?.(1, nextSize);
    emitQuery({ page: 1, pageSize: nextSize });
  };

  const clientProcessedRows = useMemo(() => {
    if (isServer) return rows;
    const q = activeSearch.trim().toLowerCase();
    return rows
      .filter((row) => {
        if (activeStatus !== 'all' && row.status !== activeStatus) return false;
        if (
          q &&
          !row.name.toLowerCase().includes(q) &&
          !row.email.toLowerCase().includes(q) &&
          !row.role.toLowerCase().includes(q) &&
          !(row.department?.toLowerCase().includes(q) ?? false)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (activeSortBy === 'commits') {
          cmp = a.commits - b.commits;
        } else if (activeSortBy === 'lastActive') {
          cmp = (a.lastActiveMinutes ?? 0) - (b.lastActiveMinutes ?? 0);
        } else {
          cmp = a.name.localeCompare(b.name, 'zh-CN');
        }
        return activeSortDir === 'asc' ? cmp : -cmp;
      });
  }, [isServer, rows, activeSearch, activeStatus, activeSortBy, activeSortDir]);

  const totalCount = isServer
    ? (pConfig?.total ?? rows.length)
    : clientProcessedRows.length;

  const totalPages = Math.max(1, Math.ceil(totalCount / Math.max(1, activePageSize)));
  const effectivePage = Math.min(Math.max(1, requestedPage), totalPages);

  const visibleRows = useMemo(() => {
    if (!paginationEnabled || isServer) return isServer ? rows : clientProcessedRows;
    const start = (effectivePage - 1) * activePageSize;
    return clientProcessedRows.slice(start, start + activePageSize);
  }, [paginationEnabled, isServer, rows, clientProcessedRows, effectivePage, activePageSize]);

  const allPageSelected =
    visibleRows.length > 0 && visibleRows.every((r) => selectedIds.includes(r.id));
  const somePageSelected =
    !allPageSelected && visibleRows.some((r) => selectedIds.includes(r.id));

  const toggleAllCurrentPage = () => {
    if (isBusy) return;
    const pageIds = visibleRows.map((r) => r.id);
    if (allPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const toggleOne = (id: string, useShiftRange = false) => {
    if (isBusy) return;
    if (useShiftRange && lastSelectedIdRef.current) {
      const anchorIdx = visibleRows.findIndex((r) => r.id === lastSelectedIdRef.current);
      const targetIdx = visibleRows.findIndex((r) => r.id === id);
      if (anchorIdx !== -1 && targetIdx !== -1) {
        const start = Math.min(anchorIdx, targetIdx);
        const end = Math.max(anchorIdx, targetIdx);
        const rangeIds = visibleRows.slice(start, end + 1).map((r) => r.id);
        const shouldSelect = !selectedIds.includes(id);
        setSelectedIds((prev) =>
          shouldSelect
            ? Array.from(new Set([...prev, ...rangeIds]))
            : prev.filter((item) => !rangeIds.includes(item))
        );
        lastSelectedIdRef.current = id;
        return;
      }
    }
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    lastSelectedIdRef.current = id;
  };

  const renderSortIcon = (col: TableSortField) => {
    if (activeSortBy !== col) {
      return <ArrowUpDown className="h-3 w-3 text-zinc-400" />;
    }
    return activeSortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-[var(--forma-accent)]" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[var(--forma-accent)]" />
    );
  };

  const renderStatus = (status: MemberStatus) => {
    if (status === 'active') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          已启用
        </span>
      );
    }
    if (status === 'pending') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          待验证
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-400 whitespace-nowrap">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        已停用
      </span>
    );
  };

  const getStickyMeta = (
    key: TableColumnKey,
    surface: 'header' | 'row' | 'selected'
  ): { style: React.CSSProperties; className: string; isPinned: boolean } => {
    const width = COLUMN_WIDTHS[key];
    const isLeft = columnLayout.leftSet.has(key);
    const isRight = columnLayout.rightSet.has(key);

    if (!isLeft && !isRight) {
      return { style: { width, minWidth: width }, className: '', isPinned: false };
    }

    const isLeftEdge = isLeft && key === columnLayout.lastLeftKey;
    const isRightEdge = isRight && key === columnLayout.firstRightKey;

    const bgClass =
      surface === 'header'
        ? 'z-20 bg-zinc-50 dark:bg-zinc-950'
        : surface === 'selected'
          ? 'z-10 bg-[color-mix(in_srgb,var(--forma-accent)_9%,white)] dark:bg-[color-mix(in_srgb,var(--forma-accent)_16%,#18181b)]'
          : 'z-10 bg-white group-hover/row:bg-zinc-50 dark:bg-zinc-900 dark:group-hover/row:bg-zinc-800';

    return {
      isPinned: true,
      style: {
        width,
        minWidth: width,
        ...(isLeft ? { left: columnLayout.leftOffsets[key] } : {}),
        ...(isRight ? { right: columnLayout.rightOffsets[key] } : {}),
      },
      className: cn(
        'sticky transition-[box-shadow,background-color] duration-150',
        bgClass,
        isLeftEdge &&
          'border-r border-zinc-200/75 dark:border-zinc-800/90',
        isLeftEdge &&
          scrollShadow.left &&
          'shadow-[8px_0_14px_-8px_rgba(0,0,0,0.18)] dark:shadow-[8px_0_16px_-6px_rgba(0,0,0,0.65)]',
        isRightEdge &&
          'border-l border-zinc-200/75 dark:border-zinc-800/90',
        isRightEdge &&
          scrollShadow.right &&
          'shadow-[-8px_0_14px_-8px_rgba(0,0,0,0.18)] dark:shadow-[-8px_0_16px_-6px_rgba(0,0,0,0.65)]'
      ),
    };
  };

  const renderHeaderCell = (key: TableColumnKey) => {
    const sticky = getStickyMeta(key, 'header');
    const pinBadge =
      sticky.isPinned && key !== 'selection' && key !== 'expand' ? (
        <Pin
          className="h-2.5 w-2.5 shrink-0 text-[var(--forma-accent)]/80"
          aria-label="已固定列"
        />
      ) : null;

    switch (key) {
      case 'expand':
        return (
          <th key={key} style={sticky.style} className={cn('px-2 py-2.5', sticky.className)}>
            <span className="sr-only">展开详情</span>
          </th>
        );
      case 'selection':
        return (
          <th key={key} style={sticky.style} className={cn('px-3.5 py-2.5', sticky.className)}>
            <FormaCheckbox
              checked={allPageSelected}
              indeterminate={somePageSelected}
              onChange={toggleAllCurrentPage}
              disabled={viewState !== 'populated' || visibleRows.length === 0 || isBusy}
            />
          </th>
        );
      case 'member':
        return (
          <th key={key} style={sticky.style} className={cn('px-3.5 py-2.5', sticky.className)}>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => toggleSort('name')}
              className={cn(
                'inline-flex items-center gap-1 transition-colors hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-55 dark:hover:text-zinc-100 cursor-pointer whitespace-nowrap',
                activeSortBy === 'name' && 'text-zinc-900 dark:text-zinc-100'
              )}
            >
              {pinBadge}
              <span>成员</span>
              {renderSortIcon('name')}
            </button>
          </th>
        );
      case 'department':
        return (
          <th
            key={key}
            style={sticky.style}
            className={cn('px-3.5 py-2.5 whitespace-nowrap', sticky.className)}
          >
            <span className="inline-flex items-center gap-1">
              {pinBadge}
              <span>部门</span>
            </span>
          </th>
        );
      case 'role':
        return (
          <th
            key={key}
            style={sticky.style}
            className={cn('px-3.5 py-2.5 whitespace-nowrap', sticky.className)}
          >
            <span className="inline-flex items-center gap-1">
              {pinBadge}
              <span>角色</span>
            </span>
          </th>
        );
      case 'status':
        return (
          <th
            key={key}
            style={sticky.style}
            className={cn('px-3.5 py-2.5 whitespace-nowrap', sticky.className)}
          >
            <span className="inline-flex items-center gap-1">
              {pinBadge}
              <span>状态</span>
            </span>
          </th>
        );
      case 'commits':
        return (
          <th
            key={key}
            style={sticky.style}
            className={cn('px-3.5 py-2.5 text-right', sticky.className)}
          >
            <button
              type="button"
              disabled={isBusy}
              onClick={() => toggleSort('commits')}
              className={cn(
                'inline-flex items-center gap-1 transition-colors hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-55 dark:hover:text-zinc-100 cursor-pointer whitespace-nowrap',
                activeSortBy === 'commits' && 'text-zinc-900 dark:text-zinc-100'
              )}
            >
              {pinBadge}
              <span>本月提交</span>
              {renderSortIcon('commits')}
            </button>
          </th>
        );
      case 'lastActive':
        return (
          <th
            key={key}
            style={sticky.style}
            className={cn('px-3.5 py-2.5 text-right', sticky.className)}
          >
            <button
              type="button"
              disabled={isBusy}
              onClick={() => toggleSort('lastActive')}
              className={cn(
                'inline-flex items-center gap-1 transition-colors hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-55 dark:hover:text-zinc-100 cursor-pointer whitespace-nowrap',
                activeSortBy === 'lastActive' && 'text-zinc-900 dark:text-zinc-100'
              )}
            >
              {pinBadge}
              <span>最近活跃</span>
              {renderSortIcon('lastActive')}
            </button>
          </th>
        );
      case 'actions':
        return (
          <th
            key={key}
            style={sticky.style}
            className={cn('px-3.5 py-2.5 text-right whitespace-nowrap', sticky.className)}
          >
            <span className="inline-flex items-center justify-end gap-1">
              {pinBadge}
              <span>操作</span>
            </span>
          </th>
        );
    }
  };

  const renderBodyCell = (key: TableColumnKey, row: MemberRow, isSelected: boolean) => {
    const cellPy = compact ? 'py-2' : 'py-[var(--forma-cell-py,12px)]';
    const sticky = getStickyMeta(key, isSelected ? 'selected' : 'row');
    const isExpanded = expandedRowIds.includes(row.id);

    switch (key) {
      case 'expand':
        return (
          <td key={key} style={sticky.style} className={cn('px-2', cellPy, sticky.className)}>
            <button
              type="button"
              disabled={isBusy}
              aria-expanded={isExpanded}
              aria-label={isExpanded ? `收起 ${row.name} 详情` : `展开 ${row.name} 详情`}
              onClick={() =>
                setExpandedRowIds((prev) =>
                  prev.includes(row.id) ? prev.filter((id) => id !== row.id) : [...prev, row.id]
                )
              }
              className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--forma-radius-sm)] text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
            >
              <ChevronRight
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-150',
                  isExpanded && 'rotate-90 text-[var(--forma-accent)]'
                )}
              />
            </button>
          </td>
        );
      case 'selection':
        return (
          <td
            key={key}
            style={sticky.style}
            onPointerDownCapture={(e) => {
              shiftPressedRef.current = e.shiftKey;
            }}
            className={cn('px-3.5', cellPy, sticky.className)}
          >
            <FormaCheckbox
              checked={isSelected}
              disabled={isBusy}
              onChange={() => {
                const useShift = shiftPressedRef.current;
                shiftPressedRef.current = false;
                toggleOne(row.id, useShift);
              }}
            />
          </td>
        );
      case 'member':
        return (
          <td key={key} style={sticky.style} className={cn('px-3.5', cellPy, sticky.className)}>
            <div className="flex items-center gap-2.5">
              <FormaAvatar
                src={row.avatar}
                alt={row.name}
                initials={row.initials}
                size="sm"
              />
              <div className="min-w-0">
                <div className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                  {row.name}
                </div>
                <div className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                  {row.email}
                </div>
              </div>
            </div>
          </td>
        );
      case 'department':
        return (
          <td
            key={key}
            style={sticky.style}
            className={cn(
              'px-3.5 text-xs text-zinc-600 dark:text-zinc-400 whitespace-nowrap',
              cellPy,
              sticky.className
            )}
          >
            {row.department ?? '核心团队'}
          </td>
        );
      case 'role':
        return (
          <td
            key={key}
            style={sticky.style}
            className={cn(
              'px-3.5 text-xs text-zinc-700 dark:text-zinc-300 whitespace-nowrap',
              cellPy,
              sticky.className
            )}
          >
            {row.role}
          </td>
        );
      case 'status':
        return (
          <td key={key} style={sticky.style} className={cn('px-3.5', cellPy, sticky.className)}>
            {renderStatus(row.status)}
          </td>
        );
      case 'commits':
        return (
          <td
            key={key}
            style={sticky.style}
            className={cn(
              'px-3.5 text-right font-mono text-xs tabular-nums text-zinc-900 dark:text-zinc-100 whitespace-nowrap',
              cellPy,
              sticky.className
            )}
          >
            {row.commits}
          </td>
        );
      case 'lastActive':
        return (
          <td
            key={key}
            style={sticky.style}
            className={cn(
              'px-3.5 text-right font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400 whitespace-nowrap',
              cellPy,
              sticky.className
            )}
          >
            {row.lastActive}
          </td>
        );
      case 'actions':
        return (
          <td
            key={key}
            style={sticky.style}
            className={cn('px-3.5 text-right', cellPy, sticky.className)}
          >
            <button
              type="button"
              disabled={isBusy}
              onClick={() => !isBusy && onRowAction?.(row)}
              aria-label={`编辑 ${row.name}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--forma-radius-sm)] text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-45 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </td>
        );
    }
  };

  const renderSkeletonCell = (key: TableColumnKey) => {
    const cellPy = compact ? 'py-2' : 'py-[var(--forma-cell-py,12px)]';
    const sticky = getStickyMeta(key, 'row');

    return (
      <td key={key} style={sticky.style} className={cn('px-3.5', cellPy, sticky.className)}>
        {key === 'expand' || key === 'selection' ? (
          <FormaSkeleton className="h-4 w-4" />
        ) : key === 'member' ? (
          <div className="flex items-center gap-2.5">
            <FormaSkeleton className="h-8 w-8 rounded-full" />
            <div className="space-y-1.5">
              <FormaSkeleton className="h-3.5 w-20" />
              <FormaSkeleton className="h-3 w-32" />
            </div>
          </div>
        ) : key === 'commits' || key === 'lastActive' ? (
          <FormaSkeleton className="ml-auto h-3.5 w-12" />
        ) : key === 'actions' ? (
          <FormaSkeleton className="ml-auto h-6 w-6" />
        ) : (
          <FormaSkeleton className="h-3.5 w-16" />
        )}
      </td>
    );
  };

  const showSkeleton = viewState === 'loading' || (isBusy && visibleRows.length === 0);
  const skeletonRows = Math.min(Math.max(activePageSize, 3), 8);
  const hasFilters = activeSearch.trim().length > 0 || activeStatus !== 'all';

  return (
    <div
      aria-busy={isBusy || undefined}
      className={cn(
        'relative w-full rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white/85 backdrop-blur-md dark:border-zinc-800/85 dark:bg-zinc-900/80',
        className
      )}
    >
      {/* Indeterminate top progress bar during async loading / server transitions */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 z-30 h-[2px] overflow-hidden rounded-t-[var(--forma-radius-lg)] transition-opacity duration-200',
          isBusy ? 'opacity-100' : 'opacity-0'
        )}
      >
        <div className="forma-progress-indeterminate h-full w-1/3 bg-[var(--forma-accent)]" />
      </div>

      {/* Table Toolbar */}
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div className="w-full sm:max-w-xs">
          <FormaInput
            value={activeSearch}
            loading={isBusy}
            onChange={(e) => handleSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && isServer && !isBusy) {
                if (debounceTimerRef.current !== null) {
                  window.clearTimeout(debounceTimerRef.current);
                }
                setInternalSearch(searchDraft);
                setInternalPage(1);
                pConfig?.onPageChange?.(1, activePageSize);
                emitQuery({ search: searchDraft, page: 1 });
              }
            }}
            placeholder={
              isServer ? '服务端检索姓名、邮箱或角色...' : '搜索姓名、邮箱或角色...'
            }
            leftIcon={<Search className="h-3.5 w-3.5" />}
            clearable
            onClear={handleSearchClear}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <FormaSegmentedControl
            size="sm"
            ariaLabel="按状态筛选成员"
            value={activeStatus}
            loading={isBusy}
            onChange={handleStatusChange}
            options={[
              { value: 'all', label: '全部' },
              { value: 'active', label: '已启用' },
              { value: 'pending', label: '待验证' },
              { value: 'paused', label: '已停用' },
            ]}
          />

          {showColumnConfig && (
            <FormaPopover
              title="自定义可见列"
              placement="bottom-end"
              trigger={
                <FormaButton
                  size="sm"
                  variant="outline"
                  disabled={isBusy}
                  leftIcon={<Columns3 className="h-3.5 w-3.5" />}
                >
                  列显示
                </FormaButton>
              }
            >
              <div className="flex flex-col items-start gap-2.5">
                {TOGGLEABLE_COLUMNS.map((col) => {
                  const shown = !hiddenColumns.includes(col.key);
                  return (
                    <FormaCheckbox
                      key={col.key}
                      checked={shown}
                      label={col.label}
                      onChange={() =>
                        setHiddenColumns((prev) =>
                          prev.includes(col.key)
                            ? prev.filter((k) => k !== col.key)
                            : [...prev, col.key]
                        )
                      }
                    />
                  );
                })}
                {hiddenColumns.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHiddenColumns([])}
                    className="mt-1 text-xs font-medium text-[var(--forma-accent)] hover:underline cursor-pointer"
                  >
                    恢复全部列
                  </button>
                )}
              </div>
            </FormaPopover>
          )}
        </div>
      </div>

      {/* Error banner */}
      <FormaPresenceCollapse show={Boolean(error)}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-200/80 bg-rose-50/80 px-4 py-2.5 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          <div className="inline-flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          {onRetry && (
            <button
              type="button"
              disabled={isBusy}
              onClick={onRetry}
              className="inline-flex items-center gap-1 font-medium underline-offset-2 hover:underline disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="h-3 w-3" />
              重新加载
            </button>
          )}
        </div>
      </FormaPresenceCollapse>

      {/* Selection summary bar */}
      <FormaPresenceCollapse show={viewState === 'populated' && selectedIds.length > 0}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-[var(--forma-accent-soft)] px-4 py-2 text-xs text-zinc-800 dark:border-zinc-800 dark:text-zinc-200">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono tabular-nums font-medium">
              已跨页选择 {selectedIds.length} 位成员
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              · 按住 Shift 点击复选框可连续区间多选
            </span>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              setSelectedIds([]);
              lastSelectedIdRef.current = null;
            }}
            className="font-medium text-[var(--forma-accent)] hover:underline disabled:opacity-50 cursor-pointer"
          >
            取消选择
          </button>
        </div>
      </FormaPresenceCollapse>

      {/* Table Viewport with Sticky Column Support */}
      <div className="relative">
        <FormaAutoHeight duration={0.22}>
          <FormaScrollArea axis="x" onScrollStateChange={handleScrollStateChange}>
          <table
            style={{ minWidth: `${columnLayout.totalWidth}px` }}
            className="w-full border-separate border-spacing-0 text-left text-sm"
          >
            <thead>
              <tr className="bg-zinc-50 text-xs font-medium text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400 [&>th]:border-b [&>th]:border-zinc-200 dark:[&>th]:border-zinc-800">
                {columnLayout.ordered.map((colKey) => renderHeaderCell(colKey))}
              </tr>
            </thead>

            <tbody
              className={cn(
                'transition-opacity duration-150 [&>tr:not(:last-child)>td]:border-b [&>tr:not(:last-child)>td]:border-zinc-200 dark:[&>tr:not(:last-child)>td]:border-zinc-800',
                isBusy && visibleRows.length > 0 && 'pointer-events-none opacity-55 select-none'
              )}
            >
              {showSkeleton ? (
                Array.from({ length: skeletonRows }).map((_, idx) => (
                  <tr key={idx}>
                    {columnLayout.ordered.map((colKey) => renderSkeletonCell(colKey))}
                  </tr>
                ))
              ) : viewState === 'empty' || visibleRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={columnLayout.ordered.length}
                    className="px-6 py-12 text-center"
                  >
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {viewState === 'empty'
                        ? '当前工作区尚未添加成员'
                        : '未找到符合筛选条件的成员'}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {viewState === 'empty'
                        ? '邀请第一位协作者后，其角色权限与活跃记录将显示在此处。'
                        : '请尝试清空搜索关键词或切换状态筛选器。'}
                    </p>
                    <div className="mt-4 flex justify-center">
                      {viewState === 'empty' && onAddFirst ? (
                        <FormaButton
                          size="sm"
                          loading={isBusy}
                          leftIcon={<Plus className="h-3.5 w-3.5" />}
                          onClick={onAddFirst}
                        >
                          邀请首位成员
                        </FormaButton>
                      ) : hasFilters ? (
                        <FormaButton
                          size="sm"
                          variant="outline"
                          loading={isBusy}
                          onClick={() => {
                            if (debounceTimerRef.current !== null) {
                              window.clearTimeout(debounceTimerRef.current);
                            }
                            setSearchDraft('');
                            setInternalSearch('');
                            setInternalStatus('all');
                            setInternalPage(1);
                            pConfig?.onPageChange?.(1, activePageSize);
                            emitQuery({ search: '', status: 'all', page: 1 });
                          }}
                        >
                          重置筛选条件
                        </FormaButton>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ) : (
                (() => {
                  const renderDataRow = (row: MemberRow) => {
                    const isSelected = selectedIds.includes(row.id);
                    const isExpanded = expandable && expandedRowIds.includes(row.id);
                    return (
                      <React.Fragment key={row.id}>
                        <tr
                          className={cn(
                            'group/row transition-colors',
                            isSelected
                              ? 'bg-[color-mix(in_srgb,var(--forma-accent)_9%,white)] dark:bg-[color-mix(in_srgb,var(--forma-accent)_16%,#18181b)]'
                              : 'bg-white hover:bg-zinc-50 dark:bg-zinc-900 dark:hover:bg-zinc-800'
                          )}
                        >
                          {columnLayout.ordered.map((colKey) =>
                            renderBodyCell(colKey, row, isSelected)
                          )}
                        </tr>
                        {isExpanded && (
                          <tr className="bg-zinc-50/75 dark:bg-zinc-950/60">
                            <td colSpan={columnLayout.ordered.length} className="px-6 py-4">
                              <div className="flex flex-wrap items-center justify-between gap-4">
                                <div className="space-y-1">
                                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                                    {row.name} · 成员近 7 日提交趋势与归属详情
                                  </p>
                                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                    所属部门：{row.department ?? '核心团队'} · 角色：{row.role} · 邮箱：{row.email}
                                  </p>
                                </div>
                                <div className="flex items-center gap-4">
                                  <FormaSparkline
                                    data={deriveRowSparkline(row)}
                                    labels={['周一', '周二', '周三', '周四', '周五', '周六', '周日']}
                                    variant="area"
                                    width={156}
                                    height={36}
                                    unit=" 次"
                                  />
                                  {onRowAction && (
                                    <FormaButton
                                      size="sm"
                                      variant="outline"
                                      onClick={() => onRowAction(row)}
                                    >
                                      编辑权限
                                    </FormaButton>
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  };

                  if (groupBy === 'none') {
                    return visibleRows.map(renderDataRow);
                  }

                  const groupMap = new Map<string, MemberRow[]>();
                  visibleRows.forEach((r) => {
                    const key =
                      groupBy === 'department'
                        ? (r.department ?? '核心团队')
                        : r.status === 'active'
                          ? '已启用'
                          : r.status === 'pending'
                            ? '待验证'
                            : '已停用';
                    const arr = groupMap.get(key) ?? [];
                    arr.push(r);
                    groupMap.set(key, arr);
                  });

                  return Array.from(groupMap.entries()).map(([groupName, groupRows]) => {
                    const isCollapsed = collapsedGroups.includes(groupName);
                    const totalCommits = groupRows.reduce((s, r) => s + r.commits, 0);
                    const activeCount = groupRows.filter((r) => r.status === 'active').length;
                    const avgCommits =
                      groupRows.length > 0 ? Math.round(totalCommits / groupRows.length) : 0;
                    return (
                      <React.Fragment key={`grp-${groupName}`}>
                        <tr className="bg-zinc-100/75 dark:bg-zinc-900/90">
                          <td
                            colSpan={columnLayout.ordered.length}
                            className="px-4 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-200"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setCollapsedGroups((prev) =>
                                  prev.includes(groupName)
                                    ? prev.filter((g) => g !== groupName)
                                    : [...prev, groupName]
                                )
                              }
                              className="inline-flex items-center gap-2 cursor-pointer"
                            >
                              {isCollapsed ? (
                                <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5 text-[var(--forma-accent)]" />
                              )}
                              <span>{groupName}</span>
                              <span className="font-mono font-normal tabular-nums text-zinc-500">
                                ({groupRows.length} 人 · 合计 {totalCommits} 次提交)
                              </span>
                            </button>
                          </td>
                        </tr>
                        {!isCollapsed && groupRows.map(renderDataRow)}
                        {!isCollapsed && showGroupSummary && (
                          <tr className="bg-zinc-50/70 text-[11px] text-zinc-500 dark:bg-zinc-950/50 dark:text-zinc-400">
                            <td
                              colSpan={columnLayout.ordered.length}
                              className="px-4 py-2"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <span className="font-medium text-zinc-600 dark:text-zinc-300">
                                  分组汇总 · {groupName}
                                </span>
                                <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
                                  <span>成员 {groupRows.length} 人</span>
                                  <span>已启用 {activeCount}/{groupRows.length}</span>
                                  <span>总提交 {totalCommits} 次</span>
                                  <span className="text-[var(--forma-accent)]">
                                    人均 {avgCommits} 次
                                  </span>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  });
                })()
              )}
            </tbody>
          </table>
          </FormaScrollArea>
        </FormaAutoHeight>

        {/* Centered floating lock indicator when explicit loading is active on populated rows */}
        {loading && visibleRows.length > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-white/25 backdrop-blur-[0.5px] dark:bg-zinc-950/25"
          >
            <div className="inline-flex items-center gap-2 rounded-[var(--forma-radius)] border border-zinc-200/90 bg-white/95 px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-200">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--forma-accent)]" />
              <span>异步请求处理中...</span>
            </div>
          </div>
        )}
      </div>

      {/* Single-Row Modular Pagination Footer */}
      {paginationEnabled && pConfig && viewState !== 'empty' && (
        <div className="border-t border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
          <FormaPagination
            page={effectivePage}
            pageSize={activePageSize}
            total={viewState === 'loading' ? 0 : totalCount}
            onPageChange={handlePageChange}
            onPageSizeChange={pConfig.showSizeChanger ? handlePageSizeChange : undefined}
            pageSizeOptions={pConfig.pageSizeOptions}
            showPager={pConfig.showPager}
            showSizeChanger={pConfig.showSizeChanger}
            showQuickJumper={pConfig.showQuickJumper}
            showTotal={pConfig.showTotal}
            showEdges={pConfig.showEdges}
            simple={pConfig.simple}
            hideOnSinglePage={pConfig.hideOnSinglePage}
            size={compact ? 'sm' : 'sm'}
            disabled={viewState === 'loading'}
            loading={isBusy}
          />
        </div>
      )}
    </div>
  );
}
