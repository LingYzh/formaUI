'use client';

import React from 'react';
import { Copy } from 'lucide-react';
import {
  ACCENT_PRESETS,
  RADIUS_PRESETS,
  useFormaTheme,
} from '@/components/forma/theme-provider';
import { CodeBlock } from './code-block';

const NEUTRAL_SWATCHES = [
  { name: 'zinc-50', hex: '#FAFAFA', usage: '浅色主画布' },
  { name: 'zinc-100', hex: '#F4F4F5', usage: '浅色次级表面' },
  { name: 'zinc-200', hex: '#E4E4E7', usage: '浅色 1px 细线边框' },
  { name: 'zinc-400', hex: '#A1A1AA', usage: '占位符与辅助图标' },
  { name: 'zinc-600', hex: '#52525B', usage: '次级说明文案' },
  { name: 'zinc-900', hex: '#18181B', usage: '深色卡片 / 浅色主文' },
  { name: 'zinc-950', hex: '#09090B', usage: '深色主画布' },
];

const SEMANTIC_SWATCHES = [
  { name: 'Success · 正常', hex: '#16A34A', usage: '启用状态 / 校验通过' },
  { name: 'Warning · 警告', hex: '#D97706', usage: '待验证 / 配额提醒' },
  { name: 'Danger · 危险', hex: '#DC2626', usage: '删除确认 / 校验报错' },
];

const SPACING_SCALE = [
  { token: 'space-1', px: 4, note: '图标与文字微距' },
  { token: 'space-2', px: 8, note: '紧密控件间距' },
  { token: 'space-3', px: 12, note: '表格单元与输入框内距' },
  { token: 'space-4', px: 16, note: '标准组件最小外边距' },
  { token: 'space-6', px: 24, note: '卡片与抽屉区块内距' },
  { token: 'space-8', px: 32, note: '独立模块分区间隔' },
];

export function TokensView() {
  const { mode, accent, radius, toast } = useFormaTheme();
  const activeAccent = ACCENT_PRESETS[accent];
  const activeRadius = RADIUS_PRESETS[radius];

  const copyHex = async (label: string, hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
    toast({
      variant: 'success',
      title: `已复制色值 ${hex}`,
      description: `${label} 已写入剪贴板。`,
    });
  };

  const generatedCss = `:root {
  /* 当前主题模式: ${mode === 'dark' ? '深色 (Dark)' : '浅色 (Light)'} */
  --forma-accent: ${mode === 'dark' ? activeAccent.darkHex : activeAccent.hex};
  --forma-accent-hover: ${mode === 'dark' ? activeAccent.darkHoverHex : activeAccent.hoverHex};
  --forma-accent-soft: ${mode === 'dark' ? activeAccent.softDark : activeAccent.softLight};
  --forma-accent-ring: ${activeAccent.ring};

  /* 圆角比例: ${activeRadius.label} */
  --forma-radius-sm: ${activeRadius.sm};
  --forma-radius: ${activeRadius.base};
  --forma-radius-lg: ${activeRadius.lg};
}`;

  return (
    <div className="space-y-12">
      <div className="border-b border-zinc-200 pb-5 dark:border-zinc-800">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">Design Tokens · 60-30-10 配色与排版规范</p>
        <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          设计令牌系统
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Forma UI 将 60% 留给冷调中性画布、30% 用于结构边框与表面层级、10% 精准聚焦于当前强调色。点击任意色块即可复制 HEX 值。
        </p>
      </div>

      {/* Color Palettes */}
      <section className="space-y-6">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          01. 中性灰阶与语义色彩
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {NEUTRAL_SWATCHES.map((swatch) => (
            <button
              key={swatch.name}
              type="button"
              onClick={() => copyHex(swatch.name, swatch.hex)}
              className="group flex flex-col overflow-hidden rounded-[var(--forma-radius)] border border-zinc-200 bg-white text-left transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600 cursor-pointer"
            >
              <div
                className="h-16 w-full border-b border-zinc-200/70 dark:border-zinc-800"
                style={{ backgroundColor: swatch.hex }}
              />
              <div className="p-2.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100">
                    {swatch.name}
                  </span>
                  <Copy className="h-3 w-3 text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
                <div className="mt-0.5 font-mono text-[11px] tabular-nums text-zinc-500">
                  {swatch.hex}
                </div>
                <div className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                  {swatch.usage}
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() =>
              copyHex(
                `当前强调色 (${activeAccent.label})`,
                mode === 'dark' ? activeAccent.darkHex : activeAccent.hex
              )
            }
            className="group flex items-center gap-3.5 rounded-[var(--forma-radius)] border border-zinc-200 bg-white p-3.5 text-left transition-colors hover:border-[var(--forma-accent)] dark:border-zinc-800 dark:bg-zinc-900 cursor-pointer"
          >
            <span
              className="h-11 w-11 shrink-0 rounded-[var(--forma-radius-sm)] bg-[var(--forma-accent)]"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Accent · {activeAccent.label}（当前）
              </div>
              <div className="mt-0.5 font-mono text-xs tabular-nums text-zinc-500">
                {mode === 'dark' ? activeAccent.darkHex : activeAccent.hex}
              </div>
              <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                主按钮、选中态与焦点轮廓
              </div>
            </div>
          </button>

          {SEMANTIC_SWATCHES.map((swatch) => (
            <button
              key={swatch.name}
              type="button"
              onClick={() => copyHex(swatch.name, swatch.hex)}
              className="group flex items-center gap-3.5 rounded-[var(--forma-radius)] border border-zinc-200 bg-white p-3.5 text-left transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600 cursor-pointer"
            >
              <span
                className="h-11 w-11 shrink-0 rounded-[var(--forma-radius-sm)]"
                style={{ backgroundColor: swatch.hex }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {swatch.name}
                </div>
                <div className="mt-0.5 font-mono text-xs tabular-nums text-zinc-500">
                  {swatch.hex}
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  {swatch.usage}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Typography Scale */}
      <section className="space-y-4">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          02. 字体层级与等宽数字规范
        </h3>
        <div className="divide-y divide-zinc-200 rounded-[var(--forma-radius-lg)] border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="grid grid-cols-1 gap-2 px-5 py-4 md:grid-cols-12 md:items-baseline">
            <span className="font-mono text-xs text-zinc-500 md:col-span-3">
              Display · Plus Jakarta Sans
            </span>
            <p className="font-display text-3xl font-semibold tracking-tight text-zinc-950 md:col-span-6 dark:text-zinc-50">
              精准克制的界面秩序
            </p>
            <span className="font-mono text-xs tabular-nums text-zinc-500 md:col-span-3 md:text-right">
              30px / 1.2 / 600
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 px-5 py-4 md:grid-cols-12 md:items-baseline">
            <span className="font-mono text-xs text-zinc-500 md:col-span-3">
              Section · Plus Jakarta Sans
            </span>
            <p className="font-display text-xl font-semibold text-zinc-900 md:col-span-6 dark:text-zinc-100">
              模块化组件架构与令牌规范
            </p>
            <span className="font-mono text-xs tabular-nums text-zinc-500 md:col-span-3 md:text-right">
              20px / 1.35 / 600
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 px-5 py-4 md:grid-cols-12 md:items-baseline">
            <span className="font-mono text-xs text-zinc-500 md:col-span-3">
              Body · DM Sans
            </span>
            <p className="text-sm leading-relaxed text-zinc-700 md:col-span-6 dark:text-zinc-300">
              高信息密度界面要求正文在 14px–16px 区间保持极佳的扫读效率与行高呼吸感。
            </p>
            <span className="font-mono text-xs tabular-nums text-zinc-500 md:col-span-3 md:text-right">
              14px / 1.6 / 400
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 px-5 py-4 md:grid-cols-12 md:items-baseline">
            <span className="font-mono text-xs text-zinc-500 md:col-span-3">
              Numeric · JetBrains Mono
            </span>
            <p className="font-mono text-sm tabular-nums text-zinc-900 md:col-span-6 dark:text-zinc-100">
              0123456789 · ¥14,820.50 · 99.98%
            </p>
            <span className="font-mono text-xs tabular-nums text-zinc-500 md:col-span-3 md:text-right">
              tabular-nums
            </span>
          </div>
        </div>
      </section>

      {/* Spacing & Exportable CSS */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            03. 4px 基准间距标尺
          </h3>
          <div className="space-y-3 rounded-[var(--forma-radius-lg)] border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            {SPACING_SCALE.map((row) => (
              <div key={row.token} className="flex items-center gap-4 text-xs">
                <span className="w-16 shrink-0 font-mono text-zinc-500">{row.token}</span>
                <span className="w-10 shrink-0 font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                  {row.px}px
                </span>
                <div className="flex-1">
                  <div
                    className="h-3 rounded-[2px] bg-[var(--forma-accent)]/85"
                    style={{ width: `${row.px * 4}px` }}
                  />
                </div>
                <span className="hidden text-zinc-500 sm:inline dark:text-zinc-400">
                  {row.note}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-6">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            04. 实时导出 CSS 变量
          </h3>
          <CodeBlock code={generatedCss} filename="forma-tokens.css" />
        </div>
      </section>
    </div>
  );
}
