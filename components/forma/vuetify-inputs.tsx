'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  FileCode2,
  FileImage,
  FileText,
  Flame,
  Heart,
  Loader2,
  Paperclip,
  Plus,
  RefreshCw,
  Search,
  Star,
  ThumbsUp,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { FormaAutoHeight, FormaFieldFeedback } from './reveal';
import { FormaScrollArea } from './scroll-area';
import { useFormaDefaults } from './theme-provider';

/* -------------------------------------------------------------------------- */
/*                               FormaFileUpload                              */
/* -------------------------------------------------------------------------- */

export type UploadFileStatus = 'uploading' | 'done' | 'error';

export interface FormaUploadFile {
  id: string;
  name: string;
  size: number;
  type: string;
  status: UploadFileStatus;
  progress: number;
  previewUrl?: string;
  errorMessage?: string;
}

export interface FormaFileUploadProps {
  label?: string;
  files: FormaUploadFile[];
  onChange: (next: FormaUploadFile[]) => void;
  variant?: 'dropzone' | 'input';
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSizeMB?: number;
  /** Vuetify 3.10+ truncateLength: smart middle-truncate long filenames preserving extension */
  truncateLength?: number;
  /** Vuetify 3.10+ filterByType: MIME types or extensions (e.g. ['image/*', '.pdf']) */
  filterByType?: string[];
  disabled?: boolean;
  readOnly?: boolean;
  loading?: boolean;
  helperText?: string;
  errorText?: string;
  /** Simulate async upload progress when new files are added */
  simulateUpload?: boolean;
  className?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function truncateMiddleFilename(name: string, maxLen?: number): string {
  if (!maxLen || maxLen < 8 || name.length <= maxLen) return name;
  const dotIndex = name.lastIndexOf('.');
  const hasExt = dotIndex > 0 && name.length - dotIndex <= 8;
  const ext = hasExt ? name.slice(dotIndex) : '';
  const stem = hasExt ? name.slice(0, dotIndex) : name;
  const budget = Math.max(4, maxLen - ext.length - 1);
  const head = Math.ceil(budget * 0.62);
  const tail = Math.max(2, budget - head);
  if (stem.length <= head + tail) return name;
  return `${stem.slice(0, head)}…${stem.slice(-tail)}${ext}`;
}

function matchesFileFilter(file: { name: string; type: string }, filters: string[]): boolean {
  if (filters.length === 0) return true;
  const lowerName = file.name.toLowerCase();
  const lowerType = (file.type || '').toLowerCase();
  return filters.some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (!rule) return true;
    if (rule.startsWith('.')) return lowerName.endsWith(rule);
    if (rule.endsWith('/*')) return lowerType.startsWith(rule.slice(0, -1));
    return lowerType === rule;
  });
}

function getFileIcon(mime: string, name: string) {
  if (mime.startsWith('image/')) return FileImage;
  if (/\.(ts|tsx|js|jsx|json|css|html|md)$/i.test(name)) return FileCode2;
  return FileText;
}

export function FormaFileUpload({
  label,
  files,
  onChange,
  variant = 'dropzone',
  accept,
  multiple = true,
  maxFiles = 6,
  maxSizeMB = 10,
  truncateLength,
  filterByType,
  disabled,
  readOnly,
  loading,
  helperText,
  errorText,
  simulateUpload = true,
  className,
}: FormaFileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const defaults = useFormaDefaults();
  const resolvedDisabled = disabled ?? defaults.disabled ?? false;
  const resolvedReadOnly = readOnly ?? defaults.readOnly ?? false;
  const resolvedLoading = loading ?? defaults.loading ?? false;
  const isLocked = resolvedDisabled || resolvedLoading || resolvedReadOnly;

  const [dragActive, setDragActive] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const filesRef = useRef(files);
  const timersRef = useRef<number[]>([]);
  const fileSeqRef = useRef(0);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearInterval(id));
      timersRef.current = [];
    };
  }, []);

  const runSimulatedUpload = (targetId: string) => {
    const intervalId = window.setInterval(() => {
      const current = filesRef.current;
      const item = current.find((f) => f.id === targetId);
      if (!item || item.status !== 'uploading') {
        window.clearInterval(intervalId);
        return;
      }
      const nextProgress = Math.min(100, item.progress + 22);
      const nextList: FormaUploadFile[] = current.map((f) =>
        f.id === targetId
          ? {
              ...f,
              progress: nextProgress,
              status: nextProgress >= 100 ? 'done' : 'uploading',
            }
          : f
      );
      filesRef.current = nextList;
      onChange(nextList);
      if (nextProgress >= 100) {
        window.clearInterval(intervalId);
      }
    }, 220);
    timersRef.current.push(intervalId);
  };

  const ingestFileList = (rawList: FileList | null) => {
    if (!rawList || rawList.length === 0 || isLocked) return;
    setLocalError(null);
    const incoming = Array.from(rawList);
    const maxBytes = maxSizeMB * 1024 * 1024;
    const base = multiple ? filesRef.current : [];
    const availableSlots = Math.max(0, maxFiles - base.length);

    if (availableSlots === 0) {
      setLocalError(`最多上传 ${maxFiles} 个文件，请先移除已有文件`);
      return;
    }

    const accepted: FormaUploadFile[] = [];
    let rejectedReason: string | null = null;

    for (const file of incoming.slice(0, availableSlots)) {
      if (filterByType && filterByType.length > 0 && !matchesFileFilter(file, filterByType)) {
        rejectedReason = `「${file.name}」不符合允许的文件类型（${filterByType.join(', ')}）`;
        continue;
      }
      if (file.size > maxBytes) {
        rejectedReason = `「${file.name}」超出单文件 ${maxSizeMB}MB 上限`;
        continue;
      }
      const previewUrl = file.type.startsWith('image/')
        ? URL.createObjectURL(file)
        : undefined;
      fileSeqRef.current += 1;
      accepted.push({
        id: `upload-${fileSeqRef.current}-${file.name}`,
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        status: simulateUpload ? 'uploading' : 'done',
        progress: simulateUpload ? 12 : 100,
        previewUrl,
      });
    }

    if (incoming.length > availableSlots) {
      rejectedReason = `超出数量限制，仅保留前 ${availableSlots} 个文件`;
    }
    if (rejectedReason) setLocalError(rejectedReason);
    if (accepted.length === 0) return;

    const next = [...base, ...accepted];
    filesRef.current = next;
    onChange(next);

    if (simulateUpload) {
      accepted.forEach((f) => runSimulatedUpload(f.id));
    }
  };

  const removeFile = (id: string) => {
    if (isLocked) return;
    const target = files.find((f) => f.id === id);
    if (target?.previewUrl && target.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(target.previewUrl);
    }
    const next = files.filter((f) => f.id !== id);
    filesRef.current = next;
    onChange(next);
  };

  const retryFile = (id: string) => {
    if (isLocked) return;
    const next: FormaUploadFile[] = files.map((f) =>
      f.id === id ? { ...f, status: 'uploading', progress: 15, errorMessage: undefined } : f
    );
    filesRef.current = next;
    onChange(next);
    runSimulatedUpload(id);
  };

  const resolvedError = errorText ?? localError ?? undefined;

  return (
    <div aria-busy={resolvedLoading || undefined} className={cn('flex flex-col gap-2', className)}>
      {label && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
          <span className="font-mono text-[11px] tabular-nums text-zinc-400">
            {files.length} / {maxFiles} · 单文件 ≤ {maxSizeMB}MB
          </span>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={isLocked}
        className="hidden"
        onChange={(e) => {
          ingestFileList(e.target.files);
          e.target.value = '';
        }}
      />

      {variant === 'input' ? (
        <div
          onClick={() => !isLocked && inputRef.current?.click()}
          role="button"
          tabIndex={isLocked ? -1 : 0}
          onKeyDown={(e) => {
            if (!isLocked && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={cn(
            'flex min-h-[var(--forma-control-h,40px)] items-center justify-between gap-3 rounded-[var(--forma-radius)] border px-3 py-1.5 text-sm transition-colors',
            resolvedError
              ? 'border-rose-500'
              : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600',
            isLocked
              ? 'cursor-not-allowed bg-zinc-100/80 opacity-65 dark:bg-zinc-900/60'
              : 'cursor-pointer bg-white dark:bg-zinc-900'
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            <Paperclip className="h-4 w-4 shrink-0 text-zinc-400" />
            <span className="truncate text-zinc-700 dark:text-zinc-300">
              {files.length === 0
                ? '点击选择待上传文件...'
                : `已选择 ${files.length} 个文件（${files.map((f) => f.name).join('、')}）`}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {resolvedLoading && (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--forma-accent)]" />
            )}
            <span className="rounded-[var(--forma-radius-sm)] border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              浏览文件
            </span>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={isLocked ? -1 : 0}
          onClick={() => !isLocked && inputRef.current?.click()}
          onKeyDown={(e) => {
            if (!isLocked && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragEnter={(e) => {
            e.preventDefault();
            if (!isLocked) setDragActive(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!isLocked) setDragActive(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setDragActive(false);
            }
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            ingestFileList(e.dataTransfer.files);
          }}
          className={cn(
            'relative flex flex-col items-center justify-center rounded-[var(--forma-radius-lg)] border border-dashed px-5 py-7 text-center transition-all duration-150',
            dragActive
              ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)]'
              : resolvedError
                ? 'border-rose-400 bg-rose-50/40 dark:border-rose-700 dark:bg-rose-950/20'
                : 'border-zinc-300 bg-zinc-50/70 hover:border-[var(--forma-accent)]/70 hover:bg-white dark:border-zinc-700 dark:bg-zinc-900/50 dark:hover:bg-zinc-900',
            isLocked ? 'cursor-not-allowed opacity-65' : 'cursor-pointer'
          )}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-[var(--forma-radius)] border border-zinc-200 bg-white text-[var(--forma-accent)] shadow-xs dark:border-zinc-700 dark:bg-zinc-800">
            {resolvedLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <UploadCloud className="h-5 w-5" />
            )}
          </div>
          <p className="mt-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {dragActive ? '释放鼠标即可加入上传队列' : '拖拽文件至此处，或点击浏览本地文件'}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {accept ? `支持格式：${accept}` : '支持图片、文档、代码或压缩包'} · 单个 ≤ {maxSizeMB}MB
          </p>
        </div>
      )}

      <FormaAutoHeight duration={0.2}>
        {files.length > 0 && (
          <ul className="pt-1 pb-0.5 space-y-2">
            <AnimatePresence initial={false}>
              {files.map((file) => {
                const Icon = getFileIcon(file.type, file.name);
                return (
                  <motion.li
                    key={file.id}
                    layout
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-center gap-3 rounded-[var(--forma-radius)] border border-zinc-200/90 bg-white px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/90"
                  >
                    {file.previewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={file.previewUrl}
                        alt={file.name}
                        className="h-9 w-9 shrink-0 rounded-[var(--forma-radius-sm)] border border-zinc-200 object-cover dark:border-zinc-700"
                      />
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--forma-radius-sm)] bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                        <Icon className="h-4 w-4" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          title={file.name}
                          className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100"
                        >
                          {truncateMiddleFilename(file.name, truncateLength)}
                        </p>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-zinc-500">
                          {formatBytes(file.size)}
                        </span>
                      </div>

                      {file.status === 'uploading' ? (
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                            <div
                              className="h-full rounded-full bg-[var(--forma-accent)] transition-[width] duration-200"
                              style={{ width: `${file.progress}%` }}
                            />
                          </div>
                          <span className="font-mono text-[10px] tabular-nums text-[var(--forma-accent)]">
                            {file.progress}%
                          </span>
                        </div>
                      ) : file.status === 'error' ? (
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-rose-600 dark:text-rose-400">
                          <AlertCircle className="h-3 w-3 shrink-0" />
                          <span>{file.errorMessage ?? '上传中断，请重试'}</span>
                        </p>
                      ) : (
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3 w-3 shrink-0" />
                          <span>已完成校验并就绪</span>
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {file.status === 'error' && !isLocked && (
                        <button
                          type="button"
                          onClick={() => retryFile(file.id)}
                          aria-label={`重试上传 ${file.name}`}
                          className="rounded-[var(--forma-radius-sm)] p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {!isLocked && (
                        <button
                          type="button"
                          onClick={() => removeFile(file.id)}
                          aria-label={`移除 ${file.name}`}
                          className="rounded-[var(--forma-radius-sm)] p-1.5 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </FormaAutoHeight>

      <FormaFieldFeedback errorText={resolvedError} helperText={helperText} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              FormaRangeSlider                              */
/* -------------------------------------------------------------------------- */

export interface FormaRangeSliderProps {
  label?: string;
  value: [number, number];
  onChange: (next: [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  minGap?: number;
  unit?: string;
  variant?: 'default' | 'switch';
  showTicks?: boolean;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}

export function FormaRangeSlider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  minGap = 5,
  unit = '',
  variant = 'default',
  showTicks = false,
  disabled,
  loading,
  className,
}: FormaRangeSliderProps) {
  const defaults = useFormaDefaults();
  const resolvedDisabled = disabled ?? defaults.disabled ?? false;
  const resolvedLoading = loading ?? defaults.loading ?? false;
  const isLocked = resolvedDisabled || resolvedLoading;

  const trackRef = useRef<HTMLDivElement>(null);
  const [activeThumb, setActiveThumb] = useState<0 | 1 | null>(null);

  const safeSpan = Math.max(1e-6, max - min);
  const clampedStart = Math.max(min, Math.min(value[0], max - minGap));
  const clampedEnd = Math.max(clampedStart + minGap, Math.min(value[1], max));
  const startRatio = (clampedStart - min) / safeSpan;
  const endRatio = (clampedEnd - min) / safeSpan;

  const rawStart = useMotionValue(startRatio);
  const rawEnd = useMotionValue(endRatio);
  const springCfg = { stiffness: 460, damping: 32, mass: 0.55 };
  const sStart = useSpring(rawStart, springCfg);
  const sEnd = useSpring(rawEnd, springCfg);

  useEffect(() => {
    rawStart.set(startRatio);
    rawEnd.set(endRatio);
  }, [startRatio, endRatio, rawStart, rawEnd]);

  const leftPct = useTransform(sStart, (v) => `${Math.max(0, Math.min(1, v)) * 100}%`);
  const rightPct = useTransform(sEnd, (v) => `${Math.max(0, Math.min(1, v)) * 100}%`);
  const widthPct = useTransform([sStart, sEnd], ([a, b]: number[]) => {
    const lo = Math.max(0, Math.min(1, a));
    const hi = Math.max(lo, Math.min(1, b));
    return `${(hi - lo) * 100}%`;
  });

  const snap = (v: number) => {
    const stepped = Math.round((v - min) / step) * step + min;
    return Number(Math.max(min, Math.min(max, stepped)).toFixed(4));
  };

  const clientXToValue = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return min;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return snap(min + ratio * (max - min));
  };

  const updateThumb = (thumb: 0 | 1, rawVal: number) => {
    if (thumb === 0) {
      const next0 = Math.min(rawVal, clampedEnd - minGap);
      if (next0 !== clampedStart) onChange([next0, clampedEnd]);
    } else {
      const next1 = Math.max(rawVal, clampedStart + minGap);
      if (next1 !== clampedEnd) onChange([clampedStart, next1]);
    }
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isLocked) return;
    e.preventDefault();
    const clickedVal = clientXToValue(e.clientX);
    const dist0 = Math.abs(clickedVal - clampedStart);
    const dist1 = Math.abs(clickedVal - clampedEnd);
    const chosen: 0 | 1 = dist0 <= dist1 ? 0 : 1;
    setActiveThumb(chosen);
    updateThumb(chosen, clickedVal);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeThumb === null || isLocked) return;
    updateThumb(activeThumb, clientXToValue(e.clientX));
  };

  const handleTrackPointerUp = () => {
    setActiveThumb(null);
  };

  const tickCount = Math.min(10, Math.max(2, Math.round((max - min) / step)));
  const isSwitch = variant === 'switch';

  return (
    <div aria-busy={resolvedLoading || undefined} className={cn('space-y-2.5', className)}>
      {(label || true) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {label ?? '区间范围'}
          </span>
          <div className="inline-flex items-center gap-1.5 font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
            {resolvedLoading && (
              <Loader2 className="h-3 w-3 animate-spin text-[var(--forma-accent)]" />
            )}
            <span>
              {clampedStart}
              {unit} – {clampedEnd}
              {unit}
            </span>
          </div>
        </div>
      )}

      <div
        ref={trackRef}
        onPointerDown={handleTrackPointerDown}
        onPointerMove={handleTrackPointerMove}
        onPointerUp={handleTrackPointerUp}
        onPointerCancel={handleTrackPointerUp}
        className={cn(
          'relative flex touch-none select-none items-center',
          isSwitch ? 'h-8' : 'h-7',
          isLocked ? 'cursor-not-allowed opacity-55' : 'cursor-pointer'
        )}
      >
        {/* Background Rail */}
        <div
          key={isSwitch ? 'range-switch-track' : 'range-default-track'}
          className={cn(
            'relative w-full overflow-hidden rounded-full',
            isSwitch
              ? 'h-5 border border-zinc-200/90 bg-zinc-200/80 dark:border-zinc-700/80 dark:bg-zinc-800/90'
              : 'h-1.5 bg-zinc-200 dark:bg-zinc-800'
          )}
        >
          <motion.div
            style={{ left: leftPct, width: widthPct }}
            className={cn(
              'absolute inset-y-0 rounded-full bg-[var(--forma-accent)]',
              isSwitch && 'opacity-90'
            )}
          />
          {showTicks &&
            Array.from({ length: tickCount + 1 }).map((_, idx) => {
              const pct = (idx / tickCount) * 100;
              return (
                <span
                  key={idx}
                  style={{ left: `${pct}%` }}
                  className={cn(
                    'pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full',
                    isSwitch
                      ? 'h-1.5 w-1.5 bg-white/60 dark:bg-zinc-950/50'
                      : 'h-1 w-1 bg-zinc-400/70 dark:bg-zinc-500/70'
                  )}
                />
              );
            })}
        </div>

        {/* Left Thumb */}
        <motion.button
          key={isSwitch ? 'range-thumb-0-sw' : 'range-thumb-0-def'}
          type="button"
          role="slider"
          aria-label="区间最小值"
          aria-valuemin={min}
          aria-valuemax={clampedEnd - minGap}
          aria-valuenow={clampedStart}
          disabled={isLocked}
          onKeyDown={(e) => {
            if (isLocked) return;
            if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
              e.preventDefault();
              updateThumb(0, snap(clampedStart - step));
            } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
              e.preventDefault();
              updateThumb(0, snap(clampedStart + step));
            }
          }}
          style={{ left: leftPct }}
          animate={{ scale: activeThumb === 0 ? 1.16 : 1 }}
          transition={{ type: 'spring', stiffness: 520, damping: 28 }}
          className={cn(
            'absolute top-1/2 -ml-2.5 -mt-2.5 h-5 w-5 rounded-full border-2 border-[var(--forma-accent)] bg-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)] dark:bg-zinc-950',
            isLocked ? 'cursor-not-allowed' : 'cursor-pointer',
            isSwitch && 'border-white shadow-md dark:border-zinc-900',
            activeThumb === 0 && 'z-20 ring-4 ring-[var(--forma-accent-ring)]'
          )}
        />

        {/* Right Thumb */}
        <motion.button
          key={isSwitch ? 'range-thumb-1-sw' : 'range-thumb-1-def'}
          type="button"
          role="slider"
          aria-label="区间最大值"
          aria-valuemin={clampedStart + minGap}
          aria-valuemax={max}
          aria-valuenow={clampedEnd}
          disabled={isLocked}
          onKeyDown={(e) => {
            if (isLocked) return;
            if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
              e.preventDefault();
              updateThumb(1, snap(clampedEnd - step));
            } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
              e.preventDefault();
              updateThumb(1, snap(clampedEnd + step));
            }
          }}
          style={{ left: rightPct }}
          animate={{ scale: activeThumb === 1 ? 1.16 : 1 }}
          transition={{ type: 'spring', stiffness: 520, damping: 28 }}
          className={cn(
            'absolute top-1/2 -ml-2.5 -mt-2.5 h-5 w-5 rounded-full border-2 border-[var(--forma-accent)] bg-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)] dark:bg-zinc-950',
            isLocked ? 'cursor-not-allowed' : 'cursor-pointer',
            isSwitch && 'border-white shadow-md dark:border-zinc-900',
            activeThumb === 1 && 'z-20 ring-4 ring-[var(--forma-accent-ring)]'
          )}
        />
      </div>

      <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-zinc-400">
        <span>
          {min}
          {unit}
        </span>
        <span>
          跨度 {Number((clampedEnd - clampedStart).toFixed(2))}
          {unit}
        </span>
        <span>
          {max}
          {unit}
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 FormaRating                                */
/* -------------------------------------------------------------------------- */

export type FormaRatingIcon = 'star' | 'heart' | 'flame' | 'thumb';

export interface FormaRatingProps {
  label?: string;
  value: number;
  onChange?: (value: number) => void;
  max?: number;
  halfIncrements?: boolean;
  icon?: FormaRatingIcon;
  color?: 'amber' | 'rose' | 'accent' | 'emerald';
  size?: 'sm' | 'md' | 'lg';
  clearable?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  loading?: boolean;
  itemLabels?: string[];
  className?: string;
}

const RATING_COLOR_CLASS: Record<NonNullable<FormaRatingProps['color']>, string> = {
  amber: 'text-amber-400 fill-amber-400',
  rose: 'text-rose-500 fill-rose-500',
  accent: 'text-[var(--forma-accent)] fill-[var(--forma-accent)]',
  emerald: 'text-emerald-500 fill-emerald-500',
};

export function FormaRating({
  label,
  value,
  onChange,
  max = 5,
  halfIncrements = false,
  icon = 'star',
  color = 'amber',
  size = 'md',
  clearable = true,
  readOnly,
  disabled,
  loading,
  itemLabels,
  className,
}: FormaRatingProps) {
  const defaults = useFormaDefaults();
  const resolvedDisabled = disabled ?? defaults.disabled ?? false;
  const resolvedReadOnly = readOnly ?? defaults.readOnly ?? false;
  const resolvedLoading = loading ?? defaults.loading ?? false;
  const interactive = !resolvedDisabled && !resolvedReadOnly && !resolvedLoading && Boolean(onChange);

  const [hoverVal, setHoverVal] = useState<number | null>(null);
  const displayVal = hoverVal ?? value;

  const IconComp =
    icon === 'heart' ? Heart : icon === 'flame' ? Flame : icon === 'thumb' ? ThumbsUp : Star;

  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-7 w-7' : 'h-5 w-5';
  const activeLabel =
    itemLabels && displayVal > 0
      ? itemLabels[Math.min(itemLabels.length - 1, Math.ceil(displayVal) - 1)]
      : null;

  const commit = (next: number) => {
    if (!interactive || !onChange) return;
    if (clearable && next === value) {
      onChange(0);
    } else {
      onChange(next);
    }
  };

  return (
    <div aria-busy={resolvedLoading || undefined} className={cn('inline-flex flex-col gap-1.5', className)}>
      {label && (
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
      )}
      <div
        role="radiogroup"
        aria-label={label ?? '评分'}
        onMouseLeave={() => setHoverVal(null)}
        className={cn(
          'inline-flex items-center gap-1',
          (resolvedDisabled || resolvedLoading) && 'opacity-55'
        )}
      >
        {Array.from({ length: max }).map((_, idx) => {
          const itemIndex = idx + 1;
          const fillRatio = Math.max(0, Math.min(1, displayVal - idx));

          return (
            <motion.div
              key={itemIndex}
              whileHover={interactive ? { scale: 1.14 } : undefined}
              whileTap={interactive ? { scale: 0.92 } : undefined}
              transition={{ type: 'spring', stiffness: 520, damping: 24 }}
              className="relative inline-flex items-center justify-center"
            >
              {/* Base empty icon */}
              <IconComp
                className={cn(iconSize, 'text-zinc-300 dark:text-zinc-700')}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {/* Clipped filled icon */}
              {fillRatio > 0 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                  style={{ width: `${fillRatio * 100}%` }}
                >
                  <IconComp
                    className={cn(iconSize, RATING_COLOR_CLASS[color])}
                    strokeWidth={1.75}
                  />
                </span>
              )}

              {interactive && halfIncrements ? (
                <>
                  <button
                    type="button"
                    aria-label={`${itemIndex - 0.5} 分`}
                    onMouseEnter={() => setHoverVal(itemIndex - 0.5)}
                    onClick={() => commit(itemIndex - 0.5)}
                    className="absolute inset-y-0 left-0 w-1/2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--forma-accent)]"
                  />
                  <button
                    type="button"
                    aria-label={`${itemIndex} 分`}
                    onMouseEnter={() => setHoverVal(itemIndex)}
                    onClick={() => commit(itemIndex)}
                    className="absolute inset-y-0 right-0 w-1/2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--forma-accent)]"
                  />
                </>
              ) : interactive ? (
                <button
                  type="button"
                  aria-label={`${itemIndex} 分`}
                  onMouseEnter={() => setHoverVal(itemIndex)}
                  onClick={() => commit(itemIndex)}
                  className="absolute inset-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--forma-accent)]"
                />
              ) : null}
            </motion.div>
          );
        })}

        <span className="ml-2 inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
          {resolvedLoading && (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--forma-accent)]" />
          )}
          <span>
            {displayVal.toFixed(halfIncrements ? 1 : 0)} / {max}
          </span>
          {activeLabel && (
            <span className="font-sans text-zinc-500 dark:text-zinc-400">· {activeLabel}</span>
          )}
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                       FormaAutocomplete & FormaCombobox                    */
/* -------------------------------------------------------------------------- */

export interface AutocompleteOption {
  value: string;
  label: string;
  meta?: string;
  /** Vuetify 3.9+ item-type: native subheaders & dividers inside dropdown items */
  itemType?: 'item' | 'subheader' | 'divider';
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function splitSearchTerms(query: string): string[] {
  return Array.from(
    new Set(
      query
        .trim()
        .split(/\s+/)
        .filter(Boolean)
    )
  ).sort((a, b) => b.length - a.length);
}

/**
 * Vuetify 3.8+ multi-match text highlighter: highlights all space-separated
 * keyword tokens across every occurrence in the target text.
 */
function HighlightMatch({ text, query }: { text: string; query: string }) {
  const terms = splitSearchTerms(query);
  if (terms.length === 0) return <>{text}</>;
  const regex = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(regex);
  if (parts.length === 1) return <>{text}</>;
  const lowerTerms = new Set(terms.map((t) => t.toLowerCase()));
  return (
    <>
      {parts.map((part, i) =>
        lowerTerms.has(part.toLowerCase()) ? (
          <mark
            key={i}
            className="rounded-[2px] bg-[var(--forma-accent-soft)] px-0.5 font-semibold text-[var(--forma-accent)]"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

function filterAutocompleteOptions(options: AutocompleteOption[], rawQuery: string) {
  const terms = splitSearchTerms(rawQuery).map((t) => t.toLowerCase());
  if (terms.length === 0) return options;
  return options.filter((o) => {
    if (o.itemType === 'subheader' || o.itemType === 'divider') return false;
    const haystack = `${o.label} ${o.meta ?? ''}`.toLowerCase();
    return terms.every((t) => haystack.includes(t));
  });
}

export interface FormaAutocompleteProps {
  label?: string;
  options: AutocompleteOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Optional simulated async search latency in ms (e.g. 280) */
  asyncDelayMs?: number;
  /** Vuetify 3.12+ menu-header slot */
  menuHeader?: React.ReactNode;
  /** Vuetify 3.12+ menu-footer slot */
  menuFooter?: React.ReactNode;
  clearable?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  loading?: boolean;
  helperText?: string;
  errorText?: string;
  className?: string;
}

export function FormaAutocomplete({
  label,
  options,
  value,
  onChange,
  placeholder = '输入关键词触发实时联想（支持空格多词匹配）...',
  asyncDelayMs = 260,
  menuHeader,
  menuFooter,
  clearable = true,
  disabled,
  readOnly,
  loading,
  helperText,
  errorText,
  className,
}: FormaAutocompleteProps) {
  const inputId = useId();
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const defaults = useFormaDefaults();
  const resolvedDisabled = disabled ?? defaults.disabled ?? false;
  const resolvedReadOnly = readOnly ?? defaults.readOnly ?? false;
  const resolvedLoading = loading ?? defaults.loading ?? false;
  const isLocked = resolvedDisabled || resolvedLoading || resolvedReadOnly;

  const selectedOption = useMemo(
    () =>
      options.find(
        (o) => (o.itemType ?? 'item') === 'item' && o.value === value
      ),
    [options, value]
  );

  const [open, setOpen] = useState(false);
  const [draftQuery, setDraftQuery] = useState('');
  const [asyncResultState, setAsyncResultState] = useState<{
    resolvedQuery: string;
    items: AutocompleteOption[];
  }>({ resolvedQuery: '', items: options });
  const [activeIndex, setActiveIndex] = useState(0);

  const displayQuery = open ? draftQuery : (selectedOption?.label ?? '');

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const syncFiltered = useMemo(
    () => filterAutocompleteOptions(options, draftQuery),
    [draftQuery, options]
  );

  useEffect(() => {
    if (!open || asyncDelayMs <= 0) return;
    const targetQuery = draftQuery;
    const timer = window.setTimeout(() => {
      const next = filterAutocompleteOptions(options, targetQuery);
      setAsyncResultState({ resolvedQuery: targetQuery, items: next });
      setActiveIndex(0);
    }, asyncDelayMs);

    return () => window.clearTimeout(timer);
  }, [draftQuery, open, options, asyncDelayMs]);

  const searching = open && asyncDelayMs > 0 && asyncResultState.resolvedQuery !== draftQuery;
  const results = asyncDelayMs <= 0 ? syncFiltered : asyncResultState.items;
  const selectableResults = useMemo(
    () => results.filter((o) => (o.itemType ?? 'item') === 'item'),
    [results]
  );
  const clampedActiveIndex = Math.min(activeIndex, Math.max(0, selectableResults.length - 1));

  const selectOption = (opt: AutocompleteOption) => {
    onChange(opt.value);
    setDraftQuery(opt.label);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={cn('relative flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-400" />
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          value={displayQuery}
          disabled={resolvedDisabled || resolvedLoading}
          readOnly={resolvedReadOnly}
          placeholder={placeholder}
          onFocus={() => {
            if (!isLocked) {
              setDraftQuery(selectedOption?.label ?? '');
              setActiveIndex(0);
              setOpen(true);
            }
          }}
          onChange={(e) => {
            setDraftQuery(e.target.value);
            setActiveIndex(0);
            if (!open) setOpen(true);
          }}
          onKeyDown={(e) => {
            if (!open) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIndex((i) => Math.min(selectableResults.length - 1, i + 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIndex((i) => Math.max(0, i - 1));
            } else if (e.key === 'Enter' && selectableResults[clampedActiveIndex]) {
              e.preventDefault();
              selectOption(selectableResults[clampedActiveIndex]);
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          className={cn(
            'h-[var(--forma-control-h,40px)] w-full rounded-[var(--forma-radius)] border bg-white pl-9 pr-14 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-[var(--forma-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--forma-accent-ring)] disabled:cursor-not-allowed disabled:bg-zinc-100/80 dark:bg-zinc-900 dark:text-zinc-100',
            errorText
              ? 'border-rose-500'
              : 'border-zinc-200 dark:border-zinc-700'
          )}
        />
        <div className="absolute right-2.5 flex items-center gap-1">
          {(resolvedLoading || searching) && (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--forma-accent)]" />
          )}
          {clearable && displayQuery && !isLocked && !searching && (
            <button
              type="button"
              onClick={() => {
                setDraftQuery('');
                onChange('');
              }}
              aria-label="清空搜索"
              className="p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <ChevronDown
            className={cn(
              'h-4 w-4 text-zinc-400 transition-transform duration-150',
              open && 'rotate-180'
            )}
          />
        </div>
      </div>

      <AnimatePresence>
        {open && !isLocked && (
          <motion.div
            id={listboxId}
            role="listbox"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute top-full left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-[var(--forma-radius)] border border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
          >
            {menuHeader && (
              <div className="border-b border-zinc-100 bg-zinc-50/70 px-3 py-2 text-[11px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-400">
                {menuHeader}
              </div>
            )}
            <FormaScrollArea axis="y" size="sm" viewportClassName="max-h-56 p-1">
              {searching ? (
                <div className="flex items-center justify-center gap-2 py-6 text-xs text-zinc-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--forma-accent)]" />
                  <span>正在检索远程候选项...</span>
                </div>
              ) : selectableResults.length === 0 ? (
                <div className="py-6 text-center text-xs text-zinc-500">
                  未找到与「{draftQuery}」匹配的候选项
                </div>
              ) : (
                (() => {
                  let selectableIdx = -1;
                  return results.map((opt) => {
                    if (opt.itemType === 'divider') {
                      return (
                        <div
                          key={opt.value}
                          role="separator"
                          className="my-1 h-px bg-zinc-100 dark:bg-zinc-800"
                        />
                      );
                    }
                    if (opt.itemType === 'subheader') {
                      return (
                        <div
                          key={opt.value}
                          className="px-2.5 pt-2 pb-1 text-[10px] font-semibold tracking-wider uppercase text-zinc-400 dark:text-zinc-500"
                        >
                          {opt.label}
                        </div>
                      );
                    }
                    selectableIdx += 1;
                    const currentSelectableIdx = selectableIdx;
                    const selected = opt.value === value;
                    const active = currentSelectableIdx === clampedActiveIndex;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onMouseEnter={() => setActiveIndex(currentSelectableIdx)}
                        onClick={() => selectOption(opt)}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 rounded-[var(--forma-radius-sm)] px-2.5 py-2 text-left text-xs transition-colors cursor-pointer',
                          active
                            ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50'
                            : 'text-zinc-700 dark:text-zinc-300',
                          selected && 'font-medium text-[var(--forma-accent)]'
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate">
                            <HighlightMatch text={opt.label} query={draftQuery} />
                          </div>
                          {opt.meta && (
                            <div className="truncate text-[11px] text-zinc-400">
                              <HighlightMatch text={opt.meta} query={draftQuery} />
                            </div>
                          )}
                        </div>
                        {selected && <Check className="h-3.5 w-3.5 shrink-0 text-[var(--forma-accent)]" />}
                      </button>
                    );
                  });
                })()
              )}
            </FormaScrollArea>
            {menuFooter && (
              <div className="border-t border-zinc-100 bg-zinc-50/70 px-3 py-2 text-[11px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-400">
                {menuFooter}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <FormaFieldFeedback errorText={errorText} helperText={helperText} />
    </div>
  );
}

export interface FormaComboboxProps {
  label?: string;
  suggestions: string[];
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  maxItems?: number;
  /** Vuetify 3.12+ menu-header slot */
  menuHeader?: React.ReactNode;
  /** Vuetify 3.12+ menu-footer slot */
  menuFooter?: React.ReactNode;
  disabled?: boolean;
  readOnly?: boolean;
  loading?: boolean;
  helperText?: string;
  className?: string;
}

export function FormaCombobox({
  label,
  suggestions,
  values,
  onChange,
  placeholder = '选择预设或输入后回车新建...',
  maxItems = 8,
  menuHeader,
  menuFooter,
  disabled,
  readOnly,
  loading,
  helperText,
  className,
}: FormaComboboxProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const defaults = useFormaDefaults();
  const resolvedDisabled = disabled ?? defaults.disabled ?? false;
  const resolvedReadOnly = readOnly ?? defaults.readOnly ?? false;
  const resolvedLoading = loading ?? defaults.loading ?? false;
  const isLocked = resolvedDisabled || resolvedLoading || resolvedReadOnly;

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const filtered = useMemo(() => {
    const terms = splitSearchTerms(draft).map((t) => t.toLowerCase());
    if (terms.length === 0) return suggestions;
    return suggestions.filter((s) => {
      const lower = s.toLowerCase();
      return terms.every((t) => lower.includes(t));
    });
  }, [suggestions, draft]);

  const trimmed = draft.trim();
  const canCreate =
    trimmed.length > 0 &&
    !values.some((v) => v.toLowerCase() === trimmed.toLowerCase()) &&
    !suggestions.some((s) => s.toLowerCase() === trimmed.toLowerCase());

  const toggleVal = (item: string) => {
    if (isLocked) return;
    if (values.includes(item)) {
      onChange(values.filter((v) => v !== item));
    } else if (values.length < maxItems) {
      onChange([...values, item]);
    }
    setDraft('');
    inputRef.current?.focus();
  };

  return (
    <div ref={rootRef} className={cn('relative flex flex-col gap-1.5', className)}>
      {label && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
          <span className="font-mono text-[11px] tabular-nums text-zinc-400">
            {values.length} / {maxItems}
          </span>
        </div>
      )}

      <div
        onClick={() => {
          if (!isLocked) {
            setOpen(true);
            inputRef.current?.focus();
          }
        }}
        className={cn(
          'flex min-h-[var(--forma-control-h,40px)] flex-wrap items-center gap-1.5 rounded-[var(--forma-radius)] border border-zinc-200 bg-white px-2.5 py-1.5 transition-colors focus-within:border-[var(--forma-accent)] focus-within:ring-2 focus-within:ring-[var(--forma-accent-ring)] dark:border-zinc-700 dark:bg-zinc-900',
          isLocked && 'cursor-not-allowed bg-zinc-100/80 opacity-65 dark:bg-zinc-900/60'
        )}
      >
        <AnimatePresence initial={false}>
          {values.map((val) => (
            <motion.span
              key={val}
              layout
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.86 }}
              transition={{ duration: 0.14 }}
              className="inline-flex items-center gap-1 rounded-[var(--forma-radius-sm)] bg-[var(--forma-accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--forma-accent)]"
            >
              <span>{val}</span>
              {!isLocked && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange(values.filter((v) => v !== val));
                  }}
                  aria-label={`移除 ${val}`}
                  className="rounded-full p-0.5 hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </motion.span>
          ))}
        </AnimatePresence>

        <input
          ref={inputRef}
          type="text"
          value={draft}
          disabled={isLocked}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setDraft(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && trimmed) {
              e.preventDefault();
              toggleVal(trimmed);
            } else if (e.key === 'Backspace' && !draft && values.length > 0 && !isLocked) {
              onChange(values.slice(0, -1));
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          placeholder={values.length === 0 ? placeholder : '继续输入或选择...'}
          className="min-w-[110px] flex-1 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
        />

        {resolvedLoading && (
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--forma-accent)]" />
        )}
      </div>

      <AnimatePresence>
        {open && !isLocked && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14 }}
            className="absolute top-full left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-[var(--forma-radius)] border border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
          >
            {menuHeader && (
              <div className="border-b border-zinc-100 bg-zinc-50/70 px-3 py-2 text-[11px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-400">
                {menuHeader}
              </div>
            )}
            <div className="p-1">
              {canCreate && (
                <button
                  type="button"
                  onClick={() => toggleVal(trimmed)}
                  className="mb-1 flex w-full items-center gap-2 rounded-[var(--forma-radius-sm)] bg-[var(--forma-accent-soft)] px-2.5 py-2 text-left text-xs font-medium text-[var(--forma-accent)] transition-colors hover:opacity-90 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" />
                  <span>回车新建自定义条目「{trimmed}」</span>
                </button>
              )}
              <FormaScrollArea axis="y" size="sm" viewportClassName="max-h-48">
                {filtered.map((s) => {
                  const picked = values.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleVal(s)}
                      className={cn(
                        'flex w-full items-center justify-between rounded-[var(--forma-radius-sm)] px-2.5 py-2 text-left text-xs transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer',
                        picked
                          ? 'font-medium text-[var(--forma-accent)]'
                          : 'text-zinc-700 dark:text-zinc-300'
                      )}
                    >
                      <span>
                        <HighlightMatch text={s} query={draft} />
                      </span>
                      {picked && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
                {filtered.length === 0 && !canCreate && (
                  <div className="py-4 text-center text-xs text-zinc-400">暂无更多候选项</div>
                )}
              </FormaScrollArea>
            </div>
            {menuFooter && (
              <div className="border-t border-zinc-100 bg-zinc-50/70 px-3 py-2 text-[11px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-400">
                {menuFooter}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <FormaFieldFeedback helperText={helperText} />
    </div>
  );
}
