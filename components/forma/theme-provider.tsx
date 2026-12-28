'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, type TargetAndTransition, type Transition } from 'motion/react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ThemeMode = 'light' | 'dark';
export type AccentKey = 'cobalt' | 'pine' | 'amber' | 'crimson';
export type RadiusKey = 'sharp' | 'subtle' | 'rounded' | 'soft';
export type DensityKey = 'compact' | 'comfortable' | 'default';
export type FormaFieldVariant = 'outlined' | 'filled' | 'underlined';

export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type ToastTransition = 'slide' | 'scale' | 'fade' | 'bounce';

export interface AccentPreset {
  key: AccentKey;
  label: string;
  hex: string;
  hoverHex: string;
  darkHex: string;
  darkHoverHex: string;
  softLight: string;
  softDark: string;
  ring: string;
}

export const ACCENT_PRESETS: Record<AccentKey, AccentPreset> = {
  cobalt: {
    key: 'cobalt',
    label: '钴蓝',
    hex: '#2563EB',
    hoverHex: '#1D4ED8',
    darkHex: '#3B82F6',
    darkHoverHex: '#2563EB',
    softLight: 'rgba(37, 99, 235, 0.10)',
    softDark: 'rgba(59, 130, 246, 0.18)',
    ring: 'rgba(37, 99, 235, 0.35)',
  },
  pine: {
    key: 'pine',
    label: '墨青',
    hex: '#0D9488',
    hoverHex: '#0F766E',
    darkHex: '#14B8A6',
    darkHoverHex: '#0D9488',
    softLight: 'rgba(13, 148, 136, 0.10)',
    softDark: 'rgba(20, 184, 166, 0.18)',
    ring: 'rgba(13, 148, 136, 0.35)',
  },
  amber: {
    key: 'amber',
    label: '琥珀',
    hex: '#D97706',
    hoverHex: '#B45309',
    darkHex: '#F59E0B',
    darkHoverHex: '#D97706',
    softLight: 'rgba(217, 119, 6, 0.11)',
    softDark: 'rgba(245, 158, 11, 0.18)',
    ring: 'rgba(217, 119, 6, 0.35)',
  },
  crimson: {
    key: 'crimson',
    label: '绯红',
    hex: '#E11D48',
    hoverHex: '#BE123C',
    darkHex: '#F43F5E',
    darkHoverHex: '#E11D48',
    softLight: 'rgba(225, 29, 72, 0.10)',
    softDark: 'rgba(244, 63, 94, 0.18)',
    ring: 'rgba(225, 29, 72, 0.35)',
  },
};

export const RADIUS_PRESETS: Record<
  RadiusKey,
  { label: string; base: string; sm: string; lg: string; px: number }
> = {
  sharp: { label: '0px 直角', base: '0px', sm: '0px', lg: '2px', px: 0 },
  subtle: { label: '6px 克制', base: '6px', sm: '4px', lg: '10px', px: 6 },
  rounded: { label: '10px 标准', base: '10px', sm: '6px', lg: '14px', px: 10 },
  soft: { label: '14px 柔和', base: '14px', sm: '8px', lg: '18px', px: 14 },
};

export const DENSITY_PRESETS: Record<
  DensityKey,
  {
    label: string;
    desc: string;
    controlHSm: string;
    controlH: string;
    controlHLg: string;
    cellPy: string;
  }
> = {
  compact: {
    label: '紧凑',
    desc: '高密度工作台与表格',
    controlHSm: '28px',
    controlH: '32px',
    controlHLg: '38px',
    cellPy: '6px',
  },
  comfortable: {
    label: '适中',
    desc: '常规中后台平衡间距',
    controlHSm: '32px',
    controlH: '36px',
    controlHLg: '42px',
    cellPy: '10px',
  },
  default: {
    label: '标准',
    desc: '舒展桌面与触控友好',
    controlHSm: '36px',
    controlH: '40px',
    controlHLg: '48px',
    cellPy: '13px',
  },
};

export const TOAST_POSITIONS: ToastPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

const POSITION_CLASSES: Record<ToastPosition, string> = {
  'top-left': 'top-5 left-5 items-start',
  'top-center': 'top-5 left-1/2 -translate-x-1/2 items-center',
  'top-right': 'top-5 right-5 items-end',
  'bottom-left': 'bottom-5 left-5 items-start',
  'bottom-center': 'bottom-5 left-1/2 -translate-x-1/2 items-center',
  'bottom-right': 'bottom-5 right-5 items-end',
};

function getToastMotion(
  position: ToastPosition,
  transition: ToastTransition
): {
  initial: TargetAndTransition;
  animate: TargetAndTransition;
  exit: TargetAndTransition;
  motionTransition: Transition;
} {
  const isTop = position.startsWith('top');
  const isLeft = position.endsWith('left');
  const isRight = position.endsWith('right');
  const yOffset = isTop ? -18 : 18;
  const xOffset = isLeft ? -28 : isRight ? 28 : 0;

  if (transition === 'fade') {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      motionTransition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
    };
  }

  if (transition === 'scale') {
    return {
      initial: { opacity: 0, scale: 0.88, y: yOffset * 0.35 },
      animate: { opacity: 1, scale: 1, y: 0 },
      exit: { opacity: 0, scale: 0.9, y: yOffset * 0.25 },
      motionTransition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
    };
  }

  if (transition === 'bounce') {
    return {
      initial: { opacity: 0, y: yOffset * 1.4, scale: 0.92 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: { opacity: 0, y: yOffset * 0.8, scale: 0.94 },
      motionTransition: { type: 'spring', stiffness: 420, damping: 24, mass: 0.8 },
    };
  }

  // Default: directional 'slide'
  return {
    initial: { opacity: 0, x: xOffset, y: xOffset === 0 ? yOffset : 0 },
    animate: { opacity: 1, x: 0, y: 0 },
    exit: { opacity: 0, x: xOffset * 0.85, y: xOffset === 0 ? yOffset * 0.7 : 0 },
    motionTransition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] },
  };
}

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  position: ToastPosition;
  transition: ToastTransition;
}

export interface ToastOptions {
  title: string;
  description?: string;
  variant: ToastVariant;
  position?: ToastPosition;
  transition?: ToastTransition;
}

/* -------------------------------------------------------------------------- */
/*                       Imperative Confirm Dialog Types                      */
/* -------------------------------------------------------------------------- */

export type ConfirmTone = 'primary' | 'danger' | 'warning';

export interface ConfirmOptions {
  title: string;
  description?: string;
  tone?: ConfirmTone;
  confirmText?: string;
  cancelText?: string;
  /** Optional async task executed before dialog resolves to true */
  onConfirmAsync?: () => Promise<void>;
}

interface PendingConfirm extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

/* -------------------------------------------------------------------------- */
/*                     Local Defaults Provider (v-defaults)                   */
/* -------------------------------------------------------------------------- */

export interface FormaDefaultsConfig {
  density?: DensityKey;
  variant?: FormaFieldVariant;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  readOnly?: boolean;
  loading?: boolean;
}

const FormaDefaultsContext = createContext<FormaDefaultsConfig>({});

export function FormaDefaultsProvider({
  density,
  variant,
  size,
  disabled,
  readOnly,
  loading,
  className,
  children,
}: FormaDefaultsConfig & {
  className?: string;
  children: React.ReactNode;
}) {
  const parent = useContext(FormaDefaultsContext);
  const merged: FormaDefaultsConfig = {
    density: density ?? parent.density,
    variant: variant ?? parent.variant,
    size: size ?? parent.size,
    disabled: disabled ?? parent.disabled,
    readOnly: readOnly ?? parent.readOnly,
    loading: loading ?? parent.loading,
  };

  const densityStyle = density
    ? ({
        '--forma-control-h-sm': DENSITY_PRESETS[density].controlHSm,
        '--forma-control-h': DENSITY_PRESETS[density].controlH,
        '--forma-control-h-lg': DENSITY_PRESETS[density].controlHLg,
        '--forma-cell-py': DENSITY_PRESETS[density].cellPy,
      } as React.CSSProperties)
    : undefined;

  return (
    <FormaDefaultsContext.Provider value={merged}>
      {densityStyle || className ? (
        <div
          data-forma-density={density}
          style={densityStyle}
          className={className}
        >
          {children}
        </div>
      ) : (
        children
      )}
    </FormaDefaultsContext.Provider>
  );
}

export function useFormaDefaults(): FormaDefaultsConfig {
  return useContext(FormaDefaultsContext);
}

/* -------------------------------------------------------------------------- */
/*                              Theme Context                                 */
/* -------------------------------------------------------------------------- */

interface FormaThemeContextValue {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  accent: AccentKey;
  setAccent: (accent: AccentKey) => void;
  radius: RadiusKey;
  setRadius: (radius: RadiusKey) => void;
  density: DensityKey;
  setDensity: (density: DensityKey) => void;
  toastPosition: ToastPosition;
  setToastPosition: (pos: ToastPosition) => void;
  toastTransition: ToastTransition;
  setToastTransition: (t: ToastTransition) => void;
  resetTokens: () => void;
  toast: (options: ToastOptions) => void;
  dismissToast: (id: string) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const FormaThemeContext = createContext<FormaThemeContextValue | null>(null);

interface TokenState {
  mode: ThemeMode;
  accent: AccentKey;
  radius: RadiusKey;
  density: DensityKey;
}

const DEFAULT_TOKENS: TokenState = {
  mode: 'light',
  accent: 'cobalt',
  radius: 'subtle',
  density: 'default',
};

let cachedTokens: TokenState = DEFAULT_TOKENS;
let initializedFromStorage = false;
const tokenListeners = new Set<() => void>();

function readStorageTokens(): TokenState {
  if (typeof window === 'undefined') return DEFAULT_TOKENS;
  if (initializedFromStorage) return cachedTokens;
  initializedFromStorage = true;
  try {
    const savedMode = localStorage.getItem('forma-mode') as ThemeMode | null;
    const savedAccent = localStorage.getItem('forma-accent') as AccentKey | null;
    const savedRadius = localStorage.getItem('forma-radius') as RadiusKey | null;
    const savedDensity = localStorage.getItem('forma-density') as DensityKey | null;
    cachedTokens = {
      mode: savedMode === 'light' || savedMode === 'dark' ? savedMode : DEFAULT_TOKENS.mode,
      accent: savedAccent && ACCENT_PRESETS[savedAccent] ? savedAccent : DEFAULT_TOKENS.accent,
      radius: savedRadius && RADIUS_PRESETS[savedRadius] ? savedRadius : DEFAULT_TOKENS.radius,
      density:
        savedDensity === 'compact' || savedDensity === 'comfortable' || savedDensity === 'default'
          ? savedDensity
          : DEFAULT_TOKENS.density,
    };
  } catch {
    cachedTokens = DEFAULT_TOKENS;
  }
  return cachedTokens;
}

function updateStorageTokens(updater: (prev: TokenState) => TokenState) {
  const next = updater(readStorageTokens());
  cachedTokens = next;
  try {
    localStorage.setItem('forma-mode', next.mode);
    localStorage.setItem('forma-accent', next.accent);
    localStorage.setItem('forma-radius', next.radius);
    localStorage.setItem('forma-density', next.density);
  } catch {
    // Ignore storage errors in restricted frames
  }
  tokenListeners.forEach((listener) => listener());
}

function subscribeTokens(listener: () => void) {
  tokenListeners.add(listener);
  return () => {
    tokenListeners.delete(listener);
  };
}

function subscribeClientMount() {
  return () => {};
}

export function FormaThemeProvider({ children }: { children: React.ReactNode }) {
  const tokens = React.useSyncExternalStore(
    subscribeTokens,
    readStorageTokens,
    () => DEFAULT_TOKENS
  );
  const isClient = React.useSyncExternalStore(
    subscribeClientMount,
    () => true,
    () => false
  );
  const { mode, accent, radius, density } = tokens;
  const [toastPosition, setToastPosition] = useState<ToastPosition>('bottom-right');
  const [toastTransition, setToastTransition] = useState<ToastTransition>('slide');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const pendingConfirmRef = useRef<PendingConfirm | null>(null);

  useEffect(() => {
    pendingConfirmRef.current = pendingConfirm;
  }, [pendingConfirm]);

  useEffect(() => {
    const root = document.documentElement;
    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const preset = ACCENT_PRESETS[accent];
    const rad = RADIUS_PRESETS[radius];
    const dens = DENSITY_PRESETS[density];
    root.dataset.density = density;
    root.style.setProperty('--forma-accent', mode === 'dark' ? preset.darkHex : preset.hex);
    root.style.setProperty(
      '--forma-accent-hover',
      mode === 'dark' ? preset.darkHoverHex : preset.hoverHex
    );
    root.style.setProperty(
      '--forma-accent-soft',
      mode === 'dark' ? preset.softDark : preset.softLight
    );
    root.style.setProperty('--forma-accent-ring', preset.ring);
    root.style.setProperty('--forma-radius', rad.base);
    root.style.setProperty('--forma-radius-sm', rad.sm);
    root.style.setProperty('--forma-radius-lg', rad.lg);
    root.style.setProperty('--forma-control-h-sm', dens.controlHSm);
    root.style.setProperty('--forma-control-h', dens.controlH);
    root.style.setProperty('--forma-control-h-lg', dens.controlHLg);
    root.style.setProperty('--forma-cell-py', dens.cellPy);
  }, [mode, accent, radius, density]);

  const setMode = useCallback(
    (m: ThemeMode) => updateStorageTokens((prev) => ({ ...prev, mode: m })),
    []
  );
  const toggleMode = useCallback(
    () =>
      updateStorageTokens((prev) => ({
        ...prev,
        mode: prev.mode === 'light' ? 'dark' : 'light',
      })),
    []
  );
  const setAccent = useCallback(
    (a: AccentKey) => updateStorageTokens((prev) => ({ ...prev, accent: a })),
    []
  );
  const setRadius = useCallback(
    (r: RadiusKey) => updateStorageTokens((prev) => ({ ...prev, radius: r })),
    []
  );
  const setDensity = useCallback(
    (d: DensityKey) => updateStorageTokens((prev) => ({ ...prev, density: d })),
    []
  );

  const resetTokens = useCallback(() => {
    updateStorageTokens(() => DEFAULT_TOKENS);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const resolvedPosition = options.position ?? toastPosition;
      const resolvedTransition = options.transition ?? toastTransition;
      const nextItem: ToastItem = {
        id,
        title: options.title,
        description: options.description,
        variant: options.variant,
        position: resolvedPosition,
        transition: resolvedTransition,
      };
      setToasts((prev) => [...prev.slice(-4), nextItem]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    [toastPosition, toastTransition]
  );

  const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      if (pendingConfirmRef.current) {
        pendingConfirmRef.current.resolve(false);
      }
      setConfirmBusy(false);
      setPendingConfirm({ ...options, resolve });
    });
  }, []);

  const handleConfirmCancel = useCallback(() => {
    if (confirmBusy) return;
    setPendingConfirm((prev) => {
      prev?.resolve(false);
      return null;
    });
  }, [confirmBusy]);

  const handleConfirmAccept = useCallback(async () => {
    const current = pendingConfirmRef.current;
    if (!current || confirmBusy) return;
    if (current.onConfirmAsync) {
      setConfirmBusy(true);
      try {
        await current.onConfirmAsync();
        setConfirmBusy(false);
        setPendingConfirm(null);
        current.resolve(true);
      } catch {
        setConfirmBusy(false);
      }
    } else {
      setPendingConfirm(null);
      current.resolve(true);
    }
  }, [confirmBusy]);

  useEffect(() => {
    if (!pendingConfirm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleConfirmCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingConfirm, handleConfirmCancel]);

  return (
    <FormaThemeContext.Provider
      value={{
        mode,
        setMode,
        toggleMode,
        accent,
        setAccent,
        radius,
        setRadius,
        density,
        setDensity,
        toastPosition,
        setToastPosition,
        toastTransition,
        setToastTransition,
        resetTokens,
        toast,
        dismissToast,
        confirm,
      }}
    >
      {children}
      <FormaThemePortals
        isClient={isClient}
        toasts={toasts}
        dismissToast={dismissToast}
        pendingConfirm={pendingConfirm}
        confirmBusy={confirmBusy}
        handleConfirmCancel={handleConfirmCancel}
        handleConfirmAccept={handleConfirmAccept}
      />
    </FormaThemeContext.Provider>
  );
}

function FormaThemePortals({
  isClient,
  toasts,
  dismissToast,
  pendingConfirm,
  confirmBusy,
  handleConfirmCancel,
  handleConfirmAccept,
}: {
  isClient: boolean;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pendingConfirm: PendingConfirm | null;
  confirmBusy: boolean;
  handleConfirmCancel: () => void;
  handleConfirmAccept: () => void;
}) {
  if (!isClient) return null;

  return createPortal(
    <>
      {TOAST_POSITIONS.map((pos) => {
        const items = toasts.filter((t) => t.position === pos);
        return (
          <div
            key={pos}
            aria-live="polite"
            aria-label={`消息通知 ${pos}`}
            className={`pointer-events-none fixed z-[70] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0 ${POSITION_CLASSES[pos]}`}
          >
            <AnimatePresence initial={false}>
              {items.map((item) => {
                const Icon =
                  item.variant === 'success'
                    ? CheckCircle2
                    : item.variant === 'warning'
                      ? AlertTriangle
                      : item.variant === 'error'
                        ? XCircle
                        : Info;
                const iconColor =
                  item.variant === 'success'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : item.variant === 'warning'
                      ? 'text-amber-600 dark:text-amber-400'
                      : item.variant === 'error'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-[var(--forma-accent)]';

                const motionSpec = getToastMotion(item.position, item.transition);

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={motionSpec.initial}
                    animate={motionSpec.animate}
                    exit={motionSpec.exit}
                    transition={motionSpec.motionTransition}
                    className="pointer-events-auto flex w-full items-start gap-3 rounded-[var(--forma-radius-lg)] border border-zinc-200/90 bg-white/95 p-4 shadow-lg backdrop-blur-md dark:border-zinc-800/90 dark:bg-zinc-900/95"
                  >
                    <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {item.title}
                      </p>
                      {item.description && (
                        <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => dismissToast(item.id)}
                      aria-label="关闭通知"
                      className="shrink-0 rounded-[var(--forma-radius-sm)] p-1 text-zinc-400 transition-colors hover:text-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forma-accent)] dark:hover:text-zinc-200 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        );
      })}

      <AnimatePresence>
        {pendingConfirm && (
          <motion.div
            key="forma-confirm-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={handleConfirmCancel}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-zinc-950/45 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="forma-confirm-title"
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-md rounded-[var(--forma-radius-lg)] border border-zinc-200/90 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={cn(
                    'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--forma-radius)]',
                    pendingConfirm.tone === 'danger'
                      ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
                      : pendingConfirm.tone === 'warning'
                        ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400'
                        : 'bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                  )}
                >
                  {pendingConfirm.tone === 'danger' ? (
                    <XCircle className="h-5 w-5" />
                  ) : pendingConfirm.tone === 'warning' ? (
                    <AlertTriangle className="h-5 w-5" />
                  ) : (
                    <Info className="h-5 w-5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3
                    id="forma-confirm-title"
                    className="text-base font-semibold text-zinc-950 dark:text-zinc-50"
                  >
                    {pendingConfirm.title}
                  </h3>
                  {pendingConfirm.description && (
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {pendingConfirm.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={confirmBusy}
                  onClick={handleConfirmCancel}
                  className="inline-flex h-9 items-center justify-center rounded-[var(--forma-radius)] border border-zinc-200 bg-white px-4 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  {pendingConfirm.cancelText ?? '取消'}
                </button>
                <button
                  type="button"
                  disabled={confirmBusy}
                  onClick={handleConfirmAccept}
                  className={cn(
                    'inline-flex h-9 items-center justify-center gap-1.5 rounded-[var(--forma-radius)] px-4 text-xs font-medium text-white transition-colors disabled:opacity-60 cursor-pointer',
                    pendingConfirm.tone === 'danger'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : pendingConfirm.tone === 'warning'
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-[var(--forma-accent)] hover:bg-[var(--forma-accent-hover)]'
                  )}
                >
                  {confirmBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{pendingConfirm.confirmText ?? '确认执行'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
}

export function useFormaTheme() {
  const ctx = useContext(FormaThemeContext);
  if (!ctx) {
    throw new Error('useFormaTheme must be used inside FormaThemeProvider');
  }
  return ctx;
}

export function useFormaConfirm() {
  const { confirm } = useFormaTheme();
  return confirm;
}
