'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Copy,
  Download,
  FileText,
  Layers,
  ListChecks,
  Loader2,
  Lock,
  Mail,
  Plus,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Waves,
} from 'lucide-react';
import avatarDesigner from '@/src/assets/images/avatar_product_designer_1798017038289.jpg';
import avatarEngineer from '@/src/assets/images/avatar_frontend_engineer_1798017037032.jpg';
import {
  FormaAccordion,
  FormaAlert,
  FormaAvatar,
  FormaBackdrop,
  type FormaBackdropBlur,
  type FormaBackdropTone,
  FormaButton,
  type FormaButtonColor,
  type FormaButtonSize,
  type FormaButtonSpaced,
  type FormaButtonVariant,
  FormaCheckbox,
  FormaDrawer,
  FormaInput,
  type FormaInputIconColor,
  FormaModal,
  type FormaPlacement,
  FormaPopover,
  FormaProgress,
  FormaRadioGroup,
  type FormaRadioOrientation,
  type FormaRadioVariant,
  FormaSegmentedControl,
  FormaSelect,
  FormaSlider,
  type FormaSliderThumbLabel,
  type FormaSliderVariant,
  FormaSwitch,
  FormaTabs,
  type FormaTabsVariant,
  FormaTextarea,
  FormaTooltip,
} from '@/components/forma/ui';
import {
  FormaDataTable,
  type MemberRow,
  type TableColumnKey,
  type TableGroupBy,
  type TablePaginationMode,
  type TableQueryState,
  type TableViewState,
} from '@/components/forma/data-table';
import { TEAM_MEMBERS_SEED } from '@/lib/members-data';
import { FormaRippleSurface, type RippleTone } from '@/components/forma/ripple';
import { FormaScrollArea } from '@/components/forma/scroll-area';
import {
  type ToastPosition,
  type ToastTransition,
  useFormaTheme,
} from '@/components/forma/theme-provider';
import { CodeBlock } from './code-block';
import {
  AdvancedInputsDemo,
  AdvancedSelectsDemo,
  ColorPickerDemo,
  FormValidationDemo,
  TimePickerDemo,
} from './form-demos';
import {
  CardDemo,
  InteractiveListDemo,
  LayoutGridDemo,
  ProgressDemo,
} from './layout-demos';
import { StepsNavigationDemo } from './navigation-demos';
import { PaginationDemo } from './pagination-demo';
import { TagChipDemo } from './tag-demos';
import {
  AutocompleteComboboxDemo,
  BottomSheetDemo,
  ConfirmDialogDemo,
  DefaultsDensityDemo,
  FileUploadDemo,
  MenuContextDemo,
  RangeSliderDemo,
  RatingDemo,
  SpeedDialDemo,
} from './vuetify-input-overlay-demos';
import {
  BadgeDemo,
  DividerDemo,
  EmptyStateDemo,
  SkeletonLoaderDemo,
  SparklineDemo,
  TimelineDemo,
  TreeViewDemo,
  VirtualScrollDemo,
} from './vuetify-display-demos';

export type ComponentDemoId =
  | 'button'
  | 'ripple'
  | 'segmented'
  | 'defaults-density'
  | 'layout-grid'
  | 'card'
  | 'divider'
  | 'input'
  | 'advanced-inputs'
  | 'file-upload'
  | 'selection'
  | 'select'
  | 'slider'
  | 'range-slider'
  | 'rating'
  | 'autocomplete-combobox'
  | 'advanced-selects'
  | 'time-picker'
  | 'color-picker'
  | 'form-validation'
  | 'backdrop'
  | 'overlays'
  | 'bottom-sheet'
  | 'confirm-dialog'
  | 'speed-dial'
  | 'menu-context'
  | 'feedback'
  | 'progress'
  | 'skeleton'
  | 'empty-state'
  | 'tooltip-popover'
  | 'tag-chip'
  | 'badge'
  | 'avatar'
  | 'interactive-list'
  | 'table'
  | 'pagination'
  | 'treeview'
  | 'timeline'
  | 'virtual-scroll'
  | 'sparkline'
  | 'tabs'
  | 'accordion'
  | 'steps-nav'
  | 'scroll-area';

export interface ComponentCatalogItem {
  id: ComponentDemoId;
  name: string;
  zhName: string;
  category: '基础操作' | '布局容器' | '表单输入' | '反馈浮层' | '数据展示';
  summary: string;
  traits: string[];
}

export const COMPONENT_CATALOG: ComponentCatalogItem[] = [
  {
    id: 'button',
    name: 'Button',
    zhName: '按钮',
    category: '基础操作',
    summary: '支持五种语义层级、可配置色彩的线框与幽灵按钮、三种尺寸比例、点击原点波纹与加载态。',
    traits: ['彩色线框配置', '点击原点波纹', '5 种变体'],
  },
  {
    id: 'ripple',
    name: 'RippleSurface',
    zhName: '点击波纹容器',
    category: '基础操作',
    summary: '为任意卡片、列表项或自定义触控区域注入跟随点击坐标扩散的物理水波反馈。',
    traits: ['坐标原点计算', '三套波纹色调', '纯合成层动画'],
  },
  {
    id: 'segmented',
    name: 'SegmentedControl',
    zhName: '分段控制器',
    category: '基础操作',
    summary: '在互斥视图或筛选状态间进行单行切换，具备平滑弹簧滑块过渡。',
    traits: ['layoutId 过渡', '单行防折行', 'ARIA tablist'],
  },
  {
    id: 'defaults-density',
    name: 'Defaults & Density',
    zhName: '密度与局部属性注入',
    category: '基础操作',
    summary: '全局三档视觉密度（紧凑/适中/标准）与局部 FormaDefaultsProvider 属性注入，一键统一子树控件的密度、外观变体与只读/加载态。',
    traits: ['3 档全局密度', '局部属性作用域', 'Outlined/Filled/Underlined'],
  },
  {
    id: 'layout-grid',
    name: 'Row & Col Grid',
    zhName: '栅格布局',
    category: '布局容器',
    summary: '基于 24 列体系的响应式 Row / Col 栅格系统，支持双向 Gutter 间距、对齐方式、Offset 偏移、Order 排序与弹性 Flex 混排。',
    traits: ['24 列响应式', '双向 Gutter 间距', 'Offset / Order / Flex'],
  },
  {
    id: 'card',
    name: 'Card',
    zhName: '卡片容器',
    category: '布局容器',
    summary: '独立可组合的基础内容容器，提供描边、浮层、磨砂与柔底四种外观，内置点击波纹、选中态、骨架加载与平滑折叠能力。',
    traits: ['4 种视觉外观', '可选波纹与选中态', '平滑折叠与骨架态'],
  },
  {
    id: 'divider',
    name: 'Divider',
    zhName: '分割线',
    category: '布局容器',
    summary: '克制的 1px 水平与垂直分隔原语，支持实线/虚线/点线样式与左中右对齐的内嵌分段标题。',
    traits: ['水平与垂直方向', '3 种线型样式', '内嵌标题对齐'],
  },
  {
    id: 'input',
    name: 'Input & Textarea',
    zhName: '文本输入',
    category: '表单输入',
    summary: '带前缀图标、一键清空、密码可见切换与明确语义校验文案的表单输入控件。',
    traits: ['语义图标校验', '字符计数', '密码显隐切换'],
  },
  {
    id: 'advanced-inputs',
    name: 'Number / OTP / Tag / Affix',
    zhName: '进阶输入框',
    category: '表单输入',
    summary: '涵盖可选增减按钮与小数精度控制的数字输入框、分段验证码粘贴、回车创建标签与前后缀复合输入框。',
    traits: ['可选增减按钮', '小数与精度控制', '边界自动钳制'],
  },
  {
    id: 'file-upload',
    name: 'FileUpload',
    zhName: '文件上传',
    category: '表单输入',
    summary: '提供拖拽区与紧凑输入框双形态，支持多文件队列、类型与体积校验、本地图片缩略图预览、实时进度条与失败重试。',
    traits: ['拖拽与紧凑双形态', '缩略图与进度队列', '失败重试与锁定'],
  },
  {
    id: 'selection',
    name: 'Switch / Checkbox / Radio',
    zhName: '选择控件',
    category: '表单输入',
    summary: '覆盖即时开关、多选半选态及标准/卡片单选组的完整布尔与枚举选择方案。',
    traits: ['Indeterminate 半选', '弹簧拨动', '标准与卡片单选'],
  },
  {
    id: 'select',
    name: 'Select',
    zhName: '下拉选择',
    category: '表单输入',
    summary: '支持实时关键词检索过滤、右侧元信息标注、Esc 快捷键关闭与加载锁定的标准单选下拉菜单。',
    traits: ['内置检索过滤', '元信息副标', '键盘 Esc 关闭'],
  },
  {
    id: 'slider',
    name: 'Slider',
    zhName: '数值滑块',
    category: '表单输入',
    summary: '物理弹簧阻尼驱动的高精度数值滑块，提供标准细轨与 Switch 胶囊轨双形态、离散步进刻度与可点击档位标签。',
    traits: ['弹簧阻尼跟手', '细轨 / 胶囊双形态', '刻度点与档位标签'],
  },
  {
    id: 'range-slider',
    name: 'RangeSlider',
    zhName: '区间滑块',
    category: '表单输入',
    summary: '双头阻尼弹簧区间滑块，支持最小跨度约束（minGap）、细轨与 Switch 胶囊轨切换以及步进刻度显示。',
    traits: ['双滑块弹簧阻尼', '最小跨度约束', '细轨 / 胶囊双形态'],
  },
  {
    id: 'rating',
    name: 'Rating',
    zhName: '星级评分',
    category: '表单输入',
    summary: '支持 0.5 半星精度、星标/红心/热度/点赞 4 套图标变体、4 套语义色系与只读均值展示的评分组件。',
    traits: ['0.5 半星精度', '4 套图标与色系', '分档文案与只读态'],
  },
  {
    id: 'autocomplete-combobox',
    name: 'Autocomplete & Combobox',
    zhName: '联想检索与组合框',
    category: '表单输入',
    summary: '面向远程异步检索高亮的自动完成输入框，以及支持同时勾选预设与回车新建自定义条目的自由组合框。',
    traits: ['异步搜索高亮', '键盘 ↑↓ 选择', '回车自由新建'],
  },
  {
    id: 'advanced-selects',
    name: 'Multi / Cascader / Date',
    zhName: '进阶选择器',
    category: '表单输入',
    summary: '多选标签下拉、分组描述列表、宽幅多级联动级联，以及支持区间与精确时刻的日历选择器。',
    traits: ['宽幅多级联动画板', '日期区间 + 时刻', '标签平滑过渡'],
  },
  {
    id: 'time-picker',
    name: 'TimePicker',
    zhName: '时间选择器',
    category: '表单输入',
    summary: '独立单时刻与时间区间滚动选择器，支持精确到秒、可配置分钟步进间隔与起止时间自动校准。',
    traits: ['单点与区间双模式', '秒级列平滑展开', '步进间隔可配'],
  },
  {
    id: 'color-picker',
    name: 'ColorPicker',
    zhName: '颜色选择器',
    category: '表单输入',
    summary: '2D HSV 饱和度/明度色盘、色相与 Alpha 透明度通道滑块，支持 HEX / RGB / HSL 格式切换与推荐色板。',
    traits: ['2D HSV 色盘', 'Alpha 透明通道', 'HEX / RGB / HSL'],
  },
  {
    id: 'form-validation',
    name: 'Form Validation',
    zhName: '表单验证体系',
    category: '表单输入',
    summary: '串联全套输入与选择控件的实时/失焦/提交多模式校验引擎，涵盖指定项豁免策略、平滑容器展开与异步重名检测。',
    traits: ['三档校验时机', '支持字段豁免', '异步重名检查'],
  },
  {
    id: 'backdrop',
    name: 'Backdrop',
    zhName: '遮罩层',
    category: '反馈浮层',
    summary: '独立可复用的隔离遮罩原语，支持全页 Portal 与局部容器双模式，彻底阻断底层点击、滚轮与焦点穿透。',
    traits: ['点击与滚轮隔离', '键盘焦点锁定', '全页 / 局部双模式'],
  },
  {
    id: 'overlays',
    name: 'Modal & Drawer',
    zhName: '弹窗与抽屉',
    category: '反馈浮层',
    summary: '基于 FormaBackdrop 挂载至整个页面顶层的居中对话框与侧边抽屉，支持长内容零占位内部滚动。',
    traits: ['全局 Portal 挂载', '内置零占位滚动', '操作完全隔离'],
  },
  {
    id: 'bottom-sheet',
    name: 'BottomSheet',
    zhName: '底部操作面板',
    category: '反馈浮层',
    summary: '自底部弹性滑出的动作面板，支持居中内嵌与全宽通栏双模式、加载提交锁与内部零占位滚动。',
    traits: ['弹性底部滑入', '内嵌 / 通栏双模式', '提交加载锁定'],
  },
  {
    id: 'confirm-dialog',
    name: 'ConfirmDialog',
    zhName: '命令式确认框',
    category: '反馈浮层',
    summary: '基于 useFormaConfirm Hook 的一行 await 二次确认弹窗，内置标准/警告/高危语义与异步任务自动加载锁。',
    traits: ['零样板 Promise 调用', '3 种风险语义', '异步执行自动锁定'],
  },
  {
    id: 'speed-dial',
    name: 'SpeedDial',
    zhName: '悬浮快捷拨号',
    category: '反馈浮层',
    summary: '点击主操作球向上/下/左/右四向阶梯式展开的快捷动作菜单，适合画布工具栏与高频新建入口。',
    traits: ['4 个展开方向', '阶梯弹簧动效', '外部点击自动收起'],
  },
  {
    id: 'menu-context',
    name: 'Menu & ContextMenu',
    zhName: '动作与右键菜单',
    category: '反馈浮层',
    summary: '标准化下拉动作菜单与鼠标右键上下文菜单，支持分组标题、快捷键标注、勾选状态、危险操作、二级子菜单与键盘方向键导航。',
    traits: ['右键上下文菜单', '多级子菜单', '快捷键与 ↑↓ 导航'],
  },
  {
    id: 'feedback',
    name: 'Toast & Alert',
    zhName: '全局通知与提示',
    category: '反馈浮层',
    summary: '支持 6 种屏幕方位与 4 种出入过渡动效的全局堆叠 Toast，以及页面内联语义提示横幅。',
    traits: ['6 方位精准定位', '4 种出入过渡', '4 种语义状态'],
  },
  {
    id: 'progress',
    name: 'Progress',
    zhName: '多形态进度条',
    category: '反馈浮层',
    summary: '覆盖标准线性、双层缓冲、分段步进、360° 环形、270° 仪表盘圆弧与多段占比条的全场景进度可视化原语。',
    traits: ['6 种进度形态', '斜纹与不确定态', '多段交互高亮'],
  },
  {
    id: 'skeleton',
    name: 'SkeletonLoader',
    zhName: '通用骨架屏',
    category: '反馈浮层',
    summary: '内置卡片、文章、头像列表、表格行、个人资料与指标卡 6 套预设模板，支持扫光/呼吸动效与真实内容淡入切换。',
    traits: ['6 套布局预设', '扫光 / 呼吸动效', '真实内容平滑淡入'],
  },
  {
    id: 'empty-state',
    name: 'EmptyState',
    zhName: '空状态容器',
    category: '反馈浮层',
    summary: '统一覆盖空列表、无搜索结果、加载异常与无访问权限 4 种业务缺省场景，内置主/次操作引导按钮。',
    traits: ['4 种语义场景', '主次操作引导', '明暗主题适配'],
  },
  {
    id: 'tooltip-popover',
    name: 'Tooltip & Popover',
    zhName: '悬停提示与气泡',
    category: '反馈浮层',
    summary: '支持 8 个方位精准定位与指向箭头的悬停提示框，以及可承载交互控件与加载锁定的点击气泡卡片。',
    traits: ['8 方位可选', '指向箭头开关', '键盘聚焦触发'],
  },
  {
    id: 'tag-chip',
    name: 'Tag & Chip',
    zhName: '标签与信息芯片',
    category: '数据展示',
    summary: '涵盖 7 色系 4 形态语义状态标签、可筛选与带头像的交互芯片，以及支持动态增删和超长折叠的平滑动效标签组。',
    traits: ['4 种标签形态', '交互筛选与头像芯片', '动态增删与折叠'],
  },
  {
    id: 'badge',
    name: 'Badge',
    zhName: '角标徽章',
    category: '数据展示',
    summary: '可叠加于头像、按钮与图标四角的未读计数、99+ 封顶与状态红点徽章，计数归零自动平滑收起。',
    traits: ['红点与 99+ 计数', '4 个方位可选', '4 种语义色系'],
  },
  {
    id: 'avatar',
    name: 'Avatar',
    zhName: '头像与状态',
    category: '数据展示',
    summary: '支持高清图片与首字母安全降级、多尺寸阶梯、头像堆叠组与加载骨架状态的身份标识组件。',
    traits: ['首字母自动降级', '3 种尺寸阶梯', '加载骨架状态'],
  },
  {
    id: 'interactive-list',
    name: 'Interactive List',
    zhName: '动态交互列表',
    category: '数据展示',
    summary: '支持拖拽排序、动态增删过渡、置顶与星标、行内平滑展开详情、多选批处理工具栏与实时筛选的富交互列表。',
    traits: ['拖拽物理排序', '多选批处理栏', '平滑增删与展开'],
  },
  {
    id: 'table',
    name: 'DataTable',
    zhName: '高密度数据表格',
    category: '数据展示',
    summary: '支持左右列固定、行展开详情、按字段折叠分组、自定义可见列、本地/服务端分页与异步加载锁定的企业级表格。',
    traits: ['行展开与行分组', '列显隐与左右固定', '本地 / 服务端分页'],
  },
  {
    id: 'pagination',
    name: 'Pagination',
    zhName: '分页导航',
    category: '数据展示',
    summary: '独立可复用的分页控件，提供描边、柔底、极简、连体与下划线 5 种视觉风格、3 种圆角形态与 5 种排布布局，所有子控件均可按需开关。',
    traits: ['5 种视觉样式', '5 种排布布局', '按需子控件组合'],
  },
  {
    id: 'treeview',
    name: 'TreeView',
    zhName: '树形控件',
    category: '数据展示',
    summary: '面向目录结构与角色权限树的层级组件，内置父子三态联动勾选、关键词检索自动展开高亮与异步子节点懒加载。',
    traits: ['父子三态联动', '搜索高亮展开', '异步懒加载'],
  },
  {
    id: 'timeline',
    name: 'Timeline',
    zhName: '时间轴',
    category: '数据展示',
    summary: '面向版本发布、审批流与操作审计的事件时间线，提供标准左轴、左右交替与紧凑列表三种排布形态。',
    traits: ['3 种排布方式', '自定义语义图标', '骨架加载态'],
  },
  {
    id: 'virtual-scroll',
    name: 'VirtualScroll',
    zhName: '虚拟滚动列表',
    category: '数据展示',
    summary: '窗口化虚拟列表引擎，轻松承载 10,000 至 50,000+ 行记录并始终仅渲染可视窗口内 DOM，支持程序化跳转与实时检索。',
    traits: ['万级数据 60fps', '仅挂载可见 DOM', '程序化行号跳转'],
  },
  {
    id: 'sparkline',
    name: 'Sparkline',
    zhName: '微趋势图',
    category: '数据展示',
    summary: '可直接嵌入 KPI 卡片与表格单元格的轻量 SVG 微型趋势图，支持面积、折线与柱状 3 种形态及悬停数值探针。',
    traits: ['面积 / 折线 / 柱状', '贝塞尔平滑开关', '悬停数值探针'],
  },
  {
    id: 'tabs',
    name: 'Tabs',
    zhName: '选项卡',
    category: '数据展示',
    summary: '提供下划线、胶囊、卡片与纵向侧边 4 种视觉形态的切页容器，支持图标、计数徽标、禁用项与弹簧指示条。',
    traits: ['4 种视觉形态', 'layoutId 弹簧条', '支持图标与计数'],
  },
  {
    id: 'accordion',
    name: 'Accordion',
    zhName: '手风琴折叠',
    category: '数据展示',
    summary: '基于平滑高度动画的分组折叠面板，支持副标题摘要、单/多展开控制与加载锁定状态。',
    traits: ['平滑高度展开', '摘要与图标旋转', '无障碍 ARIA'],
  },
  {
    id: 'steps-nav',
    name: 'Steps & Navigation',
    zhName: '步骤条与切页导航',
    category: '数据展示',
    summary: '面向多步向导、路径层级与分组子页切换的导航组件集，涵盖标准/圆点/切页型步骤条、可折叠面包屑与侧边导航栏。',
    traits: ['3 种步骤条变体', '面包屑路径折叠', '侧边分组切页'],
  },
  {
    id: 'scroll-area',
    name: 'ScrollArea',
    zhName: '悬浮滚动容器',
    category: '数据展示',
    summary: '彻底隐藏原生滚动槽，采用绝对定位悬浮滑块，绝不占用容器任何宽度或高度，支持自动淡入淡出与拖拽。',
    traits: ['零宽零高占位', '悬停平滑加宽', '支持纵向/横向/双向'],
  },
];

export const INITIAL_MEMBERS: MemberRow[] = TEAM_MEMBERS_SEED.map((member) => {
  if (member.id === 'm-1') return { ...member, avatar: avatarDesigner };
  if (member.id === 'm-2') return { ...member, avatar: avatarEngineer };
  return { ...member };
});

function PlaygroundShell({
  item,
  code,
  filename,
  controls,
  children,
}: {
  item: ComponentCatalogItem;
  code: string;
  filename: string;
  controls?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [tab, setTab] = useState<'preview' | 'code'>('preview');
  const [gridBg, setGridBg] = useState(true);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-zinc-200 pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-zinc-800">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>{item.category}</span>
            <span aria-hidden="true">/</span>
            <span className="font-mono text-zinc-700 dark:text-zinc-300">{item.name}</span>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {item.name} · {item.zhName}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {item.summary}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {item.traits.map((trait, index) => (
              <React.Fragment key={trait}>
                {index > 0 && <span aria-hidden="true">·</span>}
                <span>{trait}</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {tab === 'preview' && (
            <button
              type="button"
              onClick={() => setGridBg((prev) => !prev)}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--forma-radius)] border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>{gridBg ? '隐藏网格' : '显示网格'}</span>
            </button>
          )}
          <FormaSegmentedControl
            size="sm"
            ariaLabel="切换预览与代码"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'preview', label: '交互画布' },
              { value: 'code', label: 'TSX 代码' },
            ]}
          />
        </div>
      </div>

      {/* Main Content Area */}
      {tab === 'preview' ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div
            className={`relative z-20 flex min-h-[300px] flex-col items-center justify-center rounded-[var(--forma-radius-lg)] border border-zinc-200/80 bg-white/75 backdrop-blur-md p-6 sm:p-10 dark:border-zinc-800/80 dark:bg-zinc-900/75 ${
              gridBg ? 'forma-grid-surface' : ''
            } ${controls ? 'xl:col-span-8' : 'xl:col-span-12'}`}
          >
            {children}
          </div>

          {controls && (
            <div className="relative z-10 rounded-[var(--forma-radius-lg)] border border-zinc-200/80 bg-white/80 backdrop-blur-md p-5 xl:col-span-4 dark:border-zinc-800/80 dark:bg-zinc-900/75">
              <div className="mb-4 flex items-center gap-2 border-b border-zinc-100 pb-3 dark:border-zinc-800">
                <SlidersHorizontal className="h-4 w-4 text-zinc-500" />
                <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  属性调试器 (Props)
                </h3>
              </div>
              <div className="space-y-4">{controls}</div>
            </div>
          )}
        </div>
      ) : (
        <CodeBlock code={code} filename={filename} />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                           Individual Demo Views                            */
/* -------------------------------------------------------------------------- */

const BUTTON_COLOR_OPTIONS: { value: FormaButtonColor; label: string; dot: string }[] = [
  { value: 'default', label: '中性灰', dot: 'bg-zinc-500' },
  { value: 'accent', label: '主题色', dot: 'bg-[var(--forma-accent)]' },
  { value: 'emerald', label: '翡翠绿', dot: 'bg-emerald-500' },
  { value: 'amber', label: '琥珀金', dot: 'bg-amber-500' },
  { value: 'rose', label: '玫瑰红', dot: 'bg-rose-500' },
  { value: 'violet', label: '紫罗兰', dot: 'bg-violet-500' },
];

function ButtonDemo({ item }: { item: ComponentCatalogItem }) {
  const { toast } = useFormaTheme();
  const [variant, setVariant] = useState<FormaButtonVariant>('outline');
  const [color, setColor] = useState<FormaButtonColor>('accent');
  const [size, setSize] = useState<FormaButtonSize>('md');
  const [spaced, setSpaced] = useState<'none' | FormaButtonSpaced>('none');
  const [isActive, setIsActive] = useState(false);
  const [activeColor, setActiveColor] = useState<FormaButtonColor>('emerald');
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [withIcon, setWithIcon] = useState(true);
  const [ripple, setRipple] = useState(true);

  const supportsColor = variant === 'outline' || variant === 'ghost';

  const code = `import { FormaButton } from '@/components/forma/ui';
import { ArrowRight } from 'lucide-react';

export function ActionDemo() {
  return (
    <FormaButton
      variant="${variant}"${supportsColor && color !== 'default' ? `\n      color="${color}"` : ''}
      size="${size}"${spaced !== 'none' ? `\n      spaced="${spaced}"` : ''}${isActive ? `\n      active\n      activeColor="${activeColor}"` : ''}${!ripple ? '\n      ripple={false}' : ''}${loading ? '\n      loading' : ''}${disabled ? '\n      disabled' : ''}${
        withIcon ? '\n      rightIcon={<ArrowRight className="h-4 w-4" />}' : ''
      }
      onClick={() => console.log('triggered')}
    >
      发布当前版本
    </FormaButton>
  );
}`;

  return (
    <PlaygroundShell
      item={item}
      code={code}
      filename="ButtonDemo.tsx"
      controls={
        <>
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              变体 (variant)
            </span>
            <FormaSelect
              value={variant}
              onChange={(v) => setVariant(v as FormaButtonVariant)}
              options={[
                { value: 'primary', label: 'Primary 主要操作', meta: 'accent' },
                { value: 'secondary', label: 'Secondary 高对比次级', meta: 'zinc-900' },
                { value: 'outline', label: 'Outline 线框按钮', meta: '可配色彩' },
                { value: 'ghost', label: 'Ghost 幽灵按钮', meta: '可配色彩' },
                { value: 'danger', label: 'Danger 危险操作', meta: 'rose-600' },
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                线框/幽灵色彩 (color)
              </span>
              {!supportsColor && (
                <span className="text-[11px] text-zinc-400">切换 outline 生效</span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {BUTTON_COLOR_OPTIONS.map((opt) => {
                const active = color === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setColor(opt.value);
                      if (!supportsColor) setVariant('outline');
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-[var(--forma-radius-sm)] border px-2 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)] text-zinc-950 dark:text-zinc-50'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
                    }`}
                  >
                    <span className={`h-2 w-2 shrink-0 rounded-full ${opt.dot}`} />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              尺寸 (size)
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
              图标分散对齐 (spaced)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={spaced}
                onChange={setSpaced}
                options={[
                  { value: 'none', label: '默认' },
                  { value: 'start', label: '首侧' },
                  { value: 'end', label: '尾侧' },
                  { value: 'both', label: '两端' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-zinc-100 pt-2 dark:border-zinc-800">
            <FormaSwitch
              checked={isActive}
              onChange={setIsActive}
              label="激活高亮态 (active + activeColor)"
              description="开启后以 activeColor 覆盖当前色彩，适合切换型按钮"
            />
            {isActive && (
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  激活态色系 (activeColor)
                </span>
                <FormaSegmentedControl
                  size="sm"
                  value={activeColor}
                  onChange={setActiveColor}
                  options={[
                    { value: 'emerald', label: '翡翠' },
                    { value: 'accent', label: '主题' },
                    { value: 'amber', label: '琥珀' },
                    { value: 'violet', label: '紫罗兰' },
                  ]}
                />
              </div>
            )}
            <FormaSwitch checked={ripple} onChange={setRipple} label="点击扩散波纹 (ripple)" />
            <FormaSwitch checked={withIcon} onChange={setWithIcon} label="显示方向图标" />
            <FormaSwitch checked={loading} onChange={setLoading} label="加载状态 (loading)" />
            <FormaSwitch checked={disabled} onChange={setDisabled} label="禁用状态 (disabled)" />
          </div>
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-7">
        {/* Live Controlled Instance */}
        <FormaButton
          variant={variant}
          color={color}
          size={size}
          spaced={spaced === 'none' ? undefined : spaced}
          active={isActive}
          activeColor={activeColor}
          ripple={ripple}
          loading={loading}
          disabled={disabled}
          className={spaced !== 'none' ? 'min-w-[220px]' : undefined}
          leftIcon={withIcon && (spaced === 'start' || spaced === 'both') ? <Plus className="h-4 w-4" /> : undefined}
          rightIcon={withIcon ? <ArrowRight className="h-4 w-4" /> : undefined}
          onClick={() =>
            toast({
              variant: 'success',
              title: '按钮交互已触发',
              description: `当前属性：variant="${variant}" · color="${color}" · size="${size}"${isActive ? ` · active(${activeColor})` : ''}`,
            })
          }
        >
          发布当前版本
        </FormaButton>

        {/* Configurable Outline Color Matrix */}
        <div className="w-full border-t border-zinc-200/80 pt-5 dark:border-zinc-800">
          <p className="mb-3 text-center text-xs text-zinc-500 dark:text-zinc-400">
            Outline 线框按钮多色配置（语义色 + 自定义 HEX）
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <FormaButton variant="outline" color="default" size="sm">
              默认中性
            </FormaButton>
            <FormaButton variant="outline" color="accent" size="sm">
              主题强调
            </FormaButton>
            <FormaButton variant="outline" color="emerald" size="sm">
              校验通过
            </FormaButton>
            <FormaButton variant="outline" color="amber" size="sm">
              谨慎提示
            </FormaButton>
            <FormaButton variant="outline" color="rose" size="sm">
              危险操作
            </FormaButton>
            <FormaButton variant="outline" color="violet" size="sm">
              实验特性
            </FormaButton>
            <FormaButton variant="outline" customColor="#0284c7" size="sm">
              自定义 #0284C7
            </FormaButton>
          </div>
        </div>

        {/* Full Variant Matrix Comparison */}
        <div className="w-full border-t border-zinc-200/80 pt-5 dark:border-zinc-800">
          <p className="mb-3 text-center text-xs text-zinc-500 dark:text-zinc-400">
            全变体视觉层级对照
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <FormaButton
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => toast({ variant: 'info', title: '创建新组件草稿' })}
            >
              新建组件
            </FormaButton>
            <FormaButton
              variant="secondary"
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={() => toast({ variant: 'success', title: '已导出设计令牌 JSON' })}
            >
              导出令牌
            </FormaButton>
            <FormaButton
              variant="outline"
              size="sm"
              onClick={() => toast({ variant: 'info', title: '已复制组件路径' })}
            >
              线框次要
            </FormaButton>
            <FormaButton
              variant="ghost"
              color="accent"
              size="sm"
              onClick={() => toast({ variant: 'info', title: '打开高级选项' })}
            >
              彩色幽灵
            </FormaButton>
            <FormaButton
              variant="danger"
              size="sm"
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => toast({ variant: 'error', title: '已移除选定条目' })}
            >
              删除记录
            </FormaButton>
          </div>
        </div>
      </div>
    </PlaygroundShell>
  );
}

function SegmentedDemo({ item }: { item: ComponentCatalogItem }) {
  const [billing, setBilling] = useState<'monthly' | 'quarterly' | 'annual'>('annual');
  const [size, setSize] = useState<'sm' | 'md'>('md');
  const [loading, setLoading] = useState(false);

  const pricingMap = {
    monthly: { price: '¥199', note: '按月灵活结算，随时可取消' },
    quarterly: { price: '¥179', note: '按季结算，较月付节省 10%' },
    annual: { price: '¥149', note: '按年结算，较月付节省 25%' },
  };

  const code = `import { FormaSegmentedControl } from '@/components/forma/ui';

const [cycle, setCycle] = useState<'monthly' | 'quarterly' | 'annual'>('${billing}');

<FormaSegmentedControl
  size="${size}"${loading ? '\n  loading' : ''}
  value={cycle}
  onChange={setCycle}
  options={[
    { value: 'monthly', label: '按月计费' },
    { value: 'quarterly', label: '按季计费' },
    { value: 'annual', label: '按年计费' },
  ]}
/>`;

  return (
    <PlaygroundShell
      item={item}
      code={code}
      filename="SegmentedDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">尺寸 (size)</span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={size}
                onChange={setSize}
                options={[
                  { value: 'sm', label: 'sm · 紧凑' },
                  { value: 'md', label: 'md · 标准' },
                ]}
              />
            </div>
          </div>
          <FormaSwitch
            checked={loading}
            onChange={setLoading}
            label="加载锁定态 (loading)"
            description="异步请求期间阻止误切换选项"
          />
          <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            分段控制器使用 Motion 的共享布局过渡（layoutId），滑块在 180ms 内平滑落位，仅操作合成层属性。
          </p>
        </div>
      }
    >
      <div className="flex flex-col items-center gap-6">
        <FormaSegmentedControl
          size={size}
          loading={loading}
          value={billing}
          onChange={setBilling}
          options={[
            { value: 'monthly', label: '按月计费' },
            { value: 'quarterly', label: '按季计费' },
            { value: 'annual', label: '按年计费' },
          ]}
        />
        <div className="text-center">
          <div className="font-mono text-3xl font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
            {pricingMap[billing].price}
            <span className="ml-1 text-xs font-normal text-zinc-500">/ 席位 / 月</span>
          </div>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            {pricingMap[billing].note}
          </p>
        </div>
      </div>
    </PlaygroundShell>
  );
}

function InputDemo({ item }: { item: ComponentCatalogItem }) {
  const [email, setEmail] = useState('zhixia.lin@forma.design');
  const [password, setPassword] = useState('FormaDesign2026!');
  const [bio, setBio] = useState(
    '专注高密度信息架构与无障碍 React 组件库研发。\n按 Enter 换行或删减内容，体验文本域平滑自适应增高与收缩。'
  );
  const [validationState, setValidationState] = useState<'default' | 'success' | 'error'>('success');
  const [glow, setGlow] = useState(true);
  const [iconColor, setIconColor] = useState<FormaInputIconColor>('accent');
  const [showCounter, setShowCounter] = useState(true);
  const [autoSize, setAutoSize] = useState(true);
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);

  const code = `import { FormaInput, FormaTextarea } from '@/components/forma/ui';
import { Mail } from 'lucide-react';

<FormaInput
  label="工作邮箱"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  leftIcon={<Mail className="h-4 w-4" />}${iconColor !== 'default' ? `\n  iconColor="${iconColor}"` : ''}${glow ? '\n  glow' : ''}${showCounter ? '\n  counter={40}' : ''}
  clearable
  onClear={() => setEmail('')}${
    validationState === 'error'
      ? '\n  errorText="请输入有效的企业邮箱地址"'
      : validationState === 'success'
        ? '\n  successText="邮箱域名验证通过"'
        : '\n  helperText="用于接收版本发布与权限变更通知"'
  }${loading ? '\n  loading' : ''}${disabled ? '\n  disabled' : ''}
/>

<FormaTextarea
  label="项目简介"
  value={bio}
  onChange={(e) => setBio(e.target.value)}
  maxLength={180}${glow ? '\n  glow' : ''}
  clearable
  onClear={() => setBio('')}${autoSize ? '\n  autoSize={{ minRows: 3, maxRows: 7 }}' : ''}${loading ? '\n  loading' : ''}${disabled ? '\n  disabled' : ''}
/>`;

  return (
    <PlaygroundShell
      item={item}
      code={code}
      filename="InputDemo.tsx"
      controls={
        <>
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              校验反馈态
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={validationState}
                onChange={setValidationState}
                options={[
                  { value: 'default', label: '默认' },
                  { value: 'success', label: '通过' },
                  { value: 'error', label: '错误' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              前置图标色系 (iconColor)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={iconColor}
                onChange={setIconColor}
                options={[
                  { value: 'default', label: '默认' },
                  { value: 'accent', label: '主题' },
                  { value: 'emerald', label: '翠绿' },
                  { value: 'amber', label: '琥珀' },
                  { value: 'rose', label: '绯红' },
                ]}
              />
            </div>
          </div>

          <FormaSwitch
            checked={glow}
            onChange={setGlow}
            label="聚焦光晕增强 (glow)"
            description="聚焦时高亮标签与前置图标，并环绕柔光阴影"
          />
          <FormaSwitch
            checked={showCounter}
            onChange={setShowCounter}
            label="实时字符计数器 (counter)"
            description="右下角实时统计字数，超限时自动切换告警色"
          />
          <FormaSwitch
            checked={autoSize}
            onChange={setAutoSize}
            label="多行平滑自适应高度 (autoSize)"
            description="增删文本行时文本域平滑过渡高度，关闭后恢复手动拖拽"
          />
          <FormaSwitch
            checked={loading}
            onChange={setLoading}
            label="加载锁定态 (loading)"
            description="异步校验或提交期间锁定输入并展示进度指示"
          />
          <FormaSwitch checked={disabled} onChange={setDisabled} label="禁用输入框" />
        </>
      }
    >
      <div className="w-full max-w-md space-y-4">
        <FormaInput
          label="工作邮箱"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@company.com"
          leftIcon={<Mail className="h-4 w-4" />}
          iconColor={iconColor}
          glow={glow}
          counter={showCounter ? 40 : undefined}
          clearable
          onClear={() => setEmail('')}
          loading={loading}
          disabled={disabled}
          helperText={validationState === 'default' ? '用于接收版本发布与权限变更通知' : undefined}
          successText={validationState === 'success' ? '邮箱域名验证通过，支持 SSO 登录' : undefined}
          errorText={validationState === 'error' ? '请输入有效的企业邮箱地址' : undefined}
        />
        <FormaInput
          label="访问令牌密钥"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftIcon={<Lock className="h-4 w-4" />}
          iconColor={iconColor}
          glow={glow}
          loading={loading}
          disabled={disabled}
          helperText="点击右侧眼睛图标切换明文展示"
        />
        <FormaTextarea
          label="项目简介"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={180}
          glow={glow}
          clearable
          onClear={() => setBio('')}
          autoSize={autoSize ? { minRows: 3, maxRows: 7 } : false}
          helperText={autoSize ? '支持一键清空与回车自适应增高，聚焦可感受 glow 光晕' : '可拖拽右下角手动调整高度'}
          loading={loading}
          disabled={disabled}
        />
      </div>
    </PlaygroundShell>
  );
}

function SelectionDemo({ item }: { item: ComponentCatalogItem }) {
  const [autoDeploy, setAutoDeploy] = useState(true);
  const [strictA11y, setStrictA11y] = useState(true);
  const [compactSwitch, setCompactSwitch] = useState(false);
  const [checks, setChecks] = useState({ tokens: true, docs: true, tests: false });
  const [deployTarget, setDeployTarget] = useState<'edge' | 'node' | 'static'>('edge');
  const [logLevel, setLogLevel] = useState<'info' | 'warn' | 'error'>('warn');
  const [radioVariant, setRadioVariant] = useState<FormaRadioVariant>('default');
  const [radioOrientation, setRadioOrientation] = useState<FormaRadioOrientation>('vertical');
  const [switchSize, setSwitchSize] = useState<'md' | 'sm'>('md');
  const [loading, setLoading] = useState(false);

  const checkedCount = Object.values(checks).filter(Boolean).length;
  const allChecked = checkedCount === 3;
  const isIndeterminate = checkedCount > 0 && checkedCount < 3;

  const code = `import { FormaSwitch, FormaCheckbox, FormaRadioGroup } from '@/components/forma/ui';

<FormaSwitch
  size="${switchSize}"
  checked={${autoDeploy}}${loading ? '\n  loading' : ''}
  onChange={setAutoDeploy}
  label="自动同步设计令牌"
/>

<FormaRadioGroup
  name="部署运行环境"
  variant="${radioVariant}"
  orientation="${radioOrientation}"
  value="${deployTarget}"${loading ? '\n  loading' : ''}
  onChange={setDeployTarget}
  options={options}
/>`;

  return (
    <PlaygroundShell
      item={item}
      code={code}
      filename="SelectionDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              单选形态 (Radio variant)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={radioVariant}
                onChange={setRadioVariant}
                options={[
                  { value: 'default', label: '非卡片经典' },
                  { value: 'card', label: '卡片式' },
                  { value: 'button', label: '按钮组' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              单选排列 (orientation)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={radioOrientation}
                onChange={setRadioOrientation}
                options={[
                  { value: 'vertical', label: '纵向' },
                  { value: 'horizontal', label: '横向' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              开关尺寸 (Switch size)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={switchSize}
                onChange={setSwitchSize}
                options={[
                  { value: 'md', label: '标准 md' },
                  { value: 'sm', label: '紧凑 sm' },
                ]}
              />
            </div>
          </div>

          <div className="border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <FormaSwitch
              checked={loading}
              onChange={setLoading}
              label="全局加载锁定 (loading)"
              description="模拟保存开关与选项时的异步请求锁定，完全屏蔽重复点击"
            />
          </div>
        </div>
      }
    >
      <div className="grid w-full max-w-3xl grid-cols-1 gap-8 md:grid-cols-2">
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Switch 开关</p>
              <span className="text-[11px] text-zinc-400">快速连点无闪烁</span>
            </div>
            <div className="space-y-3.5">
              <FormaSwitch
                size={switchSize}
                checked={autoDeploy}
                onChange={setAutoDeploy}
                loading={loading}
                label="自动同步设计令牌"
                description="主干合并后即时重新生成变量文件"
              />
              <FormaSwitch
                size={switchSize}
                checked={strictA11y}
                onChange={setStrictA11y}
                loading={loading}
                label="强制 WCAG AA 对比度检查"
                description="构建期拦截对比度低于 4.5:1 的色值"
              />
              <div className="flex flex-wrap items-center gap-5 pt-1">
                <FormaSwitch
                  size="sm"
                  checked={compactSwitch}
                  onChange={setCompactSwitch}
                  loading={loading}
                  label="紧凑开关"
                />
                <FormaSwitch
                  size="sm"
                  checked={true}
                  onChange={() => {}}
                  disabled
                  label="禁用开启态"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3 border-t border-zinc-200 pt-5 dark:border-zinc-800">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Checkbox 多选（半选态与禁用项）
            </p>
            <FormaCheckbox
              checked={allChecked}
              indeterminate={isIndeterminate}
              loading={loading}
              onChange={(next) => setChecks({ tokens: next, docs: next, tests: next })}
              label="全选发布校验项"
            />
            <div className="ml-6 flex flex-col gap-2.5 pt-1">
              <FormaCheckbox
                checked={checks.tokens}
                loading={loading}
                onChange={(v) => setChecks((p) => ({ ...p, tokens: v }))}
                label="CSS 变量令牌表"
              />
              <FormaCheckbox
                checked={checks.docs}
                loading={loading}
                onChange={(v) => setChecks((p) => ({ ...p, docs: v }))}
                label="交互文档静态产物"
              />
              <FormaCheckbox
                checked={checks.tests}
                loading={loading}
                onChange={(v) => setChecks((p) => ({ ...p, tests: v }))}
                label="视觉回归快照基线"
              />
              <FormaCheckbox
                checked={true}
                disabled
                onChange={() => {}}
                label="必需安全签名（锁定）"
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                RadioGroup 单选组（当前：{radioVariant}）
              </p>
            </div>
            <FormaRadioGroup
              name="部署运行环境"
              variant={radioVariant}
              orientation={radioOrientation}
              value={deployTarget}
              loading={loading}
              onChange={setDeployTarget}
              options={[
                {
                  value: 'edge',
                  label: 'Edge 边缘节点',
                  description: '全球低延迟分发，适合静态文档与轻量中间件',
                },
                {
                  value: 'node',
                  label: 'Node.js 独立容器',
                  description: '完整服务端渲染能力，适合企业级中后台系统',
                },
                {
                  value: 'static',
                  label: '纯静态产物导出',
                  description: '零运行时依赖，可直接托管于任意对象存储',
                },
              ]}
            />
          </div>

          <div className="space-y-3 border-t border-zinc-200 pt-5 dark:border-zinc-800">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              非卡片横向单选（含单项禁用）
            </p>
            <FormaRadioGroup
              name="日志采样级别"
              variant="default"
              orientation="horizontal"
              value={logLevel}
              loading={loading}
              onChange={setLogLevel}
              options={[
                { value: 'info', label: 'Info 全量' },
                { value: 'warn', label: 'Warn 告警' },
                { value: 'error', label: 'Error 仅错误' },
                { value: 'debug' as 'info', label: 'Debug（已禁用）', disabled: true },
              ]}
            />
          </div>
        </div>
      </div>
    </PlaygroundShell>
  );
}

function SelectDemo({ item }: { item: ComponentCatalogItem }) {
  const [region, setRegion] = useState('ap-east');
  const [env, setEnv] = useState('production');
  const [searchable, setSearchable] = useState(true);
  const [loading, setLoading] = useState(false);

  const code = `import { FormaSelect } from '@/components/forma/ui';

<FormaSelect
  label="默认构建与分发区域"
  searchable={${searchable}}${loading ? '\n  loading' : ''}
  value="${region}"
  onChange={setRegion}
  options={[
    { value: 'ap-east', label: '亚太 · 上海节点', meta: '14ms' },
    { value: 'ap-southeast', label: '亚太 · 新加坡节点', meta: '28ms' },
    { value: 'ap-northeast', label: '亚太 · 东京节点', meta: '36ms' },
    { value: 'eu-central', label: '欧洲 · 法兰克福节点', meta: '112ms' },
  ]}
/>`;

  return (
    <PlaygroundShell
      item={item}
      code={code}
      filename="SelectDemo.tsx"
      controls={
        <div className="space-y-4">
          <FormaSwitch
            checked={searchable}
            onChange={setSearchable}
            label="内置关键词检索 (searchable)"
            description="在下拉面板顶部提供即时筛选输入框"
          />
          <FormaSwitch
            checked={loading}
            onChange={setLoading}
            label="加载锁定态 (loading)"
            description="请求远程选项期间自动收起菜单并锁定选择"
          />
        </div>
      }
    >
      <div className="w-full max-w-lg space-y-6 pb-24">
        <FormaSelect
          label="默认构建与分发区域（支持关键词过滤与延迟元信息）"
          searchable={searchable}
          loading={loading}
          value={region}
          onChange={setRegion}
          options={[
            { value: 'ap-east', label: '亚太 · 上海节点', meta: '14ms' },
            { value: 'ap-southeast', label: '亚太 · 新加坡节点', meta: '28ms' },
            { value: 'ap-northeast', label: '亚太 · 东京节点', meta: '36ms' },
            { value: 'eu-central', label: '欧洲 · 法兰克福节点', meta: '112ms' },
            { value: 'us-west', label: '北美 · 硅谷节点', meta: '138ms' },
          ]}
        />

        <FormaSelect
          label="发布目标环境（精简单选模式）"
          searchable={false}
          loading={loading}
          value={env}
          onChange={setEnv}
          options={[
            { value: 'production', label: 'Production · 生产环境', meta: '受保护' },
            { value: 'staging', label: 'Staging · 预发布环境', meta: '灰度' },
            { value: 'preview', label: 'Preview · 评审预览环境', meta: '自动构建' },
          ]}
        />
      </div>
    </PlaygroundShell>
  );
}

function SliderDemo({ item }: { item: ComponentCatalogItem }) {
  const [spacing, setSpacing] = useState(24);
  const [perfTier, setPerfTier] = useState(50);
  const [opacityVal, setOpacityVal] = useState(65);
  const [sliderVariant, setSliderVariant] = useState<FormaSliderVariant>('switch');
  const [thumbLabel, setThumbLabel] = useState<FormaSliderThumbLabel>('hover');
  const [showTicks, setShowTicks] = useState(true);
  const [useMarks, setUseMarks] = useState(true);
  const [loading, setLoading] = useState(false);

  const code = `import { FormaSlider } from '@/components/forma/ui';

<FormaSlider
  label="容器基准内边距"
  variant="${sliderVariant}"
  thumbLabel="${thumbLabel}"
  min={8}
  max={48}
  step={8}
  unit="px"${showTicks ? '\n  showTicks' : ''}${
    useMarks
      ? `\n  marks={[
    { value: 8, label: '紧凑 8px' },
    { value: 24, label: '标准 24px' },
    { value: 40, label: '宽松 40px' },
    { value: 48, label: '48px' },
  ]}`
      : ''
  }${loading ? '\n  loading' : ''}
  value={${spacing}}
  onChange={setSpacing}
/>`;

  return (
    <PlaygroundShell
      item={item}
      code={code}
      filename="SliderDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              滑块外观 (variant)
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
              数值气泡显示时机 (thumbLabel)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={thumbLabel}
                onChange={setThumbLabel}
                options={[
                  { value: 'hover', label: '悬停' },
                  { value: 'drag', label: '拖拽' },
                  { value: 'always', label: '常显' },
                  { value: 'never', label: '隐藏' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <FormaSwitch
              checked={showTicks}
              onChange={setShowTicks}
              label="显示步进刻度点 (showTicks)"
              description="增强拖拽与点按时的离散段落感"
            />
            <FormaSwitch
              checked={useMarks}
              onChange={setUseMarks}
              label="显示可点击档位标签 (marks)"
            />
            <FormaSwitch
              checked={loading}
              onChange={setLoading}
              label="加载锁定态 (loading)"
              description="锁定滑块拖拽与档位点按"
            />
          </div>
        </div>
      }
    >
      <div className="w-full max-w-lg space-y-6">
        <FormaSlider
          label="容器基准内边距（受右侧调试器控制）"
          variant={sliderVariant}
          thumbLabel={thumbLabel}
          min={8}
          max={48}
          step={8}
          unit="px"
          showTicks={showTicks}
          marks={
            useMarks
              ? [
                  { value: 8, label: '紧凑 8px' },
                  { value: 16, label: '16px' },
                  { value: 24, label: '标准 24px' },
                  { value: 32, label: '32px' },
                  { value: 40, label: '宽松 40px' },
                  { value: 48, label: '48px' },
                ]
              : undefined
          }
          loading={loading}
          value={spacing}
          onChange={setSpacing}
        />

        <FormaSlider
          label="计算资源性能档位（Switch 胶囊轨 + 段落吸附）"
          variant="switch"
          thumbLabel={thumbLabel}
          min={0}
          max={100}
          step={25}
          unit="%"
          showTicks
          marks={[
            { value: 0, label: '节能' },
            { value: 25, label: '均衡' },
            { value: 50, label: '标准' },
            { value: 75, label: '高性能' },
            { value: 100, label: '极速' },
          ]}
          loading={loading}
          value={perfTier}
          onChange={setPerfTier}
        />

        <FormaSlider
          label="背景遮罩不透明度（标准无级细轨 · 悬停显值）"
          variant="default"
          thumbLabel="hover"
          min={0}
          max={100}
          step={1}
          unit="%"
          loading={loading}
          value={opacityVal}
          onChange={setOpacityVal}
        />
      </div>
    </PlaygroundShell>
  );
}

const SCROLL_MODAL_SECTIONS = [
  {
    version: '01 · 全局 Portal 视口挂载',
    body: 'FormaModal 与 FormaDrawer 统一通过 React createPortal 挂载至 document.body，彻底规避祖先节点 backdrop-filter、transform 或 overflow: hidden 导致的定位裁切问题。',
  },
  {
    version: '02 · 固定页眉与页脚动作条',
    body: '弹窗整体限制在 max-h-[85vh] 范围内，标题区与底部确认操作栏保持钉住不动，仅中间正文区域进入独立滚动视图，确保关键主按钮始终触手可及。',
  },
  {
    version: '03 · 零占位悬浮滚动条集成',
    body: '内部正文容器默认接入 FormaScrollArea，隐藏浏览器原生滚动槽，采用绝对定位悬浮滑块，不挤占弹窗正文任何横向宽度，并在悬停或滚轮滑动时平滑显现。',
  },
  {
    version: '04 · 背景滚轮隔离与键盘聚焦',
    body: '当浮层开启时，可按下 Esc 键快速关闭或点击半透明遮罩层安全收起，避免误触底层页面交互。',
  },
  {
    version: '05 · 设计令牌全量继承',
    body: '尽管浮层渲染在 document.body 顶层，仍无缝继承 :root 上的 --forma-accent、--forma-radius-lg 与明暗模式语义色变量，切换主题时实时联动。',
  },
  {
    version: '06 · 无障碍语义角色声明',
    body: '对话框标注 role="dialog" 与 aria-modal="true"，同时为关闭按钮提供清晰的中文 aria-label 说明，兼顾屏幕阅读器体验。',
  },
  {
    version: '07 · 合成层入场与退场过渡',
    body: '弹窗使用轻盈缩放与位移缓动，抽屉沿视口右侧滑入滑出，所有关键帧均运行在 transform 与 opacity 合成层，不触发布局重排。',
  },
  {
    version: '08 · 合规审计与发布门禁',
    body: '每次版本发布前需完成无障碍键盘走查、对比度 4.5:1 校验以及深浅双主题截图回归测试，确保企业级交付一致性。',
  },
];

const DRAWER_AUDIT_LOGS = [
  { id: 'log-1', time: '今天 14:32', actor: '林知夏', action: '更新全局 Toast 6 方位布局与过渡动画参数' },
  { id: 'log-2', time: '今天 13:50', actor: '陈序言', action: '将 Modal 与 Drawer 切换为 document.body Portal 渲染' },
  { id: 'log-3', time: '今天 11:24', actor: '沈清禾', action: '优化 Accordion CSS Grid 折叠曲线与图标同步旋转' },
  { id: 'log-4', time: '今天 10:08', actor: '周明远', action: '验证按钮 sm / md / lg 字号阶梯与最小点击热区' },
  { id: 'log-5', time: '昨天 19:45', actor: '陈序言', action: '升级点击波纹淡出阶段为两段式径向衰减动画' },
  { id: 'log-6', time: '昨天 17:12', actor: '林知夏', action: '新增点阵波纹场离场自动涟漪与边缘平滑恢复机制' },
  { id: 'log-7', time: '昨天 15:30', actor: '陆嘉宁', action: '补充零占位悬浮滚动条 cursor-pointer 交互细节' },
  { id: 'log-8', time: '昨天 11:05', actor: '周明远', action: '完成暗黑模式下钴蓝与翠绿主色的对比度复核' },
  { id: 'log-9', time: '前天 18:20', actor: '沈清禾', action: '调整 SegmentedControl layoutId 弹簧阻尼系数' },
  { id: 'log-10', time: '前天 14:16', actor: '陈序言', action: '重构 DataTable 空态与骨架屏切换无抖动过渡' },
];

function OverlaysDemo({ item }: { item: ComponentCatalogItem }) {
  const { toast } = useFormaTheme();
  const [modalOpen, setModalOpen] = useState(false);
  const [scrollModalOpen, setScrollModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrollDrawerOpen, setScrollDrawerOpen] = useState(false);
  const [projectName, setProjectName] = useState('Forma Design Tokens');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [drawerBuildTarget, setDrawerBuildTarget] = useState('esm');
  const [drawerEmitDts, setDrawerEmitDts] = useState(true);
  const [drawerAutoPublish, setDrawerAutoPublish] = useState(false);

  const code = `import { FormaModal, FormaDrawer, FormaButton } from '@/components/forma/ui';

// 均通过 Portal 自动挂载至 document.body，超出 max-h-[85vh] 时自动启用内部零占位滚动
<FormaModal
  open={scrollModalOpen}
  onClose={() => setScrollModalOpen(false)}
  title="Forma UI v2.4 发布说明与规范条款"
  description="标题与底部操作栏固定，正文区域支持平滑零占位滚动。"
  footer={
    <>
      <FormaButton variant="outline" size="sm" onClick={() => setScrollModalOpen(false)}>取消</FormaButton>
      <FormaButton size="sm" onClick={handleConfirm}>确认并继续</FormaButton>
    </>
  }
>
  {/* 长内容自动在 FormaScrollArea 内平滑滚动 */}
  <div className="space-y-4">...</div>
</FormaModal>

<FormaDrawer
  open={scrollDrawerOpen}
  onClose={() => setScrollDrawerOpen(false)}
  title="发布配置与审计记录"
  description="覆盖全视口高度，支持复杂表单与长列表滚动。"
>
  ...
</FormaDrawer>`;

  return (
    <PlaygroundShell item={item} code={code} filename="OverlaysDemo.tsx">
      <div className="w-full max-w-2xl space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col justify-between gap-4 rounded-[var(--forma-radius)] border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/60">
            <div>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Modal · 全页居中弹窗
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                挂载至页面根容器，不局限于当前演示卡片；支持标准确认与长内容内部滚动。
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <FormaButton size="sm" onClick={() => setModalOpen(true)}>
                标准弹窗
              </FormaButton>
              <FormaButton
                size="sm"
                variant="outline"
                leftIcon={<FileText className="h-3.5 w-3.5" />}
                onClick={() => setScrollModalOpen(true)}
              >
                长内容滚动弹窗
              </FormaButton>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-[var(--forma-radius)] border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/60">
            <div>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Drawer · 全页侧边抽屉
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                紧贴整个浏览器视口右侧滑入，支持钉住页眉页脚与内部长表单/日志滚动。
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <FormaButton size="sm" variant="secondary" onClick={() => setDrawerOpen(true)}>
                标准抽屉
              </FormaButton>
              <FormaButton
                size="sm"
                variant="outline"
                leftIcon={<ListChecks className="h-3.5 w-3.5" />}
                onClick={() => setScrollDrawerOpen(true)}
              >
                长内容滚动抽屉
              </FormaButton>
            </div>
          </div>
        </div>
      </div>

      {/* Standard Modal */}
      <FormaModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="确认发布组件库变更"
        description="基于页面根容器渲染，按 Esc 键或点击遮罩层可随时安全关闭。"
        footer={
          <>
            <FormaButton variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              取消
            </FormaButton>
            <FormaButton
              size="sm"
              onClick={() => {
                setModalOpen(false);
                toast({
                  variant: 'success',
                  title: '发布任务已提交',
                  description: `工作区「${projectName}」的新版本正在构建。`,
                });
              }}
            >
              确认发布
            </FormaButton>
          </>
        }
      >
        <div className="space-y-4">
          <FormaInput
            label="发布工作区名称"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
          />
          <FormaAlert
            variant="info"
            title="发布前自动校验"
            description="系统将自动执行 TypeScript 类型检查与无障碍键盘焦点测试。"
          />
        </div>
      </FormaModal>

      {/* Scrollable Long-Content Modal */}
      <FormaModal
        open={scrollModalOpen}
        onClose={() => setScrollModalOpen(false)}
        title="Forma UI v2.4 发布说明与合规条款"
        description="弹窗最大高度受控于视口 85%，请滑动正文区域体验零占位悬浮滚动条与固定页眉/页脚。"
        footer={
          <>
            <FormaButton variant="outline" size="sm" onClick={() => setScrollModalOpen(false)}>
              稍后阅读
            </FormaButton>
            <FormaButton
              size="sm"
              disabled={!agreedTerms}
              onClick={() => {
                setScrollModalOpen(false);
                toast({
                  variant: 'success',
                  title: '已确认阅读发布条款',
                  description: 'Forma UI v2.4 基线规范已生效。',
                });
              }}
            >
              确认并应用更新
            </FormaButton>
          </>
        }
      >
        <div className="space-y-4">
          <FormaAlert
            variant="info"
            title="长文本内部滚动演示"
            description="向下滚动查看全部 8 项变更详情，并在底部勾选确认选项以解锁主按钮。"
          />
          <div className="divide-y divide-zinc-200/80 rounded-[var(--forma-radius)] border border-zinc-200/80 dark:divide-zinc-800/80 dark:border-zinc-800/80">
            {SCROLL_MODAL_SECTIONS.map((sec) => (
              <div key={sec.version} className="p-4">
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {sec.version}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {sec.body}
                </p>
              </div>
            ))}
          </div>
          <div className="rounded-[var(--forma-radius)] border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800/80 dark:bg-zinc-950/60">
            <FormaCheckbox
              checked={agreedTerms}
              onChange={setAgreedTerms}
              label="我已完整阅读并确认上述 v2.4 架构与无障碍变更规范"
            />
          </div>
        </div>
      </FormaModal>

      {/* Standard Drawer */}
      <FormaDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="组件配置抽屉"
        description="挂载至整个页面右侧边缘，适合承载中等体量配置而不打断主视图上下文。"
        footer={
          <>
            <FormaButton variant="ghost" size="sm" onClick={() => setDrawerOpen(false)}>
              放弃更改
            </FormaButton>
            <FormaButton
              size="sm"
              onClick={() => {
                setDrawerOpen(false);
                toast({
                  variant: 'success',
                  title: '配置已保存',
                  description: '侧边抽屉中的表单项已同步生效。',
                });
              }}
            >
              保存配置
            </FormaButton>
          </>
        }
      >
        <div className="space-y-5">
          <FormaInput
            label="包名称"
            value="@forma-ui/react"
            onChange={() => {}}
            helperText="只读标识示例"
          />
          <FormaSelect
            label="构建目标"
            value={drawerBuildTarget}
            onChange={setDrawerBuildTarget}
            options={[
              { value: 'esm', label: 'ES Modules (推荐)', meta: 'Tree-shakable' },
              { value: 'cjs', label: 'CommonJS 兼容包', meta: 'Legacy' },
            ]}
          />
          <FormaSwitch
            checked={drawerEmitDts}
            onChange={setDrawerEmitDts}
            label="生成完整 TypeScript 声明文件"
            description="随组件一同发布 .d.ts 类型定义"
          />
        </div>
      </FormaDrawer>

      {/* Scrollable Long-Content Drawer */}
      <FormaDrawer
        open={scrollDrawerOpen}
        onClose={() => setScrollDrawerOpen(false)}
        title="发布管道配置与审计日志"
        description="长表单 + 10 条历史审计日志在同一侧边抽屉内独立平滑滚动，页眉与底部保存栏始终固定。"
        footer={
          <>
            <FormaButton variant="outline" size="sm" onClick={() => setScrollDrawerOpen(false)}>
              关闭抽屉
            </FormaButton>
            <FormaButton
              size="sm"
              onClick={() => {
                setScrollDrawerOpen(false);
                toast({
                  variant: 'success',
                  title: '发布管道配置已更新',
                  description: `目标产物：${drawerBuildTarget.toUpperCase()} · 自动发布：${drawerAutoPublish ? '已开启' : '未开启'}`,
                });
              }}
            >
              保存并同步
            </FormaButton>
          </>
        }
      >
        <div className="space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              基础构建参数
            </p>
            <FormaInput
              label="工作区包名"
              value="@forma-ui/react"
              onChange={() => {}}
            />
            <FormaSelect
              label="输出模块格式"
              value={drawerBuildTarget}
              onChange={setDrawerBuildTarget}
              options={[
                { value: 'esm', label: 'ES Modules (推荐)', meta: 'Tree-shakable' },
                { value: 'cjs', label: 'CommonJS 兼容包', meta: 'Legacy' },
              ]}
            />
            <FormaSwitch
              checked={drawerEmitDts}
              onChange={setDrawerEmitDts}
              label="导出完整 .d.ts 类型声明"
              description="保留组件 Props 注释与联合类型推导"
            />
            <FormaSwitch
              checked={drawerAutoPublish}
              onChange={setDrawerAutoPublish}
              label="通过门禁后自动推送预览版"
              description="合并至 main 分支后自动发布 canary 标签"
            />
          </div>

          <div className="space-y-3 border-t border-zinc-200 pt-5 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                近期发布审计日志
              </p>
              <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                共 {DRAWER_AUDIT_LOGS.length} 条
              </span>
            </div>
            <div className="divide-y divide-zinc-200/80 rounded-[var(--forma-radius)] border border-zinc-200/80 dark:divide-zinc-800/80 dark:border-zinc-800/80">
              {DRAWER_AUDIT_LOGS.map((entry) => (
                <div key={entry.id} className="p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">
                      {entry.actor}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-zinc-400">
                      {entry.time}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {entry.action}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </FormaDrawer>
    </PlaygroundShell>
  );
}

const TOAST_POSITIONS: { value: ToastPosition; label: string }[] = [
  { value: 'top-left', label: '左上' },
  { value: 'top-center', label: '顶部居中' },
  { value: 'top-right', label: '右上' },
  { value: 'bottom-left', label: '左下' },
  { value: 'bottom-center', label: '底部居中' },
  { value: 'bottom-right', label: '右下' },
];

const TOAST_TRANSITIONS: { value: ToastTransition; label: string; hint: string }[] = [
  { value: 'slide', label: '方向滑入', hint: 'slide' },
  { value: 'scale', label: '缩放弹出', hint: 'scale' },
  { value: 'fade', label: '纯粹淡入', hint: 'fade' },
  { value: 'bounce', label: '弹性回弹', hint: 'bounce' },
];

function FeedbackDemo({ item }: { item: ComponentCatalogItem }) {
  const {
    toast,
    toastPosition,
    setToastPosition,
    toastTransition,
    setToastTransition,
  } = useFormaTheme();

  const currentPosLabel =
    TOAST_POSITIONS.find((p) => p.value === toastPosition)?.label ?? toastPosition;
  const currentTransLabel =
    TOAST_TRANSITIONS.find((t) => t.value === toastTransition)?.label ?? toastTransition;

  const code = `import { FormaAlert, FormaButton } from '@/components/forma/ui';
import { useFormaTheme } from '@/components/forma/theme-provider';

const { toast, setToastPosition, setToastTransition } = useFormaTheme();

// 支持全局设置默认方位与动效，也可在单次 toast() 调用中按需覆盖
setToastPosition('${toastPosition}');
setToastTransition('${toastTransition}');

<FormaButton
  onClick={() =>
    toast({
      variant: 'success',
      title: '令牌已同步',
      description: '已将最新的色彩与圆角变量写入样式表。',
      position: '${toastPosition}',
      transition: '${toastTransition}',
    })
  }
>
  触发成功通知
</FormaButton>`;

  const controls = (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">显示方位</span>
          <span className="font-mono text-[11px] text-zinc-500">{toastPosition}</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {TOAST_POSITIONS.map((pos) => {
            const active = toastPosition === pos.value;
            return (
              <button
                key={pos.value}
                type="button"
                onClick={() => {
                  setToastPosition(pos.value);
                  toast({
                    variant: 'info',
                    position: pos.value,
                    transition: toastTransition,
                    title: `已切换至「${pos.label}」`,
                    description: `当前出入过渡：${currentTransLabel} (${toastTransition})`,
                  });
                }}
                className={`h-8 rounded-[var(--forma-radius-sm)] border px-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-transparent bg-[var(--forma-accent)] text-white'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`}
              >
                {pos.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">出入过渡效果</span>
          <span className="font-mono text-[11px] text-zinc-500">{toastTransition}</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {TOAST_TRANSITIONS.map((tr) => {
            const active = toastTransition === tr.value;
            return (
              <button
                key={tr.value}
                type="button"
                onClick={() => {
                  setToastTransition(tr.value);
                  toast({
                    variant: 'success',
                    position: toastPosition,
                    transition: tr.value,
                    title: `过渡切换：${tr.label}`,
                    description: `方位：${currentPosLabel} · 模式：${tr.hint}`,
                  });
                }}
                className={`flex h-8 items-center justify-between rounded-[var(--forma-radius-sm)] border px-2.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-transparent bg-[var(--forma-accent)] text-white'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`}
              >
                <span>{tr.label}</span>
                <span className={`font-mono text-[10px] ${active ? 'text-white/80' : 'text-zinc-400'}`}>
                  {tr.hint}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <FormaButton
          size="sm"
          variant="outline"
          className="w-full"
          onClick={() => {
            toast({
              variant: 'info',
              title: '1/3 正在校验设计令牌',
              description: `方位：${currentPosLabel} · 过渡：${currentTransLabel}`,
            });
            window.setTimeout(() => {
              toast({
                variant: 'warning',
                title: '2/3 检测到 2 项圆角覆盖',
                description: '已自动保留自定义圆角比例设置。',
              });
            }, 220);
            window.setTimeout(() => {
              toast({
                variant: 'success',
                title: '3/3 全局构建完成',
                description: '所有静态资产已成功同步至预览节点。',
              });
            }, 440);
          }}
        >
          连续触发 3 条堆叠测试
        </FormaButton>
      </div>
    </div>
  );

  return (
    <PlaygroundShell item={item} code={code} filename="FeedbackDemo.tsx" controls={controls}>
      <div className="w-full max-w-2xl space-y-6">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Toast 实时堆叠通知（右侧面板可切换 6 方位与 4 种过渡）
            </p>
            <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              {currentPosLabel} · {currentTransLabel}
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <FormaButton
              size="sm"
              variant="outline"
              onClick={() =>
                toast({
                  variant: 'info',
                  title: '检测到新令牌草案',
                  description: '设计师更新了钴蓝主色的暗黑模式对比度参数。',
                })
              }
            >
              信息通知 (Info)
            </FormaButton>
            <FormaButton
              size="sm"
              variant="outline"
              onClick={() =>
                toast({
                  variant: 'success',
                  title: '组件已成功保存',
                  description: '全部 18 项无障碍单元测试均已通过。',
                })
              }
            >
              成功通知 (Success)
            </FormaButton>
            <FormaButton
              size="sm"
              variant="outline"
              onClick={() =>
                toast({
                  variant: 'warning',
                  title: '即将达到请求配额',
                  description: '当前月份静态资产构建次数已使用 85%。',
                })
              }
            >
              警告通知 (Warning)
            </FormaButton>
            <FormaButton
              size="sm"
              variant="outline"
              onClick={() =>
                toast({
                  variant: 'error',
                  title: '同步失败',
                  description: '无法连接到远端令牌仓库，请稍后重试。',
                })
              }
            >
              错误通知 (Error)
            </FormaButton>
          </div>
        </div>

        <div className="space-y-3 border-t border-zinc-200 pt-5 dark:border-zinc-800">
          <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            Alert 页面内联语义提示（采用全周细线边框 + 语义图标，杜绝粗左条）
          </p>
          <FormaAlert
            variant="info"
            title="键盘导航已全局启用"
            description="所有交互控件均支持 Tab 聚焦与 Enter/Space 触发，且具备清晰的 focus-visible 轮廓。"
          />
          <FormaAlert
            variant="success"
            title="主题对比度校验通过"
            description="当前明暗两套画布上的正文文本均满足 WCAG AA 4.5:1 以上对比度标准。"
          />
          <FormaAlert
            variant="warning"
            title="存在未保存的本地令牌修改"
            description="刷新前可前往「设计令牌」区一键复制生成的 CSS 变量配置。"
          />
          <FormaAlert
            variant="error"
            title="无效的色值格式"
            description="请提供标准 6 位十六进制 HEX 色值（例如 #2563EB）。"
          />
        </div>
      </div>
    </PlaygroundShell>
  );
}

const PLACEMENT_OPTIONS: { value: FormaPlacement; label: string }[] = [
  { value: 'top-start', label: '上左 top-start' },
  { value: 'top', label: '正上 top' },
  { value: 'top-end', label: '上右 top-end' },
  { value: 'left', label: '左侧 left' },
  { value: 'right', label: '右侧 right' },
  { value: 'bottom-start', label: '下左 bottom-start' },
  { value: 'bottom', label: '正下 bottom' },
  { value: 'bottom-end', label: '下右 bottom-end' },
];

function TooltipPopoverDemo({ item }: { item: ComponentCatalogItem }) {
  const { toast } = useFormaTheme();
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [placement, setPlacement] = useState<FormaPlacement>('top');
  const [arrow, setArrow] = useState(true);
  const [interactive, setInteractive] = useState(true);
  const [loading, setLoading] = useState(false);

  const code = `import { FormaTooltip, FormaPopover, FormaButton } from '@/components/forma/ui';

<FormaTooltip
  placement="${placement}"${!arrow ? '\n  arrow={false}' : ''}${interactive ? '\n  interactive\n  closeDelay={180}' : ''}
  content={${interactive ? '<span>支持移入点击或复制内容</span>' : `"支持键盘焦点触发 · 方位 ${placement}"`}}
>
  <FormaButton variant="outline">悬停或聚焦查看提示</FormaButton>
</FormaTooltip>

<FormaPopover
  title="快速偏好设置"
  placement="${placement}"${arrow ? '\n  arrow' : ''}${loading ? '\n  loading' : ''}
  trigger={<FormaButton>打开气泡卡片</FormaButton>}
>
  ...
</FormaPopover>`;

  return (
    <PlaygroundShell
      item={item}
      code={code}
      filename="TooltipPopoverDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              弹出方向 (placement)
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {PLACEMENT_OPTIONS.map((opt) => {
                const active = placement === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPlacement(opt.value)}
                    className={`rounded-[var(--forma-radius-sm)] border px-2 py-1.5 text-left text-[11px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <FormaSwitch
              checked={interactive}
              onChange={setInteractive}
              label="可交互提示框 (interactive)"
              description="允许指针滑入 Tooltip 内部选中文字或点击操作按钮"
            />
            <FormaSwitch
              checked={arrow}
              onChange={setArrow}
              label="显示指向箭头 (arrow)"
            />
            <FormaSwitch
              checked={loading}
              onChange={setLoading}
              label="气泡加载锁定 (loading)"
            />
          </div>
        </div>
      }
    >
      <div className="flex w-full flex-col items-center gap-8 py-6">
        {/* Live Controlled Tooltip & Popover */}
        <div className="flex flex-wrap items-center justify-center gap-6 py-4">
          <FormaTooltip
            placement={placement}
            arrow={arrow}
            interactive={interactive}
            closeDelay={180}
            content={
              interactive ? (
                <div className="flex items-center gap-2.5">
                  <span>方向 {placement} · 指针可移入</span>
                  <button
                    type="button"
                    onClick={() =>
                      toast({
                        variant: 'success',
                        title: '已复制令牌路径',
                        description: 'var(--forma-accent)',
                      })
                    }
                    className="inline-flex items-center gap-1 rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-medium text-white hover:bg-white/25 dark:bg-zinc-900/15 dark:text-zinc-900 dark:hover:bg-zinc-900/25 cursor-pointer"
                  >
                    <Copy className="h-2.5 w-2.5" />
                    复制令牌
                  </button>
                </div>
              ) : (
                `当前方向：${placement} · 支持键盘聚焦`
              )
            }
          >
            <FormaButton variant="outline" color="accent" leftIcon={<ShieldCheck className="h-4 w-4" />}>
              悬停测试 Tooltip ({placement})
            </FormaButton>
          </FormaTooltip>

          <FormaPopover
            title={`工作区设置 · ${placement}`}
            placement={placement}
            arrow={arrow}
            loading={loading}
            trigger={<FormaButton>点击打开 Popover ({placement})</FormaButton>}
          >
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                气泡卡片支持 8 种方位与可选指向箭头，适合承载轻量级二次操作或局部开关。
              </p>
              <FormaSwitch
                checked={notifyEmail}
                onChange={setNotifyEmail}
                label="版本更新邮件提醒"
              />
              <div className="flex justify-end pt-1">
                <FormaButton
                  size="sm"
                  onClick={() =>
                    toast({
                      variant: 'success',
                      title: '气泡设置已应用',
                      description: notifyEmail ? '已开启邮件提醒' : '已暂停邮件提醒',
                    })
                  }
                >
                  应用偏好
                </FormaButton>
              </div>
            </div>
          </FormaPopover>
        </div>

        {/* 4-Direction Quick Hover Strip */}
        <div className="w-full border-t border-zinc-200/80 pt-5 dark:border-zinc-800">
          <p className="mb-3 text-center text-xs text-zinc-500 dark:text-zinc-400">
            四向悬停速览（上 / 下 / 左 / 右）
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <FormaTooltip placement="top" arrow={arrow} content="顶部居中弹出 · top">
              <FormaButton size="sm" variant="outline">
                上方 Top
              </FormaButton>
            </FormaTooltip>
            <FormaTooltip placement="bottom" arrow={arrow} content="底部居中弹出 · bottom">
              <FormaButton size="sm" variant="outline">
                下方 Bottom
              </FormaButton>
            </FormaTooltip>
            <FormaTooltip placement="left" arrow={arrow} content="左侧居中弹出 · left">
              <FormaButton size="sm" variant="outline">
                左侧 Left
              </FormaButton>
            </FormaTooltip>
            <FormaTooltip placement="right" arrow={arrow} content="右侧居中弹出 · right">
              <FormaButton size="sm" variant="outline">
                右侧 Right
              </FormaButton>
            </FormaTooltip>
          </div>
        </div>
      </div>
    </PlaygroundShell>
  );
}

function DataTableDemo({ item }: { item: ComponentCatalogItem }) {
  const { toast, density } = useFormaTheme();
  const [paginationMode, setPaginationMode] = useState<TablePaginationMode>('client');
  const [viewState, setViewState] = useState<TableViewState>('populated');
  const [asyncLoading, setAsyncLoading] = useState(false);

  // Modular single-row pagination toggles
  const [showTotal, setShowTotal] = useState(true);
  const [showPager, setShowPager] = useState(true);
  const [showSizeChanger, setShowSizeChanger] = useState(true);
  const [showQuickJumper, setShowQuickJumper] = useState(false);
  const [showEdges, setShowEdges] = useState(true);
  const [simplePagination, setSimplePagination] = useState(false);

  // Sticky column pinning, row expansion & grouping configuration
  const [pinLeftMember, setPinLeftMember] = useState(true);
  const [pinLeftDept, setPinLeftDept] = useState(false);
  const [pinRightActions, setPinRightActions] = useState(true);
  const [pinRightCommits, setPinRightCommits] = useState(false);
  const [expandableRows, setExpandableRows] = useState(true);
  const [groupBy, setGroupBy] = useState<TableGroupBy>('none');
  const [showGroupSummary, setShowGroupSummary] = useState(true);

  const [serverDelay, setServerDelay] = useState<'0' | '300' | '800'>('300');

  const pinnedLeft: TableColumnKey[] = [
    ...(pinLeftMember ? (['selection', 'member'] as TableColumnKey[]) : []),
    ...(pinLeftDept ? (['department'] as TableColumnKey[]) : []),
  ];
  const pinnedRight: TableColumnKey[] = [
    ...(pinRightCommits ? (['commits'] as TableColumnKey[]) : []),
    ...(pinRightActions ? (['actions'] as TableColumnKey[]) : []),
  ];

  // Server-side pagination state backed by real GET /api/members
  const [serverQuery, setServerQuery] = useState<TableQueryState>({
    page: 1,
    pageSize: 5,
    search: '',
    status: 'all',
    sortBy: 'commits',
    sortDir: 'desc',
  });
  const [serverState, setServerState] = useState<{
    resolvedKey: string;
    rows: MemberRow[];
    total: number;
    error: string | null;
  }>({
    resolvedKey: '',
    rows: [],
    total: 0,
    error: null,
  });
  const [reloadNonce, setReloadNonce] = useState(0);

  const serverParams = new URLSearchParams({
    page: String(serverQuery.page),
    pageSize: String(serverQuery.pageSize),
    status: serverQuery.status,
    sortBy: serverQuery.sortBy,
    sortDir: serverQuery.sortDir,
    delay: serverDelay,
  });
  if (serverQuery.search.trim()) {
    serverParams.set('search', serverQuery.search.trim());
  }
  const lastRequestPath = `/api/members?${serverParams.toString()}`;
  const currentRequestKey = `${lastRequestPath}#${reloadNonce}`;
  const serverRows = serverState.rows;
  const serverTotal = serverState.total;
  const serverError =
    serverState.resolvedKey === currentRequestKey ? serverState.error : null;
  const serverFetching =
    paginationMode === 'server' &&
    viewState === 'populated' &&
    serverState.resolvedKey !== currentRequestKey;

  useEffect(() => {
    if (paginationMode !== 'server' || viewState !== 'populated') return;

    const controller = new AbortController();

    fetch(lastRequestPath, { signal: controller.signal, cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`服务端响应异常 (${res.status})`);
        }
        return res.json() as Promise<{
          items: MemberRow[];
          total: number;
          page: number;
          pageSize: number;
        }>;
      })
      .then((payload) => {
        const hydrated = payload.items.map((row) => {
          if (row.id === 'm-1') return { ...row, avatar: avatarDesigner };
          if (row.id === 'm-2') return { ...row, avatar: avatarEngineer };
          return row;
        });
        setServerState({
          resolvedKey: currentRequestKey,
          rows: hydrated,
          total: payload.total,
          error: null,
        });
        if (payload.page !== serverQuery.page) {
          setServerQuery((prev) => ({ ...prev, page: payload.page }));
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setServerState((prev) => ({
          ...prev,
          resolvedKey: currentRequestKey,
          error: err instanceof Error ? err.message : '加载分页数据失败',
        }));
      });

    return () => controller.abort();
  }, [paginationMode, viewState, lastRequestPath, currentRequestKey, serverQuery.page]);

  const code =
    paginationMode === 'client'
      ? `import { FormaDataTable } from '@/components/forma/data-table';

// 本地分页 + 左右固定列 + Shift 区间多选 + 分组汇总行
<FormaDataTable
  rows={members}
  viewState="${viewState}"${asyncLoading ? '\n  loading' : ''}
  compact={${density === 'compact'}}${groupBy !== 'none' ? `\n  groupBy="${groupBy}"\n  showGroupSummary={${showGroupSummary}}` : ''}
  pinnedLeft={${JSON.stringify(pinnedLeft)}}
  pinnedRight={${JSON.stringify(pinnedRight)}}
  pagination={{
    mode: 'client',
    defaultPageSize: 5,
    pageSizeOptions: [5, 8, 10, 20],
    showTotal: ${showTotal},
    showPager: ${showPager},
    showSizeChanger: ${showSizeChanger},
    showQuickJumper: ${showQuickJumper},
    showEdges: ${showEdges},
    simple: ${simplePagination},
  }}
  onRowAction={(row) => openEditDrawer(row)}
/>`
      : `import { FormaDataTable, type TableQueryState } from '@/components/forma/data-table';

// 服务端分页：将页码、条数、检索词、状态与排序统一委托给后端接口
<FormaDataTable
  rows={serverRows}
  viewState="${viewState}"
  loading={${asyncLoading} || isFetching}
  error={error}
  onRetry={refetch}${groupBy !== 'none' ? `\n  groupBy="${groupBy}"\n  showGroupSummary={${showGroupSummary}}` : ''}
  pinnedLeft={${JSON.stringify(pinnedLeft)}}
  pinnedRight={${JSON.stringify(pinnedRight)}}
  query={query}
  onQueryChange={setQuery}
  pagination={{
    mode: 'server',
    page: query.page,
    pageSize: query.pageSize,
    total: serverTotal,
    pageSizeOptions: [5, 8, 10, 20],
    showTotal: ${showTotal},
    showPager: ${showPager},
    showSizeChanger: ${showSizeChanger},
    showQuickJumper: ${showQuickJumper},
    showEdges: ${showEdges},
    simple: ${simplePagination},
  }}
/>`;

  const controls = (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">分页数据源</div>
        <FormaSegmentedControl
          size="sm"
          ariaLabel="切换分页模式"
          value={paginationMode}
          onChange={(next) => {
            setPaginationMode(next);
            setViewState('populated');
          }}
          options={[
            { value: 'client', label: '本地分页' },
            { value: 'server', label: '服务端分页' },
          ]}
        />
      </div>

      <div className="space-y-1.5">
        <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">数据视图状态</div>
        <FormaSegmentedControl
          size="sm"
          ariaLabel="切换表格状态"
          value={viewState}
          onChange={setViewState}
          options={[
            { value: 'populated', label: '正常' },
            { value: 'loading', label: '骨架屏' },
            { value: 'empty', label: '空状态' },
          ]}
        />
      </div>

      <FormaSwitch
        checked={asyncLoading}
        onChange={setAsyncLoading}
        label="异步请求锁定 (loading)"
        description="屏蔽搜索、筛选、排序、勾选与翻页，规避请求期误操作"
      />

      <div className="space-y-3 border-t border-zinc-100 pt-3.5 dark:border-zinc-800">
        <FormaSwitch
          checked={expandableRows}
          onChange={setExpandableRows}
          label="行展开详情面板 (expandable)"
          description="点击行首箭头平滑展开近 7 日提交微趋势图与详情"
        />
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            行折叠分组 (groupBy)
          </div>
          <FormaSegmentedControl
            size="sm"
            ariaLabel="按字段分组"
            value={groupBy}
            onChange={setGroupBy}
            options={[
              { value: 'none', label: '不分组' },
              { value: 'department', label: '按部门' },
              { value: 'status', label: '按状态' },
            ]}
          />
        </div>
        <FormaSwitch
          checked={showGroupSummary}
          onChange={(next) => {
            setShowGroupSummary(next);
            if (next && groupBy === 'none') setGroupBy('department');
          }}
          label="分组汇总统计行 (showGroupSummary)"
          description="分组模式下在每组底部展示成员数、总提交与均值汇总"
        />
      </div>

      <div className="space-y-2 border-t border-zinc-100 pt-3.5 dark:border-zinc-800">
        <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          固定列配置（横向滚动生效）
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
          <FormaCheckbox
            checked={pinLeftMember}
            onChange={setPinLeftMember}
            label="左固定 · 成员"
          />
          <FormaCheckbox
            checked={pinLeftDept}
            onChange={setPinLeftDept}
            label="左固定 · 部门"
          />
          <FormaCheckbox
            checked={pinRightActions}
            onChange={setPinRightActions}
            label="右固定 · 操作"
          />
          <FormaCheckbox
            checked={pinRightCommits}
            onChange={setPinRightCommits}
            label="右固定 · 提交数"
          />
        </div>
      </div>

      <div className="space-y-2 border-t border-zinc-100 pt-3.5 dark:border-zinc-800">
        <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          单行分页栏按需控件
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
          <FormaCheckbox checked={showTotal} onChange={setShowTotal} label="总数统计" />
          <FormaCheckbox checked={showPager} onChange={setShowPager} label="页码选择" />
          <FormaCheckbox
            checked={showSizeChanger}
            onChange={setShowSizeChanger}
            label="条数切换"
          />
          <FormaCheckbox
            checked={showQuickJumper}
            onChange={setShowQuickJumper}
            label="快速跳页"
          />
          <FormaCheckbox checked={showEdges} onChange={setShowEdges} label="首尾页" />
          <FormaCheckbox
            checked={simplePagination}
            onChange={setSimplePagination}
            label="极简模式"
          />
        </div>
      </div>

      <div className="space-y-1.5 border-t border-zinc-100 pt-3.5 dark:border-zinc-800">
        <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {paginationMode === 'server' ? '模拟接口耗时' : '当前本地数据规模'}
        </div>
        {paginationMode === 'server' ? (
          <FormaSegmentedControl
            size="sm"
            ariaLabel="模拟服务端延迟"
            value={serverDelay}
            onChange={setServerDelay}
            options={[
              { value: '0', label: '0ms' },
              { value: '300', label: '300ms' },
              { value: '800', label: '800ms' },
            ]}
          />
        ) : (
          <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            内存共 {INITIAL_MEMBERS.length} 条记录 · 零延迟切片
          </p>
        )}
      </div>
    </div>
  );

  return (
    <PlaygroundShell item={item} code={code} filename="DataTableDemo.tsx" controls={controls}>
      <div className="w-full space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span>
            {paginationMode === 'client'
              ? `本地分页模式 · 支持 Shift+点击区间连选、横向固定列与分组汇总，全量 ${INITIAL_MEMBERS.length} 条记录实时切片`
              : '服务端分页模式 · 支持 Shift+点击区间连选，翻页、排序、筛选与防抖检索实时请求接口'}
          </span>
          {paginationMode === 'server' && lastRequestPath && (
            <span className="max-w-full truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              GET {lastRequestPath}
            </span>
          )}
        </div>

        {paginationMode === 'client' ? (
          <FormaDataTable
            key="client-table"
            rows={INITIAL_MEMBERS}
            viewState={viewState}
            loading={asyncLoading}
            compact={density === 'compact'}
            expandable={expandableRows}
            groupBy={groupBy}
            showGroupSummary={showGroupSummary}
            pinnedLeft={pinnedLeft}
            pinnedRight={pinnedRight}
            pagination={{
              mode: 'client',
              defaultPageSize: 5,
              pageSizeOptions: [5, 8, 10, 20],
              showTotal,
              showPager,
              showSizeChanger,
              showQuickJumper,
              showEdges,
              simple: simplePagination,
            }}
            onAddFirst={() => {
              setViewState('populated');
              toast({ variant: 'success', title: '已恢复示例成员列表' });
            }}
            onRowAction={(row) =>
              toast({
                variant: 'info',
                title: `查看成员：${row.name}`,
                description: `${row.role} · 本月提交 ${row.commits} 次`,
              })
            }
          />
        ) : (
          <FormaDataTable
            key="server-table"
            rows={serverRows}
            viewState={viewState}
            loading={asyncLoading}
            isFetching={serverFetching}
            error={serverError}
            onRetry={() => setReloadNonce((n) => n + 1)}
            expandable={expandableRows}
            groupBy={groupBy}
            showGroupSummary={showGroupSummary}
            pinnedLeft={pinnedLeft}
            pinnedRight={pinnedRight}
            query={{
              search: serverQuery.search,
              status: serverQuery.status,
              sortBy: serverQuery.sortBy,
              sortDir: serverQuery.sortDir,
            }}
            onQueryChange={(next) => setServerQuery(next)}
            compact={density === 'compact'}
            pagination={{
              mode: 'server',
              page: serverQuery.page,
              pageSize: serverQuery.pageSize,
              total: serverTotal,
              pageSizeOptions: [5, 8, 10, 20],
              showTotal,
              showPager,
              showSizeChanger,
              showQuickJumper,
              showEdges,
              simple: simplePagination,
            }}
            onAddFirst={() => {
              setViewState('populated');
              setReloadNonce((n) => n + 1);
            }}
            onRowAction={(row) =>
              toast({
                variant: 'info',
                title: `服务端记录：${row.name}`,
                description: `${row.department ? `${row.department} / ` : ''}${row.role} · 本月提交 ${row.commits} 次`,
              })
            }
          />
        )}
      </div>
    </PlaygroundShell>
  );
}

function TabsDemo({ item }: { item: ComponentCatalogItem }) {
  const [tabsVariant, setTabsVariant] = useState<FormaTabsVariant>('line');
  const [loading, setLoading] = useState(false);

  const code = `import { FormaTabs } from '@/components/forma/ui';

<FormaTabs
  variant="${tabsVariant}"${loading ? '\n  loading' : ''}
  tabs={[
    { id: 'overview', label: '架构概览', icon: <Layers className="h-3.5 w-3.5" />, badge: 3, content: ... },
    { id: 'tokens', label: '令牌规范', icon: <SlidersHorizontal className="h-3.5 w-3.5" />, content: ... },
    { id: 'a11y', label: '无障碍标准', icon: <ShieldCheck className="h-3.5 w-3.5" />, content: ... },
  ]}
/>`;

  return (
    <PlaygroundShell
      item={item}
      code={code}
      filename="TabsDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              选项卡形态 (variant)
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { value: 'line', label: '下划线 Line' },
                  { value: 'pill', label: '胶囊 Pill' },
                  { value: 'card', label: '卡片 Card' },
                  { value: 'vertical', label: '侧边 Vertical' },
                ] as { value: FormaTabsVariant; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTabsVariant(opt.value)}
                  className={`rounded-[var(--forma-radius-sm)] border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    tabsVariant === opt.value
                      ? 'border-[var(--forma-accent)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <FormaSwitch
              checked={loading}
              onChange={setLoading}
              label="加载锁定态 (loading)"
              description="锁定选项卡切换与动画指示条"
            />
          </div>
        </div>
      }
    >
      <div className="w-full max-w-2xl rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <FormaTabs
          variant={tabsVariant}
          loading={loading}
          tabs={[
            {
              id: 'overview',
              label: '架构概览',
              icon: <Layers className="h-3.5 w-3.5" />,
              badge: 3,
              content: (
                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  所有基础组件采用零嵌套层级设计，依靠 1px 细线边框与克制的留白建立清晰的信息结构，避免高密度工作台中的视觉噪音。
                </p>
              ),
            },
            {
              id: 'tokens',
              label: '令牌驱动',
              icon: <SlidersHorizontal className="h-3.5 w-3.5" />,
              content: (
                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  通过 CSS 自定义属性实时控制强调色、视觉密度与圆角半径，无需重新编译样式表即可动态换肤。
                </p>
              ),
            },
            {
              id: 'a11y',
              label: '无障碍',
              icon: <ShieldCheck className="h-3.5 w-3.5" />,
              content: (
                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  完整覆盖 ARIA 角色属性、焦点可见性、Esc 关闭快捷键以及减少动态效果系统偏好。
                </p>
              ),
            },
            {
              id: 'legacy',
              label: '归档',
              disabled: true,
              content: null,
            },
          ]}
        />
      </div>
    </PlaygroundShell>
  );
}

function AccordionDemo({ item }: { item: ComponentCatalogItem }) {
  const [loading, setLoading] = useState(false);

  const code = `import { FormaAccordion } from '@/components/forma/ui';

<FormaAccordion${loading ? '\n  loading' : ''}
  items={[
    {
      id: 'q1',
      title: '如何将 Forma UI 接入现有 Next.js 项目？',
      summary: '零运行时样式冲突 · 原生支持 Tailwind CSS v4',
      content: '只需引入 globals.css 中的自定义变量声明与 FormaThemeProvider 即可按需使用。',
    },
  ]}
/>`;

  return (
    <PlaygroundShell
      item={item}
      code={code}
      filename="AccordionDemo.tsx"
      controls={
        <div className="space-y-4">
          <FormaSwitch
            checked={loading}
            onChange={setLoading}
            label="加载锁定态 (loading)"
            description="锁定面板展开与收起交互"
          />
        </div>
      }
    >
      <div className="w-full max-w-2xl">
        <FormaAccordion
          loading={loading}
          items={[
            {
              id: 'q1',
              title: '如何将 Forma UI 接入现有 Next.js 项目？',
              summary: '零运行时样式冲突 · 原生支持 Tailwind CSS v4',
              content:
                '只需引入 globals.css 中的自定义变量声明与 FormaThemeProvider，即可按需复制或导入任意 React 组件，无额外 CSS-in-JS 运行时开销。',
            },
            {
              id: 'q2',
              title: '为什么默认不提供厚重阴影和多余装饰？',
              summary: '克制的瑞士网格视觉哲学',
              content:
                '高密度中后台与专业工具界面中，过多装饰与多层阴影会分散视线。我们坚持用字重、间距与 1px 细线区分信息层级。',
            },
            {
              id: 'q3',
              title: '暗黑模式是否支持独立切换？',
              summary: '基于 Tailwind v4 @custom-variant dark',
              content:
                '是的。通过向 html 根节点切换 .dark 类名实现即时响应，所有表面与文字均严格配对明暗色阶。',
            },
          ]}
        />
      </div>
    </PlaygroundShell>
  );
}

function AvatarDemo({ item }: { item: ComponentCatalogItem }) {
  const [size, setSize] = useState<'sm' | 'md' | 'lg'>('lg');
  const [loading, setLoading] = useState(false);

  const code = `import { FormaAvatar } from '@/components/forma/ui';

<FormaAvatar src={avatarDesigner} alt="林知夏" initials="林" size="${size}"${loading ? ' loading' : ''} />
<FormaAvatar alt="周明远" initials="周" size="${size}"${loading ? ' loading' : ''} />`;

  return (
    <PlaygroundShell
      item={item}
      code={code}
      filename="AvatarDemo.tsx"
      controls={
        <div className="space-y-4">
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
                  { value: 'sm', label: 'SM' },
                  { value: 'md', label: 'MD' },
                  { value: 'lg', label: 'LG' },
                ]}
              />
            </div>
          </div>

          <FormaSwitch
            checked={loading}
            onChange={setLoading}
            label="骨架加载态 (loading)"
            description="图片加载中自动呈现柔和占位动画"
          />
        </div>
      }
    >
      <div className="w-full max-w-xl space-y-6">
        <div className="rounded-[var(--forma-radius-lg)] border border-zinc-200/85 bg-white p-6 space-y-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              实拍肖像与首字母降级（受右侧尺寸控制）
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <FormaAvatar src={avatarDesigner} alt="林知夏" initials="林" size={size} loading={loading} />
              <FormaAvatar src={avatarEngineer} alt="陈序言" initials="陈" size={size} loading={loading} />
              <FormaAvatar alt="周明远" initials="周" size={size} loading={loading} />
              <FormaAvatar alt="沈清禾" initials="沈" size={size} loading={loading} />
            </div>
          </div>

          <div className="border-t border-zinc-100 pt-5 dark:border-zinc-800">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              全尺寸阶梯对比（SM / MD / LG）
            </p>
            <div className="mt-3 flex items-end gap-4">
              <FormaAvatar src={avatarDesigner} alt="林知夏" initials="林" size="sm" loading={loading} />
              <FormaAvatar src={avatarDesigner} alt="林知夏" initials="林" size="md" loading={loading} />
              <FormaAvatar src={avatarDesigner} alt="林知夏" initials="林" size="lg" loading={loading} />
              <div className="ml-4 flex -space-x-2">
                <FormaAvatar src={avatarDesigner} alt="林知夏" initials="林" size="md" loading={loading} />
                <FormaAvatar src={avatarEngineer} alt="陈序言" initials="陈" size="md" loading={loading} />
                <FormaAvatar alt="陆嘉宁" initials="陆" size="md" loading={loading} />
                <FormaAvatar alt="更多成员" initials="+6" size="md" loading={loading} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </PlaygroundShell>
  );
}

function RippleSurfaceDemo({ item }: { item: ComponentCatalogItem }) {
  const [tone, setTone] = useState<RippleTone>('accent');
  const [loading, setLoading] = useState(false);
  const [tapCount, setTapCount] = useState(0);

  const code = `import { FormaRippleSurface } from '@/components/forma/ripple';

<FormaRippleSurface
  tone="${tone}"
  asButton${loading ? '\n  loading' : ''}
  onClick={() => console.log('clicked')}
  className="rounded-[var(--forma-radius-lg)] border border-zinc-200 bg-white/80 p-6 text-left"
>
  <p className="text-sm font-medium">点击任意坐标感受扩散波纹</p>
</FormaRippleSurface>`;

  return (
    <PlaygroundShell
      item={item}
      code={code}
      filename="RippleSurfaceDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              波纹色调 (tone)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={tone}
                onChange={setTone}
                options={[
                  { value: 'accent', label: '强调色' },
                  { value: 'neutral', label: '中性墨色' },
                  { value: 'light', label: '高光白' },
                ]}
              />
            </div>
          </div>
          <FormaSwitch
            checked={loading}
            onChange={setLoading}
            label="加载锁定态 (loading)"
            description="拦截点击波纹并覆盖加载指示器，防止异步操作期间误触"
          />
          <div className="border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            累计触发波纹：{' '}
            <span className="font-mono font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {tapCount}
            </span>{' '}
            次
          </div>
        </div>
      }
    >
      <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <FormaRippleSurface
          asButton
          tone={tone}
          loading={loading}
          onClick={() => setTapCount((c) => c + 1)}
          className={`flex min-h-[140px] flex-col justify-between rounded-[var(--forma-radius-lg)] border p-5 text-left transition-colors ${
            tone === 'light'
              ? 'border-zinc-800 bg-zinc-900 text-white'
              : 'border-zinc-200 bg-white/85 text-zinc-900 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900/85 dark:text-zinc-100'
          }`}
        >
          <Waves className="h-5 w-5 text-[var(--forma-accent)]" />
          <div>
            <p className="text-sm font-semibold">交互触控卡片</p>
            <p
              className={`mt-1 text-xs ${
                tone === 'light' ? 'text-zinc-400' : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              点击卡片任意角落，波纹将从精确点击坐标向外扩散并衰减。
            </p>
          </div>
        </FormaRippleSurface>

        <div className="flex flex-col gap-2.5">
          {['同步背景点阵与控件反馈', '纯 GPU Transform / Opacity 合成', '自动响应全局强调色变量'].map(
            (text) => (
              <FormaRippleSurface
                key={text}
                asButton
                loading={loading}
                tone={tone === 'light' ? 'accent' : tone}
                onClick={() => setTapCount((c) => c + 1)}
                className="flex items-center justify-between rounded-[var(--forma-radius)] border border-zinc-200 bg-white/85 px-4 py-3 text-left text-xs font-medium text-zinc-800 transition-colors hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900/85 dark:text-zinc-200"
              >
                <span>{text}</span>
              </FormaRippleSurface>
            )
          )}
        </div>
      </div>
    </PlaygroundShell>
  );
}

function ScrollAreaDemo({ item }: { item: ComponentCatalogItem }) {
  const [axis, setAxis] = useState<'y' | 'x' | 'both'>('y');

  const code = `import { FormaScrollArea } from '@/components/forma/scroll-area';

<FormaScrollArea
  axis="${axis}"
  className="h-64 w-full rounded-[var(--forma-radius)] border border-zinc-200"
>
  {/* 内容区严格保持 100% 容器宽/高，悬浮滚动条不挤占任何布局空间 */}
  ...
</FormaScrollArea>`;

  return (
    <PlaygroundShell
      item={item}
      code={code}
      filename="ScrollAreaDemo.tsx"
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              滚动轴向 (axis)
            </span>
            <div>
              <FormaSegmentedControl
                size="sm"
                value={axis}
                onChange={setAxis}
                options={[
                  { value: 'y', label: '纵向 Y' },
                  { value: 'x', label: '横向 X' },
                  { value: 'both', label: '双向 XY' },
                ]}
              />
            </div>
          </div>
          <div className="space-y-1.5 border-t border-zinc-100 pt-3 text-xs leading-relaxed text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            <p>
              原生滚动条占位：
              <strong className="ml-1 font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                0px × 0px
              </strong>
            </p>
            <p>
              滚动或悬停容器边缘时，超细半透明滑块从内容层上方浮现并支持直接拖拽，静止 0.85s 后自动渐隐。
            </p>
          </div>
        </div>
      }
    >
      <div className="w-full max-w-xl">
        <FormaScrollArea
          axis={axis}
          className="h-64 w-full rounded-[var(--forma-radius)] border border-zinc-200 bg-white/85 dark:border-zinc-700 dark:bg-zinc-950/70"
        >
          {axis === 'y' && (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {Array.from({ length: 14 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between px-4 py-3 text-xs hover:bg-zinc-50 dark:hover:bg-zinc-900/80"
                >
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    令牌变更记录 #{String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="font-mono tabular-nums text-zinc-500">
                    width: 100% · gutter: 0px
                  </span>
                </div>
              ))}
            </div>
          )}

          {axis === 'x' && (
            <div className="flex h-full items-center gap-3 p-4 w-max">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="flex h-44 w-48 shrink-0 flex-col justify-between rounded-[var(--forma-radius)] border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80"
                >
                  <span className="font-mono text-xs tabular-nums text-zinc-400">
                    0{i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      横向卡片模块
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      底部悬浮滚动条不挤占容器高度
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {axis === 'both' && (
            <div className="grid w-[820px] grid-cols-4 gap-3 p-4">
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-[var(--forma-radius)] border border-zinc-200 bg-zinc-50/75 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/75"
                >
                  <div className="font-mono text-xs tabular-nums text-zinc-400">
                    CELL · {String(i + 1).padStart(2, '0')}
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200">
                    双向零占位画布单元
                  </div>
                </div>
              ))}
            </div>
          )}
        </FormaScrollArea>
      </div>
    </PlaygroundShell>
  );
}

function BackdropDemo({ item }: { item: ComponentCatalogItem }) {
  const { toast } = useFormaTheme();
  const [tone, setTone] = useState<FormaBackdropTone>('dark');
  const [blur, setBlur] = useState<FormaBackdropBlur>('md');
  const [closeOnClick, setCloseOnClick] = useState(true);
  const [closeOnEsc, setCloseOnEsc] = useState(true);
  const [lockScroll, setLockScroll] = useState(true);

  const [fullOpen, setFullOpen] = useState(false);
  const [blockingOpen, setBlockingOpen] = useState(false);
  const [blockingProgress, setBlockingProgress] = useState(0);
  const [localLocked, setLocalLocked] = useState(true);
  const [underlyingClicks, setUnderlyingClicks] = useState(0);

  useEffect(() => {
    if (!blockingOpen) return;
    const startedAt = Date.now();
    const totalMs = 2800;
    const timer = window.setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - startedAt) / totalMs) * 100));
      setBlockingProgress(pct);
      if (pct >= 100) {
        window.clearInterval(timer);
        setBlockingOpen(false);
        toast({
          variant: 'success',
          title: '关键构建任务已完成',
          description: '全页阻塞遮罩已自动解除，页面恢复交互。',
        });
      }
    }, 60);

    return () => window.clearInterval(timer);
  }, [blockingOpen, toast]);

  const code = `import { FormaBackdrop } from '@/components/forma/ui';

// 1. 全页隔离遮罩（默认 Portal 挂载至 document.body，阻断滚轮/点击/Tab 焦点）
<FormaBackdrop
  open={open}
  onClose={() => setOpen(false)}
  tone="${tone}"
  blur="${blur}"
  closeOnClick={${closeOnClick}}
  closeOnEsc={${closeOnEsc}}
  lockScroll={${lockScroll}}
>
  <div className="relative z-10 rounded-[var(--forma-radius-lg)] bg-white p-6 shadow-xl">
    ...
  </div>
</FormaBackdrop>

// 2. 局部容器遮罩（portal={false}，仅隔离当前 relative 卡片内部操作）
<div className="relative overflow-hidden rounded-[var(--forma-radius-lg)]">
  <CardContent />
  <FormaBackdrop open={locked} portal={false} tone="${tone}" blur="${blur}" closeOnClick={false}>
    <span className="relative z-10 text-xs font-medium text-white">已锁定操作</span>
  </FormaBackdrop>
</div>`;

  const controls = (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">遮罩色调 (tone)</span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={tone}
            onChange={setTone}
            options={[
              { value: 'dark', label: '深色' },
              { value: 'light', label: '浅色' },
              { value: 'tinted', label: '强调色' },
            ]}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">毛玻璃模糊 (blur)</span>
        <div>
          <FormaSegmentedControl
            size="sm"
            value={blur}
            onChange={setBlur}
            options={[
              { value: 'none', label: '无' },
              { value: 'sm', label: '轻' },
              { value: 'md', label: '中' },
              { value: 'lg', label: '深' },
            ]}
          />
        </div>
      </div>

      <div className="space-y-3 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
        <FormaSwitch
          checked={closeOnClick}
          onChange={setCloseOnClick}
          label="允许点击遮罩关闭"
          description="关闭后点击遮罩将完全静默拦截"
        />
        <FormaSwitch
          checked={closeOnEsc}
          onChange={setCloseOnEsc}
          label="允许 Esc 快捷键关闭"
        />
        <FormaSwitch
          checked={lockScroll}
          onChange={setLockScroll}
          label="锁定底层页面滚动"
          description="同时隔绝背景点阵波纹与右侧页面滚动条"
        />
      </div>
    </div>
  );

  return (
    <PlaygroundShell item={item} code={code} filename="BackdropDemo.tsx" controls={controls}>
      <div className="w-full max-w-2xl space-y-5">
        {/* Full-page Portal Backdrop Demos */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col justify-between gap-4 rounded-[var(--forma-radius)] border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/60">
            <div>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                全页可配置遮罩 (Portal)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                开启后尝试滑动滚轮、按 Tab 键或点击遮罩区域，验证底层页面与背景波纹已被完全隔绝。
              </p>
            </div>
            <div>
              <FormaButton
                size="sm"
                leftIcon={<Layers className="h-3.5 w-3.5" />}
                onClick={() => setFullOpen(true)}
              >
                打开全页遮罩
              </FormaButton>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-[var(--forma-radius)] border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/60">
            <div>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                强阻塞加载遮罩 (2.8s)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                模拟关键写入流程：禁用点击关闭与 Esc 关闭，确保异步提交期间零误触。
              </p>
            </div>
            <div>
              <FormaButton
                size="sm"
                variant="outline"
                leftIcon={<Lock className="h-3.5 w-3.5" />}
                onClick={() => {
                  setBlockingProgress(0);
                  setBlockingOpen(true);
                }}
              >
                触发强阻塞加载
              </FormaButton>
            </div>
          </div>
        </div>

        {/* Contained Local Backdrop Demo */}
        <div className="space-y-3 border-t border-zinc-200 pt-5 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                局部容器遮罩（portal=false）操作隔绝实测
              </p>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                遮罩启用时无法点击下方卡片内的按钮，解除遮罩后立即恢复响应。
              </p>
            </div>
            <FormaSwitch
              checked={localLocked}
              onChange={setLocalLocked}
              label={localLocked ? '遮罩已启用' : '遮罩已解除'}
            />
          </div>

          <div className="relative overflow-hidden rounded-[var(--forma-radius-lg)] border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  受保护的业务配置卡片
                </p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  底层按钮成功触发次数：{' '}
                  <span className="font-mono font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                    {underlyingClicks}
                  </span>{' '}
                  次
                </p>
              </div>
              <FormaButton
                size="sm"
                onClick={() => {
                  setUnderlyingClicks((c) => c + 1);
                  toast({
                    variant: 'info',
                    title: '底层按钮已触发',
                    description: '当前处于无遮罩状态，卡片控件可正常交互。',
                  });
                }}
              >
                点击测试穿透 (+1)
              </FormaButton>
            </div>

            <FormaBackdrop
              open={localLocked}
              portal={false}
              tone={tone}
              blur={blur}
              closeOnClick={false}
              lockScroll={false}
              zIndex={20}
            >
              <div className="relative z-10 flex items-center gap-2.5 rounded-[var(--forma-radius)] border border-white/20 bg-zinc-950/75 px-4 py-2 text-xs font-medium text-white shadow-lg backdrop-blur-md">
                <Lock className="h-3.5 w-3.5 text-[var(--forma-accent)]" />
                <span>局部遮罩已隔绝底层点击与滚轮操作</span>
              </div>
            </FormaBackdrop>
          </div>
        </div>
      </div>

      {/* Interactive Full-Page Backdrop */}
      <FormaBackdrop
        open={fullOpen}
        onClose={() => setFullOpen(false)}
        tone={tone}
        blur={blur}
        closeOnClick={closeOnClick}
        closeOnEsc={closeOnEsc}
        lockScroll={lockScroll}
        role="dialog"
        ariaModal={true}
        ariaLabel="全页遮罩交互演示"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative z-10 w-full max-w-md rounded-[var(--forma-radius-lg)] border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--forma-radius)] bg-[var(--forma-accent-soft)] text-[var(--forma-accent)]">
              <Layers className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                全页 FormaBackdrop 已激活
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                当前参数：tone=&quot;{tone}&quot; · blur=&quot;{blur}&quot; ·{' '}
                {closeOnClick ? '点击外部可关闭' : '外部点击已锁定'} ·{' '}
                {lockScroll ? '页面滚轮已锁定' : '未锁定页面滚动'}。
              </p>
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <FormaButton size="sm" onClick={() => setFullOpen(false)}>
              关闭遮罩层
            </FormaButton>
          </div>
        </div>
      </FormaBackdrop>

      {/* Non-dismissible Blocking Task Backdrop */}
      <FormaBackdrop
        open={blockingOpen}
        closeOnClick={false}
        closeOnEsc={false}
        lockScroll={true}
        tone={tone}
        blur={blur === 'none' ? 'sm' : blur}
        role="alertdialog"
        ariaModal={true}
        ariaLabel="正在同步设计系统构建产物"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative z-10 w-full max-w-sm rounded-[var(--forma-radius-lg)] border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-[var(--forma-accent)] shrink-0" />
            <div>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                正在执行关键同步任务
              </p>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                强阻塞遮罩已屏蔽底层点击、滚轮与 Esc 键
              </p>
            </div>
          </div>
          <div className="mt-4">
            <FormaProgress label="构建进度" value={blockingProgress} />
          </div>
        </div>
      </FormaBackdrop>
    </PlaygroundShell>
  );
}

export function ComponentDemoRenderer({ activeId }: { activeId: ComponentDemoId }) {
  const item =
    COMPONENT_CATALOG.find((c) => c.id === activeId) ?? COMPONENT_CATALOG[0];

  switch (item.id) {
    case 'button':
      return <ButtonDemo item={item} />;
    case 'ripple':
      return <RippleSurfaceDemo item={item} />;
    case 'segmented':
      return <SegmentedDemo item={item} />;
    case 'defaults-density':
      return <DefaultsDensityDemo item={item} Shell={PlaygroundShell} />;
    case 'layout-grid':
      return <LayoutGridDemo item={item} Shell={PlaygroundShell} />;
    case 'card':
      return <CardDemo item={item} Shell={PlaygroundShell} />;
    case 'divider':
      return <DividerDemo item={item} Shell={PlaygroundShell} />;
    case 'input':
      return <InputDemo item={item} />;
    case 'advanced-inputs':
      return <AdvancedInputsDemo item={item} Shell={PlaygroundShell} />;
    case 'file-upload':
      return <FileUploadDemo item={item} Shell={PlaygroundShell} />;
    case 'selection':
      return <SelectionDemo item={item} />;
    case 'select':
      return <SelectDemo item={item} />;
    case 'slider':
      return <SliderDemo item={item} />;
    case 'range-slider':
      return <RangeSliderDemo item={item} Shell={PlaygroundShell} />;
    case 'rating':
      return <RatingDemo item={item} Shell={PlaygroundShell} />;
    case 'autocomplete-combobox':
      return <AutocompleteComboboxDemo item={item} Shell={PlaygroundShell} />;
    case 'advanced-selects':
      return <AdvancedSelectsDemo item={item} Shell={PlaygroundShell} />;
    case 'time-picker':
      return <TimePickerDemo item={item} Shell={PlaygroundShell} />;
    case 'color-picker':
      return <ColorPickerDemo item={item} Shell={PlaygroundShell} />;
    case 'form-validation':
      return <FormValidationDemo item={item} Shell={PlaygroundShell} />;
    case 'backdrop':
      return <BackdropDemo item={item} />;
    case 'overlays':
      return <OverlaysDemo item={item} />;
    case 'bottom-sheet':
      return <BottomSheetDemo item={item} Shell={PlaygroundShell} />;
    case 'confirm-dialog':
      return <ConfirmDialogDemo item={item} Shell={PlaygroundShell} />;
    case 'speed-dial':
      return <SpeedDialDemo item={item} Shell={PlaygroundShell} />;
    case 'menu-context':
      return <MenuContextDemo item={item} Shell={PlaygroundShell} />;
    case 'feedback':
      return <FeedbackDemo item={item} />;
    case 'progress':
      return <ProgressDemo item={item} Shell={PlaygroundShell} />;
    case 'skeleton':
      return <SkeletonLoaderDemo item={item} Shell={PlaygroundShell} />;
    case 'empty-state':
      return <EmptyStateDemo item={item} Shell={PlaygroundShell} />;
    case 'tooltip-popover':
      return <TooltipPopoverDemo item={item} />;
    case 'tag-chip':
      return <TagChipDemo item={item} Shell={PlaygroundShell} />;
    case 'badge':
      return <BadgeDemo item={item} Shell={PlaygroundShell} />;
    case 'avatar':
      return <AvatarDemo item={item} />;
    case 'interactive-list':
      return <InteractiveListDemo item={item} Shell={PlaygroundShell} />;
    case 'table':
      return <DataTableDemo item={item} />;
    case 'pagination':
      return <PaginationDemo item={item} Shell={PlaygroundShell} />;
    case 'treeview':
      return <TreeViewDemo item={item} Shell={PlaygroundShell} />;
    case 'timeline':
      return <TimelineDemo item={item} Shell={PlaygroundShell} />;
    case 'virtual-scroll':
      return <VirtualScrollDemo item={item} Shell={PlaygroundShell} />;
    case 'sparkline':
      return <SparklineDemo item={item} Shell={PlaygroundShell} />;
    case 'tabs':
      return <TabsDemo item={item} />;
    case 'accordion':
      return <AccordionDemo item={item} />;
    case 'steps-nav':
      return <StepsNavigationDemo item={item} Shell={PlaygroundShell} />;
    case 'scroll-area':
      return <ScrollAreaDemo item={item} />;
  }
}
