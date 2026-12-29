'use client';

import React, { useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  GitCommitHorizontal,
  Mail,
  MessageSquare,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  FormaAvatar,
  FormaButton,
  FormaInput,
  FormaSegmentedControl,
  FormaSlider,
  FormaSwitch,
} from '@/components/forma/ui';
import { useFormaTheme } from '@/components/forma/theme-provider';
import {
  FormaBadge,
  type FormaBadgeColor,
  type FormaBadgePlacement,
  FormaDivider,
  FormaEmptyState,
  FormaSkeletonLoader,
  FormaSparkline,
  FormaTimeline,
  type FormaTimelineItem,
  type FormaTreeIndentColor,
  type FormaTreeNode,
  FormaTreeView,
  FormaVirtualScroll,
  type SkeletonPreset,
} from '@/components/forma/vuetify-display';
import type { VuetifyDemoShellComponent } from './vuetify-input-overlay-demos';
import type { ComponentCatalogItem } from './component-demos';

/* -------------------------------------------------------------------------- */
/*                                 BadgeDemo                                  */
/* -------------------------------------------------------------------------- */

export function BadgeDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const [badgeCount, setBadgeCount] = useState(12);
  const [badgeDot, setBadgeDot] = useState(false);
  const [badgeColor, setBadgeColor] = useState<FormaBadgeColor>('rose');
  const [badgePlacement, setBadgePlacement] = useState<FormaBadgePlacement>('top-right');

  const code = `import { FormaBadge } from '@/components/forma/vuetify-display';

<FormaBadge
  content={${badgeCount}}
  dot={${badgeDot}}
  color="${badgeColor}"
  placement="${badgePlacement}"
>
  <FormaAvatar initials="林" size="lg" />
</FormaBadge>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="BadgeDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-2">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              未读计数 (content)
            </span>
            <div className="flex items-center gap-1.5">
              <FormaButton size="sm" variant="outline" onClick={() => setBadgeCount((c) => Math.max(0, c - 1))}>
                -1
              </FormaButton>
              <FormaButton size="sm" variant="outline" onClick={() => setBadgeCount((c) => c + 1)}>
                +1
              </FormaButton>
              <FormaButton size="sm" variant="outline" onClick={() => setBadgeCount(128)}>
                128 (99+)
              </FormaButton>
            </div>
            <FormaSwitch checked={badgeDot} onChange={setBadgeDot} label="仅显示状态红点 (dot)" />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">角标颜色</span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={badgeColor}
                onChange={setBadgeColor}
                options={[
                  { value: 'rose', label: '绯红' },
                  { value: 'accent', label: '主题' },
                  { value: 'emerald', label: '翠绿' },
                  { value: 'amber', label: '琥珀' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">角标方位</span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={badgePlacement}
                onChange={setBadgePlacement}
                options={[
                  { value: 'top-right', label: '右上' },
                  { value: 'top-left', label: '左上' },
                  { value: 'bottom-right', label: '右下' },
                  { value: 'bottom-left', label: '左下' },
                ]}
              />
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full max-w-xl">
        <div className="rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-6 space-y-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center gap-8">
            <FormaBadge
              content={badgeCount}
              dot={badgeDot}
              color={badgeColor}
              placement={badgePlacement}
            >
              <FormaAvatar alt="林知夏" initials="林" size="lg" />
            </FormaBadge>

            <FormaBadge
              content={badgeCount}
              dot={badgeDot}
              color={badgeColor}
              placement={badgePlacement}
            >
              <FormaButton size="sm" variant="outline" leftIcon={<Bell className="h-3.5 w-3.5" />}>
                消息中心
              </FormaButton>
            </FormaBadge>

            <FormaBadge content="NEW" color="accent" placement="top-right">
              <FormaButton size="sm" variant="secondary" leftIcon={<Mail className="h-3.5 w-3.5" />}>
                收件箱
              </FormaButton>
            </FormaBadge>

            <FormaBadge dot color="emerald" placement="bottom-right">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--forma-radius)] border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                <MessageSquare className="h-4 w-4" />
              </div>
            </FormaBadge>
          </div>
          <p className="border-t border-zinc-100 pt-4 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            当计数为 0 时自动收起，超过 99 自动格式化为 99+，支持四角精准定位与在线圆点模式。
          </p>
        </div>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                             SkeletonLoaderDemo                             */
/* -------------------------------------------------------------------------- */

export function SkeletonLoaderDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const [skeletonPreset, setSkeletonPreset] = useState<SkeletonPreset>('card');
  const [skeletonLoading, setSkeletonLoading] = useState(true);
  const [skeletonAnim, setSkeletonAnim] = useState<'shimmer' | 'pulse' | 'none'>('shimmer');

  const code = `import { FormaSkeletonLoader } from '@/components/forma/vuetify-display';

<FormaSkeletonLoader
  preset="${skeletonPreset}"
  loading={${skeletonLoading}}
  animation="${skeletonAnim}"
>
  <div>真实业务内容...</div>
</FormaSkeletonLoader>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="SkeletonLoaderDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              骨架屏预设模板 (preset)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(['card', 'article', 'list-item-avatar', 'table-row', 'profile', 'stats'] as SkeletonPreset[]).map(
                (p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setSkeletonPreset(p)}
                    className={`rounded-[var(--forma-radius-sm)] border px-2 py-1 font-mono text-[11px] cursor-pointer ${
                      skeletonPreset === p
                        ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                        : 'border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400'
                    }`}
                  >
                    {p}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">骨架动效</span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={skeletonAnim}
                onChange={setSkeletonAnim}
                options={[
                  { value: 'shimmer', label: '扫光' },
                  { value: 'pulse', label: '呼吸' },
                  { value: 'none', label: '静态' },
                ]}
              />
            </div>
          </div>

          <FormaSwitch
            checked={skeletonLoading}
            onChange={setSkeletonLoading}
            label="显示骨架加载态 (loading)"
            description="关闭后以 220ms 柔和淡入真实内容"
          />
        </div>
      }
    >
      <div className="w-full max-w-2xl space-y-3">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          当前预设：<span className="font-mono text-zinc-900 dark:text-zinc-100">{skeletonPreset}</span>
        </p>
        <FormaSkeletonLoader
          preset={skeletonPreset}
          loading={skeletonLoading}
          animation={skeletonAnim}
          repeat={skeletonPreset === 'list-item-avatar' || skeletonPreset === 'table-row' ? 3 : 1}
        >
          <div className="rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              真实业务数据已加载完成
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              当接口响应返回后，FormaSkeletonLoader 自动以平滑透明度过渡切换为真实内容，消除首屏布局闪跳。
            </p>
          </div>
        </FormaSkeletonLoader>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                                TreeViewDemo                                */
/* -------------------------------------------------------------------------- */

const PERMISSION_TREE: FormaTreeNode[] = [
  {
    id: 'workspace',
    label: '工作区与令牌治理',
    meta: '3 项',
    children: [
      { id: 'ws-read', label: '查看设计令牌与色板', meta: 'tokens:read' },
      { id: 'ws-edit', label: '编辑主题与密度配置', meta: 'tokens:write' },
      { id: 'ws-publish', label: '发布基线版本到生产', meta: 'tokens:publish' },
    ],
  },
  {
    id: 'members',
    label: '组织成员与角色审计',
    meta: '3 项',
    children: [
      { id: 'mem-invite', label: '邀请新协作者加入', meta: 'members:invite' },
      { id: 'mem-rbac', label: '调整角色权限矩阵', meta: 'members:rbac' },
      { id: 'mem-audit', label: '导出安全合规日志', meta: 'audit:export', disabled: true },
    ],
  },
  {
    id: 'remote-plugins',
    label: '远程插件仓库（点击异步懒加载）',
    meta: 'Lazy',
    hasLazyChildren: true,
  },
];

export function TreeViewDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>(['ws-read', 'ws-edit']);
  const [activeId, setActiveId] = useState<string | null>('ws-read');
  const [selectable, setSelectable] = useState(true);
  const [indentLines, setIndentLines] = useState(true);
  const [indentLinesColor, setIndentLinesColor] = useState<FormaTreeIndentColor>('accent');
  const [indentLinesOpacity, setIndentLinesOpacity] = useState(70);
  const [loading, setLoading] = useState(false);

  const handleLazyLoad = async (node: FormaTreeNode): Promise<FormaTreeNode[]> => {
    await new Promise((r) => window.setTimeout(r, 650));
    return [
      { id: `${node.id}-figma`, label: 'Figma Tokens Sync 插件', meta: 'v2.3.1' },
      { id: `${node.id}-storybook`, label: 'Storybook 自动文档桥接', meta: 'v1.9.0' },
      { id: `${node.id}-a11y`, label: 'WCAG AA 对比度巡检器', meta: 'v1.4.2' },
    ];
  };

  const code = `import { FormaTreeView } from '@/components/forma/vuetify-display';

<FormaTreeView
  nodes={PERMISSION_TREE}
  selectable={${selectable}}
  selectedIds={selectedIds}
  onSelectChange={setSelectedIds}
  indentLines={${indentLines}}${indentLines ? `\n  indentLinesColor="${indentLinesColor}"\n  indentLinesOpacity={${(indentLinesOpacity / 100).toFixed(2)}}` : ''}
  onLazyLoad={fetchChildNodes}
  defaultExpandedIds={['workspace']}
/>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="TreeViewDemo.tsx"
      controls={
        <div className="space-y-4">
          <FormaSwitch
            checked={selectable}
            onChange={setSelectable}
            label="启用三态父子联动勾选"
          />
          <FormaSwitch
            checked={indentLines}
            onChange={setIndentLines}
            label="层级缩进参考线 (indentLines)"
            description="清晰标识深层父子归属关系"
          />
          {indentLines && (
            <>
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  参考线颜色 (indentLinesColor)
                </span>
                <div>
                  <FormaSegmentedControl
                    size="sm"
                    value={indentLinesColor}
                    onChange={setIndentLinesColor}
                    options={[
                      { value: 'zinc', label: '中性' },
                      { value: 'accent', label: '主题' },
                      { value: 'emerald', label: '翠绿' },
                      { value: 'amber', label: '琥珀' },
                    ]}
                  />
                </div>
              </div>
              <FormaSlider
                label="参考线透明度"
                min={20}
                max={100}
                step={5}
                unit="%"
                value={indentLinesOpacity}
                onChange={setIndentLinesOpacity}
              />
            </>
          )}
          <FormaSwitch checked={loading} onChange={setLoading} label="加载锁定态" />
          <div className="border-t border-zinc-200 pt-3 text-xs text-zinc-500 dark:border-zinc-800">
            <p className="font-medium text-zinc-700 dark:text-zinc-300">
              已选权限节点 ({selectedIds.length})：
            </p>
            <p className="mt-1 font-mono text-[11px] break-all">
              {selectedIds.join(', ') || '未选择'}
            </p>
          </div>
        </div>
      }
    >
      <div className="w-full max-w-xl">
        <FormaTreeView
          nodes={PERMISSION_TREE}
          selectable={selectable}
          selectedIds={selectedIds}
          onSelectChange={setSelectedIds}
          activeId={activeId}
          onActivate={(node) => setActiveId(node.id)}
          defaultExpandedIds={['workspace', 'members']}
          indentLines={indentLines}
          indentLinesColor={indentLinesColor}
          indentLinesOpacity={indentLinesOpacity / 100}
          onLazyLoad={handleLazyLoad}
          loading={loading}
        />
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                                TimelineDemo                                */
/* -------------------------------------------------------------------------- */

const RELEASE_TIMELINE: FormaTimelineItem[] = [
  {
    id: 't1',
    time: '今天 14:20',
    title: 'Forma UI v2.5 生产基线发布完成',
    description: '新增全局三档视觉密度、局部默认注入容器与命令式二次确认框。',
    tone: 'success',
    icon: <Rocket className="h-3.5 w-3.5" />,
  },
  {
    id: 't2',
    time: '今天 11:05',
    title: 'WCAG AA 对比度与无障碍自动化巡检通过',
    description: '全部交互组件在浅色与暗黑模式下均满足 4.5:1 正文对比度。',
    tone: 'accent',
    icon: <ShieldCheck className="h-3.5 w-3.5" />,
  },
  {
    id: 't3',
    time: '昨天 19:40',
    title: '滑块弹簧阻尼与列表固定列重构合入主干',
    description: '采用 MotionValue 物理弹簧驱动，消除切轨瞬时填满闪烁。',
    tone: 'default',
    icon: <GitCommitHorizontal className="h-3.5 w-3.5" />,
  },
  {
    id: 't4',
    time: '3 天前',
    title: '表单豁免字段策略评审通过',
    description: '支持按业务场景豁免任意表单项校验并在提交载荷中清晰标注。',
    tone: 'warning',
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
];

export function TimelineDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const [align, setAlign] = useState<'left' | 'alternate' | 'compact'>('alternate');
  const [alertNodeSide, setAlertNodeSide] = useState<'auto' | 'start' | 'end'>('auto');
  const [loading, setLoading] = useState(false);

  const items = useMemo<FormaTimelineItem[]>(
    () =>
      RELEASE_TIMELINE.map((node) =>
        node.id === 't4' && alertNodeSide !== 'auto'
          ? { ...node, side: alertNodeSide }
          : node
      ),
    [alertNodeSide]
  );

  const code = `import { FormaTimeline } from '@/components/forma/vuetify-display';

// 交替模式下，任意节点可通过 side: 'start' | 'end' 单独覆盖所在侧
<FormaTimeline
  items={${alertNodeSide === 'auto' ? 'RELEASE_TIMELINE' : `RELEASE_TIMELINE.map((n) => n.id === 't4' ? { ...n, side: '${alertNodeSide}' } : n)`}}
  align="${align}"${loading ? '\n  loading' : ''}
/>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="TimelineDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              排布方式 (align)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={align}
                onChange={setAlign}
                options={[
                  { value: 'left', label: '标准左轴' },
                  { value: 'alternate', label: '左右交替' },
                  { value: 'compact', label: '紧凑列表' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                单节点定向归侧 (item.side)
              </span>
              {align !== 'alternate' && (
                <span className="text-[11px] text-zinc-400">交替模式生效</span>
              )}
            </div>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={alertNodeSide}
                onChange={(next) => {
                  setAlertNodeSide(next);
                  if (next !== 'auto' && align !== 'alternate') setAlign('alternate');
                }}
                options={[
                  { value: 'auto', label: '自动交替' },
                  { value: 'start', label: '固定左侧' },
                  { value: 'end', label: '固定右侧' },
                ]}
              />
            </div>
          </div>

          <FormaSwitch checked={loading} onChange={setLoading} label="加载骨架态 (loading)" />
        </div>
      }
    >
      <div className="w-full max-w-2xl">
        <div className="rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <FormaTimeline items={items} align={align} loading={loading} />
        </div>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                               EmptyStateDemo                               */
/* -------------------------------------------------------------------------- */

export function EmptyStateDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const { toast } = useFormaTheme();
  const [emptyTone, setEmptyTone] = useState<'default' | 'search' | 'error' | 'locked'>('search');

  const code = `import { FormaEmptyState } from '@/components/forma/vuetify-display';

<FormaEmptyState
  tone="${emptyTone}"
  title="未找到匹配的发布记录"
  description="可尝试放宽筛选条件，或创建一条新的版本发布单。"
  primaryAction={{ label: '重置筛选', onClick: () => {} }}
  secondaryAction={{ label: '查看帮助文档', onClick: () => {} }}
/>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="EmptyStateDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              业务语义场景 (tone)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={emptyTone}
                onChange={setEmptyTone}
                options={[
                  { value: 'default', label: '空列表' },
                  { value: 'search', label: '无结果' },
                  { value: 'error', label: '异常' },
                  { value: 'locked', label: '无权限' },
                ]}
              />
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full max-w-xl">
        <FormaEmptyState
          tone={emptyTone}
          title={
            emptyTone === 'error'
              ? '无法连接到令牌同步服务'
              : emptyTone === 'locked'
                ? '当前角色暂无查看审计记录的权限'
                : emptyTone === 'search'
                  ? '未检索到符合条件的组件记录'
                  : '当前工作区还没有发布计划'
          }
          description={
            emptyTone === 'error'
              ? '上游节点响应超时，请稍后重试或检查本地网络代理配置。'
              : emptyTone === 'locked'
                ? '请联系工作区管理员为你授予 audit:read 权限后再访问。'
                : emptyTone === 'search'
                  ? '建议清空关键词或切换其他分类过滤条件重新尝试。'
                  : '创建首个版本计划后，构建流水线与评审清单将自动聚合至此。'
          }
          primaryAction={{
            label:
              emptyTone === 'error'
                ? '重新请求'
                : emptyTone === 'locked'
                  ? '申请访问权限'
                  : emptyTone === 'search'
                    ? '清空筛选条件'
                    : '新建发布计划',
            onClick: () => toast({ variant: 'info', title: '已触发空状态主操作' }),
          }}
          secondaryAction={{
            label: '查看帮助文档',
            onClick: () => toast({ variant: 'info', title: '已打开空状态使用指南' }),
          }}
        />
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                                DividerDemo                                 */
/* -------------------------------------------------------------------------- */

export function DividerDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const [variant, setVariant] = useState<'solid' | 'dashed' | 'dotted'>('solid');
  const [labelAlign, setLabelAlign] = useState<'left' | 'center' | 'right'>('center');

  const code = `import { FormaDivider } from '@/components/forma/vuetify-display';

<FormaDivider label="分段标题" variant="${variant}" labelAlign="${labelAlign}" />

<div className="flex items-center gap-4">
  <span>概览</span>
  <FormaDivider orientation="vertical" variant="${variant}" className="h-4" />
  <span>配置</span>
</div>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="DividerDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              线条样式 (variant)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={variant}
                onChange={setVariant}
                options={[
                  { value: 'solid', label: '实线' },
                  { value: 'dashed', label: '虚线' },
                  { value: 'dotted', label: '点线' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              文案对齐 (labelAlign)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={labelAlign}
                onChange={setLabelAlign}
                options={[
                  { value: 'left', label: '居左' },
                  { value: 'center', label: '居中' },
                  { value: 'right', label: '居右' },
                ]}
              />
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full max-w-xl rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-6 space-y-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="space-y-3">
          <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            FormaDivider 用于建立克制的 1px 区块层级与行内垂直分隔，适配浅色与暗黑模式细线色阶。
          </p>
          <FormaDivider variant={variant} />
          <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            支持内嵌分段文案标签与左/中/右三种对齐策略，适合长表单分节与弹窗分组。
          </p>
          <FormaDivider label="高级配置区域" variant={variant} labelAlign={labelAlign} />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-xs text-zinc-600 dark:text-zinc-300">
          <span>版本基线 v2.5</span>
          <FormaDivider orientation="vertical" variant={variant} className="h-4" />
          <span>令牌覆盖率 100%</span>
          <FormaDivider orientation="vertical" variant={variant} className="h-4" />
          <span>WCAG AA 合规</span>
        </div>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                             VirtualScrollDemo                              */
/* -------------------------------------------------------------------------- */

interface VirtualLogRow {
  id: number;
  service: string;
  region: string;
  latencyMs: number;
  status: '200 OK' | '201 Created' | '304 Cached';
}

const SERVICES = ['edge-gateway', 'tokens-cdn', 'auth-sso', 'search-idx', 'audit-worker'];
const REGIONS = ['cn-shanghai', 'cn-beijing', 'ap-tokyo', 'us-west', 'eu-frankfurt'];

export function VirtualScrollDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const [rowCount, setRowCount] = useState(10000);
  const [jumpTarget, setJumpTarget] = useState<number | null>(null);
  const [filterText, setFilterText] = useState('');
  const [loading, setLoading] = useState(false);

  const allRows = useMemo<VirtualLogRow[]>(
    () =>
      Array.from({ length: rowCount }, (_, i) => ({
        id: i + 1,
        service: SERVICES[i % SERVICES.length],
        region: REGIONS[(i * 3) % REGIONS.length],
        latencyMs: 8 + ((i * 17) % 64),
        status: i % 9 === 0 ? '304 Cached' : i % 5 === 0 ? '201 Created' : '200 OK',
      })),
    [rowCount]
  );

  const visibleRows = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return allRows;
    return allRows.filter(
      (r) =>
        r.service.includes(q) ||
        r.region.includes(q) ||
        String(r.id).includes(q)
    );
  }, [allRows, filterText]);

  const code = `import { FormaVirtualScroll } from '@/components/forma/vuetify-display';

<FormaVirtualScroll
  items={rows} // ${rowCount.toLocaleString()} 条数据仅挂载可见窗口 DOM
  itemHeight={44}
  height={320}
  scrollToIndex={jumpTarget}${loading ? '\n  loading' : ''}
  renderItem={(row) => <RowView row={row} />}
/>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="VirtualScrollDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              虚拟列表数据规模
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={String(rowCount)}
                onChange={(v) => setRowCount(Number(v))}
                options={[
                  { value: '1000', label: '1,000' },
                  { value: '10000', label: '10,000' },
                  { value: '50000', label: '50,000' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              程序化滚动跳转
            </span>
            <div className="flex flex-wrap gap-1.5">
              <FormaButton size="sm" variant="outline" onClick={() => setJumpTarget(0)}>
                跳至首行
              </FormaButton>
              <FormaButton
                size="sm"
                variant="outline"
                onClick={() => setJumpTarget(Math.floor(visibleRows.length / 2))}
              >
                跳至中段
              </FormaButton>
              <FormaButton
                size="sm"
                variant="outline"
                onClick={() => setJumpTarget(Math.max(0, visibleRows.length - 1))}
              >
                跳至末尾
              </FormaButton>
            </div>
          </div>

          <div className="border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
            <FormaSwitch checked={loading} onChange={setLoading} label="加载锁定态 (loading)" />
          </div>
        </div>
      }
    >
      <div className="w-full max-w-2xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="w-full sm:max-w-xs">
            <FormaInput
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="实时过滤万级节点记录..."
              leftIcon={<Search className="h-3.5 w-3.5" />}
              clearable
              onClear={() => setFilterText('')}
            />
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-zinc-500">
            <Sparkles className="h-3.5 w-3.5 text-[var(--forma-accent)]" />
            共 {visibleRows.length.toLocaleString()} 行 · 仅渲染 ~18 个真实 DOM 节点
          </span>
        </div>

        <FormaVirtualScroll
          items={visibleRows}
          itemHeight={44}
          height={320}
          scrollToIndex={jumpTarget}
          loading={loading}
          renderItem={(row) => (
            <div className="flex h-full items-center justify-between gap-3 border-b border-zinc-100 px-4 text-xs hover:bg-zinc-50 dark:border-zinc-800/80 dark:hover:bg-zinc-800/60">
              <div className="flex min-w-0 items-center gap-3">
                <span className="w-16 shrink-0 font-mono tabular-nums text-zinc-400">
                  #{String(row.id).padStart(5, '0')}
                </span>
                <span className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                  {row.service}
                </span>
                <span className="hidden sm:inline font-mono text-[11px] text-zinc-500">
                  {row.region}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-3 font-mono tabular-nums">
                <span className="text-emerald-600 dark:text-emerald-400">{row.status}</span>
                <span className="w-12 text-right text-zinc-600 dark:text-zinc-300">
                  {row.latencyMs}ms
                </span>
              </div>
            </div>
          )}
        />
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                               SparklineDemo                                */
/* -------------------------------------------------------------------------- */

export function SparklineDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const [sparkVariant, setSparkVariant] = useState<'area' | 'line' | 'bar'>('area');
  const [smoothCurve, setSmoothCurve] = useState(true);
  const [interactive, setInteractive] = useState(true);

  const code = `import { FormaSparkline } from '@/components/forma/vuetify-display';

<FormaSparkline
  data={[32, 29, 34, 27, 25, 28, 22, 24, 21, 26, 23, 24.8]}
  variant="${sparkVariant}"
  smooth={${smoothCurve}}
  interactive={${interactive}}
  width={160}
  height={52}
  unit="ms"
/>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="SparklineDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              图表形态 (variant)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={sparkVariant}
                onChange={setSparkVariant}
                options={[
                  { value: 'area', label: '面积' },
                  { value: 'line', label: '折线' },
                  { value: 'bar', label: '柱状' },
                ]}
              />
            </div>
          </div>

          <FormaSwitch
            checked={smoothCurve}
            onChange={setSmoothCurve}
            label="贝塞尔平滑曲线 (smooth)"
          />
          <FormaSwitch
            checked={interactive}
            onChange={setInteractive}
            label="悬停数值探针 (interactive)"
          />
        </div>
      }
    >
      <div className="w-full max-w-2xl grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-4 rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <p className="text-xs text-zinc-500">边缘节点 P95 响应趋势</p>
            <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
              24.8 ms
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400">
              悬停右侧微图查看逐小时明细
            </p>
          </div>
          <FormaSparkline
            data={[32, 29, 34, 27, 25, 28, 22, 24, 21, 26, 23, 24.8]}
            variant={sparkVariant}
            smooth={smoothCurve}
            interactive={interactive}
            width={140}
            height={48}
            unit="ms"
          />
        </div>

        <div className="flex items-center justify-between gap-4 rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <p className="text-xs text-zinc-500">组件包日均下载量</p>
            <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
              18,420
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-500">近 12 日持续增长</p>
          </div>
          <FormaSparkline
            data={[8200, 9100, 8800, 10500, 11400, 12900, 12400, 14100, 15800, 16200, 17500, 18420]}
            variant={sparkVariant}
            smooth={smoothCurve}
            interactive={interactive}
            color="#0D9488"
            width={140}
            height={48}
          />
        </div>

        <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4 rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <p className="text-xs text-zinc-500">全局请求吞吐量（近 24 周期）</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
              142.6k req/min
            </p>
          </div>
          <FormaSparkline
            data={[92, 98, 105, 101, 112, 120, 118, 126, 134, 129, 138, 146, 141, 150, 144, 142.6]}
            variant={sparkVariant}
            smooth={smoothCurve}
            interactive={interactive}
            color="#D97706"
            width={280}
            height={60}
            unit="k"
          />
        </div>
      </div>
    </Shell>
  );
}
