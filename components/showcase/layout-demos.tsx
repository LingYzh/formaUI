'use client';

import React, { useEffect, useState } from 'react';
import {
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  FormaButton,
  FormaSegmentedControl,
  FormaSlider,
  FormaSwitch,
} from '@/components/forma/ui';
import {
  FormaCard,
  type FormaCardPadding,
  type FormaCardVariant,
  FormaCol,
  FormaMultiProgress,
  type FormaProgressSize,
  type FormaProgressStatus,
  FormaRow,
  type ProgressSegment,
  type RowAlign,
  type RowJustify,
} from '@/components/forma/layout-kit';
import {
  FormaInteractiveList,
  type FormaListDensity,
  type FormaListVariant,
  type InteractiveListItem,
} from '@/components/forma/interactive-list';
import { FormaPresenceCollapse } from '@/components/forma/reveal';
import { useFormaTheme } from '@/components/forma/theme-provider';
import type { FormDemoShellComponent, FormDemoShellProps } from './form-demos';

/* -------------------------------------------------------------------------- */
/*                               LayoutGridDemo                               */
/* -------------------------------------------------------------------------- */

type GridPresetKey = 'equal4' | 'sidebar' | 'tri' | 'asymmetric';

const GRID_PRESETS: Record<
  GridPresetKey,
  {
    label: string;
    cols: Array<{ id: string; span: number; label: string; heightClass: string }>;
  }
> = {
  equal4: {
    label: '四等分',
    cols: [
      { id: 'c1', span: 6, label: 'span={6}', heightClass: 'h-16' },
      { id: 'c2', span: 6, label: 'span={6}', heightClass: 'h-20' },
      { id: 'c3', span: 6, label: 'span={6}', heightClass: 'h-14' },
      { id: 'c4', span: 6, label: 'span={6}', heightClass: 'h-18' },
    ],
  },
  sidebar: {
    label: '侧栏 6+18',
    cols: [
      { id: 's1', span: 6, label: '侧栏 span={6}', heightClass: 'h-24' },
      { id: 's2', span: 18, label: '主内容区 span={18}', heightClass: 'h-24' },
    ],
  },
  tri: {
    label: '三栏',
    cols: [
      { id: 't1', span: 5, label: '导航 5', heightClass: 'h-20' },
      { id: 't2', span: 13, label: '画布核心 13', heightClass: 'h-24' },
      { id: 't3', span: 6, label: '属性面板 6', heightClass: 'h-16' },
    ],
  },
  asymmetric: {
    label: '弹性居中',
    cols: [
      { id: 'a1', span: 5, label: 'Col A (5)', heightClass: 'h-14' },
      { id: 'a2', span: 7, label: 'Col B (7)', heightClass: 'h-22' },
      { id: 'a3', span: 5, label: 'Col C (5)', heightClass: 'h-16' },
    ],
  },
};

export function LayoutGridDemo({
  item,
  Shell,
}: {
  item: FormDemoShellProps['item'];
  Shell: FormDemoShellComponent;
}) {
  const [preset, setPreset] = useState<GridPresetKey>('equal4');
  const [gutterX, setGutterX] = useState(16);
  const [gutterY, setGutterY] = useState(12);
  const [justify, setJustify] = useState<RowJustify>('start');
  const [align, setAlign] = useState<RowAlign>('middle');
  const [showOffsetDemo, setShowOffsetDemo] = useState(true);
  const [reverseOrder, setReverseOrder] = useState(false);

  const activePreset = GRID_PRESETS[preset];

  const code = `import { FormaRow, FormaCol } from '@/components/forma/layout-kit';

<FormaRow
  gutter={[${gutterX}, ${gutterY}]}
  justify="${justify}"
  align="${align}"
>
${activePreset.cols
  .map(
    (c, idx) =>
      `  <FormaCol span={${c.span}}${reverseOrder ? ` order={${activePreset.cols.length - idx}}` : ''}>
    ${c.label}
  </FormaCol>`
  )
  .join('\n')}
</FormaRow>

{/* 响应式断点 + 列偏移 */}
<FormaRow gutter={[16, 12]}>
  <FormaCol span={24} md={8}>移动端整行 / 桌面 8 列</FormaCol>
  <FormaCol span={24} md={{ span: 12, offset: 4 }}>offset={4} 偏移 4 列</FormaCol>
</FormaRow>`;

  const controls = (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          栅格分配预设 (24 列体系)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={preset}
            onChange={(v: GridPresetKey) => {
              setPreset(v);
              if (v === 'asymmetric') setJustify('space-between');
            }}
            options={[
              { value: 'equal4', label: '四等分' },
              { value: 'sidebar', label: '侧栏' },
              { value: 'tri', label: '三栏' },
              { value: 'asymmetric', label: '非满行' },
            ]}
          />
        </div>
      </div>

      <FormaSlider
        label="水平间距 (Gutter X)"
        min={0}
        max={32}
        step={4}
        unit="px"
        value={gutterX}
        onChange={setGutterX}
      />

      <FormaSlider
        label="垂直间距 (Gutter Y)"
        min={0}
        max={28}
        step={4}
        unit="px"
        value={gutterY}
        onChange={setGutterY}
      />

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          水平对齐 (justify · 非满行可见)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { v: 'start', l: '左对齐' },
              { v: 'center', l: '居中' },
              { v: 'end', l: '右对齐' },
              { v: 'space-between', l: '两端' },
              { v: 'space-around', l: '环绕' },
            ] as Array<{ v: RowJustify; l: string }>
          ).map((opt) => (
            <button
              key={opt.v}
              type="button"
              onClick={() => setJustify(opt.v)}
              className={`rounded-[var(--forma-radius-sm)] border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                justify === opt.v
                  ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                  : 'border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800'
              }`}
            >
              {opt.l}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          垂直对齐 (align)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={align}
            onChange={(v: RowAlign) => setAlign(v)}
            options={[
              { value: 'top', label: '顶' },
              { value: 'middle', label: '中' },
              { value: 'bottom', label: '底' },
              { value: 'stretch', label: '拉伸' },
            ]}
          />
        </div>
      </div>

      <FormaSwitch
        checked={reverseOrder}
        onChange={setReverseOrder}
        label="反转列顺序 (order)"
      />

      <FormaSwitch
        checked={showOffsetDemo}
        onChange={setShowOffsetDemo}
        label="显示 Offset 偏移与响应式示例"
      />
    </div>
  );

  return (
    <Shell item={item} code={code} filename="LayoutGridDemo.tsx" controls={controls}>
      <div className="w-full max-w-2xl space-y-6">
        {/* 24-column subtle ruler */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-zinc-500">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              24 列实时栅格画布
            </span>
            <span className="font-mono tabular-nums text-zinc-400">
              gutter=[{gutterX}, {gutterY}] · {justify} · {align}
            </span>
          </div>

          <div className="rounded-[var(--forma-radius-lg)] border border-dashed border-zinc-300/90 bg-zinc-50/70 p-4 dark:border-zinc-700/80 dark:bg-zinc-950/60">
            <FormaRow gutter={[gutterX, gutterY]} justify={justify} align={align}>
              {activePreset.cols.map((col, idx) => {
                const orderVal = reverseOrder ? activePreset.cols.length - idx : idx + 1;
                return (
                  <FormaCol key={col.id} span={col.span} order={orderVal}>
                    <div
                      className={`flex flex-col items-center justify-center rounded-[var(--forma-radius)] border px-2 text-center transition-all ${
                        align === 'stretch' ? 'min-h-20 h-full' : col.heightClass
                      } ${
                        idx % 2 === 0
                          ? 'border-[var(--forma-accent)]/35 bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                          : 'border-zinc-200 bg-white text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'
                      }`}
                    >
                      <span className="font-mono text-xs font-semibold tabular-nums">
                        {col.label}
                      </span>
                      {reverseOrder && (
                        <span className="mt-0.5 font-mono text-[10px] opacity-75">
                          order={orderVal}
                        </span>
                      )}
                    </div>
                  </FormaCol>
                );
              })}
            </FormaRow>
          </div>
        </div>

        {/* Offset + Responsive Breakpoint Showcase */}
        <FormaPresenceCollapse show={showOffsetDemo}>
          <div className="space-y-3">
            <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              列偏移 (offset) 与响应式断点 (span / sm / md / lg)
            </p>
            <div className="space-y-3 rounded-[var(--forma-radius-lg)] border border-zinc-200/80 bg-white/80 p-4 dark:border-zinc-800/80 dark:bg-zinc-900/60">
              <FormaRow gutter={[12, 12]}>
                <FormaCol span={8}>
                  <div className="rounded-[var(--forma-radius-sm)] bg-zinc-100 py-2.5 text-center font-mono text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    span=8
                  </div>
                </FormaCol>
                <FormaCol span={10} offset={6}>
                  <div className="rounded-[var(--forma-radius-sm)] border border-[var(--forma-accent)]/40 bg-[var(--forma-accent-soft)] py-2.5 text-center font-mono text-xs font-medium text-[var(--forma-accent)]">
                    span=10 · offset=6
                  </div>
                </FormaCol>
              </FormaRow>

              <FormaRow gutter={[12, 12]}>
                <FormaCol span={24} sm={12} md={8}>
                  <div className="rounded-[var(--forma-radius-sm)] border border-zinc-200 bg-zinc-50 py-2.5 text-center font-mono text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                    24 / sm:12 / md:8
                  </div>
                </FormaCol>
                <FormaCol span={24} sm={12} md={8}>
                  <div className="rounded-[var(--forma-radius-sm)] border border-zinc-200 bg-zinc-50 py-2.5 text-center font-mono text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                    24 / sm:12 / md:8
                  </div>
                </FormaCol>
                <FormaCol span={24} sm={24} md={8}>
                  <div className="rounded-[var(--forma-radius-sm)] border border-zinc-200 bg-zinc-50 py-2.5 text-center font-mono text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                    24 / sm:24 / md:8
                  </div>
                </FormaCol>
              </FormaRow>

              {/* Flex fixed + auto */}
              <FormaRow gutter={[12, 12]} wrap={false}>
                <FormaCol flex="110px">
                  <div className="rounded-[var(--forma-radius-sm)] bg-zinc-900 py-2.5 text-center font-mono text-[11px] text-white dark:bg-zinc-100 dark:text-zinc-900">
                    flex=110px
                  </div>
                </FormaCol>
                <FormaCol flex={1}>
                  <div className="rounded-[var(--forma-radius-sm)] border border-zinc-200 bg-white py-2.5 text-center font-mono text-[11px] text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                    flex=1（自动撑满剩余空间）
                  </div>
                </FormaCol>
              </FormaRow>
            </div>
          </div>
        </FormaPresenceCollapse>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  CardDemo                                  */
/* -------------------------------------------------------------------------- */

export function CardDemo({
  item,
  Shell,
}: {
  item: FormDemoShellProps['item'];
  Shell: FormDemoShellComponent;
}) {
  const { toast } = useFormaTheme();
  const [variant, setVariant] = useState<FormaCardVariant>('elevated');
  const [padding, setPadding] = useState<FormaCardPadding>('md');
  const [hoverable, setHoverable] = useState(true);
  const [interactive, setInteractive] = useState(false);
  const [collapsible, setCollapsible] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'studio' | 'enterprise'>('studio');

  const code = `import { FormaCard, FormaRow, FormaCol } from '@/components/forma/layout-kit';

<FormaCard
  variant="${variant}"
  padding="${padding}"${hoverable ? '\n  hoverable' : ''}${interactive ? '\n  interactive' : ''}${collapsible ? '\n  collapsible' : ''}${loading ? '\n  loading' : ''}
  title="边缘分发集群概览"
  subtitle="全球 14 个边缘 POP 节点 · 实时健康监测"
  footer={<div className="flex justify-end gap-2">...</div>}
>
  卡片主体内容区域
</FormaCard>`;

  const controls = (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          卡片外观 (variant)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={variant}
            onChange={(v: FormaCardVariant) => setVariant(v)}
            options={[
              { value: 'outlined', label: '描边' },
              { value: 'elevated', label: '浮层' },
              { value: 'glass', label: '磨砂' },
              { value: 'subtle', label: '柔底' },
            ]}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          内边距尺度 (padding)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={padding}
            onChange={(v: FormaCardPadding) => setPadding(v)}
            options={[
              { value: 'sm', label: '紧凑' },
              { value: 'md', label: '标准' },
              { value: 'lg', label: '宽松' },
            ]}
          />
        </div>
      </div>

      <FormaSwitch
        checked={hoverable}
        onChange={setHoverable}
        label="悬停轻抬升效果 (hoverable)"
      />

      <FormaSwitch
        checked={interactive}
        onChange={setInteractive}
        label="启用点击波纹反馈 (interactive)"
        description="点击卡片任意位置释放原点扩散波纹"
      />

      <FormaSwitch
        checked={collapsible}
        onChange={setCollapsible}
        label="支持头部折叠收起 (collapsible)"
        description="平滑收起与撑开卡片主体与页脚"
      />

      <FormaSwitch
        checked={loading}
        onChange={setLoading}
        label="骨架加载态 (loading)"
      />
    </div>
  );

  return (
    <Shell item={item} code={code} filename="CardDemo.tsx" controls={controls}>
      <div className="w-full max-w-2xl space-y-5">
        {/* Primary Customizable Card */}
        <FormaCard
          variant={variant}
          padding={padding}
          hoverable={hoverable}
          interactive={interactive}
          collapsible={collapsible}
          loading={loading}
          onClick={
            interactive
              ? () =>
                  toast({
                    variant: 'info',
                    title: 'FormaCard 交互点击已触发',
                    description: `当前外观：${variant} · 已释放卡片表面波纹`,
                  })
              : undefined
          }
          title="Forma 边缘渲染工作节点"
          subtitle="实时同步设计令牌与增量构建产物 · 东京 / 新加坡多活"
          extra={
            <span className="font-mono text-[11px] font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
              99.98% SLA
            </span>
          }
          footer={
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                上次部署：12 分钟前 · v2.8.4
              </span>
              <div className="flex items-center gap-2">
                <FormaButton
                  size="sm"
                  variant="ghost"
                  onClick={() => toast({ variant: 'info', title: '已复制节点诊断日志' })}
                >
                  查看日志
                </FormaButton>
                <FormaButton
                  size="sm"
                  onClick={() =>
                    toast({ variant: 'success', title: '已下发节点热更新指令' })
                  }
                >
                  立即同步
                </FormaButton>
              </div>
            </div>
          }
        >
          <FormaRow gutter={[12, 12]}>
            <FormaCol span={24} sm={8}>
              <div className="rounded-[var(--forma-radius)] border border-zinc-200/70 bg-zinc-50/70 p-3 dark:border-zinc-800/80 dark:bg-zinc-950/50">
                <p className="text-[11px] text-zinc-500">P95 响应延迟</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                  18.4 ms
                </p>
              </div>
            </FormaCol>
            <FormaCol span={24} sm={8}>
              <div className="rounded-[var(--forma-radius)] border border-zinc-200/70 bg-zinc-50/70 p-3 dark:border-zinc-800/80 dark:bg-zinc-950/50">
                <p className="text-[11px] text-zinc-500">缓存命中率</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                  96.2%
                </p>
              </div>
            </FormaCol>
            <FormaCol span={24} sm={8}>
              <div className="rounded-[var(--forma-radius)] border border-zinc-200/70 bg-zinc-50/70 p-3 dark:border-zinc-800/80 dark:bg-zinc-950/50">
                <p className="text-[11px] text-zinc-500">活跃实例</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                  14 / 14
                </p>
              </div>
            </FormaCol>
          </FormaRow>
        </FormaCard>

        {/* Selectable Interactive Cards Grid */}
        <FormaRow gutter={[16, 16]}>
          <FormaCol span={24} sm={12}>
            <FormaCard
              variant="glass"
              padding="sm"
              hoverable
              interactive
              selected={selectedPlan === 'studio'}
              onClick={() => setSelectedPlan('studio')}
            >
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--forma-radius)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div className="min-w-0 pr-5">
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Studio 团队版
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    适合中大型产品团队，含完整设计令牌同步与多端主题变量导出。
                  </p>
                </div>
              </div>
            </FormaCard>
          </FormaCol>

          <FormaCol span={24} sm={12}>
            <FormaCard
              variant="glass"
              padding="sm"
              hoverable
              interactive
              selected={selectedPlan === 'enterprise'}
              onClick={() => setSelectedPlan('enterprise')}
            >
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--forma-radius)] bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                  <Zap className="h-4 w-4" />
                </span>
                <div className="min-w-0 pr-5">
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Enterprise 专属版
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    独立隔离集群、自定义无障碍审计流水线与专属视觉回归基线。
                  </p>
                </div>
              </div>
            </FormaCard>
          </FormaCol>
        </FormaRow>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                                ProgressDemo                                */
/* -------------------------------------------------------------------------- */

const STORAGE_SEGMENTS: ProgressSegment[] = [
  { id: 'ui', label: '核心组件', value: 34, color: '#2563EB' },
  { id: 'tokens', label: '令牌与样式', value: 22, color: '#7C3AED' },
  { id: 'assets', label: '静态资源', value: 18, color: '#059669' },
  { id: 'cache', label: '增量缓存', value: 12, color: '#D97706' },
];

export function ProgressDemo({
  item,
  Shell,
}: {
  item: FormDemoShellProps['item'];
  Shell: FormDemoShellComponent;
}) {
  const [value, setValue] = useState(68);
  const [status, setStatus] = useState<FormaProgressStatus>('default');
  const [size, setSize] = useState<FormaProgressSize>('md');
  const [labelPos, setLabelPos] = useState<'top' | 'right' | 'inside'>('top');
  const [stepsCount, setStepsCount] = useState<number>(8);
  const [chunkGap, setChunkGap] = useState<'none' | 'sm' | 'md'>('sm');
  const [striped, setStriped] = useState(true);
  const [indeterminate, setIndeterminate] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setValue((prev) => (prev >= 100 ? 12 : Math.min(100, prev + 8)));
    }, 650);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const code = `import { FormaMultiProgress } from '@/components/forma/layout-kit';

{/* 1. 标准线性 + 斜纹流光 */}
<FormaMultiProgress
  variant="line"
  label="组件编译进度"
  value={${value}}
  status="${status}"
  size="${size}"
  labelPosition="${labelPos}"${striped ? '\n  striped' : ''}${indeterminate ? '\n  indeterminate' : ''}
/>

{/* 2. 双层缓冲进度 */}
<FormaMultiProgress variant="buffer" value={${value}} bufferValue={${Math.min(100, value + 18)}} />

{/* 3. 分段步进进度 (可调分块间隙 chunkGap) */}
<FormaMultiProgress variant="steps" steps={${stepsCount}} chunkGap="${chunkGap}" value={${value}} />

{/* 4. 环形 & 270° 仪表盘圆弧 */}
<FormaMultiProgress variant="circle" value={${value}} status="${status}" />
<FormaMultiProgress variant="dashboard" value={${value}} status="${status}" />

{/* 5. 多段占比条 (支持独立分块间隙) */}
<FormaMultiProgress variant="multi" chunkGap="${chunkGap}" segments={STORAGE_SEGMENTS} />`;

  const controls = (
    <div className="space-y-4">
      <FormaSlider
        label="当前进度数值"
        min={0}
        max={100}
        step={1}
        unit="%"
        value={value}
        onChange={setValue}
      />

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          语义状态 (status)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={status}
            onChange={(v: FormaProgressStatus) => setStatus(v)}
            options={[
              { value: 'default', label: '默认' },
              { value: 'success', label: '成功' },
              { value: 'warning', label: '警告' },
              { value: 'error', label: '异常' },
            ]}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          线条尺寸 (size)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={size}
            onChange={(v: FormaProgressSize) => setSize(v)}
            options={[
              { value: 'sm', label: '细 SM' },
              { value: 'md', label: '标准 MD' },
              { value: 'lg', label: '宽 LG' },
            ]}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          数值标签位置 (线性)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={labelPos}
            onChange={(v: 'top' | 'right' | 'inside') => {
              setLabelPos(v);
              if (v === 'inside' && size !== 'lg') setSize('lg');
            }}
            options={[
              { value: 'top', label: '顶部' },
              { value: 'right', label: '右侧' },
              { value: 'inside', label: '条内' },
            ]}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          分段步进格数 (steps)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={String(stepsCount)}
            onChange={(v) => setStepsCount(Number(v))}
            options={[
              { value: '5', label: '5 段' },
              { value: '8', label: '8 段' },
              { value: '12', label: '12 段' },
            ]}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          分块独立间隙 (chunkGap)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={chunkGap}
            onChange={(v: 'none' | 'sm' | 'md') => setChunkGap(v)}
            options={[
              { value: 'none', label: '贴合' },
              { value: 'sm', label: '标准' },
              { value: 'md', label: '宽距' },
            ]}
          />
        </div>
      </div>

      <FormaSwitch
        checked={striped}
        onChange={setStriped}
        label="斜纹动态流光 (striped)"
      />

      <FormaSwitch
        checked={indeterminate}
        onChange={setIndeterminate}
        label="不确定态持续加载 (indeterminate)"
      />

      <div className="border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
        <FormaButton
          size="sm"
          variant={autoPlay ? 'secondary' : 'outline'}
          className="w-full"
          leftIcon={autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          onClick={() => setAutoPlay((prev) => !prev)}
        >
          {autoPlay ? '暂停自动演进' : '开启进度自动演进'}
        </FormaButton>
      </div>
    </div>
  );

  return (
    <Shell item={item} code={code} filename="ProgressDemo.tsx" controls={controls}>
      <div className="w-full max-w-2xl space-y-6">
        {/* Linear + Buffer + Steps */}
        <FormaCard variant="outlined" padding="md">
          <div className="space-y-5">
            <FormaMultiProgress
              variant="line"
              label="标准线性进度条 (Line)"
              value={value}
              status={status}
              size={size}
              labelPosition={labelPos}
              striped={striped}
              indeterminate={indeterminate}
            />

            <FormaMultiProgress
              variant="buffer"
              label="双层预加载缓冲条 (Buffer)"
              value={value}
              bufferValue={Math.min(100, value + 20)}
              status={status}
              size={size}
              indeterminate={indeterminate}
            />

            <FormaMultiProgress
              variant="steps"
              label={`分段步进进度条 (${stepsCount} Steps)`}
              value={value}
              steps={stepsCount}
              chunkGap={chunkGap}
              status={status}
              size={size}
              striped={striped}
            />
          </div>
        </FormaCard>

        {/* Circle + Dashboard + Multi-Segment */}
        <FormaRow gutter={[16, 16]}>
          <FormaCol span={24} md={12}>
            <FormaCard variant="subtle" padding="md" className="h-full">
              <div className="flex h-full flex-wrap items-center justify-evenly gap-x-4 gap-y-4 py-1">
                <FormaMultiProgress
                  variant="circle"
                  label="环形 (Circle)"
                  sublabel="构建完成"
                  value={value}
                  status={status}
                  indeterminate={indeterminate}
                  diameter={96}
                  strokeWidth={8}
                />
                <FormaMultiProgress
                  variant="dashboard"
                  label="仪表盘 (Dashboard)"
                  sublabel="节点负载"
                  value={value}
                  status={status}
                  indeterminate={indeterminate}
                  diameter={96}
                  strokeWidth={8}
                />
              </div>
            </FormaCard>
          </FormaCol>

          <FormaCol span={24} md={12}>
            <FormaCard variant="outlined" padding="md" className="h-full">
              <div className="flex h-full flex-col justify-center">
                <FormaMultiProgress
                  variant="multi"
                  label="多段堆叠占比条 (Multi-Segment)"
                  segments={STORAGE_SEGMENTS}
                  chunkGap={chunkGap}
                  size={size}
                />
                <p className="mt-3 text-[11px] text-zinc-500 dark:text-zinc-400">
                  悬停下方图例或任意色段可高亮对应资源占比，适合存储、流量与构建耗时分析。
                </p>
              </div>
            </FormaCard>
          </FormaCol>
        </FormaRow>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                             InteractiveListDemo                            */
/* -------------------------------------------------------------------------- */

const INITIAL_LIST_ITEMS: InteractiveListItem[] = [
  {
    id: 'task-1',
    title: '重构 24 列响应式 Row / Col 栅格布局原语',
    subtitle: '支持 Gutter 双向间距、Offset 偏移、Order 排序与断点覆盖',
    category: '布局系统',
    meta: '10 分钟前',
    status: 'done',
    pinned: true,
    starred: true,
    progress: 100,
    details:
      '基于 React Context 与 CSS 变量实现零冗余嵌套的 24 列响应式栅格系统，支持固定宽度 flex 与弹性自适应混排。',
    tags: ['Grid', 'Responsive', 'CSSVars'],
  },
  {
    id: 'task-2',
    title: '实现多形态 Progress 进度指示器组件',
    subtitle: '覆盖线性、双层缓冲、分段步进、环形、仪表盘与多段堆叠',
    category: '反馈组件',
    meta: '26 分钟前',
    status: 'in_progress',
    starred: true,
    progress: 82,
    details:
      '通过纯 CSS conic-gradient 与合成层位移动画实现 60fps 环形/仪表盘与不确定态流光动效，完全不依赖手写 SVG 图标。',
    tags: ['Progress', 'ConicGradient', 'A11y'],
  },
  {
    id: 'task-3',
    title: '优化动态列表拖拽排序与批处理工具栏',
    subtitle: '集成 Motion Reorder 物理重排、平滑增删与行内折叠详情',
    category: '数据展示',
    meta: '1 小时前',
    status: 'in_progress',
    progress: 64,
    details:
      '通过独立拖拽把手隔离点击与拖拽手势，多选后自动平滑撑开顶部批量操作条，支持一键批量完成、置顶与删除。',
    tags: ['Reorder', 'AnimatePresence', 'Batch'],
  },
  {
    id: 'task-4',
    title: '校准全库悬浮滚动条边缘贴合度',
    subtitle: '收紧外侧偏移至 2px 并扩大内侧隐形触控热区',
    category: '交互体验',
    meta: '2 小时前',
    status: 'done',
    progress: 100,
    details:
      '保证长列表、下拉面板和左侧导航目录的滚动条既不占据任何容器宽度，又完全不遮挡右侧对齐标签。',
    tags: ['ScrollArea', 'ZeroFootprint'],
  },
  {
    id: 'task-5',
    title: '完善颜色与时间范围选择器无障碍属性',
    subtitle: '补充 ARIA slider 数值播报与键盘方向键微调',
    category: '无障碍',
    meta: '昨天 19:20',
    status: 'todo',
    progress: 35,
    details:
      '为 2D HSV 色盘、色相与透明度轨道补充完整的 aria-valuemin/max/now 与可读文本播报。',
    tags: ['WCAG AA', 'Keyboard'],
  },
];

export function InteractiveListDemo({
  item,
  Shell,
}: {
  item: FormDemoShellProps['item'];
  Shell: FormDemoShellComponent;
}) {
  const [listItems, setListItems] = useState<InteractiveListItem[]>(INITIAL_LIST_ITEMS);
  const [variant, setVariant] = useState<FormaListVariant>('bordered');
  const [density, setDensity] = useState<FormaListDensity>('default');
  const [reorderable, setReorderable] = useState(true);
  const [selectable, setSelectable] = useState(true);
  const [expandable, setExpandable] = useState(true);
  const [allowCreate, setAllowCreate] = useState(true);
  const [loading, setLoading] = useState(false);

  const code = `import { FormaInteractiveList } from '@/components/forma/interactive-list';

<FormaInteractiveList
  items={items}
  onChange={setItems}
  variant="${variant}"
  density="${density}"
  reorderable={${reorderable}}
  selectable={${selectable}}
  expandable={${expandable}}
  allowCreate={${allowCreate}}${loading ? '\n  loading' : ''}
/>`;

  const controls = (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          列表容器形态 (variant)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={variant}
            onChange={(v: FormaListVariant) => setVariant(v)}
            options={[
              { value: 'bordered', label: '边框组' },
              { value: 'divided', label: '分割线' },
              { value: 'detached', label: '独立卡片' },
            ]}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          行间距密度 (density)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={density}
            onChange={(v: FormaListDensity) => setDensity(v)}
            options={[
              { value: 'compact', label: '紧凑' },
              { value: 'default', label: '标准' },
              { value: 'spacious', label: '宽松' },
            ]}
          />
        </div>
      </div>

      <FormaSwitch
        checked={reorderable}
        onChange={setReorderable}
        label="拖拽排序 (reorderable)"
        description="按住左侧拖拽把手实时调整顺序"
      />

      <FormaSwitch
        checked={selectable}
        onChange={setSelectable}
        label="多选与批处理工具栏 (selectable)"
        description="勾选条目后平滑撑开批量操作栏"
      />

      <FormaSwitch
        checked={expandable}
        onChange={setExpandable}
        label="行内展开详情 (expandable)"
        description="点击标题或展开图标平滑展开子任务进度"
      />

      <FormaSwitch
        checked={allowCreate}
        onChange={setAllowCreate}
        label="显示快捷新增栏 (allowCreate)"
      />

      <FormaSwitch
        checked={loading}
        onChange={setLoading}
        label="异步加载锁定 (loading)"
        description="锁定拖拽、增删、筛选与批处理，防止异步同步时误操作"
      />

      <div className="border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
        <FormaButton
          size="sm"
          variant="outline"
          className="w-full"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={() => setListItems(INITIAL_LIST_ITEMS)}
        >
          重置示例列表数据
        </FormaButton>
      </div>
    </div>
  );

  return (
    <Shell item={item} code={code} filename="InteractiveListDemo.tsx" controls={controls}>
      <div className="w-full max-w-2xl">
        <div className="mb-3 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <Layers className="h-3.5 w-3.5 text-[var(--forma-accent)]" />
          <span>
            支持拖拽排序、动态增删、置顶/星标、行内详情折叠及多选批处理
          </span>
        </div>
        <FormaInteractiveList
          items={listItems}
          onChange={setListItems}
          variant={variant}
          density={density}
          reorderable={reorderable}
          selectable={selectable}
          expandable={expandable}
          allowCreate={allowCreate}
          loading={loading}
        />
      </div>
    </Shell>
  );
}
