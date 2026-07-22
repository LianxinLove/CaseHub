/**
 * LogFilter 组件单元测试
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { LogFilter } from '../LogFilter';
import type { LogFilterDto } from '@/types/log.types';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Search: ({ className }: { className?: string }) => (
    <span data-testid="search-icon" className={className} />
  ),
  Filter: ({ className }: { className?: string }) => (
    <span data-testid="filter-icon" className={className} />
  ),
  X: ({ className }: { className?: string }) => (
    <span data-testid="x-icon" className={className} />
  ),
  Calendar: ({ className }: { className?: string }) => (
    <span data-testid="calendar-icon" className={className} />
  ),
}));

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('LogFilter', () => {
  const mockFilter: LogFilterDto = {};
  const mockOnChange = jest.fn();
  const mockOnClear = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('基础渲染', () => {
    it('应该渲染搜索框', () => {
      render(<LogFilter filter={mockFilter} onChange={mockOnChange} onClear={mockOnClear} />);

      expect(screen.getByPlaceholderText('搜索用户名或详情...')).toBeInTheDocument();
      expect(screen.getByTestId('search-icon')).toBeInTheDocument();
    });

    it('应该渲染所有筛选选项', () => {
      render(<LogFilter filter={mockFilter} onChange={mockOnChange} onClear={mockOnClear} />);

      expect(screen.getByText('全部操作')).toBeInTheDocument();
      expect(screen.getByText('全部目标')).toBeInTheDocument();
      expect(screen.getByText('全部状态')).toBeInTheDocument();
    });

    it('应该渲染日期选择器', () => {
      render(<LogFilter filter={mockFilter} onChange={mockOnChange} onClear={mockOnClear} />);

      const dateInputs = screen.getAllByPlaceholderText('');
      const datePickers = dateInputs.filter((input) =>
        (input as HTMLInputElement).type === 'date'
      );
      expect(datePickers).toHaveLength(2);
    });
  });

  describe('筛选功能', () => {
    it('输入搜索关键词应该触发 onChange', () => {
      render(<LogFilter filter={mockFilter} onChange={mockOnChange} onClear={mockOnClear} />);

      const searchInput = screen.getByPlaceholderText('搜索用户名或详情...');
      fireEvent.change(searchInput, { target: { value: '张医生' } });

      expect(mockOnChange).toHaveBeenCalledWith({ user: '张医生' });
    });

    it('选择操作类型应该触发 onChange', () => {
      render(<LogFilter filter={mockFilter} onChange={mockOnChange} onClear={mockOnClear} />);

      const actionSelect = screen.getByText('全部操作').closest('select');
      fireEvent.change(actionSelect!, { target: { value: 'create' } });

      expect(mockOnChange).toHaveBeenCalledWith(expect.objectContaining({ action: 'create' }));
    });

    it('选择目标类型应该触发 onChange', () => {
      render(<LogFilter filter={mockFilter} onChange={mockOnChange} onClear={mockOnClear} />);

      const targetTypeSelect = screen.getByText('全部目标').closest('select');
      fireEvent.change(targetTypeSelect!, { target: { value: 'case' } });

      expect(mockOnChange).toHaveBeenCalledWith(expect.objectContaining({ targetType: 'case' }));
    });

    it('选择状态应该触发 onChange', () => {
      render(<LogFilter filter={mockFilter} onChange={mockOnChange} onClear={mockOnClear} />);

      const statusSelect = screen.getByText('全部状态').closest('select');
      fireEvent.change(statusSelect!, { target: { value: 'success' } });

      expect(mockOnChange).toHaveBeenCalledWith(expect.objectContaining({ status: 'success' }));
    });

    it('选择开始日期应该触发 onChange', () => {
      render(<LogFilter filter={mockFilter} onChange={mockOnChange} onClear={mockOnClear} />);

      const dateInputs = screen.getAllByPlaceholderText('');
      const startDateInput = dateInputs.find((input) =>
        (input as HTMLInputElement).type === 'date'
      );

      fireEvent.change(startDateInput!, { target: { value: '2024-01-01' } });

      expect(mockOnChange).toHaveBeenCalledWith(expect.objectContaining({ startDate: '2024-01-01' }));
    });
  });

  describe('活跃筛选标签', () => {
    it('有活跃筛选时应该显示筛选标签', () => {
      const activeFilter: LogFilterDto = {
        user: '张医生',
        action: 'create',
        status: 'success',
      };

      render(<LogFilter filter={activeFilter} onChange={mockOnChange} onClear={mockOnClear} />);

      expect(screen.getByText('用户: 张医生')).toBeInTheDocument();
      expect(screen.getByText('操作: 创建')).toBeInTheDocument();
      expect(screen.getByText('状态: 成功')).toBeInTheDocument();
    });

    it('点击筛选标签的移除按钮应该更新筛选', () => {
      const activeFilter: LogFilterDto = {
        user: '张医生',
        action: 'create',
      };

      render(<LogFilter filter={activeFilter} onChange={mockOnChange} onClear={mockOnClear} />);

      const userTag = screen.getByText('用户: 张医生');
      const removeButton = userTag.querySelector('button');
      fireEvent.click(removeButton!);

      expect(mockOnChange).toHaveBeenCalledWith(expect.objectContaining({ user: undefined }));
    });

    it('有活跃筛选时应该显示清除筛选按钮', () => {
      const activeFilter: LogFilterDto = {
        user: '张医生',
      };

      render(<LogFilter filter={activeFilter} onChange={mockOnChange} onClear={mockOnClear} />);

      expect(screen.getByText('清除筛选')).toBeInTheDocument();
    });

    it('点击清除筛选应该调用 onClear', () => {
      const activeFilter: LogFilterDto = {
        user: '张医生',
      };

      render(<LogFilter filter={activeFilter} onChange={mockOnChange} onClear={mockOnClear} />);

      const clearButton = screen.getByText('清除筛选');
      fireEvent.click(clearButton);

      expect(mockOnClear).toHaveBeenCalled();
    });
  });

  describe('自定义样式', () => {
    it('应该支持自定义 className', () => {
      const { container } = render(
        <LogFilter filter={mockFilter} onChange={mockOnChange} onClear={mockOnClear} className="custom-class" />
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });
  });
});
