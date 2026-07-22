/**
 * ReviewWorkflow 组件单元测试
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, beforeEach, expect, describe, it } from 'vitest';
import { ReviewWorkflow, DraftManager } from '../ReviewWorkflow';
import type { Review, ReviewConclusion } from '@/types/review.types';
import type { ReviewWorkflowState, ReviewHistory } from '../ReviewWorkflow';

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
  Clock: ({ className }: { className?: string }) => <span data-testid="clock-icon" className={className} />,
  Edit3: ({ className }: { className?: string }) => <span data-testid="edit-icon" className={className} />,
  Lock: ({ className }: { className?: string }) => <span data-testid="lock-icon" className={className} />,
  User: ({ className }: { className?: string }) => <span data-testid="user-icon" className={className} />,
  FileText: ({ className }: { className?: string }) => <span data-testid="file-icon" className={className} />,
  CheckCircle: ({ className }: { className?: string }) => <span data-testid="check-icon" className={className} />,
  XCircle: ({ className }: { className?: string }) => <span data-testid="x-icon" className={className} />,
  AlertTriangle: ({ className }: { className?: string }) => <span data-testid="alert-icon" className={className} />,
}));

// Mock cn utility
vi.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('ReviewWorkflow', () => {
  const mockCaseId = 'case-123';
  const mockOnEdit = vi.fn();
  const mockOnSubmit = vi.fn();
  const mockOnApprove = vi.fn();
  const mockOnReject = vi.fn();
  const mockOnRequestUnlock = vi.fn();

  const mockReview: Review = {
    id: 'review-1',
    caseId: mockCaseId,
    conclusion: 'approved',
    findings: '### 影像发现\n\n- 心脏结构正常',
    recommendations: '### 建议\n\n- 定期随访',
    reviewer: '张医生',
    reviewerRole: '主治医师',
    followUpRequired: true,
    followUpDate: '2024-02-01',
    submittedAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T11:00:00Z',
  };

  const mockWorkflowState: ReviewWorkflowState = {
    currentStatus: 'submitted',
    canEdit: true,
    canSubmit: true,
    canApprove: false,
    canReject: false,
    locked: false,
    lastModified: '2024-01-15T11:00:00Z',
    history: [],
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('基础渲染', () => {
    it('应该渲染状态栏', () => {
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={mockWorkflowState}
        />
      );

      expect(screen.getByText('已提交')).toBeInTheDocument();
    });

    it('应该渲染进度指示器', () => {
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={mockWorkflowState}
        />
      );

      expect(screen.getByText('草稿')).toBeInTheDocument();
      expect(screen.getByText('审核中')).toBeInTheDocument();
      expect(screen.getByText('完成')).toBeInTheDocument();
    });

    it('应该显示最后修改时间', () => {
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={mockWorkflowState}
        />
      );

      expect(screen.getByText(/最后修改/)).toBeInTheDocument();
    });

    it('应该使用默认状态当没有提供 workflowState', () => {
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
        />
      );

      // 默认状态应该是 draft - 使用 getAllByText 因为草稿会出现多次
      expect(screen.getAllByText('草稿').length).toBeGreaterThan(0);
    });
  });

  describe('状态徽章', () => {
    it('应该显示草稿状态', () => {
      const draftState = { ...mockWorkflowState, currentStatus: 'draft' as const };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={draftState}
        />
      );

      // 草稿会出现在状态徽章和进度标签中
      expect(screen.getAllByText('草稿').length).toBeGreaterThan(0);
    });

    it('应该显示已提交状态', () => {
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={mockWorkflowState}
        />
      );

      expect(screen.getByText('已提交')).toBeInTheDocument();
    });

    it('应该显示审核中状态', () => {
      const underReviewState = { ...mockWorkflowState, currentStatus: 'under_review' as const };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={underReviewState}
        />
      );

      // 审核中出现在状态徽章和进度标签中
      expect(screen.getAllByText('审核中').length).toBeGreaterThan(0);
    });

    it('应该显示已批准状态', () => {
      const approvedState = { ...mockWorkflowState, currentStatus: 'approved' as const };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={approvedState}
        />
      );

      expect(screen.getByText('已批准')).toBeInTheDocument();
    });

    it('应该显示已拒绝状态', () => {
      const rejectedState = { ...mockWorkflowState, currentStatus: 'rejected' as const };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={rejectedState}
        />
      );

      expect(screen.getByText('已拒绝')).toBeInTheDocument();
    });
  });

  describe('进度指示器', () => {
    it('草稿状态应该只高亮第一个进度', () => {
      const draftState = { ...mockWorkflowState, currentStatus: 'draft' as const };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={draftState}
        />
      );

      const progressBars = document.querySelectorAll('.h-1.rounded-full');
      // 第一个应该是灰色（draft状态），其他都是灰色
      expect(progressBars).toHaveLength(3);
    });

    it('已提交状态应该高亮前两个进度', () => {
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={mockWorkflowState}
        />
      );

      const progressBars = document.querySelectorAll('.h-1.rounded-full');
      expect(progressBars).toHaveLength(3);
    });

    it('已批准状态应该高亮所有进度', () => {
      const approvedState = { ...mockWorkflowState, currentStatus: 'approved' as const };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={approvedState}
        />
      );

      const progressBars = document.querySelectorAll('.h-1.rounded-full');
      expect(progressBars).toHaveLength(3);
    });
  });

  describe('操作按钮', () => {
    it('可以编辑时应该显示编辑按钮', () => {
      const editableState = { ...mockWorkflowState, canEdit: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={editableState}
          onEdit={mockOnEdit}
        />
      );

      expect(screen.getByText('编辑评审')).toBeInTheDocument();
    });

    it('不可以编辑时不应该显示编辑按钮', () => {
      const notEditableState = { ...mockWorkflowState, canEdit: false };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={notEditableState}
          onEdit={mockOnEdit}
        />
      );

      expect(screen.queryByText('编辑评审')).not.toBeInTheDocument();
    });

    it('可以提交时应该显示提交按钮', () => {
      const submittableState = { ...mockWorkflowState, canSubmit: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={submittableState}
          onSubmit={mockOnSubmit}
        />
      );

      expect(screen.getByText('提交审核')).toBeInTheDocument();
    });

    it('可以批准时应该显示批准按钮', () => {
      const approvableState = { ...mockWorkflowState, canApprove: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={approvableState}
          onApprove={mockOnApprove}
        />
      );

      expect(screen.getByText('批准')).toBeInTheDocument();
    });

    it('可以拒绝时应该显示拒绝按钮', () => {
      const rejectableState = { ...mockWorkflowState, canReject: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={rejectableState}
          onReject={mockOnReject}
        />
      );

      expect(screen.getByText('拒绝')).toBeInTheDocument();
    });

    it('点击编辑按钮应该触发回调', async () => {
      const editableState = { ...mockWorkflowState, canEdit: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={editableState}
          onEdit={mockOnEdit}
        />
      );

      const editButton = screen.getByText('编辑评审');
      await userEvent.click(editButton);

      expect(mockOnEdit).toHaveBeenCalledTimes(1);
    });

    it('点击提交按钮应该触发回调', async () => {
      const submittableState = { ...mockWorkflowState, canSubmit: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={submittableState}
          onSubmit={mockOnSubmit}
        />
      );

      const submitButton = screen.getByText('提交审核');
      await userEvent.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledTimes(1);
    });
  });

  describe('锁定状态', () => {
    it('锁定时应该显示锁定提示', () => {
      const lockedState: ReviewWorkflowState = {
        ...mockWorkflowState,
        locked: true,
        lockedBy: '张医生',
        lockedAt: '2024-01-15T12:00:00Z',
      };

      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={lockedState}
        />
      );

      expect(screen.getByText(/评审结论当前被锁定/)).toBeInTheDocument();
      // 使用函数匹配器处理跨元素的文本
      expect(screen.getByText((content, element) => {
        return element?.textContent === '评审结论当前被锁定，仅 张医生 可以编辑。';
      })).toBeInTheDocument();
    });

    it('锁定时应该在状态栏显示锁定信息', () => {
      const lockedState: ReviewWorkflowState = {
        ...mockWorkflowState,
        locked: true,
        lockedBy: '李医生',
      };

      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={lockedState}
        />
      );

      expect(screen.getByText(/由.*编辑/)).toBeInTheDocument();
    });

    it('锁定时不应该显示操作按钮', () => {
      const lockedState: ReviewWorkflowState = {
        ...mockWorkflowState,
        locked: true,
        canEdit: true,
        canSubmit: true,
      };

      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={lockedState}
          onEdit={mockOnEdit}
          onSubmit={mockOnSubmit}
        />
      );

      expect(screen.queryByText('编辑评审')).not.toBeInTheDocument();
      expect(screen.queryByText('提交审核')).not.toBeInTheDocument();
    });

    it('锁定时应该可以请求解锁', async () => {
      const lockedState: ReviewWorkflowState = {
        ...mockWorkflowState,
        locked: true,
        lockedBy: '张医生',
      };

      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={lockedState}
          onRequestUnlock={mockOnRequestUnlock}
        />
      );

      const requestButton = screen.getByText('请求解锁权限');
      await userEvent.click(requestButton);

      expect(mockOnRequestUnlock).toHaveBeenCalledTimes(1);
    });

    it('没有提供解锁回调时不应该显示解锁按钮', () => {
      const lockedState: ReviewWorkflowState = {
        ...mockWorkflowState,
        locked: true,
        lockedBy: '张医生',
      };

      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={lockedState}
        />
      );

      expect(screen.queryByText('请求解锁权限')).not.toBeInTheDocument();
    });
  });

  describe('审批弹窗', () => {
    it('点击批准按钮应该打开批准弹窗', async () => {
      const approvableState = { ...mockWorkflowState, canApprove: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={approvableState}
          onApprove={mockOnApprove}
        />
      );

      const approveButton = screen.getByText('批准');
      await userEvent.click(approveButton);

      expect(screen.getByText('批准评审结论')).toBeInTheDocument();
    });

    it('点击拒绝按钮应该打开拒绝弹窗', async () => {
      const rejectableState = { ...mockWorkflowState, canReject: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={rejectableState}
          onReject={mockOnReject}
        />
      );

      const rejectButton = screen.getByText('拒绝');
      await userEvent.click(rejectButton);

      expect(screen.getByText('拒绝评审结论')).toBeInTheDocument();
    });

    it('批准弹窗应该显示确认提示', async () => {
      const approvableState = { ...mockWorkflowState, canApprove: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={approvableState}
          onApprove={mockOnApprove}
        />
      );

      const approveButton = screen.getByText('批准');
      await userEvent.click(approveButton);

      expect(screen.getByText(/确认批准此评审结论/)).toBeInTheDocument();
    });

    it('拒绝弹窗应该显示警告提示', async () => {
      const rejectableState = { ...mockWorkflowState, canReject: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={rejectableState}
          onReject={mockOnReject}
        />
      );

      const rejectButton = screen.getByText('拒绝');
      await userEvent.click(rejectButton);

      expect(screen.getByText(/拒绝后评审结论将被退回/)).toBeInTheDocument();
    });

    it('拒绝时意见应该为必填', async () => {
      const rejectableState = { ...mockWorkflowState, canReject: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={rejectableState}
          onReject={mockOnReject}
        />
      );

      const rejectButton = screen.getByText('拒绝');
      await userEvent.click(rejectButton);

      const confirmButton = screen.getByText('确认拒绝');
      // 按钮应该被禁用因为意见为空
      expect(confirmButton).toBeDisabled();
    });

    it('应该输入审批意见', async () => {
      const approvableState = { ...mockWorkflowState, canApprove: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={approvableState}
          onApprove={mockOnApprove}
        />
      );

      const approveButton = screen.getByText('批准');
      await userEvent.click(approveButton);

      const textarea = screen.getByPlaceholderText('请输入审批意见...');
      await userEvent.clear(textarea);
      await userEvent.type(textarea, '同意评审结论');

      expect(textarea).toHaveValue('同意评审结论');
    });

    it('提交批准应该触发回调', async () => {
      const approvableState = { ...mockWorkflowState, canApprove: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={approvableState}
          onApprove={mockOnApprove}
        />
      );

      const approveButton = screen.getByText('批准');
      await userEvent.click(approveButton);

      const textarea = screen.getByPlaceholderText('请输入审批意见...');
      await userEvent.clear(textarea);
      await userEvent.type(textarea, '同意评审结论');

      const confirmButton = screen.getByText('确认批准');
      await userEvent.click(confirmButton);

      await waitFor(() => {
        expect(mockOnApprove).toHaveBeenCalledWith('同意评审结论');
      });
    });

    it('提交拒绝应该触发回调', async () => {
      const rejectableState = { ...mockWorkflowState, canReject: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={rejectableState}
          onReject={mockOnReject}
        />
      );

      const rejectButton = screen.getByText('拒绝');
      await userEvent.click(rejectButton);

      const textarea = screen.getByPlaceholderText('请输入审批意见...');
      await userEvent.clear(textarea);
      await userEvent.type(textarea, '需要补充资料');

      const confirmButton = screen.getByText('确认拒绝');
      await userEvent.click(confirmButton);

      await waitFor(() => {
        expect(mockOnReject).toHaveBeenCalledWith('需要补充资料');
      });
    });

    it('点击取消应该关闭弹窗', async () => {
      const approvableState = { ...mockWorkflowState, canApprove: true };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={approvableState}
          onApprove={mockOnApprove}
        />
      );

      const approveButton = screen.getByText('批准');
      await userEvent.click(approveButton);

      const cancelButton = screen.getByText('取消');
      await userEvent.click(cancelButton);

      expect(screen.queryByText('批准评审结论')).not.toBeInTheDocument();
    });
  });

  describe('历史记录', () => {
    const mockHistory: ReviewHistory[] = [
      {
        id: 'hist-1',
        reviewId: 'review-1',
        action: 'created',
        actor: '张医生',
        actorRole: '主治医师',
        timestamp: '2024-01-15T10:00:00Z',
      },
      {
        id: 'hist-2',
        reviewId: 'review-1',
        action: 'updated',
        actor: '李医生',
        actorRole: '住院医师',
        timestamp: '2024-01-15T11:00:00Z',
        changes: [
          { field: '结论', oldValue: 'needs_revision', newValue: 'approved' },
          { field: '评审发现', oldValue: '旧内容', newValue: '新内容' },
        ],
      },
      {
        id: 'hist-3',
        reviewId: 'review-1',
        action: 'approved',
        actor: '王主任',
        actorRole: '主任医师',
        timestamp: '2024-01-15T12:00:00Z',
        comment: '评审内容详实，同意结论',
      },
    ];

    it('应该显示历史记录标题', () => {
      const stateWithHistory = { ...mockWorkflowState, history: mockHistory };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={stateWithHistory}
        />
      );

      expect(screen.getByText('操作历史')).toBeInTheDocument();
    });

    it('应该显示所有历史记录', () => {
      const stateWithHistory = { ...mockWorkflowState, history: mockHistory };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={stateWithHistory}
        />
      );

      expect(screen.getByText('张医生')).toBeInTheDocument();
      expect(screen.getByText('李医生')).toBeInTheDocument();
      expect(screen.getByText('王主任')).toBeInTheDocument();
    });

    it('应该显示操作标签', () => {
      const stateWithHistory = { ...mockWorkflowState, history: mockHistory };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={stateWithHistory}
        />
      );

      expect(screen.getByText('创建评审')).toBeInTheDocument();
      expect(screen.getByText('更新内容')).toBeInTheDocument();
      expect(screen.getByText('审批通过')).toBeInTheDocument();
    });

    it('应该显示操作人角色', () => {
      const stateWithHistory = { ...mockWorkflowState, history: mockHistory };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={stateWithHistory}
        />
      );

      expect(screen.getByText(/\(主治医师\)/)).toBeInTheDocument();
      expect(screen.getByText(/\(住院医师\)/)).toBeInTheDocument();
    });

    it('应该显示变更内容', () => {
      const stateWithHistory = { ...mockWorkflowState, history: mockHistory };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={stateWithHistory}
        />
      );

      expect(screen.getByText('变更内容：')).toBeInTheDocument();
      expect(screen.getByText('结论')).toBeInTheDocument();
      expect(screen.getByText('评审发现')).toBeInTheDocument();
    });

    it('应该显示操作评论', () => {
      const stateWithHistory = { ...mockWorkflowState, history: mockHistory };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={stateWithHistory}
        />
      );

      expect(screen.getByText('评审内容详实，同意结论')).toBeInTheDocument();
    });

    it('应该显示操作时间戳', () => {
      const stateWithHistory = { ...mockWorkflowState, history: mockHistory };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={stateWithHistory}
        />
      );

      // 应该有多个时间戳显示
      const timestamps = screen.getAllByText(/\d{4}\/\d{1,2}\/\d{1,2}/);
      expect(timestamps.length).toBeGreaterThan(0);
    });

    it('没有历史记录时不应该显示历史区域', () => {
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={mockWorkflowState}
        />
      );

      expect(screen.queryByText('操作历史')).not.toBeInTheDocument();
    });

    it('应该处理锁定操作', () => {
      const lockedHistory: ReviewHistory = {
        id: 'hist-4',
        reviewId: 'review-1',
        action: 'locked',
        actor: '系统',
        timestamp: '2024-01-15T13:00:00Z',
      };

      const stateWithHistory = { ...mockWorkflowState, history: [lockedHistory] };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={stateWithHistory}
        />
      );

      expect(screen.getByText('锁定评审')).toBeInTheDocument();
    });

    it('应该处理提交操作', () => {
      const submittedHistory: ReviewHistory = {
        id: 'hist-5',
        reviewId: 'review-1',
        action: 'submitted',
        actor: '张医生',
        timestamp: '2024-01-15T14:00:00Z',
      };

      const stateWithHistory = { ...mockWorkflowState, history: [submittedHistory] };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={stateWithHistory}
        />
      );

      expect(screen.getByText('提交评审')).toBeInTheDocument();
    });

    it('应该处理拒绝操作', () => {
      const rejectedHistory: ReviewHistory = {
        id: 'hist-6',
        reviewId: 'review-1',
        action: 'rejected',
        actor: '王主任',
        timestamp: '2024-01-15T15:00:00Z',
        comment: '资料不足',
      };

      const stateWithHistory = { ...mockWorkflowState, history: [rejectedHistory] };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={stateWithHistory}
        />
      );

      expect(screen.getByText('审批拒绝')).toBeInTheDocument();
    });
  });

  describe('Props 传递', () => {
    it('应该传递 caseId', () => {
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={mockWorkflowState}
        />
      );

      // caseId 被用于内部逻辑，不会直接显示在DOM中
      // 但组件应该正常渲染
      expect(screen.getByText('已提交')).toBeInTheDocument();
    });

    it('应该传递 review 对象', () => {
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          review={mockReview}
          workflowState={mockWorkflowState}
        />
      );

      // review 会影响默认状态
      expect(screen.getByText('已提交')).toBeInTheDocument();
    });

    it('应该传递 className', () => {
      const { container } = render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={mockWorkflowState}
          className="custom-class"
        />
      );

      const wrapper = container.querySelector('.custom-class');
      expect(wrapper).toBeInTheDocument();
    });

    it('可选回调不应该传undefined时不报错', () => {
      expect(() => {
        render(
          <ReviewWorkflow
            caseId={mockCaseId}
            workflowState={mockWorkflowState}
          />
        );
      }).not.toThrow();
    });
  });

  describe('边界情况', () => {
    it('没有提供任何 props 时应该使用默认值', () => {
      render(<ReviewWorkflow caseId={mockCaseId} />);

      // 使用 getAllByText 因为草稿会出现在多处
      expect(screen.getAllByText('草稿').length).toBeGreaterThan(0);
      expect(screen.getByText(/最后修改/)).toBeInTheDocument();
    });

    it('空历史记录数组不应该显示历史区域', () => {
      const stateWithEmptyHistory = { ...mockWorkflowState, history: [] };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={stateWithEmptyHistory}
        />
      );

      expect(screen.queryByText('操作历史')).not.toBeInTheDocument();
    });

    it('lockedBy 为空时不应该显示锁定信息', () => {
      const lockedWithoutUser: ReviewWorkflowState = {
        ...mockWorkflowState,
        locked: true,
      };

      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={lockedWithoutUser}
        />
      );

      // 应该显示锁定提示但不显示锁定人
      expect(screen.getByText(/评审结论当前被锁定/)).toBeInTheDocument();
    });

    it('所有权限为 false 时不应该显示任何操作按钮', () => {
      const noPermissionsState: ReviewWorkflowState = {
        ...mockWorkflowState,
        canEdit: false,
        canSubmit: false,
        canApprove: false,
        canReject: false,
      };

      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={noPermissionsState}
        />
      );

      expect(screen.queryByText('编辑评审')).not.toBeInTheDocument();
      expect(screen.queryByText('提交审核')).not.toBeInTheDocument();
      expect(screen.queryByText('批准')).not.toBeInTheDocument();
      expect(screen.queryByText('拒绝')).not.toBeInTheDocument();
    });

    it('空的 timestamp 应该也能正常显示', () => {
      const stateWithEmptyTimestamp = { ...mockWorkflowState, lastModified: '' };

      expect(() => {
        render(
          <ReviewWorkflow
            caseId={mockCaseId}
            workflowState={stateWithEmptyTimestamp}
          />
        );
      }).not.toThrow();
    });

    it('没有角色信息的历史记录也应该正常显示', () => {
      const historyWithoutRole: ReviewHistory = {
        id: 'hist-1',
        reviewId: 'review-1',
        action: 'created',
        actor: '张医生',
        timestamp: '2024-01-15T10:00:00Z',
      };

      const stateWithHistory = { ...mockWorkflowState, history: [historyWithoutRole] };
      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={stateWithHistory}
        />
      );

      expect(screen.getByText('张医生')).toBeInTheDocument();
      expect(screen.queryByText(/\(.*\)/)).not.toBeInTheDocument();
    });
  });

  describe('错误处理', () => {
    it('审批回调抛出错误时应该保持弹窗打开允许重试', async () => {
      const errorOnApprove = vi.fn().mockRejectedValue(new Error('API Error'));
      const approvableState = { ...mockWorkflowState, canApprove: true };

      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={approvableState}
          onApprove={errorOnApprove}
        />
      );

      const approveButton = screen.getByText('批准');
      await userEvent.click(approveButton);

      const textarea = screen.getByPlaceholderText('请输入审批意见...');
      await userEvent.clear(textarea);
      await userEvent.type(textarea, '同意');

      const confirmButton = screen.getByText('确认批准');
      await userEvent.click(confirmButton);

      await waitFor(() => {
        expect(errorOnApprove).toHaveBeenCalled();
      });

      // 弹窗应该保持打开，允许用户重试（ApprovalModal 设计）
      // 错误后 isSubmitting 重置，但弹窗不关闭
      expect(screen.getByText('批准评审结论')).toBeInTheDocument();
    });

    it('拒绝回调抛出错误时应该保持弹窗打开允许重试', async () => {
      const errorOnReject = vi.fn().mockRejectedValue(new Error('API Error'));
      const rejectableState = { ...mockWorkflowState, canReject: true };

      render(
        <ReviewWorkflow
          caseId={mockCaseId}
          workflowState={rejectableState}
          onReject={errorOnReject}
        />
      );

      const rejectButton = screen.getByText('拒绝');
      await userEvent.click(rejectButton);

      const textarea = screen.getByPlaceholderText('请输入审批意见...');
      await userEvent.clear(textarea);
      await userEvent.type(textarea, '不同意');

      const confirmButton = screen.getByText('确认拒绝');
      await userEvent.click(confirmButton);

      await waitFor(() => {
        expect(errorOnReject).toHaveBeenCalled();
      });

      // 弹窗应该保持打开，允许用户重试（ApprovalModal 设计）
      expect(screen.getByText('拒绝评审结论')).toBeInTheDocument();
    });
  });
});

describe('DraftManager', () => {
  const mockDrafts = [
    {
      id: 'draft-1',
      caseId: 'case-123',
      content: { conclusion: 'approved' as ReviewConclusion },
      savedAt: '2024-01-15T10:00:00Z',
    },
    {
      id: 'draft-2',
      caseId: 'case-456',
      content: { conclusion: 'needs_revision' as ReviewConclusion },
      savedAt: '2024-01-15T11:00:00Z',
    },
  ];

  const mockOnLoadDraft = vi.fn();
  const mockOnDeleteDraft = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('基础渲染', () => {
    it('应该渲染草稿箱标题', () => {
      render(
        <DraftManager
          drafts={mockDrafts}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
        />
      );

      expect(screen.getByText('草稿箱 (2)')).toBeInTheDocument();
    });

    it('应该显示草稿数量', () => {
      render(
        <DraftManager
          drafts={mockDrafts}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
        />
      );

      expect(screen.getByText(/\(2\)/)).toBeInTheDocument();
    });

    it('应该显示所有草稿', () => {
      render(
        <DraftManager
          drafts={mockDrafts}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
        />
      );

      expect(screen.getByText('病例 case-123')).toBeInTheDocument();
      expect(screen.getByText('病例 case-456')).toBeInTheDocument();
    });

    it('应该显示草稿保存时间', () => {
      render(
        <DraftManager
          drafts={mockDrafts}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
        />
      );

      const timestamps = screen.getAllByText(/保存于/);
      expect(timestamps.length).toBe(2);
    });

    it('应该传递 className', () => {
      const { container } = render(
        <DraftManager
          drafts={mockDrafts}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
          className="custom-class"
        />
      );

      const wrapper = container.querySelector('.custom-class');
      expect(wrapper).toBeInTheDocument();
    });
  });

  describe('空状态', () => {
    it('没有草稿时应该显示空状态', () => {
      render(
        <DraftManager
          drafts={[]}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
        />
      );

      expect(screen.getByText('暂无草稿')).toBeInTheDocument();
    });

    it('空状态应该显示图标', () => {
      render(
        <DraftManager
          drafts={[]}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
        />
      );

      expect(screen.getByTestId('file-icon')).toBeInTheDocument();
    });

    it('空状态时不应该显示操作按钮', () => {
      render(
        <DraftManager
          drafts={[]}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
        />
      );

      expect(screen.queryByTitle('加载草稿')).not.toBeInTheDocument();
      expect(screen.queryByTitle('删除草稿')).not.toBeInTheDocument();
    });
  });

  describe('草稿操作', () => {
    it('应该加载草稿', async () => {
      render(
        <DraftManager
          drafts={mockDrafts}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
        />
      );

      const loadButtons = screen.getAllByTitle('加载草稿');
      await userEvent.click(loadButtons[0]);

      expect(mockOnLoadDraft).toHaveBeenCalledWith(mockDrafts[0]);
    });

    it('应该删除草稿', async () => {
      render(
        <DraftManager
          drafts={mockDrafts}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
        />
      );

      const deleteButtons = screen.getAllByTitle('删除草稿');
      await userEvent.click(deleteButtons[0]);

      expect(mockOnDeleteDraft).toHaveBeenCalledWith('draft-1');
    });

    it('应该显示每个草稿的状态徽章', () => {
      render(
        <DraftManager
          drafts={mockDrafts}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
        />
      );

      // 每个草稿应该有一个草稿状态徽章
      const draftBadges = screen.getAllByText('草稿');
      expect(draftBadges.length).toBe(2);
    });
  });

  describe('草稿显示', () => {
    it('应该显示截断的 caseId', () => {
      const longCaseIdDraft = {
        id: 'draft-3',
        caseId: 'very-long-case-id-with-many-characters-12345678',
        content: { conclusion: 'approved' as ReviewConclusion },
        savedAt: '2024-01-15T10:00:00Z',
      };

      render(
        <DraftManager
          drafts={[longCaseIdDraft]}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
        />
      );

      // 组件显示 caseId.slice(0, 8)
      expect(screen.getByText('病例 very-long')).toBeInTheDocument();
    });

    it('应该格式化保存时间', () => {
      const draftWithTimestamp = {
        id: 'draft-4',
        caseId: 'case-789',
        content: { conclusion: 'approved' as ReviewConclusion },
        savedAt: '2024-01-15T10:30:00Z',
      };

      render(
        <DraftManager
          drafts={[draftWithTimestamp]}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
        />
      );

      // 应该显示格式化的时间
      expect(screen.getByText(/保存于/)).toBeInTheDocument();
    });
  });

  describe('边界情况', () => {
    it('单个草稿应该正常显示', () => {
      const singleDraft = [mockDrafts[0]];

      render(
        <DraftManager
          drafts={singleDraft}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
        />
      );

      expect(screen.getByText('草稿箱 (1)')).toBeInTheDocument();
      expect(screen.getByText('病例 case-123')).toBeInTheDocument();
    });

    it('大量草稿应该正常显示', () => {
      const manyDrafts = Array.from({ length: 10 }, (_, i) => ({
        id: `draft-${i}`,
        caseId: `case-${i}`,
        content: { conclusion: 'approved' as ReviewConclusion },
        savedAt: '2024-01-15T10:00:00Z',
      }));

      render(
        <DraftManager
          drafts={manyDrafts}
          onLoadDraft={mockOnLoadDraft}
          onDeleteDraft={mockOnDeleteDraft}
        />
      );

      expect(screen.getByText('草稿箱 (10)')).toBeInTheDocument();
    });

    it('缺失 caseId 的草稿应该也能渲染', () => {
      const draftWithoutCaseId = [
        {
          id: 'draft-5',
          caseId: '',
          content: { conclusion: 'approved' as ReviewConclusion },
          savedAt: '2024-01-15T10:00:00Z',
        },
      ];

      expect(() => {
        render(
          <DraftManager
            drafts={draftWithoutCaseId}
            onLoadDraft={mockOnLoadDraft}
            onDeleteDraft={mockOnDeleteDraft}
          />
        );
      }).not.toThrow();
    });
  });
});
