'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Flame,
  Layers,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Tag,
  Zap,
} from 'lucide-react';
import {
  FormaChip,
  FormaTag,
  FormaTagGroup,
  type FormaTagColor,
  type FormaTagGroupItem,
  type FormaTagRadius,
  type FormaTagSize,
  type FormaTagVariant,
} from '@/components/forma/tags';
import { FormaButton, FormaSegmentedControl, FormaSwitch } from '@/components/forma/ui';
import { useFormaTheme } from '@/components/forma/theme-provider';
import type { ComponentCatalogItem } from './component-demos';

type PlaygroundShellProps = {
  item: ComponentCatalogItem;
  code: string;
  filename: string;
  controls?: React.ReactNode;
  children: React.ReactNode;
};

const SEMANTIC_TAGS: {
  id: string;
  label: string;
  color: FormaTagColor;
  icon: React.ReactNode;
}[] = [
  { id: 'default', label: '默认草稿', color: 'default', icon: <Tag className="h-3 w-3" /> },
  { id: 'accent', label: '设计令牌', color: 'accent', icon: <Sparkles className="h-3 w-3" /> },
  { id: 'emerald', label: '已通过审核', color: 'emerald', icon: <CheckCircle2 className="h-3 w-3" /> },
  { id: 'amber', label: '待灰度验证', color: 'amber', icon: <Zap className="h-3 w-3" /> },
  { id: 'rose', label: '阻断告警', color: 'rose', icon: <Flame className="h-3 w-3" /> },
  { id: 'violet', label: '实验特性', color: 'violet', icon: <Layers className="h-3 w-3" /> },
  { id: 'sky', label: '边缘节点', color: 'sky', icon: <Cpu className="h-3 w-3" /> },
];

const FILTER_CHIPS = [
  { id: 'design', label: '视觉规范', count: 14 },
  { id: 'motion', label: '物理动效', count: 9 },
  { id: 'a11y', label: '无障碍 WCAG', count: 11 },
  { id: 'tokens', label: 'CSS 令牌', count: 7 },
  { id: 'perf', label: '零延迟渲染', count: 6 },
];

const INITIAL_PEOPLE = [
  { id: 'p1', name: '林知夏', initials: '林', role: '设计系统' },
  { id: 'p2', name: '陈序言', initials: '陈', role: '架构师' },
  { id: 'p3', name: '周明远', initials: '周', role: '无障碍' },
  { id: 'p4', name: '沈清禾', initials: '沈', role: '动效设计' },
];

const INITIAL_GROUP_TAGS: FormaTagGroupItem[] = [
  { id: 't1', label: 'Next.js 15', color: 'accent' },
  { id: 't2', label: 'Tailwind v4', color: 'sky' },
  { id: 't3', label: 'Motion Spring', color: 'violet' },
  { id: 't4', label: 'TypeScript', color: 'default' },
  { id: 't5', label: 'WCAG AA', color: 'emerald' },
  { id: 't6', label: '暗黑模式', color: 'amber' },
  { id: 't7', label: '零占位滚动条', color: 'rose' },
];

export function TagChipDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: React.ComponentType<PlaygroundShellProps>;
}) {
  const { toast } = useFormaTheme();
  const [variant, setVariant] = useState<FormaTagVariant>('soft');
  const [size, setSize] = useState<FormaTagSize>('md');
  const [radius, setRadius] = useState<FormaTagRadius>('default');
  const [closable, setClosable] = useState(false);
  const [pulse, setPulse] = useState(true);
  const [loading, setLoading] = useState(false);

  const [visibleSemanticIds, setVisibleSemanticIds] = useState<string[]>(
    SEMANTIC_TAGS.map((t) => t.id)
  );
  const [selectedFilters, setSelectedFilters] = useState<string[]>(['design', 'motion']);
  const [people, setPeople] = useState(INITIAL_PEOPLE);
  const [groupTags, setGroupTags] = useState<FormaTagGroupItem[]>(INITIAL_GROUP_TAGS);

  const toggleFilter = (id: string) => {
    setSelectedFilters((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  };

  const code = `import { FormaTag, FormaChip, FormaTagGroup } from '@/components/forma/tags';

<FormaTag
  variant="${variant}"
  color="emerald"
  size="${size}"
  radius="${radius}"${closable ? '\n  closable' : ''}${variant === 'dot' && pulse ? '\n  pulse' : ''}${loading ? '\n  loading' : ''}
>
  已通过审核
</FormaTag>

<FormaChip
  selected={selected}
  count={14}
  onClick={() => toggle('design')}
>
  视觉规范
</FormaChip>

<FormaTagGroup
  items={tags}
  closable
  addable
  maxVisible={5}
  onAdd={handleAdd}
  onRemove={handleRemove}
/>`;

  const visibleSemanticTags = SEMANTIC_TAGS.filter((t) => visibleSemanticIds.includes(t.id));

  return (
    <Shell
      item={item}
      code={code}
      filename="TagChipDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              标签形态 (Tag variant)
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { value: 'soft', label: '柔底 Soft' },
                  { value: 'outline', label: '线框 Outline' },
                  { value: 'solid', label: '实色 Solid' },
                  { value: 'dot', label: '状态点 Dot' },
                ] as { value: FormaTagVariant; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setVariant(opt.value)}
                  className={`rounded-[var(--forma-radius-sm)] border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    variant === opt.value
                      ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              尺寸比例 (size)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={size}
                onChange={setSize}
                options={[
                  { value: 'sm', label: 'sm' },
                  { value: 'md', label: 'md' },
                  { value: 'lg', label: 'lg' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              圆角轮廓 (radius)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={radius}
                onChange={setRadius}
                options={[
                  { value: 'default', label: '跟随令牌' },
                  { value: 'full', label: '全圆胶囊' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <FormaSwitch
              checked={closable}
              onChange={setClosable}
              label="显示关闭按钮 (closable)"
            />
            <FormaSwitch
              checked={pulse}
              onChange={setPulse}
              disabled={variant !== 'dot'}
              label="状态点呼吸脉动 (pulse)"
              description="仅在 Dot 状态点模式下生效"
            />
            <FormaSwitch
              checked={loading}
              onChange={setLoading}
              label="异步加载锁定 (loading)"
            />
          </div>
        </div>
      }
    >
      <div className="w-full max-w-2xl space-y-7">
        {/* 1. Semantic Tags Matrix */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                FormaTag · 语义状态标签（7 色系 × 4 形态）
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                支持图标、实时状态点、可关闭操作及明暗双主题高对比度配色。
              </p>
            </div>
            {visibleSemanticTags.length < SEMANTIC_TAGS.length && (
              <FormaButton
                size="sm"
                variant="ghost"
                color="accent"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={() => setVisibleSemanticIds(SEMANTIC_TAGS.map((t) => t.id))}
              >
                恢复全部
              </FormaButton>
            )}
          </div>

          <div className="flex min-h-10 flex-wrap items-center gap-2 rounded-[var(--forma-radius)] border border-zinc-200/80 bg-white/85 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/85">
            {visibleSemanticTags.map((tag) => (
              <FormaTag
                key={tag.id}
                variant={variant}
                color={tag.color}
                size={size}
                radius={radius}
                icon={variant === 'dot' ? undefined : tag.icon}
                pulse={pulse && (tag.color === 'emerald' || tag.color === 'amber')}
                closable={closable}
                loading={loading}
                onClose={() => {
                  setVisibleSemanticIds((prev) => prev.filter((id) => id !== tag.id));
                  toast({ variant: 'info', title: `已关闭标签「${tag.label}」` });
                }}
              >
                {tag.label}
              </FormaTag>
            ))}
          </div>
        </div>

        {/* 2. Interactive Filter Chips */}
        <div className="space-y-3 border-t border-zinc-200/80 pt-6 dark:border-zinc-800">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              FormaChip · 交互式多选筛选芯片
            </p>
            <span className="font-mono text-[11px] tabular-nums text-zinc-400">
              已选 {selectedFilters.length} / {FILTER_CHIPS.length}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {FILTER_CHIPS.map((chip) => (
              <FormaChip
                key={chip.id}
                selected={selectedFilters.includes(chip.id)}
                count={chip.count}
                radius={radius}
                loading={loading}
                onClick={() => toggleFilter(chip.id)}
              >
                {chip.label}
              </FormaChip>
            ))}
            <FormaChip
              icon={<ShieldCheck className="h-3.5 w-3.5" />}
              disabled
              radius={radius}
            >
              只读锁定芯片
            </FormaChip>
          </div>
        </div>

        {/* 3. Avatar / Entity Chips */}
        <div className="space-y-3 border-t border-zinc-200/80 pt-6 dark:border-zinc-800">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              FormaChip · 成员与实体芯片（支持头像与移除）
            </p>
            {people.length < INITIAL_PEOPLE.length && (
              <FormaButton
                size="sm"
                variant="ghost"
                color="accent"
                onClick={() => setPeople(INITIAL_PEOPLE)}
              >
                还原成员
              </FormaButton>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {people.map((person) => (
              <FormaChip
                key={person.id}
                avatar={person.initials}
                count={person.role}
                removable
                loading={loading}
                onRemove={() => {
                  setPeople((prev) => prev.filter((p) => p.id !== person.id));
                  toast({ variant: 'info', title: `已移除评审人 ${person.name}` });
                }}
              >
                {person.name}
              </FormaChip>
            ))}
          </div>
        </div>

        {/* 4. Dynamic TagGroup (Addable + Collapsible + PopLayout) */}
        <div className="space-y-3 border-t border-zinc-200/80 pt-6 dark:border-zinc-800">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                FormaTagGroup · 动态增删与超长折叠标签组
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                超出 5 项自动折叠为 +N 触发器，支持行内即时新增并平滑撑开容器。
              </p>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-zinc-400">
              共 {groupTags.length} 项
            </span>
          </div>
          <div className="rounded-[var(--forma-radius)] border border-zinc-200/80 bg-white/85 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/85">
            <FormaTagGroup
              items={groupTags}
              variant={variant === 'solid' ? 'soft' : variant}
              size={size}
              radius={radius}
              closable
              addable
              maxVisible={5}
              loading={loading}
              onRemove={(id) => setGroupTags((prev) => prev.filter((t) => t.id !== id))}
              onAdd={(label) => {
                const palette: FormaTagColor[] = ['accent', 'emerald', 'sky', 'violet', 'amber'];
                const nextColor = palette[groupTags.length % palette.length];
                setGroupTags((prev) => [
                  ...prev,
                  { id: `custom-${Date.now()}`, label, color: nextColor },
                ]);
              }}
            />
          </div>
        </div>
      </div>
    </Shell>
  );
}
