/**
 * LogTimeline 组件单元测试
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { LogTimeline } from '../LogTimeline';
import type { LogGroup } from '@/types/log.types';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Clock: ({ className }: { className?: string }) => (
    <span data-testid="clock-icon" className={className} />
  ),
  CheckCircle: ({ className }: { className?: string }) => (
    <span data-testid="check-icon" className={className} />
  ),
  XCircle: ({ className }: { className?: string }) => (
    <span data-testid="x-icon" className={className} />
  ),
  ChevronDown: ({ className }: { className?: string }) => (
    <span data-testid="chevron-down-icon" className={className} />
  ),
  ChevronRight: ({ className }: { className?: string }) => (
    <span data-testid="chevron-right-icon" className={className} />
  ),
}));

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
  getFriendlyDateLabel: (date: string) => {
    if (date === '2024-01-15') return '今天';
    if (date === '2024-01-14') return '昨天';
    return date;
  },
}));

describe('LogTimeline', () => {
  const mockGroups: LogGroup[] = [
    {
      date: '2024-01-15',
      logs: [
        {
          id: 'log-1',
          timestamp: '2024-01-15T10:30:00Z',
          user: '张医生',
          action: 'create',
          targetType: 'case',
          targetId: 'case-123',
          details: '创建了新病例',
          status: 'success',
          createdAt: '2024-01-15T10:30:00Z',
        },
        {
          id: 'log-2',
          timestamp: '2024-01-15T09:15:00Z',
          user: '李医生',
          action: 'update',
          targetType: 'asset',
          targetId: 'asset-456',
          details: '更新了素材信息',
          status: 'success',
          createdAt: '2024-01-15T09:15:00Z',
        },
      ],
    },
    {
      date: '2024-01-14',
      logs: [
        {
          id: 'log-3',
          timestamp: '2024-01-14T16:00:00Z',
          user: '王医生',
          action: 'delete',
          targetType: 'annotation',
          targetId: 'annotation-789',
          details: '删除了标注',
          status: 'failure',
          errorMessage: '权限不足',
          createdAt: '2024-01-14T16:00:00Z',
        },
      ],
    },
  ];

  describe('基础渲染', () => {
    it('应该正确渲染日志组', () => {
      render(<LogTimeline groups={mockGroups} />);

      expect(screen.getByText('今天')).toBeInTheDocument();
      expect(screen.getByText('昨天')).toBeInTheDocument();
      expect(screen.getByText('(2)')).toBeInTheDocument();
      expect(screen.getByText('(1)')).toBeInTheDocument();
    });

    it('应该显示日志详情', () => {
      render(<LogTimeline groups={mockGroups} />);

      expect(screen.getByText('张医生')).toBeInTheDocument();
      expect(screen.getByText('创建了新病例')).toBeInTheDocument();
      expect(screen.getByText('李医生')).toBeInTheDocument();
      expect(screen.getByText('更新了素材信息')).toBeInTheDocument();
    });

    it('应该显示失败日志的错误信息', () => {
      render(<LogTimeline groups={mockGroups} />);

      expect(screen.getByText('权限不足')).toBeInTheDocument();
      expect(screen.getByTestId('x-icon')).toBeInTheDocument();
    });
  });

  describe('空状态', () => {
    it('应该显示空状态当没有日志时', () => {
      render(<LogTimeline groups={[]} />);

      expect(screen.getByText('暂无日志记录')).toBeInTheDocument();
      expect(screen.getByTestId('clock-icon')).toBeInTheDocument();
    });
  });

  describe('交互功能', () => {
    it('点击日志项应该调用 onLogClick 回调', () => {
      const onLogClick = jest.fn();
      render(<LogTimeline groups={mockGroups} onLogClick={onLogClick} />);

      const firstLog = screen.getByText('张医生').closest('.group');
      fireEvent.click(firstLog!);

      expect(onLogClick).toHaveBeenCalledWith(mockGroups[0].logs[0]);
    });

    it('点击日期标题应该调用 onToggleExpand 回调', () => {
      const onToggleExpand = jest.fn();
      render(<LogTimeline groups={mockGroups} onToggleExpand={onToggleExpand} />);

      const dateHeader = screen.getByText('今天').closest('.group');
      fireEvent.click(dateHeader!);

      expect(onToggleExpand).toHaveBeenCalled();
    });
  });

  describe('展开/折叠', () => {
    it('expanded=false 时应该隐藏日志列表', () => {
      const { container } = render(
        <LogTimeline groups={mockGroups} expanded={false} />
      );

      expect(screen.queryByText('张医生')).not.toBeInTheDocument();
    });

    it('expanded=true 时应该显示日志列表', () => {
      render(<LogTimeline groups={mockGroups} expanded={true} />);

      expect(screen.getByText('张医生')).toBeInTheDocument();
    });
  });

  describe('自定义样式', () => {
    it('应该支持自定义 className', () => {
      const { container } = render(
        <LogTimeline groups={mockGroups} className="custom-class" />
      );
      expect(container.firstChild).toHaveClass('custom-class');
    });
  });
});
