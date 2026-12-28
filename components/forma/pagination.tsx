'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
  MoreHorizontal,
} from 'lucide-react';
import { RippleLayer, useRipple } from './ripple';
import { cn } from '@/lib/utils';

export type FormaPaginationVariant =
  | 'outline'
  | 'solid'
  | 'ghost'
  | 'joined'
  | 'underline';

export type FormaPaginationShape = 'rounded' | 'pill' | 'square';

export type FormaPaginationLayout =
  | 'split'
  | 'center'
  | 'left'
  | 'right'
  | 'stacked';

export type FormaPaginationSize = 'sm' | 'md' | 'lg';

export type FormaPaginationNavStyle = 'icon' | 'text';

export interface FormaPaginationProps {
  /** Current 1-based page index */
  page: number;
  /** Number of items per page */
  pageSize: number;
  /** Total item count across all pages */
  total: number;
  /** Called when user navigates to another page */
  onPageChange: (page: number) => void;
  /** Called when user changes page size */
  onPageSizeChange?: (pageSize: number) => void;
  /** Available page size options */
  pageSizeOptions?: number[];
  /** Visual presentation style (default: 'outline') */
  variant?: FormaPaginationVariant;
  /** Corner geometry (default: 'rounded') */
  shape?: FormaPaginationShape;
  /** Overall bar alignment & composition layout (default: 'split') */
  layout?: FormaPaginationLayout;
  /** Prev/Next trigger style (default: 'icon') */
  navStyle?: FormaPaginationNavStyle;
  /** Show page numbers + prev/next buttons (default: true) */
  showPager?: boolean;
  /** Show page size selector dropdown (default: true) */
  showSizeChanger?: boolean;
  /** Show quick page jumper input (default: false) */
  showQuickJumper?: boolean;
  /** Show total record summary (default: true) */
  showTotal?: boolean | ((total: number, range: [number, number]) => React.ReactNode);
  /** Show first / last page jump buttons (default: false) */
  showEdges?: boolean;
  /** Compact simple pagination (prev + current/total + next) */
  simple?: boolean;
  /** Control size (default: 'sm') */
  size?: FormaPaginationSize;
  /** Disable all pagination controls */
  disabled?: boolean;
  /** Async loading state: locks controls and shows spinner */
  loading?: boolean;
  /** Hide when totalPages <= 1 */
  hideOnSinglePage?: boolean;
  /** Number of sibling pages shown on each side of current page */
  siblingCount?: number;
  className?: string;
}

type PageItem =
  | { type: 'page'; value: number }
  | { type: 'ellipsis'; direction: 'prev' | 'next'; target: number };

function buildPageItems(
  current: number,
  totalPages: number,
  siblingCount: number
): PageItem[] {
  const maxVisible = siblingCount * 2 + 5;
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, i) => ({
      type: 'page',
      value: i + 1,
    }));
  }

  const leftSibling = Math.max(current - siblingCount, 1);
  const rightSibling = Math.min(current + siblingCount, totalPages);

  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;

  const items: PageItem[] = [];

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftCount = 2 + siblingCount * 2;
    for (let i = 1; i <= leftCount; i += 1) {
      items.push({ type: 'page', value: i });
    }
    items.push({
      type: 'ellipsis',
      direction: 'next',
      target: Math.min(totalPages, current + 5),
    });
    items.push({ type: 'page', value: totalPages });
    return items;
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    items.push({ type: 'page', value: 1 });
    items.push({
      type: 'ellipsis',
      direction: 'prev',
      target: Math.max(1, current - 5),
    });
    const rightCount = 2 + siblingCount * 2;
    for (let i = totalPages - rightCount + 1; i <= totalPages; i += 1) {
      items.push({ type: 'page', value: i });
    }
    return items;
  }

  items.push({ type: 'page', value: 1 });
  items.push({
    type: 'ellipsis',
    direction: 'prev',
    target: Math.max(1, current - 5),
  });
  for (let i = leftSibling; i <= rightSibling; i += 1) {
    items.push({ type: 'page', value: i });
  }
  items.push({
    type: 'ellipsis',
    direction: 'next',
    target: Math.min(totalPages, current + 5),
  });
  items.push({ type: 'page', value: totalPages });

  return items;
}

function getShapeClass(shape: FormaPaginationShape): string {
  switch (shape) {
    case 'pill':
      return 'rounded-full';
    case 'square':
      return 'rounded-[3px]';
    default:
      return 'rounded-[var(--forma-radius-sm)]';
  }
}

function getSizeClasses(size: FormaPaginationSize): {
  button: string;
  textNav: string;
  ellipsis: string;
  menu: string;
  input: string;
  icon: string;
} {
  switch (size) {
    case 'lg':
      return {
        button: 'h-9 min-w-9 px-2.5 text-sm',
        textNav: 'h-9 px-3 text-xs gap-1',
        ellipsis: 'h-9 w-8',
        menu: 'h-9 px-2.5 text-xs',
        input: 'h-9 w-12 text-xs',
        icon: 'h-4 w-4',
      };
    case 'md':
      return {
        button: 'h-8 min-w-8 px-2 text-xs',
        textNav: 'h-8 px-2.5 text-xs gap-1',
        ellipsis: 'h-8 w-7',
        menu: 'h-8 px-2.5 text-xs',
        input: 'h-8 w-11 text-xs',
        icon: 'h-3.5 w-3.5',
      };
    default:
      return {
        button: 'h-7 min-w-7 px-1.5 text-xs',
        textNav: 'h-7 px-2 text-xs gap-0.5',
        ellipsis: 'h-7 w-6',
        menu: 'h-7 px-2 text-xs',
        input: 'h-7 w-10 text-xs',
        icon: 'h-3.5 w-3.5',
      };
  }
}

function PageActionButton({
  active = false,
  disabled = false,
  size = 'sm',
  variant = 'outline',
  shape = 'rounded',
  isTextNav = false,
  underlineGroupId,
  ariaLabel,
  ariaCurrent,
  onClick,
  className,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  size?: FormaPaginationSize;
  variant?: FormaPaginationVariant;
  shape?: FormaPaginationShape;
  isTextNav?: boolean;
  underlineGroupId?: string;
  ariaLabel?: string;
  ariaCurrent?: 'page';
  onClick?: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const { ripples, triggerRipple } = useRipple();
  const sizes = getSizeClasses(size);
  const dimClass = isTextNav ? sizes.textNav : sizes.button;
  const shapeClass =
    variant === 'joined'
      ? 'rounded-none'
      : variant === 'underline'
        ? 'rounded-t-[var(--forma-radius-sm)] rounded-b-none'
        : getShapeClass(shape);

  const variantClasses = (() => {
    switch (variant) {
      case 'solid':
        return active
          ? 'border-transparent bg-[var(--forma-accent)] font-semibold text-white shadow-xs'
          : 'border-transparent bg-zinc-100/90 text-zinc-700 hover:bg-zinc-200/80 hover:text-zinc-950 dark:bg-zinc-800/80 dark:text-zinc-300 dark:hover:bg-zinc-700/80 dark:hover:text-zinc-50';
      case 'ghost':
        return active
          ? 'border-transparent bg-[var(--forma-accent-soft)] font-semibold text-[var(--forma-accent)]'
          : 'border-transparent bg-transparent text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100';
      case 'joined':
        return active
          ? 'border-0 bg-[var(--forma-accent)] font-semibold text-white'
          : 'border-0 bg-transparent text-zinc-700 hover:bg-zinc-100/80 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100';
      case 'underline':
        return active
          ? 'border-transparent bg-transparent font-semibold text-[var(--forma-accent)]'
          : 'border-transparent bg-transparent text-zinc-600 hover:bg-zinc-100/60 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-100';
      case 'outline':
      default:
        return active
          ? 'border-[var(--forma-accent)] bg-[var(--forma-accent)] font-semibold text-white shadow-xs'
          : 'border-zinc-200/90 bg-white/90 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100';
    }
  })();

  const rippleTone =
    active && (variant === 'outline' || variant === 'solid' || variant === 'joined')
      ? 'light'
      : 'accent';

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      onPointerDown={(e) => {
        if (!disabled) triggerRipple(e);
      }}
      onClick={onClick}
      className={cn(
        'group relative inline-flex items-center justify-center overflow-hidden border font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--forma-accent)]/40 focus-visible:z-10',
        dimClass,
        shapeClass,
        variantClasses,
        disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer',
        className
      )}
    >
      <RippleLayer ripples={ripples} tone={rippleTone} />
      <span className="relative z-10 inline-flex items-center justify-center gap-1">
        {children}
      </span>
      {variant === 'underline' && active && underlineGroupId && (
        <motion.span
          layoutId={`forma-pagination-underline-${underlineGroupId}`}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute right-1 bottom-0 left-1 h-0.5 rounded-full bg-[var(--forma-accent)]"
        />
      )}
    </button>
  );
}

function PageSizeMenu({
  value,
  options,
  size,
  variant,
  shape,
  disabled,
  onChange,
}: {
  value: number;
  options: number[];
  size: FormaPaginationSize;
  variant: FormaPaginationVariant;
  shape: FormaPaginationShape;
  disabled: boolean;
  onChange: (nextSize: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const isOpen = open && !disabled;
  const sizes = getSizeClasses(size);
  const shapeClass = getShapeClass(shape);

  useEffect(() => {
    if (!isOpen) return;
    const onOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [isOpen]);

  const surfaceClass =
    variant === 'solid'
      ? 'border-transparent bg-zinc-100/90 text-zinc-700 hover:bg-zinc-200/80 dark:bg-zinc-800/80 dark:text-zinc-300 dark:hover:bg-zinc-700/80'
      : variant === 'ghost' || variant === 'underline'
        ? 'border-transparent bg-transparent text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100'
        : 'border-zinc-200/90 bg-white/90 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100';

  return (
    <div ref={rootRef} className="relative inline-block shrink-0">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="切换每页显示条数"
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={cn(
          'inline-flex items-center gap-1 border font-mono tabular-nums transition-colors whitespace-nowrap shrink-0',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--forma-accent)]/40',
          sizes.menu,
          shapeClass,
          surfaceClass,
          disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer'
        )}
      >
        <span>{value}/页</span>
        <ChevronDown
          className={cn(
            'h-3 w-3 text-zinc-400 transition-transform duration-150',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="listbox"
            aria-label="每页条数选项"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 bottom-full z-40 mb-1.5 min-w-[104px] overflow-hidden rounded-[var(--forma-radius-md)] border border-zinc-200 bg-white/95 p-1 shadow-lg backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95"
          >
            {options.map((opt) => {
              const selected = opt === value;
              return (
                <button
                  key={opt}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-[var(--forma-radius-sm)] px-2.5 py-1.5 font-mono text-xs tabular-nums transition-colors cursor-pointer whitespace-nowrap',
                    selected
                      ? 'bg-[var(--forma-accent-soft)] font-medium text-[var(--forma-accent)]'
                      : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  )}
                >
                  <span>{opt} 条/页</span>
                  {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FormaPagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 8, 10, 20],
  variant = 'outline',
  shape = 'rounded',
  layout = 'split',
  navStyle = 'icon',
  showPager = true,
  showSizeChanger = true,
  showQuickJumper = false,
  showTotal = true,
  showEdges = false,
  simple = false,
  size = 'sm',
  disabled = false,
  loading = false,
  hideOnSinglePage = false,
  siblingCount = 1,
  className,
}: FormaPaginationProps) {
  const underlineGroupId = useId();
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const isLocked = disabled || loading;
  const sizes = getSizeClasses(size);
  const shapeClass = getShapeClass(shape);

  const [jumpInput, setJumpInput] = useState('');

  const pageItems = useMemo(
    () => buildPageItems(safePage, totalPages, siblingCount),
    [safePage, totalPages, siblingCount]
  );

  if (hideOnSinglePage && totalPages <= 1) {
    return null;
  }

  const startItem = total === 0 ? 0 : (safePage - 1) * safePageSize + 1;
  const endItem = total === 0 ? 0 : Math.min(safePage * safePageSize, total);

  const goToPage = (target: number) => {
    if (isLocked) return;
    const clamped = Math.min(Math.max(1, target), totalPages);
    if (clamped !== safePage) {
      onPageChange(clamped);
    }
  };

  const commitJump = () => {
    if (isLocked) return;
    const trimmed = jumpInput.trim();
    if (!trimmed) return;
    const parsed = Number.parseInt(trimmed, 10);
    setJumpInput('');
    if (Number.isFinite(parsed)) {
      goToPage(parsed);
    }
  };

  const totalNode =
    showTotal === false ? null : typeof showTotal === 'function' ? (
      showTotal(total, [startItem, endItem])
    ) : (
      <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
        {loading && (
          <Loader2
            className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--forma-accent)]"
            aria-hidden="true"
          />
        )}
        <span>
          共 <span className="font-medium text-zinc-900 dark:text-zinc-100">{total}</span> 条
        </span>
        {total > 0 && (
          <span className="hidden text-zinc-400 sm:inline">
            · {startItem}–{endItem}
          </span>
        )}
      </span>
    );

  const prevLabel = navStyle === 'text' ? (
    <>
      <ChevronLeft className={sizes.icon} />
      <span>上一页</span>
    </>
  ) : (
    <ChevronLeft className={sizes.icon} />
  );

  const nextLabel = navStyle === 'text' ? (
    <>
      <span>下一页</span>
      <ChevronRight className={sizes.icon} />
    </>
  ) : (
    <ChevronRight className={sizes.icon} />
  );

  const pagerWrapperClass =
    variant === 'joined'
      ? cn(
          'inline-flex shrink-0 items-center overflow-hidden border border-zinc-200/90 bg-white/90 divide-x divide-zinc-200/80 dark:border-zinc-800 dark:bg-zinc-900/90 dark:divide-zinc-800',
          shapeClass
        )
      : variant === 'underline'
        ? 'inline-flex shrink-0 items-center gap-0.5 border-b border-zinc-200/80 dark:border-zinc-800/80'
        : 'inline-flex shrink-0 items-center gap-1';

  const pagerNode = !showPager ? null : simple ? (
    <div className={pagerWrapperClass}>
      <PageActionButton
        size={size}
        variant={variant}
        shape={shape}
        isTextNav={navStyle === 'text'}
        disabled={isLocked || safePage <= 1}
        ariaLabel="上一页"
        onClick={() => goToPage(safePage - 1)}
      >
        {prevLabel}
      </PageActionButton>
      <span className="px-2 font-mono text-xs tabular-nums text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
        <span className="font-semibold text-zinc-950 dark:text-zinc-50">{safePage}</span>
        <span className="mx-1 text-zinc-400">/</span>
        <span>{totalPages}</span>
      </span>
      <PageActionButton
        size={size}
        variant={variant}
        shape={shape}
        isTextNav={navStyle === 'text'}
        disabled={isLocked || safePage >= totalPages}
        ariaLabel="下一页"
        onClick={() => goToPage(safePage + 1)}
      >
        {nextLabel}
      </PageActionButton>
    </div>
  ) : (
    <div className={pagerWrapperClass}>
      {showEdges && (
        <PageActionButton
          size={size}
          variant={variant}
          shape={shape}
          disabled={isLocked || safePage <= 1}
          ariaLabel="首页"
          onClick={() => goToPage(1)}
        >
          <ChevronsLeft className={sizes.icon} />
        </PageActionButton>
      )}
      <PageActionButton
        size={size}
        variant={variant}
        shape={shape}
        isTextNav={navStyle === 'text'}
        disabled={isLocked || safePage <= 1}
        ariaLabel="上一页"
        onClick={() => goToPage(safePage - 1)}
      >
        {prevLabel}
      </PageActionButton>

      {pageItems.map((item, idx) =>
        item.type === 'page' ? (
          <PageActionButton
            key={item.value}
            size={size}
            variant={variant}
            shape={shape}
            underlineGroupId={underlineGroupId}
            active={item.value === safePage}
            disabled={isLocked}
            ariaLabel={`第 ${item.value} 页`}
            ariaCurrent={item.value === safePage ? 'page' : undefined}
            onClick={() => goToPage(item.value)}
          >
            {item.value}
          </PageActionButton>
        ) : (
          <button
            key={`${item.direction}-${idx}`}
            type="button"
            disabled={isLocked}
            aria-label={item.direction === 'prev' ? '向前翻 5 页' : '向后翻 5 页'}
            onClick={() => goToPage(item.target)}
            className={cn(
              'group inline-flex shrink-0 items-center justify-center text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-[var(--forma-accent)] dark:hover:bg-zinc-800',
              sizes.ellipsis,
              variant === 'joined' ? 'rounded-none' : shapeClass,
              isLocked ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'
            )}
          >
            <MoreHorizontal className={cn(sizes.icon, 'group-hover:hidden')} />
            {item.direction === 'prev' ? (
              <ChevronsLeft className={cn(sizes.icon, 'hidden group-hover:block')} />
            ) : (
              <ChevronsRight className={cn(sizes.icon, 'hidden group-hover:block')} />
            )}
          </button>
        )
      )}

      <PageActionButton
        size={size}
        variant={variant}
        shape={shape}
        isTextNav={navStyle === 'text'}
        disabled={isLocked || safePage >= totalPages}
        ariaLabel="下一页"
        onClick={() => goToPage(safePage + 1)}
      >
        {nextLabel}
      </PageActionButton>
      {showEdges && (
        <PageActionButton
          size={size}
          variant={variant}
          shape={shape}
          disabled={isLocked || safePage >= totalPages}
          ariaLabel="末页"
          onClick={() => goToPage(totalPages)}
        >
          <ChevronsRight className={sizes.icon} />
        </PageActionButton>
      )}
    </div>
  );

  const sizeChangerNode =
    showSizeChanger && onPageSizeChange ? (
      <PageSizeMenu
        value={safePageSize}
        options={pageSizeOptions}
        size={size}
        variant={variant}
        shape={shape}
        disabled={isLocked}
        onChange={onPageSizeChange}
      />
    ) : null;

  const jumperNode =
    showQuickJumper && !simple ? (
      <div className="inline-flex shrink-0 items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
        <span>跳至</span>
        <input
          type="text"
          inputMode="numeric"
          aria-label="跳转到指定页码"
          disabled={isLocked}
          value={jumpInput}
          placeholder={String(safePage)}
          onChange={(e) => setJumpInput(e.target.value.replace(/[^\d]/g, ''))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commitJump();
            }
          }}
          onBlur={commitJump}
          className={cn(
            'border px-1.5 text-center font-mono tabular-nums text-zinc-900 transition-colors',
            'focus:border-[var(--forma-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--forma-accent)]/25',
            'dark:text-zinc-100',
            variant === 'solid'
              ? 'border-transparent bg-zinc-100/90 dark:bg-zinc-800/80'
              : 'border-zinc-200/90 bg-white/90 dark:border-zinc-800 dark:bg-zinc-900/90',
            sizes.input,
            shapeClass,
            isLocked && 'cursor-not-allowed opacity-45'
          )}
        />
        <span>页</span>
      </div>
    ) : null;

  const spinnerFallback = !totalNode && loading ? (
    <Loader2
      className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--forma-accent)]"
      aria-label="分页加载中"
    />
  ) : null;

  if (layout === 'stacked') {
    const hasSecondaryRow = Boolean(totalNode || spinnerFallback || sizeChangerNode || jumperNode);
    return (
      <nav
        aria-label="分页导航"
        aria-busy={loading || undefined}
        className={cn('flex w-full flex-col items-center gap-2.5 overflow-visible', className)}
      >
        {pagerNode && <div className="flex items-center justify-center">{pagerNode}</div>}
        {hasSecondaryRow && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {totalNode}
            {spinnerFallback}
            {sizeChangerNode}
            {jumperNode}
          </div>
        )}
      </nav>
    );
  }

  if (layout === 'center' || layout === 'left' || layout === 'right') {
    const justifyClass =
      layout === 'center'
        ? 'justify-center'
        : layout === 'left'
          ? 'justify-start'
          : 'justify-end';

    return (
      <nav
        aria-label="分页导航"
        aria-busy={loading || undefined}
        className={cn(
          'flex w-full flex-nowrap items-center gap-2.5 overflow-visible',
          justifyClass,
          className
        )}
      >
        {totalNode}
        {spinnerFallback}
        {pagerNode}
        {sizeChangerNode}
        {jumperNode}
      </nav>
    );
  }

  // Default: 'split' — summary on the left, controls pressed cleanly on one row on the right
  return (
    <nav
      aria-label="分页导航"
      aria-busy={loading || undefined}
      className={cn(
        'flex w-full items-center justify-between gap-2 overflow-visible',
        className
      )}
    >
      <div className="flex shrink-0 items-center gap-2">
        {totalNode}
        {spinnerFallback}
      </div>

      <div className="ml-auto flex min-w-0 flex-nowrap items-center gap-1.5">
        {pagerNode}
        {sizeChangerNode}
        {jumperNode}
      </div>
    </nav>
  );
}
