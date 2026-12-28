'use client';

import React, { useId, useState } from 'react';
import { motion } from 'motion/react';
import { Check, ChevronRight, Loader2, MoreHorizontal, Slash, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RippleLayer, useRipple } from './ripple';

/* -------------------------------------------------------------------------- */
/*                                 FormaSteps                                 */
/* -------------------------------------------------------------------------- */

export type FormaStepStatus = 'wait' | 'process' | 'finish' | 'error';
export type FormaStepsDirection = 'horizontal' | 'vertical';
export type FormaStepsVariant = 'default' | 'dot' | 'navigation';

export interface FormaStepItem {
  id: string;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  status?: FormaStepStatus;
  disabled?: boolean;
}

function resolveStepStatus(
  index: number,
  current: number,
  globalStatus: 'process' | 'error' | 'finish',
  itemStatus?: FormaStepStatus
): FormaStepStatus {
  if (itemStatus) return itemStatus;
  if (index < current) return 'finish';
  if (index === current) return globalStatus;
  return 'wait';
}

export function FormaSteps({
  steps,
  current,
  onChange,
  clickable = false,
  direction = 'horizontal',
  variant = 'default',
  status = 'process',
  loading = false,
  className,
}: {
  steps: FormaStepItem[];
  current: number;
  onChange?: (index: number) => void;
  clickable?: boolean;
  direction?: FormaStepsDirection;
  variant?: FormaStepsVariant;
  status?: 'process' | 'error' | 'finish';
  loading?: boolean;
  className?: string;
}) {
  const groupId = useId();
  const isHorizontal = direction === 'horizontal';

  if (variant === 'navigation') {
    return (
      <nav
        aria-label="步骤导航"
        aria-busy={loading || undefined}
        className={cn(
          'w-full border-b border-zinc-200 dark:border-zinc-800',
          loading && 'opacity-80',
          className
        )}
      >
        <ol className="flex flex-wrap items-stretch gap-x-1 gap-y-2">
          {steps.map((step, index) => {
            const stepStatus = resolveStepStatus(index, current, status, step.status);
            const isCurrent = index === current;
            const isFinish = stepStatus === 'finish';
            const isError = stepStatus === 'error';
            const isDisabled = loading || Boolean(step.disabled) || (!clickable && !onChange);
            const isInteractive = !loading && !step.disabled && (clickable || Boolean(onChange));

            return (
              <li key={step.id} className="flex items-center">
                <button
                  type="button"
                  disabled={isDisabled}
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => isInteractive && onChange?.(index)}
                  className={cn(
                    'relative inline-flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
                    isInteractive ? 'cursor-pointer' : 'cursor-default',
                    step.disabled && 'opacity-45'
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-semibold tabular-nums transition-colors duration-150',
                      isError
                        ? 'border-rose-500 bg-rose-500 text-white'
                        : isFinish
                          ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                          : isCurrent
                            ? 'border-[var(--forma-accent)] bg-[var(--forma-accent)] text-white'
                            : 'border-zinc-300 bg-transparent text-zinc-500 dark:border-zinc-700 dark:text-zinc-400'
                    )}
                  >
                    {loading && isCurrent ? (
                      <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                    ) : isError ? (
                      <X className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                    ) : isFinish ? (
                      <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                    ) : step.icon ? (
                      step.icon
                    ) : (
                      index + 1
                    )}
                  </span>

                  <span className="flex flex-col">
                    <span
                      className={cn(
                        'text-xs font-medium whitespace-nowrap transition-colors',
                        isError
                          ? 'text-rose-600 dark:text-rose-400'
                          : isCurrent
                            ? 'text-zinc-950 dark:text-zinc-50'
                            : isFinish
                              ? 'text-zinc-800 dark:text-zinc-200'
                              : 'text-zinc-500 dark:text-zinc-400'
                      )}
                    >
                      {step.title}
                    </span>
                    {step.description && (
                      <span className="text-[11px] text-zinc-400 whitespace-nowrap dark:text-zinc-500">
                        {step.description}
                      </span>
                    )}
                  </span>

                  {isCurrent && (
                    <motion.span
                      layoutId={`steps-nav-indicator-${groupId}`}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className={cn(
                        'absolute right-2 bottom-0 left-2 h-0.5 rounded-full',
                        isError ? 'bg-rose-500' : 'bg-[var(--forma-accent)]'
                      )}
                    />
                  )}
                </button>

                {index < steps.length - 1 && (
                  <ChevronRight
                    className="mx-0.5 h-3.5 w-3.5 shrink-0 text-zinc-300 dark:text-zinc-700"
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }

  return (
    <ol
      aria-label="步骤流程"
      aria-busy={loading || undefined}
      className={cn(
        isHorizontal ? 'flex w-full items-start' : 'flex w-full flex-col',
        loading && 'opacity-80',
        className
      )}
    >
      {steps.map((step, index) => {
        const stepStatus = resolveStepStatus(index, current, status, step.status);
        const isLast = index === steps.length - 1;
        const isCurrent = index === current;
        const isFinish = stepStatus === 'finish';
        const isError = stepStatus === 'error';
        const isInteractive = clickable && !loading && !step.disabled && Boolean(onChange);
        const connectorFilled = index < current;

        const nodeContent =
          variant === 'dot' ? (
            <span
              className={cn(
                'relative flex h-5 w-5 shrink-0 items-center justify-center',
                isCurrent && 'scale-105'
              )}
            >
              {isCurrent && !isError && (
                <span className="absolute h-4.5 w-4.5 rounded-full bg-[var(--forma-accent)]/20" />
              )}
              <span
                className={cn(
                  'relative h-2.5 w-2.5 rounded-full transition-colors duration-200',
                  isError
                    ? 'bg-rose-500 ring-4 ring-rose-500/20'
                    : isFinish || isCurrent
                      ? 'bg-[var(--forma-accent)]'
                      : 'bg-zinc-300 dark:bg-zinc-700'
                )}
              />
            </span>
          ) : (
            <span
              className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-semibold tabular-nums transition-all duration-200',
                isError
                  ? 'border-rose-500 bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
                  : isFinish
                    ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                    : isCurrent
                      ? 'border-[var(--forma-accent)] bg-[var(--forma-accent)] text-white shadow-xs'
                      : 'border-zinc-200 bg-white text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400'
              )}
            >
              {loading && isCurrent ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : isError ? (
                <X className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
              ) : isFinish ? (
                <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
              ) : step.icon ? (
                step.icon
              ) : (
                index + 1
              )}
            </span>
          );

        if (isHorizontal) {
          return (
            <li
              key={step.id}
              className={cn('relative flex min-w-0 flex-col', isLast ? 'shrink-0' : 'flex-1')}
            >
              <div className="flex items-center">
                <button
                  type="button"
                  disabled={!isInteractive}
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => isInteractive && onChange?.(index)}
                  className={cn(
                    'group inline-flex items-center gap-2 rounded-[var(--forma-radius-sm)] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
                    isInteractive ? 'cursor-pointer' : 'cursor-default',
                    step.disabled && 'opacity-45'
                  )}
                >
                  {nodeContent}
                  <span
                    className={cn(
                      'text-xs font-medium whitespace-nowrap transition-colors duration-150',
                      isError
                        ? 'text-rose-600 dark:text-rose-400'
                        : isCurrent
                          ? 'text-zinc-950 dark:text-zinc-50'
                          : isFinish
                            ? 'text-zinc-800 group-hover:text-zinc-950 dark:text-zinc-200'
                            : 'text-zinc-500 group-hover:text-zinc-700 dark:text-zinc-400'
                    )}
                  >
                    {step.title}
                  </span>
                </button>

                {!isLast && (
                  <div
                    aria-hidden="true"
                    className="mx-3 h-[2px] flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
                  >
                    <div
                      className="h-full origin-left bg-[var(--forma-accent)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{ transform: `scaleX(${connectorFilled ? 1 : 0})` }}
                    />
                  </div>
                )}
              </div>

              {step.description && (
                <p
                  className={cn(
                    'mt-1 pr-4 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400',
                    variant === 'dot' ? 'pl-7' : 'pl-9'
                  )}
                >
                  {step.description}
                </p>
              )}
            </li>
          );
        }

        return (
          <li key={step.id} className="relative flex gap-3">
            <div className="flex flex-col items-center">
              <button
                type="button"
                disabled={!isInteractive}
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => isInteractive && onChange?.(index)}
                className={cn(
                  'rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
                  isInteractive ? 'cursor-pointer' : 'cursor-default',
                  step.disabled && 'opacity-45'
                )}
              >
                {nodeContent}
              </button>
              {!isLast && (
                <div
                  aria-hidden="true"
                  className="my-1.5 min-h-[28px] w-[2px] flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
                >
                  <div
                    className="h-full w-full origin-top bg-[var(--forma-accent)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ transform: `scaleY(${connectorFilled ? 1 : 0})` }}
                  />
                </div>
              )}
            </div>

            <div className={cn('min-w-0 flex-1', !isLast && 'pb-5')}>
              <button
                type="button"
                disabled={!isInteractive}
                onClick={() => isInteractive && onChange?.(index)}
                className={cn(
                  'text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
                  isInteractive ? 'cursor-pointer' : 'cursor-default',
                  step.disabled && 'opacity-45'
                )}
              >
                <div
                  className={cn(
                    'text-sm font-medium transition-colors',
                    isError
                      ? 'text-rose-600 dark:text-rose-400'
                      : isCurrent
                        ? 'text-zinc-950 dark:text-zinc-50'
                        : isFinish
                          ? 'text-zinc-800 dark:text-zinc-200'
                          : 'text-zinc-500 dark:text-zinc-400'
                  )}
                >
                  {step.title}
                </div>
                {step.description && (
                  <p className="mt-0.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {step.description}
                  </p>
                )}
              </button>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */
/*                               FormaBreadcrumb                              */
/* -------------------------------------------------------------------------- */

export interface FormaBreadcrumbItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
}

export function FormaBreadcrumb({
  items,
  separator = 'chevron',
  maxItems,
  loading = false,
  className,
}: {
  items: FormaBreadcrumbItem[];
  separator?: 'chevron' | 'slash';
  maxItems?: number;
  loading?: boolean;
  className?: string;
}) {
  const [expanded, setExpanded] = useState(false);

  const shouldCollapse =
    !expanded && maxItems !== undefined && maxItems >= 2 && items.length > maxItems;

  const visibleItems: (FormaBreadcrumbItem | { id: '__ellipsis__'; isEllipsis: true })[] =
    shouldCollapse
      ? [
          items[0],
          { id: '__ellipsis__', isEllipsis: true },
          ...items.slice(-(maxItems - 1)),
        ]
      : items;

  const SeparatorIcon = separator === 'slash' ? Slash : ChevronRight;

  return (
    <nav
      aria-label="面包屑导航"
      aria-busy={loading || undefined}
      className={cn('inline-flex items-center', loading && 'opacity-70', className)}
    >
      <ol className="flex flex-wrap items-center gap-1.5 text-xs">
        {visibleItems.map((item, idx) => {
          const isLast = idx === visibleItems.length - 1;
          const isEllipsis = 'isEllipsis' in item;

          return (
            <li key={item.id} className="inline-flex items-center gap-1.5">
              {isEllipsis ? (
                <button
                  type="button"
                  disabled={loading}
                  aria-label="展开完整路径"
                  onClick={() => setExpanded(true)}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--forma-radius-sm)] text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 disabled:cursor-not-allowed dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <MoreHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : isLast ? (
                <span
                  aria-current="page"
                  className="inline-flex items-center gap-1.5 font-medium text-zinc-900 dark:text-zinc-100"
                >
                  {loading ? (
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin text-[var(--forma-accent)]"
                      aria-hidden="true"
                    />
                  ) : (
                    item.icon && <span className="shrink-0 opacity-85">{item.icon}</span>
                  )}
                  <span>{item.label}</span>
                </span>
              ) : (
                <button
                  type="button"
                  disabled={loading || item.disabled}
                  onClick={() => !loading && !item.disabled && item.onClick?.()}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-[var(--forma-radius-sm)] px-1 py-0.5 text-zinc-500 transition-colors duration-150 hover:bg-zinc-100/80 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--forma-accent)] dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100',
                    loading || item.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
                  )}
                >
                  {item.icon && <span className="shrink-0 opacity-80">{item.icon}</span>}
                  <span>{item.label}</span>
                </button>
              )}

              {!isLast && (
                <SeparatorIcon
                  className={cn(
                    'shrink-0 text-zinc-300 dark:text-zinc-600',
                    separator === 'slash' ? 'h-3 w-3 -rotate-12' : 'h-3.5 w-3.5'
                  )}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* -------------------------------------------------------------------------- */
/*                                FormaSideNav                                */
/* -------------------------------------------------------------------------- */

export interface FormaSideNavItem {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  count?: number | string;
  disabled?: boolean;
}

export interface FormaSideNavGroup {
  id: string;
  title?: string;
  items: FormaSideNavItem[];
}

function SideNavButton({
  item,
  active,
  groupId,
  loading,
  onClick,
}: {
  item: FormaSideNavItem;
  active: boolean;
  groupId: string;
  loading: boolean;
  onClick: () => void;
}) {
  const { ripples, triggerRipple } = useRipple();
  const isLocked = loading || Boolean(item.disabled);

  return (
    <button
      type="button"
      disabled={isLocked}
      aria-current={active ? 'page' : undefined}
      onPointerDown={(e) => {
        if (!isLocked) triggerRipple(e, 'accent');
      }}
      onClick={() => {
        if (!isLocked) onClick();
      }}
      className={cn(
        'relative flex w-full items-center justify-between gap-2 overflow-hidden rounded-[var(--forma-radius-sm)] px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)]',
        active
          ? 'bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
          : 'text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100',
        isLocked ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
      )}
    >
      <RippleLayer ripples={ripples} tone="accent" />
      {active && (
        <motion.span
          layoutId={`sidenav-active-bar-${groupId}`}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-[var(--forma-accent)]"
        />
      )}
      <span className="relative z-10 flex min-w-0 items-center gap-2.5">
        {loading && active ? (
          <Loader2
            className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--forma-accent)]"
            aria-hidden="true"
          />
        ) : (
          item.icon && <span className="shrink-0 opacity-85">{item.icon}</span>
        )}
        <span className="min-w-0 truncate text-xs font-medium">{item.label}</span>
      </span>
      {item.count !== undefined && (
        <span
          className={cn(
            'relative z-10 shrink-0 font-mono text-[11px] tabular-nums',
            active ? 'text-[var(--forma-accent)]' : 'text-zinc-400 dark:text-zinc-500'
          )}
        >
          {item.count}
        </span>
      )}
    </button>
  );
}

export function FormaSideNav({
  groups,
  activeId,
  onChange,
  loading = false,
  className,
}: {
  groups: FormaSideNavGroup[];
  activeId: string;
  onChange: (id: string) => void;
  loading?: boolean;
  className?: string;
}) {
  const groupId = useId();

  return (
    <nav
      aria-label="侧边切页导航"
      aria-busy={loading || undefined}
      className={cn('flex flex-col gap-4', className)}
    >
      {groups.map((group) => (
        <div key={group.id} className="flex flex-col gap-1">
          {group.title && (
            <div className="px-3 pb-1 text-[11px] font-medium tracking-wide text-zinc-400 dark:text-zinc-500">
              {group.title}
            </div>
          )}
          {group.items.map((item) => (
            <SideNavButton
              key={item.id}
              item={item}
              active={item.id === activeId}
              groupId={groupId}
              loading={loading}
              onClick={() => onChange(item.id)}
            />
          ))}
        </div>
      ))}
    </nav>
  );
}
