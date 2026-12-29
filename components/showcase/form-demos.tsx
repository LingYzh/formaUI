'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  KeyRound,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  FormaAlert,
  FormaButton,
  FormaCheckbox,
  FormaInput,
  FormaProgress,
  FormaSegmentedControl,
  FormaSwitch,
} from '@/components/forma/ui';
import {
  type CascaderNode,
  FormaAffixInput,
  FormaCascader,
  FormaColorPicker,
  FormaDatePicker,
  FormaGroupedSelect,
  FormaMultiSelect,
  type FormaNumberControlVariant,
  FormaNumberInput,
  type FormaOtpDensity,
  FormaOtpInput,
  FormaTagInput,
  FormaTimePicker,
  type GroupedSelectGroup,
  type MultiSelectOption,
} from '@/components/forma/form-controls';
import { FormaPresenceCollapse } from '@/components/forma/reveal';
import { FormaScrollArea } from '@/components/forma/scroll-area';
import { FormaChip, FormaTag } from '@/components/forma/tags';
import {
  FormaDefaultsProvider,
  type FormaFieldVariant,
  useFormaConfirm,
  useFormaTheme,
} from '@/components/forma/theme-provider';
import { HighlightedCode } from './code-block';
import type { ComponentCatalogItem } from './component-demos';

export interface FormDemoShellProps {
  item: ComponentCatalogItem;
  code: string;
  filename: string;
  controls?: React.ReactNode;
  children: React.ReactNode;
}

export type FormDemoShellComponent = React.ComponentType<FormDemoShellProps>;

/* -------------------------------------------------------------------------- */
/*                               Shared Fixtures                              */
/* -------------------------------------------------------------------------- */

const TECH_STACK_OPTIONS: MultiSelectOption[] = [
  { value: 'nextjs', label: 'Next.js 15', meta: 'App Router' },
  { value: 'react19', label: 'React 19', meta: 'Concurrent' },
  { value: 'tailwind', label: 'Tailwind CSS v4', meta: 'CSS Tokens' },
  { value: 'typescript', label: 'TypeScript', meta: 'Strict' },
  { value: 'motion', label: 'Motion', meta: 'Physics' },
  { value: 'radix', label: 'ARIA 无障碍', meta: 'WCAG AA' },
  { value: 'storybook', label: 'Storybook 8', meta: 'Docs' },
];

const COMPUTE_GROUPS: GroupedSelectGroup[] = [
  {
    label: '边缘推理节点',
    options: [
      {
        value: 'edge-tokyo',
        label: '亚太 · 东京边缘集群',
        meta: '18ms',
        description: '低延迟静态与 SSR 混合分发，适合东亚主力流量',
      },
      {
        value: 'edge-singapore',
        label: '亚太 · 新加坡核心节点',
        meta: '26ms',
        description: '高吞吐多活架构，支持跨区域自动故障转移',
      },
    ],
  },
  {
    label: '专用构建队列',
    options: [
      {
        value: 'build-pro',
        label: '标准并行构建 (8 vCPU)',
        meta: '推荐',
        description: '支持增量缓存与设计令牌自动校验流水线',
      },
      {
        value: 'build-turbo',
        label: '极速旗舰构建 (16 vCPU)',
        meta: '企业版',
        description: '大型 Monorepo 组件库毫秒级增量编译',
      },
    ],
  },
  {
    label: '合规隔离区',
    options: [
      {
        value: 'iso-finance',
        label: '金融级专享隔离区',
        meta: 'SOC2',
        description: '独立 VPC 审计日志与全链路加密存储',
      },
      {
        value: 'iso-legacy',
        label: '旧版兼容节点 (已满载)',
        meta: '暂停',
        description: '当前集群容量已满，请选择其他可用节点',
        disabled: true,
      },
    ],
  },
];

const ORG_CASCADER_TREE: CascaderNode[] = [
  {
    value: 'east',
    label: '华东研发大区',
    children: [
      {
        value: 'shanghai',
        label: '上海体验技术中心',
        children: [
          { value: 'design-system', label: 'Forma 设计系统组' },
          { value: 'core-web', label: '核心前端架构组' },
          { value: 'motion-lab', label: '物理交互动效实验室' },
          { value: 'web-runtime', label: '浏览器渲染运行时组' },
        ],
      },
      {
        value: 'hangzhou',
        label: '杭州云端产品工坊',
        children: [
          { value: 'console-ui', label: '企业中后台体验组' },
          { value: 'data-viz', label: '高密度数据可视化组' },
          { value: 'lowcode-canvas', label: '可视化搭建画布组' },
        ],
      },
      {
        value: 'suzhou',
        label: '苏州工程效能基地',
        children: [
          { value: 'ci-pipeline', label: '增量构建与发布组' },
          { value: 'qa-auto', label: '自动化视觉回归组' },
        ],
      },
    ],
  },
  {
    value: 'north',
    label: '华北基础平台大区',
    children: [
      {
        value: 'beijing',
        label: '北京基础平台部',
        children: [
          { value: 'a11y', label: 'WCAG 无障碍专项组' },
          { value: 'dx-tools', label: 'CLI 与开发者工具组' },
          { value: 'token-engine', label: '多端设计令牌引擎组' },
        ],
      },
    ],
  },
  {
    value: 'south',
    label: '华南终端体验大区',
    children: [
      {
        value: 'shenzhen',
        label: '深圳多端体验部',
        children: [
          { value: 'mobile-web', label: '响应式交互体验组' },
          { value: 'perf-opt', label: '帧率与内存优化组' },
          { value: 'hybrid-sdk', label: '跨端容器与桥接组' },
        ],
      },
      {
        value: 'guangzhou',
        label: '广州内容生态部',
        children: [
          { value: 'editor-core', label: '富文本与协同编辑组' },
          { value: 'media-player', label: '多媒体交互组件组' },
        ],
      },
    ],
  },
];

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getOffsetDateISO(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/* -------------------------------------------------------------------------- */
/*                             AdvancedInputsDemo                             */
/* -------------------------------------------------------------------------- */

export function AdvancedInputsDemo({
  item,
  Shell,
}: {
  item: FormDemoShellProps['item'];
  Shell: FormDemoShellComponent;
}) {
  const { toast } = useFormaTheme();
  const [controlVariant, setControlVariant] = useState<FormaNumberControlVariant>('split');
  const [decimalSeparator, setDecimalSeparator] = useState<'.' | ','>('.');
  const [allowDecimal, setAllowDecimal] = useState(true);
  const [precision, setPrecision] = useState<number>(2);
  const [rangePreset, setRangePreset] = useState<'standard' | 'signed' | 'ratio'>('standard');

  const [otpLength, setOtpLength] = useState<4 | 6>(6);
  const [otpMasked, setOtpMasked] = useState(false);
  const [otpDivider, setOtpDivider] = useState<'' | '-' | '·'>('-');
  const [otpDensity, setOtpDensity] = useState<FormaOtpDensity>('default');
  const [showError, setShowError] = useState(false);
  const [loading, setLoading] = useState(false);

  const [budget, setBudget] = useState(128.5);
  const [durationMs, setDurationMs] = useState(240);
  const [protocol, setProtocol] = useState('https://');
  const [subdomain, setSubdomain] = useState('forma-studio');
  const [currency, setCurrency] = useState('CNY');
  const [price, setPrice] = useState('1,480.00');
  const [tags, setTags] = useState<string[]>(['物理波纹', '零占位滚动', 'WCAG AA']);
  const [otp, setOtp] = useState('4829');

  const bounds = useMemo(() => {
    if (rangePreset === 'signed') return { min: -100, max: 100, step: allowDecimal ? 0.5 : 5 };
    if (rangePreset === 'ratio') return { min: 0, max: 1, step: allowDecimal ? 0.05 : 1 };
    return { min: 0, max: 500, step: allowDecimal ? 0.25 : 10 };
  }, [rangePreset, allowDecimal]);

  const code = `import {
  FormaNumberInput,
  FormaAffixInput,
  FormaTagInput,
  FormaOtpInput,
} from '@/components/forma/form-controls';

<FormaNumberInput
  label="可配置精度数字框"
  value={${budget}}
  onChange={setBudget}
  min={${bounds.min}}
  max={${bounds.max}}
  step={${bounds.step}}
  controlVariant="${controlVariant}"
  allowDecimal={${allowDecimal}}${allowDecimal ? `\n  precision={${precision}}\n  decimalSeparator="${decimalSeparator}"` : ''}
  prefix="${rangePreset === 'ratio' ? '' : '¥'}"
  suffix="${rangePreset === 'ratio' ? '权重' : '元'}"
/>

<FormaAffixInput
  label="专属访问域名"
  prefixOptions={['https://', 'http://']}
  prefixValue="${protocol}"
  onPrefixChange={setProtocol}
  value="${subdomain}"
  onChange={setSubdomain}
  suffixAddon=".forma.design"
/>

<FormaTagInput
  label="组件能力标签"
  value={${JSON.stringify(tags)}}
  onChange={setTags}
  maxTags={6}
/>

<FormaOtpInput
  label="安全动态验证码"
  length={${otpLength}}
  density="${otpDensity}"${otpDivider ? `\n  divider="${otpDivider}"` : ''}
  masked={${otpMasked}}
  value="${otp.slice(0, otpLength)}"
  onChange={setOtp}
  onFinish={(code) => toast({ variant: 'success', title: \`验证码已就绪：\${code}\` })}
/>`;

  const controls = (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          步进控件形态 (controlVariant)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={controlVariant}
            onChange={setControlVariant}
            options={[
              { value: 'split', label: '两侧拆分' },
              { value: 'stacked', label: '右侧堆叠' },
              { value: 'hidden', label: '隐藏' },
            ]}
          />
        </div>
      </div>

      <FormaSwitch
        checked={allowDecimal}
        onChange={(next) => {
          setAllowDecimal(next);
          if (!next) setBudget((prev) => Math.round(prev));
        }}
        label="允许输入小数 (allowDecimal)"
        description="关闭时自动拦截小数点并强制取整"
      />

      <FormaPresenceCollapse show={allowDecimal}>
        <div className="space-y-3 pt-0.5">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              小数精度 (precision)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={String(precision)}
                onChange={(v) => setPrecision(Number(v))}
                options={[
                  { value: '0', label: '0 位' },
                  { value: '1', label: '1 位' },
                  { value: '2', label: '2 位' },
                  { value: '3', label: '3 位' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              小数分隔符 (decimalSeparator)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={decimalSeparator}
                onChange={setDecimalSeparator}
                options={[
                  { value: '.', label: '小数点 (.)' },
                  { value: ',', label: '欧式逗号 (,)' },
                ]}
              />
            </div>
          </div>
        </div>
      </FormaPresenceCollapse>

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          数值上下限预设 (min / max)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={rangePreset}
            onChange={(v: 'standard' | 'signed' | 'ratio') => {
              setRangePreset(v);
              if (v === 'ratio') setBudget(0.75);
              else if (v === 'signed') setBudget(-12.5);
              else setBudget(128.5);
            }}
            options={[
              { value: 'standard', label: '0–500' },
              { value: 'signed', label: '-100–100' },
              { value: 'ratio', label: '0–1' },
            ]}
          />
        </div>
      </div>

      <div className="space-y-3 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            验证码位数 (OTP Length)
          </span>
          <div>
            <FormaSegmentedControl
              size="sm"
              value={String(otpLength)}
              onChange={(v) => setOtpLength(v === '4' ? 4 : 6)}
              options={[
                { value: '4', label: '4 位' },
                { value: '6', label: '6 位' },
              ]}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            验证码分段符 (divider)
          </span>
          <div>
            <FormaSegmentedControl
              size="sm"
              value={otpDivider}
              onChange={setOtpDivider}
              options={[
                { value: '', label: '无' },
                { value: '-', label: '连字符 (-)' },
                { value: '·', label: '中点 (·)' },
              ]}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            验证码密度 (density)
          </span>
          <div>
            <FormaSegmentedControl
              size="sm"
              value={otpDensity}
              onChange={setOtpDensity}
              options={[
                { value: 'compact', label: '紧凑' },
                { value: 'comfortable', label: '适中' },
                { value: 'default', label: '标准' },
              ]}
            />
          </div>
        </div>

        <FormaSwitch
          checked={otpMasked}
          onChange={setOtpMasked}
          label="验证码 PIN 掩码隐藏"
        />

        <FormaSwitch
          checked={showError}
          onChange={setShowError}
          label="预览平滑报错展开"
          description="观察报错文案出现/消失时平滑撑开容器"
        />

        <FormaSwitch
          checked={loading}
          onChange={setLoading}
          label="异步加载锁定 (loading)"
          description="请求期锁定全部输入框与步进按钮，防止误编辑"
        />
      </div>

      <div className="border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
        <FormaButton
          size="sm"
          variant="outline"
          className="w-full"
          leftIcon={<KeyRound className="h-3.5 w-3.5" />}
          onClick={() => {
            setOtp(otpLength === 4 ? '7391' : '482916');
            setSubdomain('forma-cloud');
            setBudget(rangePreset === 'ratio' ? 0.85 : 260);
            setShowError(false);
          }}
        >
          一键填入完整示例
        </FormaButton>
      </div>
    </div>
  );

  return (
    <Shell item={item} code={code} filename="AdvancedInputsDemo.tsx" controls={controls}>
      <div className="w-full max-w-2xl space-y-6">
        {/* Row 1: Number Inputs with live controlVariant / decimalSeparator / min-max / precision */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormaNumberInput
            label="精度可控数字框 (NumberInput)"
            value={budget}
            onChange={setBudget}
            min={bounds.min}
            max={bounds.max}
            step={bounds.step}
            controlVariant={controlVariant}
            allowDecimal={allowDecimal}
            precision={allowDecimal ? precision : 0}
            decimalSeparator={decimalSeparator}
            loading={loading}
            prefix={rangePreset === 'ratio' ? undefined : '¥'}
            suffix={rangePreset === 'ratio' ? '权重' : '元'}
            errorText={showError ? '当前数值超出审批阈值，请调整' : undefined}
            helperText={
              !showError
                ? `支持键盘 ↑ / ↓ 步进 ${bounds.step}，失焦自动钳制边界`
                : undefined
            }
          />
          <FormaNumberInput
            label="右侧堆叠步进整数框 (stacked)"
            value={durationMs}
            onChange={setDurationMs}
            min={80}
            max={1200}
            step={20}
            controlVariant="stacked"
            allowDecimal={false}
            loading={loading}
            suffix="ms"
            helperText='controlVariant="stacked" · allowDecimal={false}'
          />
        </div>

        {/* Row 2: Affix Composite Inputs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormaAffixInput
            label="工作区专属域名 (AffixInput)"
            prefixOptions={['https://', 'http://']}
            prefixValue={protocol}
            onPrefixChange={setProtocol}
            value={subdomain}
            onChange={setSubdomain}
            suffixAddon=".forma.design"
            loading={loading}
            placeholder="workspace-slug"
            errorText={showError ? '子域名仅允许小写字母与连字符' : undefined}
            helperText={
              !showError
                ? `访问地址：${protocol}${subdomain || '...'}.forma.design`
                : undefined
            }
          />
          <FormaAffixInput
            label="合同结算金额 (货币前缀)"
            prefixOptions={['CNY', 'USD', 'EUR']}
            prefixValue={currency}
            onPrefixChange={setCurrency}
            value={price}
            onChange={setPrice}
            suffixAddon="净额"
            loading={loading}
            placeholder="0.00"
            helperText={`当前币种：${currency} · 含税自动换算`}
          />
        </div>

        {/* Row 3: Tag Input */}
        <FormaTagInput
          label="组件关键词标签 (TagInput)"
          value={tags}
          onChange={setTags}
          maxTags={6}
          loading={loading}
          suggestions={['TypeScript', '暗黑模式', '键盘导航', 'Portal 挂载', '高对比度']}
          errorText={showError ? '请至少保留 1 个组件分类标签' : undefined}
          helperText={
            !showError
              ? '输入后按 Enter 或逗号确认，标签增删与推荐行均平滑过渡'
              : undefined
          }
        />

        {/* Row 4: OTP / PIN Input */}
        <div className="flex flex-col gap-3 rounded-[var(--forma-radius)] border border-zinc-200/80 bg-zinc-50/70 p-4 sm:flex-row sm:items-end sm:justify-between dark:border-zinc-800/80 dark:bg-zinc-950/60">
          <FormaOtpInput
            label={`安全动态验证码 (${otpLength} 位 · 支持直接粘贴)`}
            length={otpLength}
            divider={otpDivider || undefined}
            density={otpDensity}
            masked={otpMasked}
            loading={loading}
            value={otp.slice(0, otpLength)}
            onChange={setOtp}
            onFinish={(codeVal) =>
              toast({
                variant: 'success',
                title: '验证码输入完成 (onFinish)',
                description: `已自动捕获 ${otpLength} 位验证码：${codeVal}`,
              })
            }
            errorText={showError ? '验证码已过期，请重新获取' : undefined}
            successText={
              !showError && otp.slice(0, otpLength).length === otpLength
                ? `已输入完整 ${otpLength} 位验证码`
                : undefined
            }
            helperText={
              !showError && otp.slice(0, otpLength).length < otpLength
                ? '可逐位输入或直接 Ctrl/⌘+V 粘贴数字，填满自动触发 onFinish'
                : undefined
            }
          />
          <FormaButton
            size="sm"
            variant="outline"
            loading={loading}
            onClick={() => setOtp(otpLength === 4 ? '8042' : '482916')}
          >
            填入测试码
          </FormaButton>
        </div>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                             AdvancedSelectsDemo                            */
/* -------------------------------------------------------------------------- */

export function AdvancedSelectsDemo({
  item,
  Shell,
}: {
  item: FormDemoShellProps['item'];
  Shell: FormDemoShellComponent;
}) {
  const [multiValues, setMultiValues] = useState<string[]>(['nextjs', 'tailwind']);
  const [groupedValue, setGroupedValue] = useState('edge-tokyo');
  const [cascaderPath, setCascaderPath] = useState<string[]>([
    'east',
    'shanghai',
    'design-system',
  ]);

  const [dateMode, setDateMode] = useState<'single' | 'range'>('range');
  const [dateShowTime, setDateShowTime] = useState(true);
  const [dateShowSeconds, setDateShowSeconds] = useState(false);

  const [singleDate, setSingleDate] = useState<string>(`${getOffsetDateISO(3)} 10:30`);
  const [dateRange, setDateRange] = useState<[string, string]>([
    `${getOffsetDateISO(1)} 09:00`,
    `${getOffsetDateISO(8)} 18:00`,
  ]);

  const [limitThree, setLimitThree] = useState(true);
  const [restrictPast, setRestrictPast] = useState(true);
  const [showError, setShowError] = useState(false);
  const [loading, setLoading] = useState(false);

  const todayISO = useMemo(() => getTodayISO(), []);

  const code = `import {
  FormaMultiSelect,
  FormaGroupedSelect,
  FormaCascader,
  FormaDatePicker,
} from '@/components/forma/form-controls';

<FormaCascader
  label="宽幅多级组织级联"
  value={${JSON.stringify(cascaderPath)}}
  onChange={setCascaderPath}
  options={ORG_CASCADER_TREE}
/>

<FormaDatePicker
  label="${dateMode === 'range' ? '发布窗口日期时间区间' : '计划发布日期时间'}"
  mode="${dateMode}"
  showTime={${dateShowTime}}${dateShowTime && dateShowSeconds ? '\n  showSeconds' : ''}
  ${
    dateMode === 'range'
      ? `rangeValue={${JSON.stringify(dateRange)}}\n  onRangeChange={setDateRange}`
      : `value="${singleDate}"\n  onChange={setSingleDate}`
  }
  ${restrictPast ? `minDate="${todayISO}"` : ''}
/>`;

  const controls = (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          日历选择模式 (DatePicker mode)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={dateMode}
            onChange={(m: 'single' | 'range') => setDateMode(m)}
            options={[
              { value: 'single', label: '单日期' },
              { value: 'range', label: '日期区间' },
            ]}
          />
        </div>
      </div>

      <FormaSwitch
        checked={dateShowTime}
        onChange={(next) => {
          setDateShowTime(next);
          if (!next) {
            setSingleDate((prev) => prev.split(' ')[0] ?? '');
            setDateRange(([s, e]) => [s.split(' ')[0] ?? '', e.split(' ')[0] ?? '']);
          } else {
            const suffix = dateShowSeconds ? '09:00:00' : '09:00';
            const endSuffix = dateShowSeconds ? '18:00:00' : '18:00';
            setSingleDate((prev) => (prev ? `${prev.split(' ')[0]} ${suffix}` : ''));
            setDateRange(([s, e]) => [
              s ? `${s.split(' ')[0]} ${suffix}` : '',
              e ? `${e.split(' ')[0]} ${endSuffix}` : '',
            ]);
          }
        }}
        label="指定具体时间 (showTime)"
        description="支持单日与双日区间同时指定精确时刻"
      />

      <FormaPresenceCollapse show={dateShowTime}>
        <div className="pt-0.5">
          <FormaSwitch
            checked={dateShowSeconds}
            onChange={(next) => {
              setDateShowSeconds(next);
              const adapt = (val: string) => {
                if (!val) return '';
                const [d, t = '09:00'] = val.split(' ');
                if (next) return `${d} ${t.length === 5 ? `${t}:00` : t}`;
                return `${d} ${t.slice(0, 5)}`;
              };
              setSingleDate(adapt);
              setDateRange(([s, e]) => [adapt(s), adapt(e)]);
            }}
            label="精确到秒 (showSeconds)"
          />
        </div>
      </FormaPresenceCollapse>

      <div className="space-y-3 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
        <FormaSwitch
          checked={limitThree}
          onChange={(next) => {
            setLimitThree(next);
            if (next && multiValues.length > 3) {
              setMultiValues(multiValues.slice(0, 3));
            }
          }}
          label="多选数量上限 (最多 3 项)"
        />
        <FormaSwitch
          checked={restrictPast}
          onChange={setRestrictPast}
          label="日历禁用历史日期"
        />
        <FormaSwitch
          checked={showError}
          onChange={setShowError}
          label="预览平滑必填报错"
        />
        <FormaSwitch
          checked={loading}
          onChange={setLoading}
          label="异步加载锁定 (loading)"
          description="自动关闭展开面板并锁定全部选择器"
        />
      </div>

      <div className="border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
        <FormaButton
          size="sm"
          variant="outline"
          className="w-full"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={() => {
            setMultiValues([]);
            setGroupedValue('');
            setCascaderPath([]);
            setSingleDate('');
            setDateRange(['', '']);
          }}
        >
          清空全部已选项
        </FormaButton>
      </div>
    </div>
  );

  return (
    <Shell item={item} code={code} filename="AdvancedSelectsDemo.tsx" controls={controls}>
      <div className="w-full max-w-2xl space-y-5 pb-16">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormaMultiSelect
            label="多选标签选择器 (MultiSelect)"
            value={multiValues}
            onChange={setMultiValues}
            maxSelected={limitThree ? 3 : undefined}
            options={TECH_STACK_OPTIONS}
            loading={loading}
            errorText={
              showError && multiValues.length === 0
                ? '请至少选择 1 项技术栈'
                : showError
                  ? '最多可选 3 项核心技术栈'
                  : undefined
            }
            helperText={!showError ? '支持检索、多选与标签平滑增删动画' : undefined}
          />

          <FormaGroupedSelect
            label="分组描述选择器 (GroupedSelect)"
            value={groupedValue}
            onChange={setGroupedValue}
            groups={COMPUTE_GROUPS}
            loading={loading}
            errorText={showError ? '请选择可用的边缘或构建节点' : undefined}
            helperText={!showError ? '支持按组名、节点名与说明检索' : undefined}
          />

          <FormaCascader
            label="宽幅多级级联选择器 (Cascader)"
            value={cascaderPath}
            onChange={setCascaderPath}
            options={ORG_CASCADER_TREE}
            loading={loading}
            errorText={showError ? '请选择完整的大区 / 中心 / 小组路径' : undefined}
            helperText={!showError ? '下拉面板突破触发器宽度限制，逐级平滑展宽' : undefined}
          />

          <FormaDatePicker
            label={
              dateMode === 'range'
                ? dateShowTime
                  ? '日期时间区间选择器 (Range + Time)'
                  : '双月日期区间选择器 (DateRange)'
                : dateShowTime
                  ? '日期时间选择器 (DateTime)'
                  : '日历日期选择器 (DatePicker)'
            }
            mode={dateMode}
            showTime={dateShowTime}
            showSeconds={dateShowSeconds}
            loading={loading}
            value={singleDate}
            onChange={setSingleDate}
            rangeValue={dateRange}
            onRangeChange={setDateRange}
            minDate={restrictPast ? todayISO : undefined}
            errorText={showError ? '请指定有效的日期或时间区间' : undefined}
            helperText={
              !showError
                ? dateMode === 'range'
                  ? '双月视图 + 悬停预览 + 快捷区间 + 精确时刻'
                  : '支持单日快速选期与侧边时刻滚动微调'
                : undefined
            }
          />
        </div>

        <div className="rounded-[var(--forma-radius)] border border-zinc-200/80 bg-zinc-50/70 p-3.5 font-mono text-[11px] text-zinc-600 dark:border-zinc-800/80 dark:bg-zinc-950/60 dark:text-zinc-400">
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            <div className="truncate">
              <span className="text-zinc-400">multi: </span>
              <span className="text-zinc-900 dark:text-zinc-100">
                [{multiValues.join(', ') || '空'}]
              </span>
            </div>
            <div className="truncate">
              <span className="text-zinc-400">grouped: </span>
              <span className="text-zinc-900 dark:text-zinc-100">{groupedValue || '未选'}</span>
            </div>
            <div className="truncate">
              <span className="text-zinc-400">cascader: </span>
              <span className="text-zinc-900 dark:text-zinc-100">
                {cascaderPath.join(' / ') || '未选'}
              </span>
            </div>
            <div className="flex items-center gap-1 truncate">
              <span className="text-zinc-400">date: </span>
              {dateMode === 'range' ? (
                <span className="inline-flex min-w-0 items-center gap-0.5 tabular-nums text-zinc-900 dark:text-zinc-100">
                  <span className="truncate">{dateRange[0] || '--'}</span>
                  <ChevronRight className="h-3 w-3 shrink-0 text-zinc-400" aria-hidden="true" />
                  <span className="truncate">{dateRange[1] || '--'}</span>
                </span>
              ) : (
                <span className="tabular-nums text-zinc-900 dark:text-zinc-100">
                  {singleDate || '未选'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                               TimePickerDemo                               */
/* -------------------------------------------------------------------------- */

export function TimePickerDemo({
  item,
  Shell,
}: {
  item: FormDemoShellProps['item'];
  Shell: FormDemoShellComponent;
}) {
  const [singleTime, setSingleTime] = useState('14:30');
  const [timeRange, setTimeRange] = useState<[string, string]>(['09:30', '18:00']);
  const [showSeconds, setShowSeconds] = useState(false);
  const [minuteStep, setMinuteStep] = useState<number>(5);
  const [showError, setShowError] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleSeconds = (next: boolean) => {
    setShowSeconds(next);
    const fmt = (t: string) => {
      if (!t) return '';
      if (next) return t.length === 5 ? `${t}:00` : t;
      return t.slice(0, 5);
    };
    setSingleTime(fmt);
    setTimeRange(([s, e]) => [fmt(s), fmt(e)]);
  };

  const code = `import { FormaTimePicker } from '@/components/forma/pickers';

<FormaTimePicker
  label="每日构建触发时刻"
  value="${singleTime}"
  onChange={setSingleTime}
  showSeconds={${showSeconds}}
  minuteStep={${minuteStep}}
/>

<FormaTimePicker
  label="灰度发布时间窗口"
  mode="range"
  rangeValue={${JSON.stringify(timeRange)}}
  onRangeChange={setTimeRange}
  showSeconds={${showSeconds}}
  minuteStep={${minuteStep}}
/>`;

  const controls = (
    <div className="space-y-4">
      <FormaSwitch
        checked={showSeconds}
        onChange={toggleSeconds}
        label="精确到秒 (showSeconds)"
        description="开启后平滑展开「秒」滚动列"
      />

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          分钟步进间隔 (minuteStep)
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={String(minuteStep)}
            onChange={(v) => setMinuteStep(Number(v))}
            options={[
              { value: '1', label: '1 分' },
              { value: '5', label: '5 分' },
              { value: '15', label: '15 分' },
            ]}
          />
        </div>
      </div>

      <div className="space-y-3 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
        <FormaSwitch checked={showError} onChange={setShowError} label="预览平滑报错状态" />
        <FormaSwitch
          checked={loading}
          onChange={setLoading}
          label="异步加载锁定 (loading)"
        />
      </div>

      <div className="border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
        <FormaButton
          size="sm"
          variant="outline"
          className="w-full"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={() => {
            setSingleTime(showSeconds ? '14:30:00' : '14:30');
            setTimeRange(showSeconds ? ['09:30:00', '18:00:00'] : ['09:30', '18:00']);
            setShowError(false);
          }}
        >
          恢复默认时刻
        </FormaButton>
      </div>
    </div>
  );

  return (
    <Shell item={item} code={code} filename="TimePickerDemo.tsx" controls={controls}>
      <div className="w-full max-w-2xl space-y-6 pb-16">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormaTimePicker
            label="单时刻选择器 (TimePicker)"
            value={singleTime}
            onChange={setSingleTime}
            showSeconds={showSeconds}
            minuteStep={minuteStep}
            loading={loading}
            errorText={showError ? '请指定有效的定时任务执行时刻' : undefined}
            helperText={!showError ? '支持悬浮细滚动条快速定位与快捷时刻' : undefined}
          />

          <FormaTimePicker
            label="时间区间选择器 (TimeRange)"
            mode="range"
            rangeValue={timeRange}
            onRangeChange={setTimeRange}
            showSeconds={showSeconds}
            minuteStep={minuteStep}
            loading={loading}
            errorText={showError ? '结束时间需晚于开始时间' : undefined}
            helperText={!showError ? '双组独立滚动列并自动校准先后顺序' : undefined}
          />
        </div>

        <div className="rounded-[var(--forma-radius-lg)] border border-zinc-200/80 bg-white p-4 font-mono text-xs tabular-nums text-zinc-600 dark:border-zinc-800/80 dark:bg-zinc-950/70 dark:text-zinc-400">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>单点触发：{singleTime || '--:--'}</span>
            <span className="inline-flex items-center gap-1">
              <span>发布窗口：{timeRange[0] || '--:--'}</span>
              <ChevronRight className="h-3 w-3 text-zinc-400" aria-hidden="true" />
              <span>{timeRange[1] || '--:--'}</span>
            </span>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                               ColorPickerDemo                              */
/* -------------------------------------------------------------------------- */

export function ColorPickerDemo({
  item,
  Shell,
}: {
  item: FormDemoShellProps['item'];
  Shell: FormDemoShellComponent;
}) {
  const [brandColor, setBrandColor] = useState('#2563EB');
  const [surfaceColor, setSurfaceColor] = useState('rgba(124, 58, 237, 0.72)');
  const [showAlpha, setShowAlpha] = useState(true);
  const [hideEyeDropper, setHideEyeDropper] = useState(false);
  const [showError, setShowError] = useState(false);
  const [loading, setLoading] = useState(false);

  const code = `import { FormaColorPicker } from '@/components/forma/pickers';

<FormaColorPicker
  label="品牌主强调色"
  value="${brandColor}"
  onChange={setBrandColor}
  showAlpha={${showAlpha}}${hideEyeDropper ? '\n  hideEyeDropper' : ''}
  clearable
/>`;

  const controls = (
    <div className="space-y-4">
      <FormaSwitch
        checked={showAlpha}
        onChange={setShowAlpha}
        label="启用透明度通道 (showAlpha)"
        description="开启后在色板下方平滑展开透明通道滑块"
      />
      <FormaSwitch
        checked={hideEyeDropper}
        onChange={setHideEyeDropper}
        label="隐藏屏幕吸管取色 (hideEyeDropper)"
        description="默认启用浏览器 EyeDropper API 屏幕取色器"
      />
      <FormaSwitch checked={showError} onChange={setShowError} label="预览平滑报错状态" />
      <FormaSwitch
        checked={loading}
        onChange={setLoading}
        label="异步加载锁定 (loading)"
      />

      <div className="border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
        <FormaButton
          size="sm"
          variant="outline"
          className="w-full"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={() => {
            setBrandColor('#2563EB');
            setSurfaceColor('rgba(124, 58, 237, 0.72)');
            setShowError(false);
          }}
        >
          恢复默认色板
        </FormaButton>
      </div>
    </div>
  );

  return (
    <Shell item={item} code={code} filename="ColorPickerDemo.tsx" controls={controls}>
      <div className="w-full max-w-2xl space-y-6 pb-16">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormaColorPicker
            label="品牌主题色 (ColorPicker)"
            value={brandColor}
            onChange={setBrandColor}
            showAlpha={showAlpha}
            hideEyeDropper={hideEyeDropper}
            clearable
            loading={loading}
            errorText={showError ? '请选择满足对比度要求的品牌主色' : undefined}
            helperText={!showError ? '支持 2D HSV 拖拽、屏幕吸管取色 (EyeDropper) 与一键复制' : undefined}
          />

          <FormaColorPicker
            label="高光氛围色（含 Alpha 通道）"
            value={surfaceColor}
            onChange={setSurfaceColor}
            showAlpha={true}
            hideEyeDropper={hideEyeDropper}
            loading={loading}
            helperText="内置棋盘格透明度预览与推荐色板"
          />
        </div>

        <div className="relative overflow-hidden rounded-[var(--forma-radius-lg)] border border-zinc-200/80 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-950/70">
          <div
            className="pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full blur-3xl opacity-35 transition-colors duration-300"
            style={{ backgroundColor: surfaceColor || '#7C3AED' }}
          />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className="h-10 w-10 shrink-0 rounded-[var(--forma-radius)] border border-black/10 shadow-sm transition-colors duration-200"
                style={{ backgroundColor: brandColor || '#2563EB' }}
              />
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  实时品牌色与氛围层预览
                </p>
                <p className="mt-0.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  主色：{brandColor || '未选'} · 氛围层：{surfaceColor || '未选'}
                </p>
              </div>
            </div>

            <span
              className="rounded-[var(--forma-radius-sm)] px-3 py-1.5 font-mono text-xs font-medium text-white shadow-xs transition-colors duration-200"
              style={{ backgroundColor: brandColor || '#2563EB' }}
            >
              主题按钮预览
            </span>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* -------------------------------------------------------------------------- */
/*                             FormValidationDemo                             */
/* -------------------------------------------------------------------------- */

type ValidationTiming = 'onChange' | 'onBlur' | 'onSubmit';

interface WorkspaceFormValues {
  workspaceName: string;
  subdomain: string;
  adminEmail: string;
  password: string;
  confirmPassword: string;
  teamPath: string[];
  stack: string[];
  launchDate: string;
  monthlyQuota: number;
  verifyCode: string;
  acceptedPolicy: boolean;
}

type FieldKey = keyof WorkspaceFormValues;
type FormErrors = Partial<Record<FieldKey, string>>;

const FIELD_LABELS: Record<FieldKey, string> = {
  workspaceName: '工作区名称',
  subdomain: '专属子域名',
  adminEmail: '管理员邮箱',
  password: '访问密码',
  confirmPassword: '确认密码',
  teamPath: '归属研发团队',
  stack: '核心技术栈',
  launchDate: '计划上线日期',
  monthlyQuota: '月度配额',
  verifyCode: '6 位安全验证码',
  acceptedPolicy: '安全与合规协议',
};

const RESERVED_SUBDOMAINS = new Set(['admin', 'forma', 'root', 'system', 'api']);

const EMPTY_FORM: WorkspaceFormValues = {
  workspaceName: '',
  subdomain: '',
  adminEmail: '',
  password: '',
  confirmPassword: '',
  teamPath: [],
  stack: [],
  launchDate: '',
  monthlyQuota: 50,
  verifyCode: '',
  acceptedPolicy: false,
};

function computePasswordStrength(pw: string): {
  score: number;
  label: string;
  barColor: string;
} {
  if (!pw) return { score: 0, label: '未输入', barColor: 'bg-zinc-200 dark:bg-zinc-800' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score += 1;

  if (score <= 1) return { score: 1, label: '较弱', barColor: 'bg-red-500' };
  if (score === 2) return { score: 2, label: '一般', barColor: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: '较强', barColor: 'bg-blue-500' };
  return { score: 4, label: '极强', barColor: 'bg-emerald-500' };
}

function validateFieldSync(
  field: FieldKey,
  values: WorkspaceFormValues,
  todayISO: string
): string | undefined {
  switch (field) {
    case 'workspaceName': {
      const v = values.workspaceName.trim();
      if (!v) return '请输入工作区名称';
      if (v.length < 2 || v.length > 24) return '名称长度需在 2 至 24 个字符之间';
      return undefined;
    }
    case 'subdomain': {
      const v = values.subdomain.trim().toLowerCase();
      if (!v) return '请输入工作区专属子域名';
      if (!/^[a-z0-9](?:[a-z0-9-]{1,22}[a-z0-9])?$/.test(v)) {
        return '仅支持 3–24 位小写字母、数字与连字符，且不能以连字符开头或结尾';
      }
      if (RESERVED_SUBDOMAINS.has(v)) {
        return `子域名「${v}」已被系统保留，请更换其他标识`;
      }
      return undefined;
    }
    case 'adminEmail': {
      const v = values.adminEmail.trim();
      if (!v) return '请输入管理员企业邮箱';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        return '邮箱格式不正确（示例：admin@forma.design）';
      }
      return undefined;
    }
    case 'password': {
      const v = values.password;
      if (!v) return '请设置工作区访问密码';
      if (v.length < 8) return '密码长度至少为 8 位';
      if (!(/[a-zA-Z]/.test(v) && /\d/.test(v))) {
        return '密码必须同时包含字母与数字';
      }
      return undefined;
    }
    case 'confirmPassword': {
      if (!values.confirmPassword) return '请再次输入以确认访问密码';
      if (values.confirmPassword !== values.password) {
        return '两次输入的密码不一致';
      }
      return undefined;
    }
    case 'teamPath': {
      if (values.teamPath.length < 3) return '请选择完整的三级研发团队归属';
      return undefined;
    }
    case 'stack': {
      if (values.stack.length === 0) return '请至少选择 1 项核心技术栈';
      if (values.stack.length > 4) return '核心技术栈最多选择 4 项';
      return undefined;
    }
    case 'launchDate': {
      if (!values.launchDate) return '请选择计划上线日期';
      if (values.launchDate < todayISO) return `上线日期不能早于今日 (${todayISO})`;
      return undefined;
    }
    case 'monthlyQuota': {
      if (values.monthlyQuota < 10 || values.monthlyQuota > 500) {
        return '月度配额须在 10 至 500 万次之间';
      }
      return undefined;
    }
    case 'verifyCode': {
      if (values.verifyCode.length !== 6) return '请输入完整的 6 位数字验证码';
      return undefined;
    }
    case 'acceptedPolicy': {
      if (!values.acceptedPolicy) return '请先阅读并勾选同意安全与合规条款';
      return undefined;
    }
  }
}

function validateAllFields(
  values: WorkspaceFormValues,
  todayISO: string,
  exemptFields: FieldKey[] = []
): FormErrors {
  const exemptSet = new Set(exemptFields);
  const errors: FormErrors = {};
  (Object.keys(FIELD_LABELS) as FieldKey[]).forEach((key) => {
    if (exemptSet.has(key)) return;
    const err = validateFieldSync(key, values, todayISO);
    if (err) errors[key] = err;
  });
  return errors;
}

const OPTIONAL_EXEMPT_PRESET: FieldKey[] = [
  'teamPath',
  'stack',
  'launchDate',
  'verifyCode',
];

export function FormValidationDemo({
  item,
  Shell,
}: {
  item: FormDemoShellProps['item'];
  Shell: FormDemoShellComponent;
}) {
  const { toast } = useFormaTheme();
  const confirm = useFormaConfirm();
  const todayISO = useMemo(() => getTodayISO(), []);

  const [validateMode, setValidateMode] = useState<ValidationTiming>('onBlur');
  const [fieldVariant, setFieldVariant] = useState<FormaFieldVariant>('outlined');
  const [readOnlyForm, setReadOnlyForm] = useState(false);
  const [exemptFields, setExemptFields] = useState<FieldKey[]>(['launchDate', 'verifyCode']);
  const [values, setValues] = useState<WorkspaceFormValues>({
    ...EMPTY_FORM,
    workspaceName: 'Forma 体验中心',
    subdomain: 'forma-lab',
    monthlyQuota: 120,
  });
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState<{
    values: WorkspaceFormValues;
    exempted: FieldKey[];
  } | null>(null);

  // Async subdomain availability check state
  const [slugChecking, setSlugChecking] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState<string | null>(null);
  const slugTimerRef = useRef<number | null>(null);

  const isExempt = (key: FieldKey) => exemptFields.includes(key);

  const toggleExempt = (key: FieldKey) => {
    setSubmittedPayload(null);
    setExemptFields((prev) =>
      prev.includes(key) ? prev.filter((itemKey) => itemKey !== key) : [...prev, key]
    );
  };

  useEffect(() => {
    return () => {
      if (slugTimerRef.current) window.clearTimeout(slugTimerRef.current);
    };
  }, []);

  const triggerSlugCheck = (rawSlug: string) => {
    if (slugTimerRef.current) window.clearTimeout(slugTimerRef.current);
    const cleaned = rawSlug.trim().toLowerCase();
    setSlugAvailable(null);

    if (exemptFields.includes('subdomain')) {
      setSlugChecking(false);
      return;
    }

    const syncErr = validateFieldSync(
      'subdomain',
      { ...values, subdomain: rawSlug },
      todayISO
    );
    if (!cleaned || syncErr) {
      setSlugChecking(false);
      return;
    }

    setSlugChecking(true);
    slugTimerRef.current = window.setTimeout(() => {
      setSlugChecking(false);
      setSlugAvailable(`https://${cleaned}.forma.design 可立即注册`);
    }, 450);
  };

  const allErrors = useMemo(
    () => validateAllFields(values, todayISO, exemptFields),
    [values, todayISO, exemptFields]
  );

  const visibleErrors: FormErrors = useMemo(() => {
    if (submittedOnce || validateMode === 'onChange') {
      return allErrors;
    }
    if (validateMode === 'onBlur') {
      const next: FormErrors = {};
      (Object.keys(allErrors) as FieldKey[]).forEach((key) => {
        if (touched[key]) next[key] = allErrors[key];
      });
      return next;
    }
    return {};
  }, [allErrors, submittedOnce, touched, validateMode]);

  const totalFields = Object.keys(FIELD_LABELS).length;
  const activeFieldsCount = totalFields - exemptFields.length;
  const validFieldCount = activeFieldsCount - Object.keys(allErrors).length;
  const passPct =
    activeFieldsCount > 0 ? Math.round((validFieldCount / activeFieldsCount) * 100) : 100;
  const pwStrength = computePasswordStrength(values.password);

  const updateField = <K extends FieldKey>(key: K, nextVal: WorkspaceFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: nextVal }));
    setSubmittedPayload(null);
    if (validateMode === 'onChange') {
      setTouched((prev) => ({ ...prev, [key]: true }));
    }
    if (key === 'subdomain') {
      triggerSlugCheck(String(nextVal));
    }
  };

  const markTouched = (key: FieldKey) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedOnce(true);

    const allTouched: Partial<Record<FieldKey, boolean>> = {};
    (Object.keys(FIELD_LABELS) as FieldKey[]).forEach((k) => {
      allTouched[k] = true;
    });
    setTouched(allTouched);

    const errorEntries = Object.entries(allErrors);
    if (errorEntries.length > 0) {
      toast({
        variant: 'error',
        title: `表单校验未通过（${errorEntries.length} 项待修正）`,
        description: `请检查：${errorEntries
          .slice(0, 3)
          .map(([k]) => FIELD_LABELS[k as FieldKey])
          .join('、')}${errorEntries.length > 3 ? ' 等字段' : ''}。`,
      });
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setSubmittedPayload({ values, exempted: [...exemptFields] });
      toast({
        variant: 'success',
        title: '工作区校验通过并已创建',
        description:
          exemptFields.length > 0
            ? `已跳过 ${exemptFields.length} 项豁免字段校验，其余 ${activeFieldsCount} 项全部合规。`
            : `子域名 ${values.subdomain}.forma.design 已就绪。`,
      });
    }, 520);
  };

  const fillValidPreset = () => {
    const valid: WorkspaceFormValues = {
      workspaceName: 'Forma 视觉架构部',
      subdomain: 'forma-design-lab',
      adminEmail: 'zhixia.lin@forma.design',
      password: 'Forma2026!Pro',
      confirmPassword: 'Forma2026!Pro',
      teamPath: ['east', 'shanghai', 'design-system'],
      stack: ['nextjs', 'tailwind', 'typescript'],
      launchDate: getOffsetDateISO(7),
      monthlyQuota: 180,
      verifyCode: '482916',
      acceptedPolicy: true,
    };
    setValues(valid);
    setSubmittedOnce(false);
    setSubmittedPayload(null);
    setTouched({});
    triggerSlugCheck(valid.subdomain);
  };

  const fillErrorPreset = () => {
    const invalid: WorkspaceFormValues = {
      workspaceName: 'A',
      subdomain: 'admin',
      adminEmail: 'invalid-email@forma',
      password: '12345',
      confirmPassword: 'different-password',
      teamPath: [],
      stack: [],
      launchDate: getOffsetDateISO(-3),
      monthlyQuota: 5,
      verifyCode: '48',
      acceptedPolicy: false,
    };
    setValues(invalid);
    setSubmittedOnce(true);
    setSubmittedPayload(null);
    setSlugAvailable(null);
    setSlugChecking(false);
    const allTouched: Partial<Record<FieldKey, boolean>> = {};
    (Object.keys(FIELD_LABELS) as FieldKey[]).forEach((k) => {
      allTouched[k] = true;
    });
    setTouched(allTouched);
  };

  const resetValidationOnly = () => {
    setTouched({});
    setSubmittedOnce(false);
    setSubmittedPayload(null);
    toast({
      variant: 'info',
      title: '已清除所有校验报错状态',
      description: '用户已填写的表单内容已完整保留（resetValidation）。',
    });
  };

  const resetForm = async () => {
    const ok = await confirm({
      title: '确认清空并重置整个表单？',
      description: '此操作会清除所有已填工作区字段与校验状态，操作不可撤销。',
      tone: 'warning',
      confirmText: '确认重置',
      cancelText: '保留内容',
    });
    if (!ok) return;
    setValues(EMPTY_FORM);
    setTouched({});
    setSubmittedOnce(false);
    setSubmittedPayload(null);
    setSlugAvailable(null);
    setSlugChecking(false);
  };

  const code = `// 支持按触发时机（${validateMode}）与字段豁免列表执行校验
const exemptFields = ${JSON.stringify(exemptFields)};
const errors = validateAllFields(values, todayISO, exemptFields);

<form onSubmit={handleSubmit} noValidate className="space-y-5">
  <FormaInput
    label="计划上线日期"
    required={!exemptFields.includes('launchDate')}
    errorText={visibleErrors.launchDate}
    helperText={exemptFields.includes('launchDate') ? '已豁免校验 · 提交时自动跳过' : undefined}
  />
  <FormaButton type="submit" loading={submitting}>提交并校验表单</FormaButton>
</form>`;

  const controls = (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          校验触发时机
        </span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={validateMode}
            onChange={(m: ValidationTiming) => setValidateMode(m)}
            options={[
              { value: 'onChange', label: '实时' },
              { value: 'onBlur', label: '失焦' },
              { value: 'onSubmit', label: '仅提交' },
            ]}
          />
        </div>
        <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          {validateMode === 'onChange'
            ? '输入变化时立即展示所有字段的校验反馈。'
            : validateMode === 'onBlur'
              ? '离开输入框后才提示该字段错误，减少打扰。'
              : '仅在点击提交按钮后统一展开全部校验提示。'}
        </p>
      </div>

      {/* Field Variant & Readonly Mode (Vuetify-style Form Controls) */}
      <div className="space-y-3 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            输入框外观变体 (FormaDefaultsProvider)
          </span>
          <div>
            <FormaSegmentedControl
              size="sm"
              value={fieldVariant}
              onChange={(v: FormaFieldVariant) => setFieldVariant(v)}
              options={[
                { value: 'outlined', label: '描边' },
                { value: 'filled', label: '柔底' },
                { value: 'underlined', label: '下划线' },
              ]}
            />
          </div>
        </div>

        <FormaSwitch
          checked={readOnlyForm}
          onChange={setReadOnlyForm}
          label="整表只读模式 (readOnly)"
          description="可选中与复制文本，但不可修改内容（区别于置灰禁用）"
        />
      </div>

      {/* Field Exemption Selector */}
      <div className="space-y-2 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            校验豁免字段 (exemptFields)
          </span>
          <span className="font-mono text-[11px] tabular-nums text-zinc-400">
            已豁免 {exemptFields.length}
          </span>
        </div>
        <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          点击任意字段芯片将其加入或移出豁免列表，豁免项不参与报错且允许空值提交。
        </p>
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {(Object.keys(FIELD_LABELS) as FieldKey[]).map((key) => (
            <FormaChip
              key={key}
              size="sm"
              radius="default"
              selected={isExempt(key)}
              onClick={() => toggleExempt(key)}
            >
              {FIELD_LABELS[key]}
            </FormaChip>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <FormaButton
            size="sm"
            variant="outline"
            onClick={() => {
              setExemptFields(OPTIONAL_EXEMPT_PRESET);
              setSubmittedPayload(null);
            }}
          >
            豁免 4 项可选
          </FormaButton>
          <FormaButton
            size="sm"
            variant="ghost"
            onClick={() => {
              setExemptFields([]);
              setSubmittedPayload(null);
            }}
          >
            全部严格校验
          </FormaButton>
        </div>
      </div>

      <div className="border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
        <FormaProgress
          label={`参与校验项合规率 (${validFieldCount}/${activeFieldsCount})`}
          value={passPct}
        />
      </div>

      <div className="space-y-2 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          快捷测试场景
        </span>
        <FormaButton
          size="sm"
          variant="outline"
          className="w-full"
          leftIcon={<Sparkles className="h-3.5 w-3.5" />}
          onClick={fillValidPreset}
        >
          填入合法示例数据
        </FormaButton>
        <FormaButton
          size="sm"
          variant="outline"
          className="w-full"
          leftIcon={<ShieldAlert className="h-3.5 w-3.5" />}
          onClick={fillErrorPreset}
        >
          一键触发全部错误态
        </FormaButton>
        <FormaButton
          size="sm"
          variant="outline"
          className="w-full"
          onClick={resetValidationOnly}
        >
          仅清除校验报错 (resetValidation)
        </FormaButton>
        <FormaButton
          size="sm"
          variant="ghost"
          className="w-full"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={() => void resetForm()}
        >
          清空重置表单 (含二次确认)
        </FormaButton>
      </div>
    </div>
  );

  const visibleErrorList = Object.entries(visibleErrors) as Array<[FieldKey, string]>;

  return (
    <Shell item={item} code={code} filename="FormValidationDemo.tsx" controls={controls}>
      <FormaDefaultsProvider variant={fieldVariant} readOnly={readOnlyForm} className="w-full max-w-2xl">
      <form onSubmit={handleSubmit} noValidate className="w-full space-y-5">
        {/* Active Exemption Banner */}
        <FormaPresenceCollapse show={exemptFields.length > 0}>
          <div className="flex flex-wrap items-center gap-2 rounded-[var(--forma-radius)] border border-amber-200/80 bg-amber-50/60 px-3.5 py-2.5 dark:border-amber-900/50 dark:bg-amber-950/25">
            <span className="text-xs font-medium text-amber-800 dark:text-amber-300">
              当前已豁免校验 ({exemptFields.length})：
            </span>
            {exemptFields.map((key) => (
              <FormaTag
                key={key}
                size="sm"
                variant="soft"
                color="amber"
                closable
                onClose={() => toggleExempt(key)}
              >
                {FIELD_LABELS[key]}
              </FormaTag>
            ))}
          </div>
        </FormaPresenceCollapse>

        <FormaPresenceCollapse show={submittedOnce && visibleErrorList.length > 0}>
          <FormaAlert
            variant="error"
            title={`共有 ${visibleErrorList.length} 项表单字段未通过校验`}
            description={visibleErrorList
              .slice(0, 4)
              .map(([key, msg]) => `${FIELD_LABELS[key]}：${msg}`)
              .join('；')}
          />
        </FormaPresenceCollapse>

        {/* Section 1: Identity & Async Slug Check */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormaInput
            label={isExempt('workspaceName') ? '工作区名称（已豁免）' : '工作区名称 *'}
            placeholder="例如：Forma 设计中心"
            value={values.workspaceName}
            onChange={(e) => updateField('workspaceName', e.target.value)}
            onBlur={() => markTouched('workspaceName')}
            errorText={visibleErrors.workspaceName}
            helperText={isExempt('workspaceName') ? '已豁免校验 · 提交时自动跳过' : undefined}
            successText={
              !isExempt('workspaceName') &&
              !visibleErrors.workspaceName &&
              values.workspaceName.trim().length >= 2
                ? '名称格式有效'
                : undefined
            }
          />

          <FormaAffixInput
            label={
              isExempt('subdomain')
                ? '专属子域名（已豁免）'
                : '专属子域名（含异步重名检测）'
            }
            required={!isExempt('subdomain')}
            prefixAddon="https://"
            suffixAddon=".forma.design"
            placeholder="试试输入 admin 或 forma-ui"
            value={values.subdomain}
            loading={slugChecking}
            onChange={(v) => updateField('subdomain', v)}
            onBlur={() => markTouched('subdomain')}
            errorText={visibleErrors.subdomain}
            successText={
              !isExempt('subdomain') && !visibleErrors.subdomain && !slugChecking
                ? (slugAvailable ?? undefined)
                : undefined
            }
            helperText={
              isExempt('subdomain')
                ? '已豁免校验 · 提交时自动跳过'
                : !visibleErrors.subdomain && !slugAvailable && !slugChecking
                  ? '输入 admin / forma 可测试系统保留域名拦截'
                  : undefined
            }
          />
        </div>

        {/* Section 2: Email & Password + Cross-Field Match */}
        <FormaInput
          label={isExempt('adminEmail') ? '管理员企业邮箱（已豁免）' : '管理员企业邮箱 *'}
          type="email"
          placeholder="name@forma.design"
          value={values.adminEmail}
          onChange={(e) => updateField('adminEmail', e.target.value)}
          onBlur={() => markTouched('adminEmail')}
          errorText={visibleErrors.adminEmail}
          helperText={isExempt('adminEmail') ? '已豁免校验 · 提交时自动跳过' : undefined}
          successText={
            !isExempt('adminEmail') &&
            !visibleErrors.adminEmail &&
            values.adminEmail.trim().length > 0
              ? '邮箱格式校验通过'
              : undefined
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <FormaInput
              label={isExempt('password') ? '访问密码（已豁免）' : '访问密码 *'}
              type="password"
              placeholder="至少 8 位且包含字母与数字"
              value={values.password}
              onChange={(e) => updateField('password', e.target.value)}
              onBlur={() => markTouched('password')}
              errorText={visibleErrors.password}
              helperText={isExempt('password') ? '已豁免校验 · 提交时自动跳过' : undefined}
            />
            <FormaPresenceCollapse show={Boolean(values.password)}>
              <div className="space-y-1 pt-0.5">
                <div className="grid grid-cols-4 gap-1">
                  {[1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      className={`h-1 rounded-full transition-colors ${
                        level <= pwStrength.score
                          ? pwStrength.barColor
                          : 'bg-zinc-200 dark:bg-zinc-800'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex justify-between text-[11px] text-zinc-500">
                  <span>密码强度</span>
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">
                    {pwStrength.label}
                  </span>
                </div>
              </div>
            </FormaPresenceCollapse>
          </div>

          <FormaInput
            label={
              isExempt('confirmPassword')
                ? '确认访问密码（已豁免）'
                : '确认访问密码（跨字段联动校验）*'
            }
            type="password"
            placeholder="请再次输入密码"
            value={values.confirmPassword}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
            onBlur={() => markTouched('confirmPassword')}
            errorText={visibleErrors.confirmPassword}
            helperText={isExempt('confirmPassword') ? '已豁免校验 · 提交时自动跳过' : undefined}
            successText={
              !isExempt('confirmPassword') &&
              !visibleErrors.confirmPassword &&
              values.confirmPassword.length > 0 &&
              values.confirmPassword === values.password
                ? '两次密码输入完全一致'
                : undefined
            }
          />
        </div>

        {/* Section 3: Advanced Selectors */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormaCascader
            label={isExempt('teamPath') ? '归属研发团队（已豁免）' : '归属研发团队'}
            required={!isExempt('teamPath')}
            value={values.teamPath}
            onChange={(path) => updateField('teamPath', path)}
            onBlur={() => markTouched('teamPath')}
            options={ORG_CASCADER_TREE}
            errorText={visibleErrors.teamPath}
            helperText={isExempt('teamPath') ? '已豁免校验 · 提交时自动跳过' : undefined}
          />

          <FormaMultiSelect
            label={isExempt('stack') ? '核心技术栈（已豁免）' : '核心技术栈'}
            required={!isExempt('stack')}
            maxSelected={4}
            value={values.stack}
            onChange={(next) => updateField('stack', next)}
            onBlur={() => markTouched('stack')}
            options={TECH_STACK_OPTIONS}
            errorText={visibleErrors.stack}
            helperText={isExempt('stack') ? '已豁免校验 · 提交时自动跳过' : undefined}
          />
        </div>

        {/* Section 4: Date + Quota + OTP */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormaDatePicker
            label={isExempt('launchDate') ? '计划上线日期（已豁免）' : '计划上线日期'}
            required={!isExempt('launchDate')}
            value={values.launchDate}
            onChange={(d) => updateField('launchDate', d)}
            onBlur={() => markTouched('launchDate')}
            minDate={todayISO}
            errorText={visibleErrors.launchDate}
            helperText={isExempt('launchDate') ? '已豁免校验 · 提交时自动跳过' : undefined}
          />

          <FormaNumberInput
            label={
              isExempt('monthlyQuota')
                ? '月度构建配额（已豁免）'
                : '月度构建配额（10–500）'
            }
            required={!isExempt('monthlyQuota')}
            value={values.monthlyQuota}
            onChange={(n) => updateField('monthlyQuota', n)}
            onBlur={() => markTouched('monthlyQuota')}
            min={0}
            max={600}
            step={10}
            suffix="万次"
            errorText={visibleErrors.monthlyQuota}
            helperText={isExempt('monthlyQuota') ? '已豁免校验 · 提交时自动跳过' : undefined}
          />
        </div>

        <div className="flex flex-col gap-3 rounded-[var(--forma-radius)] border border-zinc-200/80 bg-zinc-50/70 p-4 sm:flex-row sm:items-end sm:justify-between dark:border-zinc-800/80 dark:bg-zinc-950/60">
          <FormaOtpInput
            label={isExempt('verifyCode') ? '6 位安全验证码（已豁免）' : '6 位安全验证码'}
            required={!isExempt('verifyCode')}
            length={6}
            value={values.verifyCode}
            onChange={(codeVal) => updateField('verifyCode', codeVal)}
            onBlur={() => markTouched('verifyCode')}
            errorText={visibleErrors.verifyCode}
            helperText={isExempt('verifyCode') ? '已豁免校验 · 提交时自动跳过' : undefined}
            successText={
              !isExempt('verifyCode') &&
              !visibleErrors.verifyCode &&
              values.verifyCode.length === 6
                ? '验证码格式就绪'
                : undefined
            }
          />
          <FormaButton
            size="sm"
            variant="outline"
            onClick={() => updateField('verifyCode', '482916')}
          >
            填入 482916
          </FormaButton>
        </div>

        {/* Policy Checkbox */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <FormaCheckbox
              checked={values.acceptedPolicy}
              onChange={(v) => {
                updateField('acceptedPolicy', v);
                markTouched('acceptedPolicy');
              }}
              label="我已阅读并同意《Forma UI 企业级数据合规与审计条款》"
            />
            {isExempt('acceptedPolicy') && (
              <FormaTag size="sm" variant="soft" color="amber">
                已豁免
              </FormaTag>
            )}
          </div>
          <FormaPresenceCollapse show={Boolean(visibleErrors.acceptedPolicy)}>
            <p className="pl-6 text-xs text-rose-600 dark:text-rose-400">
              {visibleErrors.acceptedPolicy}
            </p>
          </FormaPresenceCollapse>
        </div>

        {/* Submit Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <span className="font-mono text-xs tabular-nums text-zinc-500">
            校验通过 {validFieldCount} / {activeFieldsCount} 项
            {exemptFields.length > 0 && ` · 已豁免 ${exemptFields.length} 项`}
          </span>
          <div className="flex items-center gap-2.5">
            <FormaButton type="button" variant="ghost" size="sm" onClick={resetValidationOnly}>
              仅清报错
            </FormaButton>
            <FormaButton type="button" variant="outline" size="sm" onClick={() => void resetForm()}>
              重置
            </FormaButton>
            <FormaButton
              type="submit"
              size="sm"
              loading={submitting}
              disabled={readOnlyForm}
              leftIcon={<ClipboardCheck className="h-4 w-4" />}
            >
              提交并校验表单
            </FormaButton>
          </div>
        </div>

        <FormaPresenceCollapse show={Boolean(submittedPayload)}>
          {submittedPayload && (
            <div className="rounded-[var(--forma-radius)] border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>已通过全部非豁免项校验，生成提交载荷：</span>
              </div>
              <FormaScrollArea axis="x" size="sm" className="mt-2.5">
                <pre className="w-max min-w-full font-mono text-[11px] leading-relaxed">
                  <HighlightedCode
                    language="json"
                    theme="adaptive"
                    code={JSON.stringify(
                      {
                        workspaceName: submittedPayload.values.workspaceName || '(未填 · 已豁免)',
                        domain: submittedPayload.values.subdomain
                          ? `https://${submittedPayload.values.subdomain}.forma.design`
                          : '(未填 · 已豁免)',
                        adminEmail: submittedPayload.values.adminEmail || '(未填 · 已豁免)',
                        teamPath:
                          submittedPayload.values.teamPath.length > 0
                            ? submittedPayload.values.teamPath.join(' / ')
                            : '(未填 · 已豁免)',
                        stack: submittedPayload.values.stack,
                        launchDate: submittedPayload.values.launchDate || '(未填 · 已豁免)',
                        monthlyQuota: `${submittedPayload.values.monthlyQuota} 万次/月`,
                        exemptedFields: submittedPayload.exempted.map((k) => FIELD_LABELS[k]),
                      },
                      null,
                      2
                    )}
                  />
                </pre>
              </FormaScrollArea>
            </div>
          )}
        </FormaPresenceCollapse>
      </form>
      </FormaDefaultsProvider>
    </Shell>
  );
}
