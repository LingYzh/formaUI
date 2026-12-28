'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Command,
  Moon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
  Waves,
} from 'lucide-react';
import {
  ACCENT_PRESETS,
  type AccentKey,
  FormaThemeProvider,
  RADIUS_PRESETS,
  type RadiusKey,
  useFormaTheme,
} from '@/components/forma/theme-provider';
import {
  DEFAULT_WAVE_CONFIG,
  DotRippleField,
  type WaveColorMode,
  type WaveFieldConfig,
} from '@/components/forma/dot-ripple-field';
import {
  FormaRippleSurface,
  RippleLayer,
  useRipple,
} from '@/components/forma/ripple';
import {
  FormaPageScrollbar,
  FormaScrollArea,
} from '@/components/forma/scroll-area';
import {
  FormaButton,
  FormaInput,
  FormaModal,
  FormaPopover,
  FormaProgress,
  FormaSegmentedControl,
  FormaSlider,
  FormaSwitch,
} from '@/components/forma/ui';
import {
  COMPONENT_CATALOG,
  type ComponentDemoId,
  ComponentDemoRenderer,
} from './component-demos';
import { TokensView } from './tokens-view';
import { PatternsView } from './patterns-view';
import { cn } from '@/lib/utils';

type WorkspaceSection = 'components' | 'tokens' | 'patterns';
type NavSection = 'overview' | WorkspaceSection;

function SidebarComponentItem({
  name,
  zhName,
  active,
  onClick,
}: {
  name: string;
  zhName: string;
  active: boolean;
  onClick: () => void;
}) {
  const { ripples, triggerRipple } = useRipple();
  return (
    <button
      type="button"
      onPointerDown={triggerRipple}
      onClick={onClick}
      className={cn(
        'relative overflow-hidden flex w-full items-center justify-between gap-2 rounded-[var(--forma-radius-sm)] px-2.5 py-2 text-left text-sm transition-colors cursor-pointer',
        active
          ? 'bg-[var(--forma-accent-soft)] font-medium text-[var(--forma-accent)]'
          : 'text-zinc-700 hover:bg-zinc-200/60 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-white'
      )}
    >
      <RippleLayer ripples={ripples} tone="accent" />
      <span className="relative z-10 truncate">{zhName}</span>
      <span className="relative z-10 font-mono text-[11px] text-zinc-400 truncate max-w-[90px]">
        {name.split(' ')[0]}
      </span>
    </button>
  );
}

function AccentSwatchButton({
  preset,
  active,
  onClick,
}: {
  preset: (typeof ACCENT_PRESETS)[AccentKey];
  active: boolean;
  onClick: () => void;
}) {
  const { ripples, triggerRipple } = useRipple();
  return (
    <button
      type="button"
      onPointerDown={triggerRipple}
      onClick={onClick}
      aria-label={`选择强调色 ${preset.label}`}
      aria-pressed={active}
      className={cn(
        'relative overflow-hidden inline-flex h-7 items-center gap-1.5 rounded-[var(--forma-radius-sm)] border px-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
        active
          ? 'border-zinc-900 bg-white text-zinc-950 dark:border-zinc-100 dark:bg-zinc-800 dark:text-white'
          : 'border-transparent bg-transparent text-zinc-600 hover:bg-white/70 dark:text-zinc-400 dark:hover:bg-zinc-800/70'
      )}
    >
      <RippleLayer ripples={ripples} tone="accent" />
      <span
        className="relative z-10 h-2.5 w-2.5 rounded-full shrink-0"
        style={{ backgroundColor: preset.hex }}
        aria-hidden="true"
      />
      <span className="relative z-10 hidden sm:inline">{preset.label}</span>
    </button>
  );
}

function FormaWorkbenchInner() {
  const {
    mode,
    toggleMode,
    accent,
    setAccent,
    radius,
    setRadius,
    density,
    setDensity,
    resetTokens,
    toast,
  } = useFormaTheme();

  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [activeComponent, setActiveComponent] = useState<ComponentDemoId>('button');
  const [sidebarQuery, setSidebarQuery] = useState('');
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [commandIndex, setCommandIndex] = useState(0);
  const [waveConfig, setWaveConfig] = useState<WaveFieldConfig>(DEFAULT_WAVE_CONFIG);

  // Smooth scroll animation & scroll-spy refs
  const cancelScrollAnimRef = useRef<(() => void) | null>(null);
  const isProgrammaticScrollRef = useRef(false);

  // Hero live ripple console states
  const [heroToggle, setHeroToggle] = useState(true);
  const [heroTab, setHeroTab] = useState<'interactive' | 'tokens'>('interactive');
  const [heroProgress, setHeroProgress] = useState(84);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Scroll-spy to highlight active navigation link smoothly
  useEffect(() => {
    let rafId = 0;

    const updateActiveFromScroll = () => {
      rafId = 0;
      if (isProgrammaticScrollRef.current) return;

      const scrollY = window.scrollY;
      const offset = 140;
      const tokensEl = document.getElementById('section-tokens');
      const patternsEl = document.getElementById('section-patterns');
      const workspaceEl = document.getElementById('forma-workspace');

      const patternsTop = patternsEl ? patternsEl.getBoundingClientRect().top + scrollY : Infinity;
      const tokensTop = tokensEl ? tokensEl.getBoundingClientRect().top + scrollY : Infinity;
      const workspaceTop = workspaceEl ? workspaceEl.getBoundingClientRect().top + scrollY : Infinity;

      const probe = scrollY + offset;
      let next: NavSection = 'overview';
      if (probe >= patternsTop) {
        next = 'patterns';
      } else if (probe >= tokensTop) {
        next = 'tokens';
      } else if (probe >= workspaceTop - 40) {
        next = 'components';
      }

      setActiveNav((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateActiveFromScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      cancelScrollAnimRef.current?.();
    };
  }, []);

  const filteredCatalog = useMemo(() => {
    const q = sidebarQuery.trim().toLowerCase();
    if (!q) return COMPONENT_CATALOG;
    return COMPONENT_CATALOG.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.zhName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [sidebarQuery]);

  const categories = ['基础操作', '布局容器', '表单输入', '反馈浮层', '数据展示'] as const;

  const commandResults = useMemo(() => {
    const q = commandQuery.trim().toLowerCase();
    return COMPONENT_CATALOG.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.zhName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [commandQuery]);

  const smoothScrollToY = useCallback((rawTargetY: number) => {
    cancelScrollAnimRef.current?.();

    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const targetY = Math.max(0, Math.min(rawTargetY, maxScroll));
    const startY = window.scrollY;
    const distance = targetY - startY;

    if (Math.abs(distance) < 2) {
      isProgrammaticScrollRef.current = false;
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      window.scrollTo(0, targetY);
      isProgrammaticScrollRef.current = false;
      return;
    }

    let rafId = 0;
    const duration = Math.min(720, Math.max(380, Math.abs(distance) * 0.42));
    const startTime = performance.now();
    isProgrammaticScrollRef.current = true;

    const cleanup = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      window.removeEventListener('wheel', onUserInterrupt);
      window.removeEventListener('touchstart', onUserInterrupt);
      window.removeEventListener('keydown', onKeyInterrupt);
      isProgrammaticScrollRef.current = false;
      if (cancelScrollAnimRef.current === cleanup) {
        cancelScrollAnimRef.current = null;
      }
    };

    const onUserInterrupt = () => cleanup();
    const onKeyInterrupt = (e: KeyboardEvent) => {
      if (
        ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)
      ) {
        cleanup();
      }
    };

    window.addEventListener('wheel', onUserInterrupt, { passive: true });
    window.addEventListener('touchstart', onUserInterrupt, { passive: true });
    window.addEventListener('keydown', onKeyInterrupt);
    cancelScrollAnimRef.current = cleanup;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease-out for silky deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      window.scrollTo(0, startY + distance * eased);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        cleanup();
      }
    };

    rafId = window.requestAnimationFrame(step);
  }, []);

  const scrollToSection = useCallback(
    (target: NavSection) => {
      setActiveNav(target);

      if (target === 'overview') {
        smoothScrollToY(0);
        return;
      }

      const idMap: Record<WorkspaceSection, { id: string; offset: number }> = {
        components: { id: 'forma-workspace', offset: 64 },
        tokens: { id: 'section-tokens', offset: 80 },
        patterns: { id: 'section-patterns', offset: 80 },
      };

      const { id, offset } = idMap[target];
      const el = document.getElementById(id);
      if (el) {
        const targetY = el.getBoundingClientRect().top + window.scrollY - offset;
        smoothScrollToY(targetY);
      }
    },
    [smoothScrollToY]
  );

  return (
    <div className="relative min-h-screen bg-white text-zinc-900 dark:bg-[#090B10] dark:text-zinc-100">
      {/* Full-Viewport Antigravity-Style Interactive Dot-Wave Canvas */}
      <DotRippleField config={waveConfig} />
      {/* Zero-Footprint Floating Viewport Scrollbar */}
      <FormaPageScrollbar />

      <div className="relative z-10">
        {/* Strict 3-Zone Top Bar Contract */}
        <header className="sticky top-0 z-30 border-b border-zinc-200/70 bg-white/75 backdrop-blur-md dark:border-zinc-800/70 dark:bg-[#090B10]/75">
          <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-10">
            {/* Zone 1: Single Text Wordmark */}
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('overview');
              }}
              className="font-display text-lg font-bold tracking-tight text-zinc-950 whitespace-nowrap shrink-0 dark:text-white"
            >
              Forma UI
            </a>

            {/* Zone 2: 4 Concise Single-Line Navigation Links */}
            <nav
              aria-label="主导航"
              className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600 dark:text-zinc-400"
            >
              <button
                type="button"
                onClick={() => scrollToSection('overview')}
                className={cn(
                  'whitespace-nowrap shrink-0 transition-colors hover:text-zinc-950 hover:underline underline-offset-4 dark:hover:text-white cursor-pointer',
                  activeNav === 'overview' && 'text-zinc-950 underline underline-offset-4 dark:text-white'
                )}
              >
                概览
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('components')}
                className={cn(
                  'whitespace-nowrap shrink-0 transition-colors hover:text-zinc-950 hover:underline underline-offset-4 dark:hover:text-white cursor-pointer',
                  activeNav === 'components' && 'text-zinc-950 underline underline-offset-4 dark:text-white'
                )}
              >
                组件库
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('tokens')}
                className={cn(
                  'whitespace-nowrap shrink-0 transition-colors hover:text-zinc-950 hover:underline underline-offset-4 dark:hover:text-white cursor-pointer',
                  activeNav === 'tokens' && 'text-zinc-950 underline underline-offset-4 dark:text-white'
                )}
              >
                设计令牌
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('patterns')}
                className={cn(
                  'whitespace-nowrap shrink-0 transition-colors hover:text-zinc-950 hover:underline underline-offset-4 dark:hover:text-white cursor-pointer',
                  activeNav === 'patterns' && 'text-zinc-950 underline underline-offset-4 dark:text-white'
                )}
              >
                组合模板
              </button>
            </nav>

            {/* Zone 3: 1 Primary Action */}
            <div className="shrink-0">
              <FormaButton
                size="sm"
                variant="secondary"
                className="rounded-full px-4"
                leftIcon={<Command className="h-3.5 w-3.5" />}
                onClick={() => setCommandOpen(true)}
              >
                快捷命令 ⌘K
              </FormaButton>
            </div>
          </div>
        </header>

        {/* Airy Antigravity-Inspired Hero over the Interactive Dot-Wave Field */}
        <section id="top" className="relative border-b border-zinc-200/70 dark:border-zinc-800/70">
          <div className="mx-auto max-w-[1440px] px-6 py-20 lg:px-10 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto flex max-w-3xl flex-col items-center text-center"
            >
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Forma UI · 轻盈物理交互与实时令牌系统
              </p>
              <h1 className="mt-5 text-balance font-display text-4xl font-semibold tracking-tight text-zinc-950 sm:text-6xl leading-[1.08] dark:text-zinc-50">
                以轻盈波纹与精准秩序，重塑前端组件体验
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
                移动光标感受点阵场随视线泛起的细腻波动；点击任意按钮、选项卡或画布位置，体验从指尖坐标向外扩散的实时波纹反馈。
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
                <FormaButton
                  size="lg"
                  variant="secondary"
                  className="rounded-full px-7"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => scrollToSection('components')}
                >
                  探索交互组件库
                </FormaButton>
                <FormaButton
                  size="lg"
                  variant="outline"
                  className="rounded-full px-7"
                  onClick={() => {
                    setActiveComponent('ripple');
                    scrollToSection('components');
                  }}
                >
                  体验波纹原语
                </FormaButton>
              </div>

              <p className="mt-6 text-xs text-zinc-500 dark:text-zinc-400">
                提示：在空白背景滑动鼠标或点击任意处可发射点阵波纹 · 所有控件均已内置点击波纹
              </p>
            </motion.div>

            {/* Translucent Floating Interactive Strip Over the Dot Field */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-5 md:grid-cols-12"
            >
              <div className="rounded-[var(--forma-radius-lg)] border border-zinc-200/80 bg-white/70 p-6 backdrop-blur-md md:col-span-7 dark:border-zinc-800/80 dark:bg-zinc-900/65">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/70 pb-4 dark:border-zinc-800/70">
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      实时控件波纹试验区
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      点击按钮、开关与分段器，观察控件内波纹与背景点阵联动
                    </p>
                  </div>
                  <FormaSegmentedControl
                    size="sm"
                    value={heroTab}
                    onChange={setHeroTab}
                    options={[
                      { value: 'interactive', label: '交互控件' },
                      { value: 'tokens', label: '实时令牌' },
                    ]}
                  />
                </div>

                {heroTab === 'interactive' ? (
                  <div className="mt-5 space-y-5">
                    <FormaSwitch
                      checked={heroToggle}
                      onChange={(next) => {
                        setHeroToggle(next);
                        setWaveConfig((prev) => ({
                          ...prev,
                          intensity: next ? 'standard' : 'off',
                        }));
                      }}
                      label="开启全局点阵波纹场"
                      description="支持鼠标跟随波纹、离场自动波纹与参数自定义"
                    />
                    <FormaProgress label="组件波纹交互覆盖率" value={heroProgress} />
                    <div className="flex flex-wrap items-center gap-2.5">
                      <FormaButton
                        size="sm"
                        onClick={() => {
                          const next = heroProgress >= 100 ? 64 : Math.min(100, heroProgress + 12);
                          setHeroProgress(next);
                          toast({
                            variant: 'success',
                            title: '控件点击波纹已触发',
                            description: `强调色：${ACCENT_PRESETS[accent].label} · 背景点阵脉冲已同步发射`,
                          });
                        }}
                      >
                        主按钮点击波纹
                      </FormaButton>
                      <FormaButton
                        size="sm"
                        variant="outline"
                        onClick={() => scrollToSection('patterns')}
                      >
                        浏览组合模板
                      </FormaButton>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 space-y-2.5 font-mono text-xs">
                    <div className="flex items-center justify-between border-b border-zinc-200/70 py-2 dark:border-zinc-800/70">
                      <span className="text-zinc-500">--forma-accent</span>
                      <span className="tabular-nums text-zinc-900 dark:text-zinc-100">
                        {mode === 'dark'
                          ? ACCENT_PRESETS[accent].darkHex
                          : ACCENT_PRESETS[accent].hex}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-zinc-200/70 py-2 dark:border-zinc-800/70">
                      <span className="text-zinc-500">--forma-radius</span>
                      <span className="tabular-nums text-zinc-900 dark:text-zinc-100">
                        {RADIUS_PRESETS[radius].base}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-zinc-500">dot-wave-field</span>
                      <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                        {waveConfig.intensity} · {waveConfig.spacing}px · {waveConfig.waveSpeed.toFixed(1)}x
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <FormaRippleSurface
                asButton
                tone="accent"
                onClick={() =>
                  toast({
                    variant: 'info',
                    title: '表面波纹 + 背景脉冲',
                    description: 'FormaRippleSurface 从点击坐标精确计算半径并完成平滑衰减。',
                  })
                }
                className="flex flex-col justify-between rounded-[var(--forma-radius-lg)] border border-zinc-200/80 bg-white/70 p-6 text-left backdrop-blur-md transition-colors hover:border-[var(--forma-accent)]/60 md:col-span-5 dark:border-zinc-800/80 dark:bg-zinc-900/65"
              >
                <div className="flex items-center justify-between">
                  <Waves className="h-5 w-5 text-[var(--forma-accent)]" />
                  <span className="font-mono text-xs tabular-nums text-zinc-500">
                    {ACCENT_PRESETS[accent].label} · {RADIUS_PRESETS[radius].px}px
                  </span>
                </div>
                <div className="mt-8">
                  <p className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    点击此卡片任意位置
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    体验控件自身的径向扩散水波，同时穿透卡片向背后点阵场释放同心冲击波。
                  </p>
                </div>
              </FormaRippleSurface>
            </motion.div>
          </div>
        </section>

        {/* Live Theme, Wave Field & Token Customization Toolbar */}
        <section
          id="forma-workspace"
          aria-label="主题与令牌实时控制条"
          className="border-b border-zinc-200/75 bg-white/70 backdrop-blur-md dark:border-zinc-800/75 dark:bg-zinc-900/65"
        >
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-3.5 lg:px-10">
            {/* Left: View Switcher + Dark Mode */}
            <div className="flex flex-wrap items-center gap-3">
              <FormaSegmentedControl
                size="sm"
                ariaLabel="快速跳转工作区模块"
                value={activeNav === 'overview' ? 'components' : activeNav}
                onChange={(next: WorkspaceSection) => scrollToSection(next)}
                options={[
                  { value: 'components', label: '组件交互台' },
                  { value: 'tokens', label: '设计令牌' },
                  { value: 'patterns', label: '业务模板' },
                ]}
              />

              <FormaButton
                size="sm"
                variant="outline"
                onClick={toggleMode}
                aria-label="切换浅色与深色主题"
                leftIcon={
                  mode === 'dark' ? (
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 text-zinc-600" />
                  )
                }
              >
                {mode === 'dark' ? '浅色模式' : '深色模式'}
              </FormaButton>
            </div>

            {/* Right: Wave Field + Accent Swatches + Radius + Density + Reset */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">点阵波纹</span>
                <FormaSegmentedControl
                  size="sm"
                  ariaLabel="调节背景点阵波纹强度"
                  value={waveConfig.intensity}
                  onChange={(val) => {
                    setWaveConfig((prev) => ({ ...prev, intensity: val }));
                    setHeroToggle(val !== 'off');
                  }}
                  options={[
                    { value: 'standard', label: '标准' },
                    { value: 'vivid', label: '增强' },
                    { value: 'off', label: '关闭' },
                  ]}
                />

                <FormaPopover
                  title="自定义波纹背景参数"
                  trigger={
                    <FormaButton
                      size="sm"
                      variant="outline"
                      aria-label="自定义波纹背景参数"
                      leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
                    >
                      自定义波纹
                    </FormaButton>
                  }
                >
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        波纹配色
                      </span>
                      <div>
                        <FormaSegmentedControl
                          size="sm"
                          ariaLabel="选择点阵波纹配色模式"
                          value={waveConfig.colorMode}
                          onChange={(colorMode: WaveColorMode) =>
                            setWaveConfig((prev) => ({ ...prev, colorMode }))
                          }
                          options={[
                            { value: 'aurora', label: '极光双色' },
                            { value: 'accent', label: '主题强调' },
                            { value: 'mono', label: '极简中性' },
                          ]}
                        />
                      </div>
                    </div>

                    <FormaSwitch
                      checked={waveConfig.autoWave}
                      onChange={(autoWave) =>
                        setWaveConfig((prev) => ({ ...prev, autoWave }))
                      }
                      label="离场 / 静止自动波纹"
                      description="光标离开视口或静止时自动泛起柔和波纹"
                    />

                    <FormaSlider
                      label="点阵间距"
                      min={20}
                      max={44}
                      step={2}
                      unit="px"
                      value={waveConfig.spacing}
                      onChange={(spacing) =>
                        setWaveConfig((prev) => ({ ...prev, spacing }))
                      }
                    />

                    <FormaSlider
                      label="基础点径"
                      min={0.9}
                      max={2.4}
                      step={0.1}
                      unit="px"
                      value={Number(waveConfig.dotSize.toFixed(1))}
                      onChange={(dotSize) =>
                        setWaveConfig((prev) => ({ ...prev, dotSize }))
                      }
                    />

                    <FormaSlider
                      label="波纹扩散速度"
                      min={0.6}
                      max={1.8}
                      step={0.1}
                      unit="x"
                      value={Number(waveConfig.waveSpeed.toFixed(1))}
                      onChange={(waveSpeed) =>
                        setWaveConfig((prev) => ({ ...prev, waveSpeed }))
                      }
                    />

                    <div className="flex justify-end border-t border-zinc-100 pt-2.5 dark:border-zinc-800">
                      <FormaButton
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setWaveConfig(DEFAULT_WAVE_CONFIG);
                          setHeroToggle(true);
                        }}
                      >
                        恢复默认参数
                      </FormaButton>
                    </div>
                  </div>
                </FormaPopover>
              </div>

              <div className="hidden h-4 w-px bg-zinc-300 md:block dark:bg-zinc-700" />

              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">强调色</span>
                <div className="flex items-center gap-1">
                  {(Object.keys(ACCENT_PRESETS) as AccentKey[]).map((key) => (
                    <AccentSwatchButton
                      key={key}
                      preset={ACCENT_PRESETS[key]}
                      active={accent === key}
                      onClick={() => setAccent(key)}
                    />
                  ))}
                </div>
              </div>

              <div className="hidden h-4 w-px bg-zinc-300 lg:block dark:bg-zinc-700" />

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">圆角</span>
                <div className="flex items-center gap-1">
                  {(Object.keys(RADIUS_PRESETS) as RadiusKey[]).map((key) => {
                    const item = RADIUS_PRESETS[key];
                    const active = radius === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setRadius(key)}
                        className={cn(
                          'h-7 rounded-[var(--forma-radius-sm)] px-2 font-mono text-xs tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                          active
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                            : 'text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-800'
                        )}
                      >
                        {item.px}px
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="hidden h-4 w-px bg-zinc-300 xl:block dark:bg-zinc-700" />

              <div className="hidden xl:flex items-center gap-2">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">密度</span>
                <FormaSegmentedControl
                  size="sm"
                  ariaLabel="切换全局界面密度"
                  value={density}
                  onChange={setDensity}
                  options={[
                    { value: 'compact', label: '紧凑' },
                    { value: 'comfortable', label: '适中' },
                    { value: 'default', label: '标准' },
                  ]}
                />
              </div>

              <FormaButton
                size="sm"
                variant="ghost"
                onClick={() => {
                  resetTokens();
                  setWaveConfig(DEFAULT_WAVE_CONFIG);
                  setHeroToggle(true);
                  toast({ variant: 'info', title: '已恢复默认设计令牌与波纹配置' });
                }}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              >
                重置
              </FormaButton>
            </div>
          </div>
        </section>

        {/* Main Workspace Area — All Sections Stacked for Silky Smooth Scrolling */}
        <main className="mx-auto max-w-[1440px] px-6 py-10 lg:px-10">
          {/* Section 01: Interactive Component Library */}
          <section id="section-components" aria-label="组件交互台">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[252px_minmax(0,1fr)]">
              {/* Left Sidebar Navigation (252px) */}
              <aside>
                <div className="lg:sticky lg:top-24 overflow-hidden rounded-[var(--forma-radius-lg)] border border-zinc-200/75 bg-white/70 backdrop-blur-md dark:border-zinc-800/75 dark:bg-zinc-900/65">
                  <div className="px-4 pt-4 pb-3">
                    <FormaInput
                      value={sidebarQuery}
                      onChange={(e) => setSidebarQuery(e.target.value)}
                      placeholder="搜索组件..."
                      leftIcon={<Search className="h-3.5 w-3.5" />}
                      clearable
                      onClear={() => setSidebarQuery('')}
                    />
                  </div>

                  <FormaScrollArea
                    axis="y"
                    size="sm"
                    peekOnMount={false}
                    className="max-h-[calc(100vh-13rem)]"
                    viewportClassName="px-3.5 pr-4 pb-4"
                  >
                    <nav aria-label="组件目录" className="space-y-5">
                      {categories.map((cat) => {
                        const items = filteredCatalog.filter((c) => c.category === cat);
                        if (items.length === 0) return null;
                        return (
                          <div key={cat} className="space-y-1.5">
                            <p className="px-2.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                              {cat}
                            </p>
                            <ul className="space-y-0.5">
                              {items.map((item) => (
                                <li key={item.id}>
                                  <SidebarComponentItem
                                    name={item.name}
                                    zhName={item.zhName}
                                    active={activeComponent === item.id}
                                    onClick={() => setActiveComponent(item.id)}
                                  />
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}

                      {filteredCatalog.length === 0 && (
                        <div className="rounded-[var(--forma-radius)] border border-zinc-200 p-4 text-center text-xs text-zinc-500 dark:border-zinc-800">
                          未找到匹配组件
                        </div>
                      )}
                    </nav>
                  </FormaScrollArea>
                </div>
              </aside>

              {/* Right Interactive Playground */}
              <div className="min-w-0">
                <ComponentDemoRenderer activeId={activeComponent} />
              </div>
            </div>
          </section>

          {/* Section 02: Design Tokens */}
          <section
            id="section-tokens"
            aria-label="设计令牌系统"
            className="mt-20 border-t border-zinc-200/75 pt-16 dark:border-zinc-800/75"
          >
            <TokensView />
          </section>

          {/* Section 03: Composed Business Patterns */}
          <section
            id="section-patterns"
            aria-label="业务场景组合演示"
            className="mt-20 border-t border-zinc-200/75 pt-16 dark:border-zinc-800/75"
          >
            <PatternsView />
          </section>
        </main>

        {/* Clean Minimal Footer */}
        <footer className="mt-16 border-t border-zinc-200/75 bg-white/75 backdrop-blur-md dark:border-zinc-800/75 dark:bg-[#090B10]/75">
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-6 py-8 text-xs text-zinc-500 sm:flex-row sm:items-center lg:px-10 dark:text-zinc-400">
            <div className="flex items-center gap-3">
              <span className="font-display font-semibold text-zinc-900 dark:text-zinc-100">
                Forma UI
              </span>
              <span aria-hidden="true">·</span>
              <span>点阵波纹场与实时交互组件演示台</span>
            </div>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => scrollToSection('overview')}
                className="hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                概览
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('components')}
                className="hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                组件库
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('tokens')}
                className="hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                设计令牌
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('patterns')}
                className="hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                组合模板
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Global Command Palette (⌘K) */}
      <FormaModal
        open={commandOpen}
        onClose={() => {
          setCommandOpen(false);
          setCommandQuery('');
          setCommandIndex(0);
        }}
        title="快捷命令面板"
        description="支持 ↑↓ 方向键选择与 Enter 直达任意组件演示，或切换主题与界面密度。"
      >
        <div className="space-y-4">
          <FormaInput
            value={commandQuery}
            onChange={(e) => {
              setCommandQuery(e.target.value);
              setCommandIndex(0);
            }}
            onKeyDown={(e) => {
              if (commandResults.length === 0) return;
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setCommandIndex((i) => (i + 1) % commandResults.length);
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setCommandIndex((i) => (i - 1 + commandResults.length) % commandResults.length);
              } else if (e.key === 'Enter') {
                const picked = commandResults[Math.min(commandIndex, commandResults.length - 1)];
                if (picked) {
                  e.preventDefault();
                  setActiveComponent(picked.id);
                  scrollToSection('components');
                  setCommandOpen(false);
                  setCommandQuery('');
                  setCommandIndex(0);
                }
              }
            }}
            placeholder="输入组件名（如 文件上传、TreeView、虚拟滚动、菜单、表格）..."
            leftIcon={<Search className="h-4 w-4" />}
            autoFocus
            clearable
            onClear={() => {
              setCommandQuery('');
              setCommandIndex(0);
            }}
          />

          <div className="flex flex-wrap gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <FormaButton
              size="sm"
              variant="outline"
              onClick={() => {
                toggleMode();
                setCommandOpen(false);
              }}
            >
              切换至{mode === 'dark' ? '浅色模式' : '深色模式'}
            </FormaButton>
            <FormaButton
              size="sm"
              variant="outline"
              onClick={() => {
                const next =
                  density === 'default'
                    ? 'comfortable'
                    : density === 'comfortable'
                      ? 'compact'
                      : 'default';
                setDensity(next);
                setCommandOpen(false);
              }}
            >
              切换界面密度（当前：{density === 'compact' ? '紧凑' : density === 'comfortable' ? '适中' : '标准'}）
            </FormaButton>
            <FormaButton
              size="sm"
              variant="outline"
              onClick={() => {
                scrollToSection('tokens');
                setCommandOpen(false);
              }}
            >
              打开设计令牌导出
            </FormaButton>
          </div>

          <FormaScrollArea axis="y" size="sm" viewportClassName="max-h-64">
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {commandResults.map((item, idx) => {
                const isActive = idx === Math.min(commandIndex, Math.max(0, commandResults.length - 1));
                return (
                  <li key={item.id}>
                    <FormaRippleSurface
                      asButton
                      tone="accent"
                      onClick={() => {
                        setActiveComponent(item.id);
                        scrollToSection('components');
                        setCommandOpen(false);
                        setCommandQuery('');
                        setCommandIndex(0);
                      }}
                      className={cn(
                        'flex w-full items-center justify-between gap-3 py-2.5 px-2.5 text-left text-sm rounded-[var(--forma-radius-sm)] transition-colors',
                        isActive
                          ? 'bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                          : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      )}
                    >
                      <div className="flex w-full items-center justify-between gap-3">
                        <div>
                          <span className="font-medium text-zinc-900 dark:text-zinc-100">
                            {item.name}
                          </span>
                          <span className="ml-2 text-xs text-zinc-500">{item.zhName}</span>
                        </div>
                        <span className="text-xs text-zinc-400">{item.category}</span>
                      </div>
                    </FormaRippleSurface>
                  </li>
                );
              })}
            </ul>
          </FormaScrollArea>
        </div>
      </FormaModal>
    </div>
  );
}

export function FormaWorkbench() {
  return (
    <FormaThemeProvider>
      <FormaWorkbenchInner />
    </FormaThemeProvider>
  );
}
