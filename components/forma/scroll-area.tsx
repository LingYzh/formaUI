'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface ScrollMetrics {
  hasY: boolean;
  hasX: boolean;
  thumbHeight: number;
  thumbTop: number;
  thumbWidth: number;
  thumbLeft: number;
}

const EMPTY_METRICS: ScrollMetrics = {
  hasY: false,
  hasX: false,
  thumbHeight: 0,
  thumbTop: 0,
  thumbWidth: 0,
  thumbLeft: 0,
};

const PAGE_TRACK_INSET = 4;
const PAGE_MIN_THUMB = 28;

function getSizeTokens(size: 'sm' | 'md') {
  return size === 'sm'
    ? { inset: 3, minThumb: 20, cornerGap: 6 }
    : { inset: 5, minThumb: 28, cornerGap: 7 };
}

/* -------------------------------------------------------------------------- */
/*                            FormaPageScrollbar                              */
/* -------------------------------------------------------------------------- */

export function FormaPageScrollbar() {
  const [metrics, setMetrics] = useState({ hasY: false, height: 0, top: 0 });
  const [visible, setVisible] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);

  const hideTimerRef = useRef<number | null>(null);
  const dragStateRef = useRef<{ startY: number; startScrollTop: number } | null>(null);

  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      setVisible(false);
    }, 900);
  }, []);

  const compute = useCallback(() => {
    const doc = document.documentElement;
    const viewportH = window.innerHeight;
    const scrollH = doc.scrollHeight;
    const maxScroll = scrollH - viewportH;

    if (maxScroll <= 2) {
      setMetrics({ hasY: false, height: 0, top: 0 });
      return;
    }

    const trackH = Math.max(0, viewportH - PAGE_TRACK_INSET * 2);
    const thumbH = Math.max(PAGE_MIN_THUMB, Math.round((viewportH / scrollH) * trackH));
    const maxThumbTop = Math.max(1, trackH - thumbH);
    const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    const thumbTop = ratio * maxThumbTop;

    setMetrics({ hasY: true, height: thumbH, top: thumbTop });
  }, []);

  useEffect(() => {
    const isLocked = () => document.body.dataset.formaBackdropLock === 'true';

    const onScroll = () => {
      if (isLocked()) return;
      compute();
      setVisible(true);
      scheduleHide();
    };

    const onResize = () => compute();

    const onMouseMove = (e: MouseEvent) => {
      if (isLocked()) {
        setVisible(false);
        return;
      }
      if (window.innerWidth - e.clientX <= 22) {
        compute();
        setVisible(true);
        scheduleHide();
      }
    };

    const rafId = window.requestAnimationFrame(() => compute());
    const ro = new ResizeObserver(() => compute());
    ro.observe(document.body);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [compute, scheduleHide]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (document.body.dataset.formaBackdropLock === 'true') return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    dragStateRef.current = { startY: e.clientY, startScrollTop: window.scrollY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    const doc = document.documentElement;
    const viewportH = window.innerHeight;
    const maxScroll = Math.max(1, doc.scrollHeight - viewportH);
    const trackH = Math.max(1, viewportH - PAGE_TRACK_INSET * 2);
    const maxThumbTop = Math.max(1, trackH - metrics.height);
    const dy = e.clientY - dragStateRef.current.startY;
    const nextScrollTop = dragStateRef.current.startScrollTop + (dy / maxThumbTop) * maxScroll;
    window.scrollTo({ top: Math.max(0, Math.min(maxScroll, nextScrollTop)) });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStateRef.current = null;
    setDragging(false);
    scheduleHide();
  };

  if (!metrics.hasY) return null;

  const isShown = visible || hovered || dragging;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed top-0 right-0 bottom-0 z-50 w-3.5 transition-opacity duration-200',
        isShown ? 'opacity-100' : 'opacity-0'
      )}
    >
      <div
        onMouseEnter={() => {
          setHovered(true);
          if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
        }}
        onMouseLeave={() => {
          setHovered(false);
          if (!dragging) scheduleHide();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          height: `${metrics.height}px`,
          transform: `translate3d(0, ${PAGE_TRACK_INSET + metrics.top}px, 0)`,
        }}
        className="pointer-events-auto absolute top-0 right-0 flex cursor-pointer items-center justify-end pr-[2px] pl-2"
      >
        <span
          className={cn(
            'block h-full rounded-full transition-[width,background-color] duration-150',
            dragging
              ? 'w-1.5 bg-[var(--forma-accent)]/85'
              : hovered
                ? 'w-1.5 bg-zinc-500/70 dark:bg-zinc-400/75'
                : 'w-1 bg-zinc-400/55 dark:bg-zinc-500/60'
          )}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              FormaScrollArea                               */
/* -------------------------------------------------------------------------- */

export function FormaScrollArea({
  children,
  axis = 'y',
  size = 'md',
  peekOnMount = true,
  className,
  viewportClassName,
  onScrollStateChange,
}: {
  children: React.ReactNode;
  axis?: 'y' | 'x' | 'both';
  size?: 'sm' | 'md';
  peekOnMount?: boolean;
  className?: string;
  viewportClassName?: string;
  onScrollStateChange?: (state: {
    scrollLeft: number;
    maxScrollLeft: number;
    scrollTop: number;
    maxScrollTop: number;
  }) => void;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const onScrollStateRef = useRef(onScrollStateChange);
  useEffect(() => {
    onScrollStateRef.current = onScrollStateChange;
  }, [onScrollStateChange]);
  const [metrics, setMetrics] = useState<ScrollMetrics>(EMPTY_METRICS);
  const [active, setActive] = useState(false);
  const [hoveredAxis, setHoveredAxis] = useState<'x' | 'y' | null>(null);
  const [draggingAxis, setDraggingAxis] = useState<'x' | 'y' | null>(null);

  const hideTimerRef = useRef<number | null>(null);
  const hasPeekedRef = useRef(false);
  const dragRef = useRef<{
    axis: 'x' | 'y';
    startPos: number;
    startScroll: number;
  } | null>(null);

  const { inset, minThumb, cornerGap } = getSizeTokens(size);

  const scheduleHide = useCallback((delay = 850) => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      setActive(false);
    }, delay);
  }, []);

  const updateMetrics = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;

    const allowY = axis === 'y' || axis === 'both';
    const allowX = axis === 'x' || axis === 'both';

    const maxY = Math.max(0, el.scrollHeight - el.clientHeight);
    const maxX = Math.max(0, el.scrollWidth - el.clientWidth);

    onScrollStateRef.current?.({
      scrollLeft: el.scrollLeft,
      maxScrollLeft: maxX,
      scrollTop: el.scrollTop,
      maxScrollTop: maxY,
    });

    const hasY = allowY && maxY > 2;
    const hasX = allowX && maxX > 2;

    const insetYEnd = hasX ? inset + cornerGap : inset;
    const insetXEnd = hasY ? inset + cornerGap : inset;

    let thumbHeight = 0;
    let thumbTop = 0;
    if (hasY) {
      const trackH = Math.max(1, el.clientHeight - inset - insetYEnd);
      thumbHeight = Math.max(
        minThumb,
        Math.round((el.clientHeight / el.scrollHeight) * trackH)
      );
      const maxThumbTop = Math.max(1, trackH - thumbHeight);
      thumbTop = (el.scrollTop / maxY) * maxThumbTop;
    }

    let thumbWidth = 0;
    let thumbLeft = 0;
    if (hasX) {
      const trackW = Math.max(1, el.clientWidth - inset - insetXEnd);
      thumbWidth = Math.max(
        minThumb,
        Math.round((el.clientWidth / el.scrollWidth) * trackW)
      );
      const maxThumbLeft = Math.max(1, trackW - thumbWidth);
      thumbLeft = (el.scrollLeft / maxX) * maxThumbLeft;
    }

    setMetrics({ hasY, hasX, thumbHeight, thumbTop, thumbWidth, thumbLeft });

    if (peekOnMount && !hasPeekedRef.current && (hasY || hasX)) {
      hasPeekedRef.current = true;
      setActive(true);
      scheduleHide(1100);
    }
  }, [axis, cornerGap, inset, minThumb, peekOnMount, scheduleHide]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    let rafId = window.requestAnimationFrame(() => updateMetrics());
    const scheduleMeasure = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => updateMetrics());
    };

    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(el);
    Array.from(el.children).forEach((child) => ro.observe(child));

    const mo = new MutationObserver(() => {
      Array.from(el.children).forEach((child) => ro.observe(child));
      scheduleMeasure();
    });
    mo.observe(el, { childList: true, subtree: true, attributes: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      mo.disconnect();
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [updateMetrics]);

  const handleScroll = () => {
    updateMetrics();
    setActive(true);
    scheduleHide();
  };

  const handleThumbDown = (
    targetAxis: 'x' | 'y',
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    const el = viewportRef.current;
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingAxis(targetAxis);
    setActive(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    dragRef.current = {
      axis: targetAxis,
      startPos: targetAxis === 'y' ? e.clientY : e.clientX,
      startScroll: targetAxis === 'y' ? el.scrollTop : el.scrollLeft,
    };
  };

  const handleThumbMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = viewportRef.current;
    const drag = dragRef.current;
    if (!el || !drag) return;

    if (drag.axis === 'y') {
      const maxY = Math.max(1, el.scrollHeight - el.clientHeight);
      const insetEnd = metrics.hasX ? inset + cornerGap : inset;
      const trackH = Math.max(1, el.clientHeight - inset - insetEnd);
      const maxThumbTop = Math.max(1, trackH - metrics.thumbHeight);
      const delta = e.clientY - drag.startPos;
      el.scrollTop = Math.max(0, Math.min(maxY, drag.startScroll + (delta / maxThumbTop) * maxY));
    } else {
      const maxX = Math.max(1, el.scrollWidth - el.clientWidth);
      const insetEnd = metrics.hasY ? inset + cornerGap : inset;
      const trackW = Math.max(1, el.clientWidth - inset - insetEnd);
      const maxThumbLeft = Math.max(1, trackW - metrics.thumbWidth);
      const delta = e.clientX - drag.startPos;
      el.scrollLeft = Math.max(0, Math.min(maxX, drag.startScroll + (delta / maxThumbLeft) * maxX));
    }
  };

  const handleThumbUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
    setDraggingAxis(null);
    scheduleHide();
  };

  const overflowClass =
    axis === 'x'
      ? 'overflow-x-auto overflow-y-hidden'
      : axis === 'both'
        ? 'overflow-auto'
        : 'overflow-y-auto overflow-x-hidden';

  const showY = metrics.hasY && (active || hoveredAxis === 'y' || draggingAxis === 'y');
  const showX = metrics.hasX && (active || hoveredAxis === 'x' || draggingAxis === 'x');

  return (
    <div
      onMouseEnter={() => {
        updateMetrics();
        setActive(true);
        if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      }}
      onMouseLeave={() => {
        if (!draggingAxis) scheduleHide(550);
      }}
      className={cn('relative flex min-h-0 min-w-0 flex-col overflow-hidden', className)}
    >
      <div
        ref={viewportRef}
        onScroll={handleScroll}
        className={cn(
          'forma-scrollbar-none min-h-0 min-w-0 flex-auto w-full overscroll-contain',
          overflowClass,
          viewportClassName
        )}
      >
        {children}
      </div>

      {/* Zero-Footprint Floating Vertical Scrollbar */}
      {metrics.hasY && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute top-0 right-0 bottom-0 z-20 w-3 transition-opacity duration-200',
            showY ? 'opacity-100' : 'opacity-0'
          )}
        >
          <div
            onMouseEnter={() => setHoveredAxis('y')}
            onMouseLeave={() => setHoveredAxis(null)}
            onPointerDown={(e) => handleThumbDown('y', e)}
            onPointerMove={handleThumbMove}
            onPointerUp={handleThumbUp}
            onPointerCancel={handleThumbUp}
            style={{
              height: `${metrics.thumbHeight}px`,
              transform: `translate3d(0, ${inset + metrics.thumbTop}px, 0)`,
            }}
            className="pointer-events-auto absolute top-0 right-0 flex cursor-pointer items-center justify-end pr-[2px] pl-2"
          >
            <span
              className={cn(
                'block h-full rounded-full transition-[width,background-color] duration-150',
                draggingAxis === 'y'
                  ? 'w-[5px] bg-[var(--forma-accent)]/85'
                  : hoveredAxis === 'y'
                    ? 'w-[5px] bg-zinc-500/75 dark:bg-zinc-400/75'
                    : size === 'sm'
                      ? 'w-[3px] bg-zinc-400/55 dark:bg-zinc-500/60'
                      : 'w-1 bg-zinc-400/55 dark:bg-zinc-500/60'
              )}
            />
          </div>
        </div>
      )}

      {/* Zero-Footprint Floating Horizontal Scrollbar */}
      {metrics.hasX && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-3 transition-opacity duration-200',
            showX ? 'opacity-100' : 'opacity-0'
          )}
        >
          <div
            onMouseEnter={() => setHoveredAxis('x')}
            onMouseLeave={() => setHoveredAxis(null)}
            onPointerDown={(e) => handleThumbDown('x', e)}
            onPointerMove={handleThumbMove}
            onPointerUp={handleThumbUp}
            onPointerCancel={handleThumbUp}
            style={{
              width: `${metrics.thumbWidth}px`,
              transform: `translate3d(${inset + metrics.thumbLeft}px, 0, 0)`,
            }}
            className="pointer-events-auto absolute bottom-0 left-0 flex cursor-pointer items-end justify-center pt-2 pb-[2px]"
          >
            <span
              className={cn(
                'block w-full rounded-full transition-[height,background-color] duration-150',
                draggingAxis === 'x'
                  ? 'h-[5px] bg-[var(--forma-accent)]/85'
                  : hoveredAxis === 'x'
                    ? 'h-[5px] bg-zinc-500/75 dark:bg-zinc-400/75'
                    : size === 'sm'
                      ? 'h-[3px] bg-zinc-400/55 dark:bg-zinc-500/60'
                      : 'h-1 bg-zinc-400/55 dark:bg-zinc-500/60'
              )}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                         FormaElementScrollOverlay                          */
/* -------------------------------------------------------------------------- */

/**
 * Zero-footprint floating vertical scrollbar overlay for native scrollable elements
 * such as <textarea> that act as their own scroll container.
 */
export function FormaElementScrollOverlay({
  targetRef,
  size = 'sm',
  contentKey,
}: {
  targetRef: React.RefObject<HTMLElement | null>;
  size?: 'sm' | 'md';
  contentKey?: string | number;
}) {
  const [state, setState] = useState({ hasY: false, thumbHeight: 0, thumbTop: 0 });
  const [active, setActive] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);

  const hideTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{ startY: number; startScrollTop: number } | null>(null);
  const { inset, minThumb } = getSizeTokens(size);

  const scheduleHide = useCallback((delay = 850) => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      setActive(false);
    }, delay);
  }, []);

  const compute = useCallback(() => {
    const el = targetRef.current;
    if (!el) return;
    const maxY = el.scrollHeight - el.clientHeight;
    if (maxY <= 2) {
      setState({ hasY: false, thumbHeight: 0, thumbTop: 0 });
      return;
    }
    const trackH = Math.max(1, el.clientHeight - inset * 2);
    const thumbHeight = Math.max(
      minThumb,
      Math.round((el.clientHeight / el.scrollHeight) * trackH)
    );
    const maxThumbTop = Math.max(1, trackH - thumbHeight);
    const thumbTop = (el.scrollTop / maxY) * maxThumbTop;
    setState({ hasY: true, thumbHeight, thumbTop });
  }, [inset, minThumb, targetRef]);

  useEffect(() => {
    const el = targetRef.current;
    if (!el) return;

    const rafId = window.requestAnimationFrame(() => compute());
    const ro = new ResizeObserver(() => compute());
    ro.observe(el);

    const onScroll = () => {
      compute();
      setActive(true);
      scheduleHide();
    };
    const onEnter = () => {
      compute();
      setActive(true);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
    const onLeave = () => {
      if (!dragRef.current) scheduleHide(550);
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('mouseleave', onLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('mouseenter', onEnter);
      el.removeEventListener('mouseleave', onLeave);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [compute, scheduleHide, targetRef]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => compute());
    return () => window.cancelAnimationFrame(rafId);
  }, [contentKey, compute]);

  const handleDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = targetRef.current;
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setActive(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    dragRef.current = { startY: e.clientY, startScrollTop: el.scrollTop };
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = targetRef.current;
    if (!el || !dragRef.current) return;
    const maxY = Math.max(1, el.scrollHeight - el.clientHeight);
    const trackH = Math.max(1, el.clientHeight - inset * 2);
    const maxThumbTop = Math.max(1, trackH - state.thumbHeight);
    const dy = e.clientY - dragRef.current.startY;
    el.scrollTop = Math.max(0, Math.min(maxY, dragRef.current.startScrollTop + (dy / maxThumbTop) * maxY));
  };

  const handleUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
    setDragging(false);
    scheduleHide();
  };

  if (!state.hasY) return null;

  const isShown = active || hovered || dragging;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute top-0 right-0 bottom-0 z-10 w-3 transition-opacity duration-200',
        isShown ? 'opacity-100' : 'opacity-0'
      )}
    >
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        style={{
          height: `${state.thumbHeight}px`,
          transform: `translate3d(0, ${inset + state.thumbTop}px, 0)`,
        }}
        className="pointer-events-auto absolute top-0 right-0 flex cursor-pointer items-center justify-end pr-[2px] pl-2"
      >
        <span
          className={cn(
            'block h-full rounded-full transition-[width,background-color] duration-150',
            dragging
              ? 'w-[5px] bg-[var(--forma-accent)]/85'
              : hovered
                ? 'w-[5px] bg-zinc-500/75 dark:bg-zinc-400/75'
                : 'w-[3px] bg-zinc-400/55 dark:bg-zinc-500/60'
          )}
        />
      </div>
    </div>
  );
}
