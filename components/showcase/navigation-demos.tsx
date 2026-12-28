'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FolderOpen,
  Home,
  KeyRound,
  Layers,
  Rocket,
  RotateCcw,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
  Webhook,
} from 'lucide-react';
import {
  FormaBreadcrumb,
  FormaSideNav,
  FormaSteps,
  type FormaStepItem,
  type FormaStepsDirection,
  type FormaStepsVariant,
} from '@/components/forma/navigation';
import { FormaAutoHeight } from '@/components/forma/reveal';
import {
  FormaButton,
  FormaSegmentedControl,
  FormaSwitch,
} from '@/components/forma/ui';
import { useFormaTheme } from '@/components/forma/theme-provider';
import type { ComponentCatalogItem } from './component-demos';

type PlaygroundShellProps = {
  item: ComponentCatalogItem;
  code: string;
  filename: string;
  controls?: React.ReactNode;
  children: React.ReactNode;
};

const WIZARD_STEPS: FormaStepItem[] = [
  {
    id: 'meta',
    title: '基础信息',
    description: '命名与版本标签',
    icon: <Layers className="h-3.5 w-3.5" />,
  },
  {
    id: 'cluster',
    title: '集群配置',
    description: '节点区域与副本数',
    icon: <Cpu className="h-3.5 w-3.5" />,
  },
  {
    id: 'review',
    title: '安全校验',
    description: '权限与令牌审计',
    icon: <ShieldCheck className="h-3.5 w-3.5" />,
  },
  {
    id: 'launch',
    title: '发布上线',
    description: '灰度流量切换',
    icon: <Rocket className="h-3.5 w-3.5" />,
  },
];

const WIZARD_CONTENT = [
  {
    heading: '步骤 1 · 填写发布基础信息',
    summary: '确认语义化版本号与变更日志摘要，确保回滚快照可追溯。',
    metrics: [
      { label: '目标版本', value: 'v2.8.0-rc.2' },
      { label: '构建分支', value: 'release/2.8' },
      { label: '产物校验', value: 'SHA-256 已匹配' },
    ],
  },
  {
    heading: '步骤 2 · 分配计算集群与副本',
    summary: '在亚太与欧洲双区域开启自动弹性伸缩，保持 P99 响应低于 45ms。',
    metrics: [
      { label: '主区域', value: '上海 · ap-east-1' },
      { label: '最小副本', value: '4 节点' },
      { label: '内存配额', value: '2 GiB / Pod' },
    ],
  },
  {
    heading: '步骤 3 · 自动化安全与权限审计',
    summary: '检查环境变量脱敏状态、RBAC 最小权限边界及密钥轮换周期。',
    metrics: [
      { label: '敏感扫描', value: '0 高危项' },
      { label: '审批人', value: '林知夏 · 已签核' },
      { label: '证书有效期', value: '剩余 186 天' },
    ],
  },
  {
    heading: '步骤 4 · 执行灰度发布与健康探针',
    summary: '先导流 10% 生产流量观察 5 分钟，无错误率抬升后自动全量切换。',
    metrics: [
      { label: '灰度比例', value: '10% → 100%' },
      { label: '健康探针', value: 'HTTP 200 · 正常' },
      { label: '预计耗时', value: '约 2 分钟' },
    ],
  },
];

const FULL_CRUMB_PATH = [
  { id: 'home', label: '工作台', icon: <Home className="h-3.5 w-3.5" /> },
  { id: 'org', label: 'Forma 设计系统', icon: <FolderOpen className="h-3.5 w-3.5" /> },
  { id: 'pkg', label: '核心组件库' },
  { id: 'nav', label: '导航与切页' },
  { id: 'steps', label: '发布向导配置' },
];

const SIDENAV_PAGES: Record<
  string,
  { title: string; subtitle: string; statLabel: string; statValue: string; detail: string }
> = {
  overview: {
    title: '系统运行概览',
    subtitle: '过去 24 小时核心接口与页面路由切换指标',
    statLabel: '平均切页耗时',
    statValue: '18.4 ms',
    detail: '采用按需水合与 GPU 合成过渡，子页面切换无需整页刷新，保持左侧导航焦点稳定。',
  },
  members: {
    title: '成员与角色权限',
    subtitle: '管理工作区协作者的读写边界与审批流角色',
    statLabel: '活跃协作者',
    statValue: '24 人',
    detail: '支持按角色分组分配组件发布、令牌修改与审计查看权限，变更实时同步。',
  },
  audit: {
    title: '操作审计日志',
    subtitle: '记录关键发布步骤、配置回滚与权限变更轨迹',
    statLabel: '本周事件数',
    statValue: '1,284 条',
    detail: '所有敏感操作保留操作者、时间戳与前后快照差异，支持按时间区间导出归档。',
  },
  apikeys: {
    title: 'API 访问密钥',
    subtitle: '为 CI/CD 流水线签发只读或受限作用域密钥',
    statLabel: '生效密钥',
    statValue: '6 个',
    detail: '建议每 90 天执行一次无感密钥轮换，并开启异常 IP 调用告警拦截。',
  },
  webhooks: {
    title: 'Webhook 回调订阅',
    subtitle: '将版本发布与构建结果实时推送至内部通知通道',
    statLabel: '投递成功率',
    statValue: '99.94%',
    detail: '失败事件自动触发指数退避重试，支持在控制台查看完整请求头与响应体。',
  },
};

export function StepsNavigationDemo({
  item,
  Shell,
}: {
  item: ComponentCatalogItem;
  Shell: React.ComponentType<PlaygroundShellProps>;
}) {
  const { toast } = useFormaTheme();
  const [currentStep, setCurrentStep] = useState(1);
  const [stepsVariant, setStepsVariant] = useState<FormaStepsVariant>('default');
  const [stepsDirection, setStepsDirection] = useState<FormaStepsDirection>('horizontal');
  const [stepStatus, setStepStatus] = useState<'process' | 'error' | 'finish'>('process');
  const [clickable, setClickable] = useState(true);
  const [loading, setLoading] = useState(false);

  const [crumbDepth, setCrumbDepth] = useState(5);
  const [crumbSeparator, setCrumbSeparator] = useState<'chevron' | 'slash'>('chevron');
  const [collapseCrumb, setCollapseCrumb] = useState(false);

  const [activeNavId, setActiveNavId] = useState('overview');

  const activeWizard = WIZARD_CONTENT[currentStep] ?? WIZARD_CONTENT[0];
  const activeSidePage = SIDENAV_PAGES[activeNavId] ?? SIDENAV_PAGES.overview;

  const visibleCrumbs = FULL_CRUMB_PATH.slice(0, crumbDepth).map((c, idx) => ({
    ...c,
    onClick: () => {
      setCrumbDepth(idx + 1);
      toast({
        variant: 'info',
        title: `已跳转至「${c.label}」`,
        description: `当前路径深度：${idx + 1} 级`,
      });
    },
  }));

  const code = `import { FormaSteps, FormaBreadcrumb, FormaSideNav } from '@/components/forma/navigation';

<FormaSteps
  current={${currentStep}}
  variant="${stepsVariant}"
  direction="${stepsDirection}"
  status="${stepStatus}"${clickable ? '\n  clickable' : ''}${loading ? '\n  loading' : ''}
  onChange={setCurrentStep}
  steps={[
    { id: 'meta', title: '基础信息', description: '命名与版本标签' },
    { id: 'cluster', title: '集群配置', description: '节点区域与副本数' },
    { id: 'review', title: '安全校验', description: '权限与令牌审计' },
    { id: 'launch', title: '发布上线', description: '灰度流量切换' },
  ]}
/>

<FormaBreadcrumb
  separator="${crumbSeparator}"${collapseCrumb ? '\n  maxItems={3}' : ''}
  items={breadcrumbItems}
/>`;

  return (
    <Shell
      item={item}
      code={code}
      filename="StepsNavigationDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              步骤条形态 (variant)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={stepsVariant}
                onChange={setStepsVariant}
                options={[
                  { value: 'default', label: '标准节点' },
                  { value: 'dot', label: '极简圆点' },
                  { value: 'navigation', label: '导航切页' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              排布方向 (direction)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={stepsDirection}
                disabled={stepsVariant === 'navigation'}
                onChange={setStepsDirection}
                options={[
                  { value: 'horizontal', label: '水平展开' },
                  { value: 'vertical', label: '纵向时间轴' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              当前步骤状态 (status)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={stepStatus}
                onChange={setStepStatus}
                options={[
                  { value: 'process', label: '进行中' },
                  { value: 'error', label: '校验异常' },
                  { value: 'finish', label: '已完成' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <FormaSwitch
              checked={clickable}
              onChange={setClickable}
              label="允许点击直达步骤"
              description="点击任意步骤节点即可直接切换"
            />
            <FormaSwitch
              checked={collapseCrumb}
              onChange={setCollapseCrumb}
              label="面包屑超长省略 (maxItems)"
            />
            <FormaSwitch
              checked={loading}
              onChange={setLoading}
              label="加载锁定态 (loading)"
              description="模拟步骤提交或子页拉取期间的防误触锁定"
            />
          </div>
        </div>
      }
    >
      <div className="w-full space-y-8">
        {/* 1. Steps Wizard */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                FormaSteps · 多步骤发布向导
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                支持标准编号、圆点节点与顶部切页导航三种变体，连接线实时跟随进度动画。
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
              STEP {currentStep + 1} / {WIZARD_STEPS.length}
            </span>
          </div>

          <div
            className={
              stepsDirection === 'vertical' && stepsVariant !== 'navigation'
                ? 'grid grid-cols-1 gap-6 md:grid-cols-[230px_minmax(0,1fr)]'
                : 'space-y-5'
            }
          >
            <FormaSteps
              steps={WIZARD_STEPS}
              current={currentStep}
              variant={stepsVariant}
              direction={stepsDirection}
              status={stepStatus}
              clickable={clickable}
              loading={loading}
              onChange={(idx) => {
                setCurrentStep(idx);
                if (stepStatus === 'error') setStepStatus('process');
              }}
            />

            <div className="rounded-[var(--forma-radius-lg)] border border-zinc-200/90 bg-white/90 p-5 dark:border-zinc-800 dark:bg-zinc-900/90">
              <FormaAutoHeight duration={0.22}>
                <AnimatePresence initial={false} mode="wait">
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-4"
                  >
                    <div>
                      <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {activeWizard.heading}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                        {activeWizard.summary}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {activeWizard.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="rounded-[var(--forma-radius)] border border-zinc-100 bg-zinc-50/80 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/60"
                        >
                          <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
                            {m.label}
                          </div>
                          <div className="mt-0.5 font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100">
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </FormaAutoHeight>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                <FormaButton
                  size="sm"
                  variant="ghost"
                  disabled={currentStep === 0 || loading}
                  leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
                  onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
                >
                  上一步
                </FormaButton>
                <div className="flex items-center gap-2">
                  <FormaButton
                    size="sm"
                    variant="outline"
                    disabled={loading}
                    leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setCurrentStep(0);
                      setStepStatus('process');
                    }}
                  >
                    重置流程
                  </FormaButton>
                  {currentStep < WIZARD_STEPS.length - 1 ? (
                    <FormaButton
                      size="sm"
                      loading={loading}
                      rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
                      onClick={() => setCurrentStep((s) => Math.min(WIZARD_STEPS.length - 1, s + 1))}
                    >
                      下一步
                    </FormaButton>
                  ) : (
                    <FormaButton
                      size="sm"
                      loading={loading}
                      onClick={() => {
                        setStepStatus('finish');
                        toast({
                          variant: 'success',
                          title: '发布流程已全部完成',
                          description: 'v2.8.0-rc.2 已进入灰度健康巡检阶段。',
                        });
                      }}
                    >
                      确认发布
                    </FormaButton>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Breadcrumb */}
        <div className="space-y-3 border-t border-zinc-200/80 pt-6 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              FormaBreadcrumb · 层级面包屑切页
            </p>
            <div className="flex items-center gap-2">
              <FormaSegmentedControl
                size="sm"
                value={crumbSeparator}
                onChange={setCrumbSeparator}
                options={[
                  { value: 'chevron', label: '尖括号' },
                  { value: 'slash', label: '斜杠' },
                ]}
              />
              {crumbDepth < FULL_CRUMB_PATH.length && (
                <FormaButton
                  size="sm"
                  variant="outline"
                  color="accent"
                  onClick={() => setCrumbDepth(FULL_CRUMB_PATH.length)}
                >
                  恢复完整路径
                </FormaButton>
              )}
            </div>
          </div>

          <div className="rounded-[var(--forma-radius)] border border-zinc-200/80 bg-white/85 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/85">
            <FormaBreadcrumb
              key={`${collapseCrumb}-${crumbDepth}`}
              items={visibleCrumbs}
              separator={crumbSeparator}
              maxItems={collapseCrumb ? 3 : undefined}
              loading={loading}
            />
          </div>
        </div>

        {/* 3. SideNav Vertical Page Switcher */}
        <div className="space-y-3 border-t border-zinc-200/80 pt-6 dark:border-zinc-800">
          <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            FormaSideNav · 侧边分组切页导航
          </p>
          <div className="grid grid-cols-1 gap-4 rounded-[var(--forma-radius-lg)] border border-zinc-200/90 bg-white/90 p-4 sm:grid-cols-[200px_minmax(0,1fr)] dark:border-zinc-800 dark:bg-zinc-900/90">
            <div className="border-b border-zinc-100 pb-3 sm:border-r sm:border-b-0 sm:pr-3 sm:pb-0 dark:border-zinc-800">
              <FormaSideNav
                activeId={activeNavId}
                onChange={setActiveNavId}
                loading={loading}
                groups={[
                  {
                    id: 'general',
                    title: '常规管理',
                    items: [
                      {
                        id: 'overview',
                        label: '运行概览',
                        icon: <Activity className="h-3.5 w-3.5" />,
                      },
                      {
                        id: 'members',
                        label: '成员权限',
                        icon: <Users className="h-3.5 w-3.5" />,
                        count: 24,
                      },
                      {
                        id: 'audit',
                        label: '审计日志',
                        icon: <ScrollText className="h-3.5 w-3.5" />,
                        count: '1.2k',
                      },
                    ],
                  },
                  {
                    id: 'dev',
                    title: '开发与集成',
                    items: [
                      {
                        id: 'apikeys',
                        label: 'API 密钥',
                        icon: <KeyRound className="h-3.5 w-3.5" />,
                        count: 6,
                      },
                      {
                        id: 'webhooks',
                        label: 'Webhook 订阅',
                        icon: <Webhook className="h-3.5 w-3.5" />,
                      },
                      {
                        id: 'billing',
                        label: '账单配额（即将开放）',
                        icon: <Settings className="h-3.5 w-3.5" />,
                        disabled: true,
                      },
                    ],
                  },
                ]}
              />
            </div>

            <div className="min-w-0 px-1 py-1 sm:px-2">
              <FormaAutoHeight duration={0.2}>
                <AnimatePresence initial={false} mode="wait">
                  <motion.div
                    key={activeNavId}
                    initial={{ opacity: 0, x: 6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -4 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {activeSidePage.title}
                        </h4>
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {activeSidePage.subtitle}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
                          {activeSidePage.statLabel}
                        </div>
                        <div className="font-mono text-base font-semibold tabular-nums text-[var(--forma-accent)]">
                          {activeSidePage.statValue}
                        </div>
                      </div>
                    </div>

                    <p className="rounded-[var(--forma-radius)] border border-zinc-100 bg-zinc-50/75 p-3.5 text-xs leading-relaxed text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                      {activeSidePage.detail}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </FormaAutoHeight>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
