'use client';

import React, { useState } from 'react';
import {
  FormaPagination,
  type FormaPaginationLayout,
  type FormaPaginationNavStyle,
  type FormaPaginationShape,
  type FormaPaginationSize,
  type FormaPaginationVariant,
} from '@/components/forma/pagination';
import {
  FormaCheckbox,
  FormaSegmentedControl,
  FormaSwitch,
} from '@/components/forma/ui';
import type { FormDemoShellComponent, FormDemoShellProps } from './form-demos';

export function PaginationDemo({
  item,
  Shell,
}: {
  item: FormDemoShellProps['item'];
  Shell: FormDemoShellComponent;
}) {
  // Interactive playground state
  const [page, setPage] = useState(4);
  const [pageSize, setPageSize] = useState(10);
  const total = 186;

  const [variant, setVariant] = useState<FormaPaginationVariant>('outline');
  const [shape, setShape] = useState<FormaPaginationShape>('rounded');
  const [layout, setLayout] = useState<FormaPaginationLayout>('split');
  const [size, setSize] = useState<FormaPaginationSize>('md');
  const [navStyle, setNavStyle] = useState<FormaPaginationNavStyle>('icon');

  const [showTotal, setShowTotal] = useState(true);
  const [showPager, setShowPager] = useState(true);
  const [showSizeChanger, setShowSizeChanger] = useState(true);
  const [showQuickJumper, setShowQuickJumper] = useState(false);
  const [showEdges, setShowEdges] = useState(false);
  const [simple, setSimple] = useState(false);
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);

  // Independent states for multi-style gallery showcases
  const [editorialPage, setEditorialPage] = useState(3);
  const [joinedPage, setJoinedPage] = useState(2);
  const [joinedSize, setJoinedSize] = useState(10);
  const [pillPage, setPillPage] = useState(5);
  const [stackedPage, setStackedPage] = useState(6);
  const [stackedSize, setStackedSize] = useState(20);
  const [simplePage, setSimplePage] = useState(2);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const startItem = (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, total);

  const code = `import { FormaPagination } from '@/components/forma/pagination';

<FormaPagination
  page={${safePage}}
  pageSize={${pageSize}}
  total={${total}}
  onPageChange={setPage}
  onPageSizeChange={(nextSize) => {
    setPageSize(nextSize);
    setPage(1);
  }}
  variant="${variant}"
  shape="${shape}"
  layout="${layout}"
  size="${size}"
  navStyle="${navStyle}"
  showTotal={${showTotal}}
  showPager={${showPager}}
  showSizeChanger={${showSizeChanger}}
  showQuickJumper={${showQuickJumper}}
  showEdges={${showEdges}}
  simple={${simple}}${loading ? '\n  loading' : ''}${disabled ? '\n  disabled' : ''}
/>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="PaginationDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              视觉样式 (variant)
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { value: 'outline', label: '描边' },
                  { value: 'solid', label: '柔底' },
                  { value: 'ghost', label: '极简' },
                  { value: 'joined', label: '连体' },
                  { value: 'underline', label: '下划线' },
                ] as const
              ).map((opt) => {
                const active = variant === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setVariant(opt.value)}
                    className={`h-7 rounded-[var(--forma-radius-sm)] border px-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              布局排布 (layout)
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { value: 'split', label: '两端' },
                  { value: 'center', label: '居中' },
                  { value: 'left', label: '居左' },
                  { value: 'right', label: '居右' },
                  { value: 'stacked', label: '双层' },
                ] as const
              ).map((opt) => {
                const active = layout === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setLayout(opt.value)}
                    className={`h-7 rounded-[var(--forma-radius-sm)] border px-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              圆角形态 (shape)
            </span>
            <FormaSegmentedControl
              size="sm"
              value={shape}
              onChange={setShape}
              options={[
                { value: 'rounded', label: '标准圆角' },
                { value: 'pill', label: '胶囊' },
                { value: 'square', label: '方角' },
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              尺寸规格 (size)
            </span>
            <FormaSegmentedControl
              size="sm"
              value={size}
              onChange={setSize}
              options={[
                { value: 'sm', label: '小 (sm)' },
                { value: 'md', label: '中 (md)' },
                { value: 'lg', label: '大 (lg)' },
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              翻页按钮样式 (navStyle)
            </span>
            <FormaSegmentedControl
              size="sm"
              value={navStyle}
              onChange={setNavStyle}
              options={[
                { value: 'icon', label: '纯图标箭头' },
                { value: 'text', label: '上一页 / 下一页' },
              ]}
            />
          </div>

          <div className="space-y-2 border-t border-zinc-200/80 pt-3 dark:border-zinc-800/80">
            <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              按需组合子控件
            </span>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2">
              <FormaCheckbox checked={showTotal} onChange={setShowTotal} label="总数统计" />
              <FormaCheckbox checked={showPager} onChange={setShowPager} label="页码切换" />
              <FormaCheckbox
                checked={showSizeChanger}
                onChange={setShowSizeChanger}
                label="每页条数"
              />
              <FormaCheckbox
                checked={showQuickJumper}
                onChange={setShowQuickJumper}
                label="快速跳页"
              />
              <FormaCheckbox checked={showEdges} onChange={setShowEdges} label="首尾页" />
              <FormaCheckbox checked={simple} onChange={setSimple} label="极简模式" />
            </div>
          </div>

          <div className="space-y-2.5 border-t border-zinc-200/80 pt-3 dark:border-zinc-800/80">
            <FormaSwitch
              checked={loading}
              onChange={setLoading}
              label="异步加载锁定 (loading)"
              description="锁定所有分页按钮与输入框，防止重复请求"
            />
            <FormaSwitch
              checked={disabled}
              onChange={setDisabled}
              label="禁用态 (disabled)"
            />
          </div>
        </div>
      }
    >
      <div className="w-full space-y-8">
        {/* Live Interactive Playground Stage */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              实时属性交互区
            </span>
            <span className="font-mono tabular-nums">
              第 {safePage} / {totalPages} 页 · 区间 {startItem}–{endItem} / {total}
            </span>
          </div>

          <div className="overflow-visible rounded-[var(--forma-radius)] border border-zinc-200/80 bg-white/90 px-4 py-5 dark:border-zinc-800 dark:bg-zinc-950/60">
            <FormaPagination
              page={safePage}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
              pageSizeOptions={[10, 20, 30, 50]}
              variant={variant}
              shape={shape}
              layout={layout}
              size={size}
              navStyle={navStyle}
              showTotal={showTotal}
              showPager={showPager}
              showSizeChanger={showSizeChanger}
              showQuickJumper={showQuickJumper}
              showEdges={showEdges}
              simple={simple}
              loading={loading}
              disabled={disabled}
            />
          </div>
        </div>

        {/* Curated Style & Layout Showcase Gallery */}
        <div className="space-y-6 border-t border-zinc-200/80 pt-6 dark:border-zinc-800/80">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              多风格与多场景预设组合
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              所有样例均可直接点击翻页，展示在不同业务容器中的视觉与排布形态。
            </p>
          </div>

          {/* Preset 1: Editorial Underline */}
          <div className="space-y-2.5 border-b border-zinc-200/70 pb-5 dark:border-zinc-800/70">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                阅读流 · 下划线动效分页
              </span>
              <span className="font-mono text-zinc-400">
                underline · text nav · center
              </span>
            </div>
            <FormaPagination
              page={editorialPage}
              pageSize={10}
              total={120}
              onPageChange={setEditorialPage}
              variant="underline"
              navStyle="text"
              layout="center"
              size="md"
              showTotal={false}
              showSizeChanger={false}
            />
          </div>

          {/* Preset 2: Joined Toolbar Group */}
          <div className="space-y-2.5 border-b border-zinc-200/70 pb-5 dark:border-zinc-800/70">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                企业后台 · 连体分段工具栏
              </span>
              <span className="font-mono text-zinc-400">
                joined · split · showEdges
              </span>
            </div>
            <FormaPagination
              page={joinedPage}
              pageSize={joinedSize}
              total={248}
              onPageChange={setJoinedPage}
              onPageSizeChange={(next) => {
                setJoinedSize(next);
                setJoinedPage(1);
              }}
              variant="joined"
              layout="split"
              size="sm"
              showEdges
              showTotal
              showSizeChanger
            />
          </div>

          {/* Preset 3: Solid Pill Gallery */}
          <div className="space-y-2.5 border-b border-zinc-200/70 pb-5 dark:border-zinc-800/70">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                作品集 / 商品流 · 柔底圆形胶囊
              </span>
              <span className="font-mono text-zinc-400">
                solid · pill · center
              </span>
            </div>
            <FormaPagination
              page={pillPage}
              pageSize={12}
              total={168}
              onPageChange={setPillPage}
              variant="solid"
              shape="pill"
              layout="center"
              size="md"
              showTotal={false}
              showSizeChanger={false}
            />
          </div>

          {/* Preset 4: Stacked Two-Tier */}
          <div className="space-y-2.5 border-b border-zinc-200/70 pb-5 dark:border-zinc-800/70">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                窄屏 / 独立搜索页 · 双层居中堆叠
              </span>
              <span className="font-mono text-zinc-400">
                outline · stacked · quickJumper
              </span>
            </div>
            <FormaPagination
              page={stackedPage}
              pageSize={stackedSize}
              total={420}
              onPageChange={setStackedPage}
              onPageSizeChange={(next) => {
                setStackedSize(next);
                setStackedPage(1);
              }}
              pageSizeOptions={[10, 20, 50]}
              variant="outline"
              layout="stacked"
              size="sm"
              showTotal
              showSizeChanger
              showQuickJumper
            />
          </div>

          {/* Preset 5: Minimal Ghost Simple */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                侧栏 / 抽屉列表 · 极简幽灵翻页器
              </span>
              <span className="font-mono text-zinc-400">
                ghost · simple · split
              </span>
            </div>
            <FormaPagination
              page={simplePage}
              pageSize={8}
              total={64}
              onPageChange={setSimplePage}
              variant="ghost"
              layout="split"
              size="sm"
              simple
              showTotal={(t, [s, e]) => (
                <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  显示第 {s}–{e} 项 · 总计 {t} 项
                </span>
              )}
              showSizeChanger={false}
            />
          </div>
        </div>
      </div>
    </Shell>
  );
}
