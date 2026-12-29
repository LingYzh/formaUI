'use client';

import React, { useState } from 'react';
import {
  Bell,
  Copy,
  Download,
  Edit3,
  FilePlus2,
  FolderPlus,
  Mail,
  MoreHorizontal,
  Share2,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  FormaButton,
  FormaInput,
  FormaSegmentedControl,
  FormaSwitch,
  FormaTextarea,
} from '@/components/forma/ui';
import {
  DENSITY_PRESETS,
  type DensityKey,
  FormaDefaultsProvider,
  type FormaFieldVariant,
  useFormaConfirm,
  useFormaTheme,
} from '@/components/forma/theme-provider';
import {
  type AutocompleteOption,
  FormaAutocomplete,
  FormaCombobox,
  FormaFileUpload,
  FormaRangeSlider,
  FormaRating,
  type FormaRatingIcon,
  type FormaUploadFile,
} from '@/components/forma/vuetify-inputs';
import {
  FormaBottomSheet,
  FormaContextMenu,
  FormaMenu,
  type FormaMenuEntry,
  FormaSpeedDial,
} from '@/components/forma/vuetify-overlays';
import type { ComponentCatalogItem } from './component-demos';

export interface VuetifyDemoShellProps {
  item: ComponentCatalogItem;
  code: string;
  filename: string;
  controls?: React.ReactNode;
  children: React.ReactNode;
}

export type VuetifyDemoShellComponent = React.ComponentType<VuetifyDemoShellProps>;

/* -------------------------------------------------------------------------- */
/*                             DefaultsDensityDemo                            */
/* -------------------------------------------------------------------------- */

export function DefaultsDensityDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const { density, setDensity, toast } = useFormaTheme();
  const [localDensity, setLocalDensity] = useState<DensityKey>('compact');
  const [localVariant, setLocalVariant] = useState<FormaFieldVariant>('filled');
  const [localReadOnly, setLocalReadOnly] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);

  const [name, setName] = useState('Forma Core System');
  const [email, setEmail] = useState('design-ops@forma.ui');
  const [note, setNote] = useState('所有子控件自动继承局部 DefaultsProvider 配置，无需逐一传参。');

  const code = `import { FormaDefaultsProvider } from '@/components/forma/theme-provider';
import { FormaInput, FormaTextarea, FormaButton } from '@/components/forma/ui';

<FormaDefaultsProvider
  density="${localDensity}"
  variant="${localVariant}"${localReadOnly ? '\n  readOnly' : ''}${localLoading ? '\n  loading' : ''}
>
  <FormaInput label="项目名称" value={name} onChange={...} />
  <FormaInput label="通知邮箱" value={email} onChange={...} />
  <FormaTextarea label="说明" value={note} onChange={...} />
  <FormaButton>批量应用配置</FormaButton>
</FormaDefaultsProvider>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="DefaultsDensityDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              全局界面密度 (Global Density)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={density}
                onChange={setDensity}
                options={[
                  { value: 'compact', label: '紧凑' },
                  { value: 'comfortable', label: '适中' },
                  { value: 'default', label: '标准' },
                ]}
              />
            </div>
            <p className="text-[11px] text-zinc-500">
              当前全局：{DENSITY_PRESETS[density].label} · 控件高 {DENSITY_PRESETS[density].controlH}
            </p>
          </div>

          <div className="space-y-3 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                局部注入密度 (DefaultsProvider)
              </span>
              <div>
                <FormaSegmentedControl
                  size="sm"
                  value={localDensity}
                  onChange={setLocalDensity}
                  options={[
                    { value: 'compact', label: '紧凑' },
                    { value: 'comfortable', label: '适中' },
                    { value: 'default', label: '标准' },
                  ]}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                局部输入框外观 (variant)
              </span>
              <div>
                <FormaSegmentedControl
                  size="sm"
                  value={localVariant}
                  onChange={setLocalVariant}
                  options={[
                    { value: 'outlined', label: '描边' },
                    { value: 'filled', label: '柔底' },
                    { value: 'underlined', label: '下划线' },
                  ]}
                />
              </div>
            </div>

            <FormaSwitch
              checked={localReadOnly}
              onChange={setLocalReadOnly}
              label="局部注入只读 (readOnly)"
              description="仅影响容器内子控件，允许选中复制但禁止编辑"
            />
            <FormaSwitch
              checked={localLoading}
              onChange={setLocalLoading}
              label="局部注入加载锁定 (loading)"
              description="一键冻结局部区域内所有输入框与按钮"
            />
          </div>
        </div>
      }
    >
      <div className="w-full max-w-2xl space-y-5">
        <div className="rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-200/75 pb-3 dark:border-zinc-800">
            <div>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                局部默认属性作用域 (FormaDefaultsProvider)
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">
                density={localDensity} · variant={localVariant}
                {localReadOnly ? ' · readOnly' : ''}
                {localLoading ? ' · loading' : ''}
              </p>
            </div>
          </div>

          <FormaDefaultsProvider
            density={localDensity}
            variant={localVariant}
            readOnly={localReadOnly}
            loading={localLoading}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormaInput
                label="空间标识"
                value={name}
                onChange={(e) => setName(e.target.value)}
                clearable
                onClear={() => setName('')}
              />
              <FormaInput
                label="告警通知邮箱"
                leftIcon={<Mail className="h-3.5 w-3.5" />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <FormaTextarea
              label="作用域说明"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              autoSize={{ minRows: 2, maxRows: 5 }}
            />
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <FormaButton
                onClick={() =>
                  toast({
                    variant: 'success',
                    title: '局部作用域表单已保存',
                    description: `密度：${DENSITY_PRESETS[localDensity].label} · 外观：${localVariant}`,
                  })
                }
              >
                保存配置
              </FormaButton>
              <FormaButton variant="outline">预览差异</FormaButton>
              <FormaButton variant="ghost">取消</FormaButton>
            </div>
          </FormaDefaultsProvider>
        </div>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                               FileUploadDemo                               */
/* -------------------------------------------------------------------------- */

const INITIAL_FILES: FormaUploadFile[] = [
  {
    id: 'seed-1',
    name: 'forma-tokens-v4.json',
    size: 48_210,
    type: 'application/json',
    status: 'done',
    progress: 100,
  },
  {
    id: 'seed-2',
    name: 'forma-enterprise-design-guidelines-2026-final.pdf',
    size: 1_840_000,
    type: 'application/pdf',
    status: 'error',
    progress: 64,
    errorMessage: '网络波动导致传输中断，可点击右侧重试',
  },
];

export function FileUploadDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const [files, setFiles] = useState<FormaUploadFile[]>(INITIAL_FILES);
  const [variant, setVariant] = useState<'dropzone' | 'input'>('dropzone');
  const [truncateLength, setTruncateLength] = useState<number>(28);
  const [strictTypeFilter, setStrictTypeFilter] = useState(false);
  const [loading, setLoading] = useState(false);

  const injectMockUpload = () => {
    const id = `mock-${Date.now()}`;
    const newFile: FormaUploadFile = {
      id,
      name: `forma-release-bundle-artifacts-v3.${Math.floor(10 + Math.random() * 89)}.json`,
      size: Math.round(120_000 + Math.random() * 2_400_000),
      type: 'application/json',
      status: 'uploading',
      progress: 18,
    };
    setFiles((prev) => [...prev.slice(0, 5), newFile]);
    let p = 18;
    const timer = window.setInterval(() => {
      p = Math.min(100, p + 22);
      setFiles((prev) =>
        prev.map((f) =>
          f.id === id ? { ...f, progress: p, status: p >= 100 ? 'done' : 'uploading' } : f
        )
      );
      if (p >= 100) window.clearInterval(timer);
    }, 240);
  };

  const code = `import { FormaFileUpload } from '@/components/forma/vuetify-inputs';

<FormaFileUpload
  label="设计资产与文档附件"
  variant="${variant}"
  files={files}
  onChange={setFiles}
  maxFiles={6}
  maxSizeMB={10}${truncateLength > 0 ? `\n  truncateLength={${truncateLength}}` : ''}${strictTypeFilter ? `\n  filterByType={['image/*', '.pdf', '.json']}` : ''}${loading ? '\n  loading' : ''}
/>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="FileUploadDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              交互形态 (variant)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={variant}
                onChange={setVariant}
                options={[
                  { value: 'dropzone', label: '拖拽区' },
                  { value: 'input', label: '紧凑输入框' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              长文件名中间省略 (truncateLength)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={String(truncateLength)}
                onChange={(v) => setTruncateLength(Number(v))}
                options={[
                  { value: '0', label: '不截断' },
                  { value: '20', label: '20' },
                  { value: '28', label: '28' },
                  { value: '40', label: '40' },
                ]}
              />
            </div>
          </div>

          <FormaSwitch
            checked={strictTypeFilter}
            onChange={setStrictTypeFilter}
            label="按类型拦截过滤 (filterByType)"
            description="开启后仅允许 image/*、.pdf 与 .json 文件"
          />

          <FormaSwitch
            checked={loading}
            onChange={setLoading}
            label="加载锁定态 (loading)"
            description="提交表单期间禁止继续拖入、重试或删除文件"
          />

          <div className="space-y-2 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
            <FormaButton
              size="sm"
              variant="outline"
              className="w-full"
              leftIcon={<Upload className="h-3.5 w-3.5" />}
              onClick={injectMockUpload}
              disabled={loading}
            >
              模拟添加上传中文件
            </FormaButton>
            <FormaButton
              size="sm"
              variant="ghost"
              className="w-full"
              onClick={() => setFiles(INITIAL_FILES)}
              disabled={loading}
            >
              恢复示例队列
            </FormaButton>
          </div>
        </div>
      }
    >
      <div className="w-full max-w-xl">
        <FormaFileUpload
          label="发布附件与设计规范上传"
          variant={variant}
          files={files}
          onChange={setFiles}
          maxFiles={6}
          maxSizeMB={10}
          truncateLength={truncateLength > 0 ? truncateLength : undefined}
          filterByType={strictTypeFilter ? ['image/*', '.pdf', '.json'] : undefined}
          loading={loading}
          helperText="支持长文件名保留扩展名智能截断、类型白名单拦截、缩略图预览与失败项一键重试。"
        />
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                               RangeSliderDemo                              */
/* -------------------------------------------------------------------------- */

export function RangeSliderDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const [priceRange, setPriceRange] = useState<[number, number]>([20, 75]);
  const [cpuRange, setCpuRange] = useState<[number, number]>([25, 80]);
  const [sliderVariant, setSliderVariant] = useState<'default' | 'switch'>('default');
  const [showTicks, setShowTicks] = useState(true);
  const [minGap, setMinGap] = useState(10);
  const [loading, setLoading] = useState(false);

  const code = `import { FormaRangeSlider } from '@/components/forma/vuetify-inputs';

<FormaRangeSlider
  label="月度算力预算区间"
  value={[${priceRange[0]}, ${priceRange[1]}]}
  onChange={setPriceRange}
  min={0}
  max={100}
  step={5}
  minGap={${minGap}}
  variant="${sliderVariant}"
  showTicks={${showTicks}}${loading ? '\n  loading' : ''}
  unit="k"
/>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="RangeSliderDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              轨道风格 (variant)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={sliderVariant}
                onChange={setSliderVariant}
                options={[
                  { value: 'default', label: '标准细轨' },
                  { value: 'switch', label: 'Switch 胶囊轨' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              最小区间跨度 (minGap)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={String(minGap)}
                onChange={(v) => setMinGap(Number(v))}
                options={[
                  { value: '5', label: '5k' },
                  { value: '10', label: '10k' },
                  { value: '20', label: '20k' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
            <FormaSwitch
              checked={showTicks}
              onChange={setShowTicks}
              label="显示步进刻度点 (showTicks)"
            />
            <FormaSwitch
              checked={loading}
              onChange={setLoading}
              label="加载锁定态 (loading)"
            />
          </div>
        </div>
      }
    >
      <div className="w-full max-w-xl space-y-6">
        <div className="rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <FormaRangeSlider
            label="月度预算筛选区间（受右侧调试器控制）"
            value={priceRange}
            onChange={setPriceRange}
            min={0}
            max={100}
            step={5}
            minGap={minGap}
            unit="k"
            variant={sliderVariant}
            showTicks={showTicks}
            loading={loading}
          />
        </div>

        <div className="rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <FormaRangeSlider
            label="弹性扩容水位区间（Switch 胶囊轨预设）"
            value={cpuRange}
            onChange={setCpuRange}
            min={0}
            max={100}
            step={5}
            minGap={15}
            unit="%"
            variant="switch"
            showTicks
            loading={loading}
          />
        </div>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 RatingDemo                                 */
/* -------------------------------------------------------------------------- */

export function RatingDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const [rating, setRating] = useState(4.5);
  const [halfIncrements, setHalfIncrements] = useState(true);
  const [icon, setIcon] = useState<FormaRatingIcon>('star');
  const [color, setColor] = useState<'amber' | 'rose' | 'accent' | 'emerald'>('amber');
  const [readOnly, setReadOnly] = useState(false);
  const [loading, setLoading] = useState(false);

  const code = `import { FormaRating } from '@/components/forma/vuetify-inputs';

<FormaRating
  label="组件交互质感评分"
  value={${rating}}
  onChange={setRating}
  halfIncrements={${halfIncrements}}
  icon="${icon}"
  color="${color}"${readOnly ? '\n  readOnly' : ''}${loading ? '\n  loading' : ''}
  itemLabels={['亟待改进', '有待打磨', '体验合格', '表现优秀', '标杆级质感']}
/>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="RatingDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              评分图标 (icon)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={icon}
                onChange={setIcon}
                options={[
                  { value: 'star', label: '星标' },
                  { value: 'heart', label: '红心' },
                  { value: 'flame', label: '热度' },
                  { value: 'thumb', label: '点赞' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              评分色系 (color)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={color}
                onChange={setColor}
                options={[
                  { value: 'amber', label: '琥珀' },
                  { value: 'rose', label: '绯红' },
                  { value: 'accent', label: '主题' },
                  { value: 'emerald', label: '翠绿' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
            <FormaSwitch
              checked={halfIncrements}
              onChange={setHalfIncrements}
              label="支持 0.5 半星精度"
            />
            <FormaSwitch checked={readOnly} onChange={setReadOnly} label="只读展示态 (readOnly)" />
            <FormaSwitch checked={loading} onChange={setLoading} label="加载锁定态 (loading)" />
          </div>
        </div>
      }
    >
      <div className="w-full max-w-xl space-y-5">
        <div className="rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-5 space-y-5 dark:border-zinc-800 dark:bg-zinc-900">
          <FormaRating
            label="交互体验满意度 (FormaRating)"
            value={rating}
            onChange={setRating}
            halfIncrements={halfIncrements}
            icon={icon}
            color={color}
            size="lg"
            readOnly={readOnly}
            loading={loading}
            itemLabels={['亟待改进', '有待打磨', '体验合格', '表现优秀', '标杆级质感']}
          />

          <div className="grid grid-cols-1 gap-5 border-t border-zinc-100 pt-4 sm:grid-cols-2 dark:border-zinc-800">
            <FormaRating label="小号只读均值" value={4.2} max={5} halfIncrements size="sm" readOnly />
            <FormaRating
              label="喜爱度标记"
              value={3.5}
              max={5}
              halfIncrements
              icon="heart"
              color="rose"
              size="md"
              readOnly
            />
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                         AutocompleteComboboxDemo                           */
/* -------------------------------------------------------------------------- */

const SERVICE_OPTIONS: AutocompleteOption[] = [
  { value: '__hdr-edge', label: '边缘网关与身份服务', itemType: 'subheader' },
  { value: 'gateway-cn', label: 'API Gateway · 华东节点', meta: 'gateway.cn-east.forma.internal' },
  { value: 'auth-sso', label: 'Auth SSO 统一身份认证', meta: 'OAuth 2.1 / Passkey' },
  { value: 'design-cdn', label: 'Design Tokens Edge CDN', meta: '全局边缘缓存 · 18ms' },
  { value: '__div-1', label: '', itemType: 'divider' },
  { value: '__hdr-core', label: '业务核心与检索审计', itemType: 'subheader' },
  { value: 'billing-core', label: 'Billing 计费与额度引擎', meta: 'Stripe / Alipay 结算' },
  { value: 'realtime-ws', label: 'Realtime 协同通道服务', meta: 'WebSocket Cluster' },
  { value: 'audit-log', label: 'AuditLog 合规审计归档', meta: '不可变日志存储' },
  { value: 'search-idx', label: 'Fulltext 全文检索引擎', meta: '中文分词与拼音联想' },
];

const TAG_SUGGESTIONS = [
  'React 19',
  'Next.js 15',
  'Tailwind v4',
  'Motion Physics',
  'TypeScript 5',
  'Design Tokens',
  'WCAG AA',
];

export function AutocompleteComboboxDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const [selectedService, setSelectedService] = useState('design-cdn');
  const [comboValues, setComboValues] = useState<string[]>(['Next.js 15', 'Tailwind v4']);
  const [asyncDelay, setAsyncDelay] = useState(280);
  const [showMenuSlots, setShowMenuSlots] = useState(true);
  const [loading, setLoading] = useState(false);

  const code = `import { FormaAutocomplete, FormaCombobox } from '@/components/forma/vuetify-inputs';

// options 支持 itemType: 'subheader' | 'divider' 分组与多关键词分词高亮
<FormaAutocomplete
  label="远程微服务检索 (Autocomplete)"
  options={SERVICE_OPTIONS}
  value={selectedService}
  onChange={setSelectedService}
  asyncDelayMs={${asyncDelay}}${
    showMenuSlots
      ? `\n  menuHeader={<span>共 7 个可用微服务节点</span>}\n  menuFooter={<span>支持空格分隔多词匹配高亮 · ↑↓ 跳过分组标题</span>}`
      : ''
  }
/>

<FormaCombobox
  label="技术能力标签 (Combobox · 支持回车新建)"
  suggestions={TAG_SUGGESTIONS}
  values={comboValues}
  onChange={setComboValues}${showMenuSlots ? '\n  menuHeader={<span>推荐技术栈预设</span>}' : ''}
/>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="AutocompleteComboboxDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              模拟异步检索延迟
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={String(asyncDelay)}
                onChange={(v) => setAsyncDelay(Number(v))}
                options={[
                  { value: '0', label: '本地即时' },
                  { value: '280', label: '280ms' },
                  { value: '650', label: '650ms' },
                ]}
              />
            </div>
          </div>
          <FormaSwitch
            checked={showMenuSlots}
            onChange={setShowMenuSlots}
            label="菜单首尾插槽 (menuHeader / Footer)"
            description="在下拉浮层顶部与底部固定统计摘要或快捷操作栏"
          />
          <FormaSwitch
            checked={loading}
            onChange={setLoading}
            label="加载锁定态 (loading)"
          />
        </div>
      }
    >
      <div className="w-full max-w-xl space-y-6 pb-20">
        <FormaAutocomplete
          label="远程服务联想搜索 (FormaAutocomplete)"
          options={SERVICE_OPTIONS}
          value={selectedService}
          onChange={setSelectedService}
          asyncDelayMs={asyncDelay}
          loading={loading}
          menuHeader={
            showMenuSlots ? (
              <div className="flex items-center justify-between text-[11px] text-zinc-500">
                <span>服务目录（含分组标题与分割线）</span>
                <span className="font-mono text-zinc-400">7 个节点</span>
              </div>
            ) : undefined
          }
          menuFooter={
            showMenuSlots ? (
              <div className="flex items-center justify-between text-[11px] text-zinc-500">
                <span>试试输入「gateway 节点」体验多词高亮</span>
                <span className="font-mono text-zinc-400">↑↓ / Enter</span>
              </div>
            ) : undefined
          }
          helperText="支持空格分隔多关键词高亮、分组小标题 (subheader) 与菜单首尾插槽。"
        />

        <FormaCombobox
          label="自由组合标签框 (FormaCombobox)"
          suggestions={TAG_SUGGESTIONS}
          values={comboValues}
          onChange={setComboValues}
          loading={loading}
          menuHeader={
            showMenuSlots ? (
              <div className="flex items-center justify-between text-[11px] text-zinc-500">
                <span>已选 {comboValues.length} 项标签</span>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setComboValues([]);
                  }}
                  className="font-medium text-[var(--forma-accent)] hover:underline cursor-pointer"
                >
                  清空全部
                </button>
              </div>
            ) : undefined
          }
          menuFooter={
            showMenuSlots ? (
              <span className="text-[11px] text-zinc-500">
                输入任意自定义词并按 Enter 立即创建标签
              </span>
            ) : undefined
          }
          helperText="既可从下拉列表勾选预设，也可直接键入任意新词并按 Enter 创建。"
        />
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                              MenuContextDemo                               */
/* -------------------------------------------------------------------------- */

export function MenuContextDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const { toast } = useFormaTheme();
  const [showGrid, setShowGrid] = useState(true);
  const [snapToPx, setSnapToPx] = useState(true);
  const [openOnHover, setOpenOnHover] = useState(false);
  const [loading, setLoading] = useState(false);

  const menuItems: FormaMenuEntry[] = [
    { type: 'label', id: 'lbl-edit', label: '画布编辑操作' },
    {
      id: 'rename',
      label: '重命名组件资产',
      icon: <Edit3 className="h-3.5 w-3.5" />,
      shortcut: '⌘R',
      onSelect: () => toast({ variant: 'info', title: '触发操作：重命名组件资产' }),
    },
    {
      id: 'duplicate',
      label: '创建副本',
      icon: <Copy className="h-3.5 w-3.5" />,
      shortcut: '⌘D',
      onSelect: () => toast({ variant: 'success', title: '已创建组件副本' }),
    },
    {
      id: 'export',
      label: '导出与分发',
      icon: <Share2 className="h-3.5 w-3.5" />,
      children: [
        {
          id: 'exp-svg',
          label: '导出为 SVG 矢量包',
          icon: <Download className="h-3.5 w-3.5" />,
          onSelect: () => toast({ variant: 'success', title: '正在导出 SVG 矢量包' }),
        },
        {
          id: 'exp-tokens',
          label: '导出 Design Tokens JSON',
          icon: <FilePlus2 className="h-3.5 w-3.5" />,
          onSelect: () => toast({ variant: 'success', title: '已生成 Tokens JSON' }),
        },
      ],
    },
    { type: 'divider', id: 'div-1' },
    { type: 'label', id: 'lbl-view', label: '视图开关' },
    {
      id: 'grid',
      label: '显示 8px 基准网格',
      checked: showGrid,
      onSelect: () => setShowGrid((v) => !v),
    },
    {
      id: 'snap',
      label: '像素边界自动吸附',
      checked: snapToPx,
      onSelect: () => setSnapToPx((v) => !v),
    },
    { type: 'divider', id: 'div-2' },
    {
      id: 'delete',
      label: '移至回收站',
      icon: <Trash2 className="h-3.5 w-3.5" />,
      shortcut: '⌫',
      danger: true,
      onSelect: () => toast({ variant: 'warning', title: '资产已移至回收站' }),
    },
  ];

  const code = `import { FormaMenu, FormaContextMenu } from '@/components/forma/vuetify-overlays';

<FormaMenu${openOnHover ? '\n  openOnHover' : ''}
  trigger={<FormaButton variant="outline">更多操作</FormaButton>}
  items={menuItems}
/>

<FormaContextMenu items={menuItems}>
  <div className="p-8 border border-dashed">在此区域点击鼠标右键唤起上下文菜单</div>
</FormaContextMenu>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="MenuContextDemo.tsx"
      controls={
        <div className="space-y-4">
          <FormaSwitch
            checked={openOnHover}
            onChange={setOpenOnHover}
            label="悬停自动展开 (openOnHover)"
            description="鼠标滑过触发按钮即刻展开菜单，移出延迟 150ms 平滑收起"
          />
          <FormaSwitch
            checked={loading}
            onChange={setLoading}
            label="菜单加载锁定 (loading)"
          />
          <div className="space-y-1 border-t border-zinc-200 pt-3 text-xs text-zinc-500 dark:border-zinc-800">
            <p>基准网格：{showGrid ? '已开启' : '已关闭'}</p>
            <p>像素吸附：{snapToPx ? '已开启' : '已关闭'}</p>
          </div>
        </div>
      }
    >
      <div className="w-full max-w-xl space-y-6 pb-20">
        <div className="flex flex-wrap items-center gap-3">
          <FormaMenu
            items={menuItems}
            openOnHover={openOnHover}
            loading={loading}
            trigger={
              <FormaButton
                variant="outline"
                loading={loading}
                rightIcon={<MoreHorizontal className="h-4 w-4" />}
              >
                {openOnHover ? '悬停打开动作菜单 (openOnHover)' : '打开标准动作菜单 (支持 ↑↓ 键盘与子菜单)'}
              </FormaButton>
            }
          />
        </div>

        <FormaContextMenu items={menuItems} disabled={loading}>
          <div className="flex min-h-[170px] flex-col items-center justify-center rounded-[var(--forma-radius-lg)] border border-dashed border-zinc-300 bg-zinc-50/75 p-6 text-center transition-colors hover:border-[var(--forma-accent)]/60 dark:border-zinc-700 dark:bg-zinc-900/60">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              右键交互画布 (FormaContextMenu)
            </p>
            <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              在当前区域任意位置点击鼠标右键，体验自动防溢出定位的上下文动作菜单与二级子菜单。
            </p>
          </div>
        </FormaContextMenu>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                              BottomSheetDemo                               */
/* -------------------------------------------------------------------------- */

export function BottomSheetDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const { toast } = useFormaTheme();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetInset, setSheetInset] = useState(true);
  const [loading, setLoading] = useState(false);

  const code = `import { FormaBottomSheet } from '@/components/forma/vuetify-overlays';

<FormaBottomSheet
  open={sheetOpen}
  onClose={() => setSheetOpen(false)}
  inset={${sheetInset}}${loading ? '\n  loading' : ''}
  title="快速分发与导出选项"
  description="选择目标通道将当前组件基线同步至团队工作区。"
>
  {/* 面板正文内容 */}
</FormaBottomSheet>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="BottomSheetDemo.tsx"
      controls={
        <div className="space-y-4">
          <FormaSwitch
            checked={sheetInset}
            onChange={setSheetInset}
            label="居中内嵌宽度 (inset)"
            description="桌面端收窄居中显示，关闭则铺满整行底边"
          />
          <FormaSwitch
            checked={loading}
            onChange={setLoading}
            label="提交锁定态 (loading)"
            description="锁定遮罩点击与 Esc 关闭，防止任务中断"
          />
        </div>
      }
    >
      <div className="w-full max-w-xl space-y-5">
        <div className="rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-6 space-y-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              BottomSheet · 底部弹性操作面板
            </p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              自浏览器底部弹性滑入，位于遮罩层前景独立栈层，内置拖拽视觉手柄与零占位内部滚动区。
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <FormaButton size="sm" onClick={() => setSheetOpen(true)}>
              展开底部操作面板
            </FormaButton>
            <FormaButton
              size="sm"
              variant="outline"
              onClick={() => {
                setSheetInset(false);
                setSheetOpen(true);
              }}
            >
              全宽通栏模式打开
            </FormaButton>
          </div>
        </div>

        <FormaBottomSheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          inset={sheetInset}
          loading={loading}
          title="快速分发与导出选项"
          description="选择目标通道将当前组件基线同步至团队工作区。"
          footer={
            <>
              <FormaButton size="sm" variant="ghost" disabled={loading} onClick={() => setSheetOpen(false)}>
                取消
              </FormaButton>
              <FormaButton
                size="sm"
                loading={loading}
                onClick={() => {
                  setSheetOpen(false);
                  toast({ variant: 'success', title: '已通过底部面板完成分发' });
                }}
              >
                确认分发
              </FormaButton>
            </>
          }
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {[
              { title: '推送至 Figma 变量', desc: '同步 24 项色板与圆角令牌' },
              { title: '发布 NPM 私有包', desc: '生成 @forma/ui@2.5.0 产物' },
              { title: '导出离线文档包', desc: '打包静态 HTML 供内网查阅' },
            ].map((opt) => (
              <button
                key={opt.title}
                type="button"
                disabled={loading}
                onClick={() => {
                  setSheetOpen(false);
                  toast({ variant: 'info', title: `已选择：${opt.title}` });
                }}
                className="rounded-[var(--forma-radius)] border border-zinc-200 p-3.5 text-left transition-colors hover:border-[var(--forma-accent)] hover:bg-[var(--forma-accent-soft)] disabled:opacity-50 dark:border-zinc-800 cursor-pointer"
              >
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {opt.title}
                </p>
                <p className="mt-1 text-[11px] text-zinc-500">{opt.desc}</p>
              </button>
            ))}
          </div>
        </FormaBottomSheet>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                               SpeedDialDemo                                */
/* -------------------------------------------------------------------------- */

export function SpeedDialDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const { toast } = useFormaTheme();
  const [dialDir, setDialDir] = useState<'up' | 'down' | 'left' | 'right'>('up');
  const [loading, setLoading] = useState(false);

  const code = `import { FormaSpeedDial } from '@/components/forma/vuetify-overlays';

<FormaSpeedDial
  direction="${dialDir}"${loading ? '\n  loading' : ''}
  actions={[
    { id: 'new-doc', label: '新建文档', icon: <FilePlus2 className="h-4 w-4" />, tone: 'accent', onClick: ... },
    { id: 'new-folder', label: '创建目录', icon: <FolderPlus className="h-4 w-4" />, onClick: ... },
    { id: 'notify', label: '推送提醒', icon: <Bell className="h-4 w-4" />, onClick: ... },
  ]}
/>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="SpeedDialDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              展开方向 (direction)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={dialDir}
                onChange={setDialDir}
                options={[
                  { value: 'up', label: '向上' },
                  { value: 'down', label: '向下' },
                  { value: 'left', label: '向左' },
                  { value: 'right', label: '向右' },
                ]}
              />
            </div>
          </div>
          <FormaSwitch checked={loading} onChange={setLoading} label="加载锁定态 (loading)" />
        </div>
      }
    >
      <div className="w-full max-w-xl">
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-zinc-50/70 p-8 dark:border-zinc-800 dark:bg-zinc-900/50">
          <FormaSpeedDial
            direction={dialDir}
            loading={loading}
            actions={[
              {
                id: 'new-doc',
                label: '新建文档',
                icon: <FilePlus2 className="h-4 w-4" />,
                tone: 'accent',
                onClick: () => toast({ variant: 'info', title: '新建空白设计文档' }),
              },
              {
                id: 'new-folder',
                label: '创建目录',
                icon: <FolderPlus className="h-4 w-4" />,
                onClick: () => toast({ variant: 'info', title: '已创建资源目录' }),
              },
              {
                id: 'notify',
                label: '推送提醒',
                icon: <Bell className="h-4 w-4" />,
                onClick: () => toast({ variant: 'success', title: '已向协作者发送评审提醒' }),
              },
              {
                id: 'spark',
                label: '一键校验',
                icon: <Sparkles className="h-4 w-4" />,
                onClick: () => toast({ variant: 'success', title: '令牌对比度校验通过' }),
              },
            ]}
          />
          <p className="mt-5 text-xs text-zinc-500 dark:text-zinc-400">
            点击主按钮向「{dialDir}」方向阶梯式展开快捷动作球，点击外部区域自动收起
          </p>
        </div>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                             ConfirmDialogDemo                              */
/* -------------------------------------------------------------------------- */

export function ConfirmDialogDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: VuetifyDemoShellComponent;
}) {
  const { toast } = useFormaTheme();
  const confirm = useFormaConfirm();
  const [lastResult, setLastResult] = useState<string>('尚未触发确认操作');

  const runAsyncDeleteConfirm = async () => {
    const ok = await confirm({
      title: '永久销毁测试环境集群？',
      description: '确认后将模拟 900ms 异步清理任务，期间按钮自动进入加载锁定态，不可重复点击。',
      tone: 'danger',
      confirmText: '确认销毁',
      cancelText: '再想想',
      onConfirmAsync: () => new Promise((r) => window.setTimeout(r, 900)),
    });
    setLastResult(ok ? '高危异步确认：已确认执行 (true)' : '高危异步确认：已取消 (false)');
    if (ok) {
      toast({ variant: 'success', title: '命令式确认完成', description: '异步清理任务已执行完毕。' });
    }
  };

  const code = `import { useFormaConfirm } from '@/components/forma/theme-provider';

const confirm = useFormaConfirm();

async function handleDestroy() {
  const ok = await confirm({
    title: '永久销毁测试环境集群？',
    description: '确认后将自动锁定按钮直至异步清理完成。',
    tone: 'danger',
    confirmText: '确认销毁',
    onConfirmAsync: () => api.destroyCluster(),
  });
  if (ok) toast({ variant: 'success', title: '清理完成' });
}`;

  return (
    <Shell
      item={item}
      code={code}
      filename="ConfirmDialogDemo.tsx"
      controls={
        <div className="space-y-3 text-xs text-zinc-600 dark:text-zinc-400">
          <p className="font-medium text-zinc-900 dark:text-zinc-100">最近一次 Promise 返回</p>
          <div className="rounded-[var(--forma-radius)] border border-zinc-200 bg-zinc-50 px-3 py-2.5 font-mono text-[11px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
            {lastResult}
          </div>
          <p className="leading-relaxed text-zinc-500">
            调用 useFormaConfirm() 返回 Promise&lt;boolean&gt;，彻底告别业务页面中的 modalOpen 样板状态。
          </p>
        </div>
      }
    >
      <div className="w-full max-w-xl space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col justify-between gap-4 rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <div>
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">标准确认</p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
                适合发布、同步等常规二次确认流程。
              </p>
            </div>
            <FormaButton
              size="sm"
              onClick={async () => {
                const ok = await confirm({
                  title: '发布新版本到生产节点？',
                  description: '将在 12 个边缘区域同步推送静态资源与令牌表。',
                  tone: 'primary',
                  confirmText: '立即发布',
                });
                setLastResult(ok ? '标准确认：已确认发布 (true)' : '标准确认：已取消 (false)');
                if (ok) toast({ variant: 'success', title: '已触发生产发布流程' });
              }}
            >
              标准确认
            </FormaButton>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <div>
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">警告确认</p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
                适合覆盖配置、回滚历史版本等高影响操作。
              </p>
            </div>
            <FormaButton
              size="sm"
              variant="outline"
              color="amber"
              onClick={async () => {
                const ok = await confirm({
                  title: '回滚到上一个设计令牌基线？',
                  description: '未提交的本地草稿变更将被覆盖，但历史审计记录仍会保留。',
                  tone: 'warning',
                  confirmText: '确认回滚',
                });
                setLastResult(ok ? '警告确认：已确认回滚 (true)' : '警告确认：已取消 (false)');
                if (ok) toast({ variant: 'warning', title: '已回滚至基线 v2.4.1' });
              }}
            >
              警告确认
            </FormaButton>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <div>
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">高危异步确认</p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
                传入 onConfirmAsync 自动呈现按钮加载锁。
              </p>
            </div>
            <FormaButton
              size="sm"
              variant="danger"
              leftIcon={<ShieldAlert className="h-3.5 w-3.5" />}
              onClick={() => void runAsyncDeleteConfirm()}
            >
              异步销毁
            </FormaButton>
          </div>
        </div>
      </div>
    </Shell>
  );
}
