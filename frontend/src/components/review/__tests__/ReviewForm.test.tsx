/**
 * ReviewForm 组件单元测试
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReviewForm } from '../ReviewForm';
import type { Review, ReviewConclusion } from '@/types/review.types';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Save: ({ className }: { className?: string }) => <span data-testid="save-icon" className={className} />,
  Send: ({ className }: { className?: string }) => <span data-testid="send-icon" className={className} />,
  FileText: ({ className }: { className?: string }) => <span data-testid="file-icon" className={className} />,
  Clock: ({ className }: { className?: string }) => <span data-testid="clock-icon" className={className} />,
  AlertCircle: ({ className }: { className?: string }) => <span data-testid="alert-icon" className={className} />,
  Check: ({ className }: { className?: string }) => <span data-testid="check-icon" className={className} />,
}));

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('ReviewForm', () => {
  const mockCaseId = 'case-123';
  const mockOnSubmit = jest.fn();
  const mockOnSaveDraft = jest.fn();
  const mockOnCancel = jest.fn();

  const existingReview: Review = {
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

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('基础渲染', () => {
    it('应该渲染表单标题', () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
        />
      );

      expect(screen.getByText('评审结论')).toBeInTheDocument();
    });

    it('应该渲染所有评审结论选项', () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
        />
      );

      expect(screen.getByText('通过')).toBeInTheDocument();
      expect(screen.getByText('需补充')).toBeInTheDocument();
      expect(screen.getByText('不通过')).toBeInTheDocument();
      expect(screen.getByText('建议会诊')).toBeInTheDocument();
    });

    it('应该渲染 Markdown 编辑器', () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
        />
      );

      expect(screen.getByPlaceholderText('详细描述影像发现、诊断意见等...')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('输入治疗建议、随访计划等...')).toBeInTheDocument();
    });
  });

  describe('表单交互', () => {
    it('应该选择评审结论', () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
        />
      );

      const approvedButton = screen.getByText('通过');
      fireEvent.click(approvedButton);

      // 验证状态更新
    });

    it('应该输入评审发现', async () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
        />
      );

      const findingsTextarea = screen.getByPlaceholderText('详细描述影像发现、诊断意见等...');
      await userEvent.type(findingsTextarea, '这是测试评审发现');

      expect(findingsTextarea).toHaveValue('这是测试评审发现');
    });

    it('应该切换编辑/预览模式', async () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
        />
      );

      const findingsTextarea = screen.getByPlaceholderText('详细描述影像发现、诊断意见等...');
      await userEvent.type(findingsTextarea, '### 标题\n\n内容');

      const previewButton = screen.getAllByText('预览')[0];
      fireEvent.click(previewButton);

      // 验证预览模式显示
      expect(screen.getByText('标题')).toBeInTheDocument();
    });
  });

  describe('模板功能', () => {
    it('应该打开模板选择器', async () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
        />
      );

      const templateButton = screen.getByText('选择模板');
      fireEvent.click(templateButton);

      expect(screen.getByText('标准评审模板')).toBeInTheDocument();
    });

    it('应该应用选中的模板', async () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
        />
      );

      // 打开模板选择器
      const templateButton = screen.getByText('选择模板');
      fireEvent.click(templateButton);

      // 选择模板
      const standardTemplate = screen.getByText('标准评审模板');
      fireEvent.click(standardTemplate);

      // 验证模板内容被应用
      const findingsTextarea = screen.getByPlaceholderText('详细描述影像发现、诊断意见等...');
      expect(findingsTextarea).toHaveValue(expect.stringContaining('### 影像发现'));
    });
  });

  describe('随访设置', () => {
    it('应该切换随访要求', () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
        />
      );

      const followUpToggle = screen.getByRole('button', { name: /需要随访/ });
      fireEvent.click(followUpToggle);

      // 验证日期输入框出现
      expect(screen.getByDisplayValue(/随访日期/)).toBeInTheDocument();
    });

    it('应该设置随访日期', async () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
        />
      );

      // 先打开随访开关
      const followUpToggle = screen.getByRole('button', { name: /需要随访/ });
      fireEvent.click(followUpToggle);

      // 输入日期
      const dateInput = screen.getByLabelText('随访日期');
      await userEvent.type(dateInput, '2024-02-01');

      expect(dateInput).toHaveValue('2024-02-01');
    });
  });

  describe('草稿保存', () => {
    it('应该保存草稿', async () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
          onSaveDraft={mockOnSaveDraft}
        />
      );

      const saveDraftButton = screen.getByText('保存草稿');
      fireEvent.click(saveDraftButton);

      await waitFor(() => {
        expect(mockOnSaveDraft).toHaveBeenCalled();
      });
    });

    it('应该显示最后保存时间', async () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
          onSaveDraft={mockOnSaveDraft}
        />
      );

      const findingsTextarea = screen.getByPlaceholderText('详细描述影像发现、诊断意见等...');
      await userEvent.type(findingsTextarea, '测试内容');

      // 等待自动保存
      await waitFor(() => {
        expect(mockOnSaveDraft).toHaveBeenCalled();
      }, { timeout: 3000 });

      // 验证显示"刚刚保存"
      // 这里需要根据实际实现调整
    });
  });

  describe('表单验证', () => {
    it('提交时应该验证必填字段', async () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
        />
      );

      const submitButton = screen.getByText('提交评审');
      fireEvent.click(submitButton);

      // 应该显示错误提示
      expect(screen.getByText('请填写评审发现')).toBeInTheDocument();
    });

    it('随访要求时应该验证日期', async () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
        />
      );

      // 打开随访开关
      const followUpToggle = screen.getByRole('button', { name: /需要随访/ });
      fireEvent.click(followUpToggle);

      // 输入评审发现
      const findingsTextarea = screen.getByPlaceholderText('详细描述影像发现、诊断意见等...');
      await userEvent.type(findingsTextarea, '测试评审发现');

      const submitButton = screen.getByText('提交评审');
      fireEvent.click(submitButton);

      // 应该显示日期验证错误
      expect(screen.getByText('请选择随访日期')).toBeInTheDocument();
    });
  });

  describe('提交确认', () => {
    it('应该显示提交确认弹窗', async () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
        />
      );

      // 填写必填字段
      const findingsTextarea = screen.getByPlaceholderText('详细描述影像发现、诊断意见等...');
      await userEvent.type(findingsTextarea, '测试评审发现');

      const submitButton = screen.getByText('提交评审');
      fireEvent.click(submitButton);

      // 应该显示确认弹窗
      await waitFor(() => {
        expect(screen.getByText('确认提交评审')).toBeInTheDocument();
      });
    });

    it('确认后应该提交数据', async () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
        />
      );

      // 填写表单
      const findingsTextarea = screen.getByPlaceholderText('详细描述影像发现、诊断意见等...');
      await userEvent.type(findingsTextarea, '测试评审发现');

      // 提交
      const submitButton = screen.getByText('提交评审');
      fireEvent.click(submitButton);

      // 确认提交
      const confirmButton = await screen.findByText('确认提交');
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
      });
    });
  });

  describe('编辑现有评审', () => {
    it('应该加载现有评审数据', () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          existingReview={existingReview}
          onSubmit={mockOnSubmit}
        />
      );

      // 验证数据被加载
      const findingsTextarea = screen.getByPlaceholderText('详细描述影像发现、诊断意见等...');
      expect(findingsTextarea).toHaveValue(existingReview.findings);
    });

    it('只读模式下不应该允许编辑', () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          existingReview={existingReview}
          onSubmit={mockOnSubmit}
          readOnly={true}
        />
      );

      // 验证编辑功能被禁用
      const findingsTextarea = screen.getByPlaceholderText('详细描述影像发现、诊断意见等...');
      expect(findingsTextarea).toBeDisabled();
    });
  });

  describe('取消操作', () => {
    it('应该触发取消回调', () => {
      render(
        <ReviewForm
          caseId={mockCaseId}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      const cancelButton = screen.getByText('取消');
      fireEvent.click(cancelButton);

      expect(mockOnCancel).toHaveBeenCalled();
    });
  });
});
