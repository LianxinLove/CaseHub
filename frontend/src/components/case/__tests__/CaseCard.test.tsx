/**
 * CaseCard 组件单元测试
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { CaseCard } from '../CaseCard';
import type { Case, CaseStatus, CasePriority } from '@/types';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Calendar: ({ className }: { className?: string }) => <span data-testid="calendar-icon" className={className} />,
  User: ({ className }: { className?: string }) => <span data-testid="user-icon" className={className} />,
  Clock: ({ className }: { className?: string }) => <span data-testid="clock-icon" className={className} />,
  FileText: ({ className }: { className?: string }) => <span data-testid="file-icon" className={className} />,
}));

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('CaseCard', () => {
  const mockCase: Case = {
    id: 'case-123',
    caseNumber: 'CASE-2024-001',
    patientName: '张三',
    patientAge: 45,
    patientGender: 'male',
    status: 'in_progress' as CaseStatus,
    priority: 'high' as CasePriority,
    reviewType: 'preoperative',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T11:00:00Z',
    assetCount: 5,
    annotationCount: 3,
  };

  describe('基础渲染', () => {
    it('应该渲染病例基本信息', () => {
      render(<CaseCard caseData={mockCase} onClick={jest.fn()} />);

      expect(screen.getByText('CASE-2024-001')).toBeInTheDocument();
      expect(screen.getByText('张三')).toBeInTheDocument();
      expect(screen.getByText('45岁')).toBeInTheDocument();
      expect(screen.getByText('男')).toBeInTheDocument();
    });

    it('应该显示状态徽章', () => {
      render(<CaseCard caseData={mockCase} onClick={jest.fn()} />);
      expect(screen.getByText('评审中')).toBeInTheDocument();
    });

    it('应该显示优先级徽章', () => {
      render(<CaseCard caseData={mockCase} onClick={jest.fn()} />);
      expect(screen.getByText('高')).toBeInTheDocument();
    });
  });

  describe('交互功能', () => {
    it('点击卡片应该调用 onClick', () => {
      const handleClick = jest.fn();
      render(<CaseCard caseData={mockCase} onClick={handleClick} />);

      const card = screen.getByText('CASE-2024-001').closest('div');
      fireEvent.click(card!);

      expect(handleClick).toHaveBeenCalledWith('case-123');
    });

    it('应该支持悬停效果', () => {
      const { container } = render(
        <CaseCard caseData={mockCase} onClick={jest.fn()} />
      );

      const card = container.firstChild as HTMLElement;
      expect(card).toHaveClass('hover:shadow-md');
    });
  });

  describe('不同状态', () => {
    it('应该显示草稿状态', () => {
      const draftCase = { ...mockCase, status: 'draft' as CaseStatus };
      render(<CaseCard caseData={draftCase} onClick={jest.fn()} />);
      expect(screen.getByText('草稿')).toBeInTheDocument();
    });

    it('应该显示已完成状态', () => {
      const completedCase = { ...mockCase, status: 'completed' as CaseStatus };
      render(<CaseCard caseData={completedCase} onClick={jest.fn()} />);
      expect(screen.getByText('已完成')).toBeInTheDocument();
    });
  });

  describe('统计信息', () => {
    it('应该显示素材和标注数量', () => {
      render(<CaseCard caseData={mockCase} onClick={jest.fn()} />);

      expect(screen.getByText('5')).toBeInTheDocument(); // 素材数量
      expect(screen.getByText('3')).toBeInTheDocument(); // 标注数量
    });

    it('应该显示创建时间', () => {
      render(<CaseCard caseData={mockCase} onClick={jest.fn()} />);

      expect(screen.getByText(/2024-01-15/)).toBeInTheDocument();
    });
  });

  describe('样式变体', () => {
    it('应该支持紧凑模式', () => {
      const { container } = render(
        <CaseCard caseData={mockCase} onClick={jest.fn()} compact />
      );

      expect(container.firstChild).toHaveClass('p-3');
    });

    it('应该支持选中状态', () => {
      const { container } = render(
        <CaseCard caseData={mockCase} onClick={jest.fn()} selected />
      );

      expect(container.firstChild).toHaveClass('ring-2');
    });
  });

  describe('边界情况', () => {
    it('应该处理缺失的统计数据', () => {
      const caseWithoutStats = {
        ...mockCase,
        assetCount: 0,
        annotationCount: 0,
      };

      render(<CaseCard caseData={caseWithoutStats} onClick={jest.fn()} />);

      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('应该处理缺失的患者信息', () => {
      const caseWithoutPatient = {
        ...mockCase,
        patientName: '',
        patientAge: 0,
        patientGender: 'unknown' as const,
      };

      render(<CaseCard caseData={caseWithoutPatient} onClick={jest.fn()} />);

      // 应该显示占位符或默认值
    });
  });
});
