'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { CheckCircle2, Plus, Send, SlidersHorizontal } from 'lucide-react';
import deskShowcase from '@/src/assets/images/showcase_architectural_desk_1798017040279.jpg';
import avatarDesigner from '@/src/assets/images/avatar_product_designer_1798017038289.jpg';
import {
  FormaAlert,
  FormaAvatar,
  FormaButton,
  FormaCheckbox,
  FormaDrawer,
  FormaInput,
  FormaModal,
  FormaPopover,
  FormaProgress,
  FormaSelect,
  FormaSwitch,
  FormaTabs,
} from '@/components/forma/ui';
import {
  FormaDataTable,
  type MemberRow,
  type MemberStatus,
} from '@/components/forma/data-table';
import { useFormaTheme } from '@/components/forma/theme-provider';
import { INITIAL_MEMBERS } from './component-demos';

export function PatternsView() {
  const { toast, density } = useFormaTheme();

  // Pattern 1: Interactive Team Workspace State
  const [members, setMembers] = useState<MemberRow[]>(INITIAL_MEMBERS);
  const [tablePage, setTablePage] = useState(1);
  const [tablePageSize, setTablePageSize] = useState(5);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('前端工程师');
  const [inviteError, setInviteError] = useState('');

  const [editingMember, setEditingMember] = useState<MemberRow | null>(null);
  const [editRole, setEditRole] = useState('');
  const [editStatus, setEditStatus] = useState<MemberStatus>('active');

  // Pattern 2: Design Review Checklist State
  const [reviewSteps, setReviewSteps] = useState({
    contrast: true,
    keyboard: true,
    tokens: true,
    motion: false,
  });
  const [strictReview, setStrictReview] = useState(true);
  const [mediaFailed, setMediaFailed] = useState(false);

  const completedReviewCount = Object.values(reviewSteps).filter(Boolean).length;
  const reviewPct = Math.round((completedReviewCount / 4) * 100);

  const handleInviteSubmit = () => {
    const trimmedName = inviteName.trim();
    const trimmedEmail = inviteEmail.trim();
    if (!trimmedName || !trimmedEmail.includes('@')) {
      setInviteError('请填写完整姓名与合法的企业邮箱地址');
      return;
    }

    const newRow: MemberRow = {
      id: `m-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      initials: trimmedName.slice(0, 1),
      role: inviteRole,
      department: '新增协作者',
      status: 'pending',
      commits: 0,
      lastActive: '刚刚邀请',
      lastActiveMinutes: 0,
    };
    setMembers((prev) => [newRow, ...prev]);
    setTablePage(1);
    setInviteName('');
    setInviteEmail('');
    setInviteError('');
    setInviteOpen(false);
    toast({
      variant: 'success',
      title: `已发送邀请至 ${trimmedName}`,
      description: `角色：${inviteRole}，新成员已实时加入下方列表。`,
    });
  };

  const openEditDrawer = (row: MemberRow) => {
    setEditingMember(row);
    setEditRole(row.role);
    setEditStatus(row.status);
  };

  const handleSaveMember = () => {
    if (!editingMember) return;
    setMembers((prev) =>
      prev.map((m) =>
        m.id === editingMember.id ? { ...m, role: editRole, status: editStatus } : m
      )
    );
    toast({
      variant: 'success',
      title: `已更新 ${editingMember.name} 的权限`,
      description: `当前角色：${editRole}`,
    });
    setEditingMember(null);
  };

  return (
    <div className="space-y-12">
      <div className="border-b border-zinc-200 pb-5 dark:border-zinc-800">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Composed Patterns · 全组件真实组合模板
        </p>
        <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          业务场景组合演示
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          以下两个完整交互模块完全由 Forma UI 基础原子组件组装而成，支持新增数据、侧边编辑与实时状态同步。
        </p>
      </div>

      {/* Pattern 01: Team Access Console */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
              01. 团队成员与权限控制台
            </h3>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              组合组件：DataTable · Modal · Drawer · Select · Input · Toast · 当前共{' '}
              <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                {members.length}
              </span>{' '}
              位成员
            </p>
          </div>
          <FormaButton
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setInviteOpen(true)}
          >
            邀请新成员
          </FormaButton>
        </div>

        <FormaDataTable
          rows={members}
          compact={density === 'compact'}
          pagination={{
            mode: 'client',
            page: tablePage,
            pageSize: tablePageSize,
            pageSizeOptions: [5, 8, 10, 20],
            showSizeChanger: true,
            showQuickJumper: true,
            showEdges: true,
            onPageChange: (nextPage) => setTablePage(nextPage),
            onPageSizeChange: (nextSize) => {
              setTablePageSize(nextSize);
              setTablePage(1);
            },
          }}
          onRowAction={openEditDrawer}
        />

        {/* Invite Modal */}
        <FormaModal
          open={inviteOpen}
          onClose={() => {
            setInviteOpen(false);
            setInviteError('');
          }}
          title="邀请协作者加入工作区"
          description="提交后成员将立即写入上方数据表格中。"
          footer={
            <>
              <FormaButton variant="outline" size="sm" onClick={() => setInviteOpen(false)}>
                取消
              </FormaButton>
              <FormaButton
                size="sm"
                leftIcon={<Send className="h-3.5 w-3.5" />}
                onClick={handleInviteSubmit}
              >
                发送邀请
              </FormaButton>
            </>
          }
        >
          <div className="space-y-4">
            <FormaInput
              label="成员姓名"
              placeholder="例如：顾安然"
              value={inviteName}
              onChange={(e) => {
                setInviteName(e.target.value);
                if (inviteError) setInviteError('');
              }}
            />
            <FormaInput
              label="企业邮箱"
              type="email"
              placeholder="anran.gu@forma.design"
              value={inviteEmail}
              onChange={(e) => {
                setInviteEmail(e.target.value);
                if (inviteError) setInviteError('');
              }}
              errorText={inviteError || undefined}
            />
            <FormaSelect
              label="分配角色"
              value={inviteRole}
              onChange={setInviteRole}
              options={[
                { value: '设计系统负责人', label: '设计系统负责人', meta: '管理权限' },
                { value: '高级前端架构师', label: '高级前端架构师', meta: '写入权限' },
                { value: '前端工程师', label: '前端工程师', meta: '写入权限' },
                { value: '产品设计师', label: '产品设计师', meta: '评审权限' },
              ]}
            />
          </div>
        </FormaModal>

        {/* Edit Member Drawer */}
        <FormaDrawer
          open={Boolean(editingMember)}
          onClose={() => setEditingMember(null)}
          title={editingMember ? `编辑成员 · ${editingMember.name}` : '编辑成员'}
          description={editingMember?.email}
          footer={
            <>
              <FormaButton variant="outline" size="sm" onClick={() => setEditingMember(null)}>
                取消
              </FormaButton>
              <FormaButton size="sm" onClick={handleSaveMember}>
                保存变更
              </FormaButton>
            </>
          }
        >
          {editingMember && (
            <div className="space-y-5">
              <div className="flex items-center gap-3.5 border-b border-zinc-200 pb-4 dark:border-zinc-800">
                <FormaAvatar
                  src={editingMember.avatar}
                  alt={editingMember.name}
                  initials={editingMember.initials}
                  size="lg"
                />
                <div>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {editingMember.name}
                  </div>
                  <div className="font-mono text-xs tabular-nums text-zinc-500">
                    本月提交 {editingMember.commits} 次 · {editingMember.lastActive}
                  </div>
                </div>
              </div>

              <FormaSelect
                label="团队角色"
                value={editRole}
                onChange={setEditRole}
                options={[
                  { value: '设计系统负责人', label: '设计系统负责人' },
                  { value: '高级前端架构师', label: '高级前端架构师' },
                  { value: '无障碍专项工程师', label: '无障碍专项工程师' },
                  { value: '动效与交互设计师', label: '动效与交互设计师' },
                  { value: '前端工程师', label: '前端工程师' },
                ]}
              />

              <FormaSelect
                label="账号状态"
                value={editStatus}
                onChange={(v) => setEditStatus(v as MemberStatus)}
                options={[
                  { value: 'active', label: '已启用 · 正常访问' },
                  { value: 'pending', label: '待验证 · 邀请已发送' },
                  { value: 'paused', label: '已停用 · 暂时冻结' },
                ]}
              />
            </div>
          )}
        </FormaDrawer>
      </section>

      {/* Pattern 02: Design Asset Review Split Card */}
      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
            02. 设计资产评审与发布面板
          </h3>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            组合组件：Tabs · Checkbox · Progress · Popover · Switch · Alert
          </p>
        </div>

        <div className="grid grid-cols-1 overflow-hidden rounded-[var(--forma-radius-lg)] border border-zinc-200 bg-white lg:grid-cols-12 lg:items-stretch dark:border-zinc-800 dark:bg-zinc-900">
          {/* Editorial Media Left */}
          <div className="relative min-h-[260px] bg-zinc-100 lg:col-span-5 dark:bg-zinc-950">
            {!mediaFailed ? (
              <Image
                src={deskShowcase}
                alt="极简建筑感桌面工作台与网格速写本"
                fill
                referrerPolicy="no-referrer"
                onError={() => setMediaFailed(true)}
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-8 text-xs text-zinc-500">
                Forma 工业设计基准图样
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent p-5 text-white">
              <p className="text-xs text-zinc-200">视觉基线样本 · 工业网格系列</p>
              <p className="mt-1 text-base font-semibold">桌面端高密度组件规范</p>
            </div>
          </div>

          {/* Interactive Review Content Right */}
          <div className="flex flex-col justify-between p-6 lg:col-span-7">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <FormaAvatar src={avatarDesigner} alt="林知夏" initials="林" size="sm" />
                  <div>
                    <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      林知夏 提交了组件评审
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      发布周期 Q4 · 包含 10 组基础控件
                    </div>
                  </div>
                </div>

                <FormaPopover
                  title="评审策略配置"
                  trigger={
                    <FormaButton
                      variant="outline"
                      size="sm"
                      leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
                    >
                      评审规则
                    </FormaButton>
                  }
                >
                  <div className="space-y-3">
                    <FormaSwitch
                      checked={strictReview}
                      onChange={setStrictReview}
                      label="严格门禁模式"
                      description="全部 4 项均勾选后才允许触发发布"
                    />
                  </div>
                </FormaPopover>
              </div>

              <FormaProgress label="当前评审完成度" value={reviewPct} />

              <FormaTabs
                tabs={[
                  {
                    id: 'checklist',
                    label: '验收清单',
                    content: (
                      <div className="flex flex-col items-start gap-3">
                        <FormaCheckbox
                          checked={reviewSteps.contrast}
                          onChange={(v) => setReviewSteps((p) => ({ ...p, contrast: v }))}
                          label="明暗双主题文字对比度均 ≥ 4.5:1"
                        />
                        <FormaCheckbox
                          checked={reviewSteps.keyboard}
                          onChange={(v) => setReviewSteps((p) => ({ ...p, keyboard: v }))}
                          label="弹窗、抽屉与下拉菜单均支持 Esc 快捷键关闭"
                        />
                        <FormaCheckbox
                          checked={reviewSteps.tokens}
                          onChange={(v) => setReviewSteps((p) => ({ ...p, tokens: v }))}
                          label="强调色与圆角完全由 CSS 变量动态驱动"
                        />
                        <FormaCheckbox
                          checked={reviewSteps.motion}
                          onChange={(v) => setReviewSteps((p) => ({ ...p, motion: v }))}
                          label="常规交互反馈耗时控制在 200ms 以内"
                        />
                      </div>
                    ),
                  },
                  {
                    id: 'notes',
                    label: '变更摘要',
                    content: (
                      <FormaAlert
                        variant="info"
                        title="无破坏性 API 变更"
                        description="本次更新仅扩展了 DataTable 的骨架加载态与空状态回调，向后兼容现有组件属性。"
                      />
                    ),
                  },
                ]}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <span className="font-mono text-xs tabular-nums text-zinc-500">
                已确认 {completedReviewCount} / 4 项验收标准
              </span>
              <FormaButton
                size="sm"
                disabled={strictReview && reviewPct < 100}
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                onClick={() =>
                  toast({
                    variant: 'success',
                    title: '评审已批准并发布',
                    description: 'Forma UI 设计系统规范已同步至最新基线。',
                  })
                }
              >
                批准并发布基线
              </FormaButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
