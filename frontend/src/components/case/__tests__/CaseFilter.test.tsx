/**
 * CaseFilter 组件单元测试
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { CaseFilter } from '../CaseFilter';
import type { CaseFilterDto } from '@/types';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Search: ({ className }: { className?: string }) => (
    <span data-testid="search-icon" className={className} />
  ),
  Filter: ({ className }: { className?: string }) => (
    <span data-testid="filter-icon" className={className} />
  ),
}));

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('CaseFilter', () => {
  const mockFilter: CaseFilterDto = {};
  const mockOnChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('基础渲染', () => {
    it('应该渲染搜索框', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      expect(screen.getByPlaceholderText('搜索病例编号或患者姓名...')).toBeInTheDocument();
      expect(screen.getByTestId('search-icon')).toBeInTheDocument();
    });

    it('应该渲染所有筛选选项', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      expect(screen.getByText('全部状态')).toBeInTheDocument();
      expect(screen.getByText('全部优先级')).toBeInTheDocument();
      expect(screen.getByText('全部类型')).toBeInTheDocument();
    });

    it('应该渲染状态选项下拉框', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const statusSelect = screen.getByText('全部状态').closest('select');
      expect(statusSelect).toBeInTheDocument();

      const options = statusSelect?.querySelectorAll('option');
      expect(options).toHaveLength(6); // 全部状态 + 5个状态
      expect(options?.[0]).toHaveTextContent('全部状态');
      expect(options?.[1]).toHaveTextContent('草稿');
      expect(options?.[2]).toHaveTextContent('评审中');
      expect(options?.[3]).toHaveTextContent('审核中');
      expect(options?.[4]).toHaveTextContent('已完成');
      expect(options?.[5]).toHaveTextContent('已归档');
    });

    it('应该渲染优先级选项下拉框', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const prioritySelect = screen.getByText('全部优先级').closest('select');
      expect(prioritySelect).toBeInTheDocument();

      const options = prioritySelect?.querySelectorAll('option');
      expect(options).toHaveLength(5); // 全部优先级 + 4个优先级
      expect(options?.[0]).toHaveTextContent('全部优先级');
      expect(options?.[1]).toHaveTextContent('紧急');
      expect(options?.[2]).toHaveTextContent('高');
      expect(options?.[3]).toHaveTextContent('常规');
      expect(options?.[4]).toHaveTextContent('低');
    });

    it('应该渲染评审类型选项下拉框', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const reviewTypeSelect = screen.getByText('全部类型').closest('select');
      expect(reviewTypeSelect).toBeInTheDocument();

      const options = reviewTypeSelect?.querySelectorAll('option');
      expect(options).toHaveLength(4); // 全部类型 + 3个类型
      expect(options?.[0]).toHaveTextContent('全部类型');
      expect(options?.[1]).toHaveTextContent('影像评审');
      expect(options?.[2]).toHaveTextContent('术前规划');
      expect(options?.[3]).toHaveTextContent('术后评估');
    });
  });

  describe('Props 传递', () => {
    it('搜索框应该显示 filter.search 的值', () => {
      const filterWithSearch: CaseFilterDto = { search: 'CASE-001' };

      render(<CaseFilter filter={filterWithSearch} onChange={mockOnChange} />);

      const searchInput = screen.getByPlaceholderText('搜索病例编号或患者姓名...');
      expect(searchInput).toHaveValue('CASE-001');
    });

    it('状态下拉框应该显示 filter.status 的值', () => {
      const filterWithStatus: CaseFilterDto = { status: 'draft' };

      render(<CaseFilter filter={filterWithStatus} onChange={mockOnChange} />);

      const statusSelect = screen.getByText('全部状态').closest('select') as HTMLSelectElement;
      expect(statusSelect.value).toBe('draft');
    });

    it('优先级下拉框应该显示 filter.priority 的值', () => {
      const filterWithPriority: CaseFilterDto = { priority: 'urgent' };

      render(<CaseFilter filter={filterWithPriority} onChange={mockOnChange} />);

      const prioritySelect = screen.getByText('全部优先级').closest('select') as HTMLSelectElement;
      expect(prioritySelect.value).toBe('urgent');
    });

    it('评审类型下拉框应该显示 filter.reviewType 的值', () => {
      const filterWithReviewType: CaseFilterDto = { reviewType: 'preoperative' };

      render(<CaseFilter filter={filterWithReviewType} onChange={mockOnChange} />);

      const reviewTypeSelect = screen.getByText('全部类型').closest('select') as HTMLSelectElement;
      expect(reviewTypeSelect.value).toBe('preoperative');
    });

    it('应该支持自定义 className', () => {
      const { container } = render(
        <CaseFilter filter={mockFilter} onChange={mockOnChange} className="custom-class" />
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('空筛选时不应显示清除筛选按钮', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      expect(screen.queryByText('清除筛选')).not.toBeInTheDocument();
    });
  });

  describe('用户交互 - 搜索功能', () => {
    it('输入搜索关键词应该触发 onChange', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const searchInput = screen.getByPlaceholderText('搜索病例编号或患者姓名...');
      fireEvent.change(searchInput, { target: { value: '张三' } });

      expect(mockOnChange).toHaveBeenCalledWith({ search: '张三' });
    });

    it('输入搜索关键词应该合并现有筛选', () => {
      const filterWithStatus: CaseFilterDto = { status: 'in_progress' };
      render(<CaseFilter filter={filterWithStatus} onChange={mockOnChange} />);

      const searchInput = screen.getByPlaceholderText('搜索病例编号或患者姓名...');
      fireEvent.change(searchInput, { target: { value: 'CASE-001' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        status: 'in_progress',
        search: 'CASE-001',
      });
    });

    it('清空搜索框应该设置 search 为 undefined', () => {
      const filterWithSearch: CaseFilterDto = { search: 'test' };
      render(<CaseFilter filter={filterWithSearch} onChange={mockOnChange} />);

      const searchInput = screen.getByPlaceholderText('搜索病例编号或患者姓名...');
      fireEvent.change(searchInput, { target: { value: '' } });

      expect(mockOnChange).toHaveBeenCalledWith({ search: undefined });
    });

    it('清空搜索框应该保留其他筛选', () => {
      const filterWithBoth: CaseFilterDto = { search: 'test', status: 'draft' };
      render(<CaseFilter filter={filterWithBoth} onChange={mockOnChange} />);

      const searchInput = screen.getByPlaceholderText('搜索病例编号或患者姓名...');
      fireEvent.change(searchInput, { target: { value: '' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        search: undefined,
        status: 'draft',
      });
    });
  });

  describe('用户交互 - 状态筛选', () => {
    it('选择状态应该触发 onChange', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const statusSelect = screen.getByText('全部状态').closest('select');
      fireEvent.change(statusSelect!, { target: { value: 'in_progress' } });

      expect(mockOnChange).toHaveBeenCalledWith({ status: 'in_progress' });
    });

    it('选择状态应该合并现有筛选', () => {
      const filterWithSearch: CaseFilterDto = { search: 'CASE-001' };
      render(<CaseFilter filter={filterWithSearch} onChange={mockOnChange} />);

      const statusSelect = screen.getByText('全部状态').closest('select');
      fireEvent.change(statusSelect!, { target: { value: 'completed' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        search: 'CASE-001',
        status: 'completed',
      });
    });

    it('选择"全部状态"应该设置 status 为 undefined', () => {
      const filterWithStatus: CaseFilterDto = { status: 'draft' };
      render(<CaseFilter filter={filterWithStatus} onChange={mockOnChange} />);

      const statusSelect = screen.getByText('全部状态').closest('select');
      fireEvent.change(statusSelect!, { target: { value: '' } });

      expect(mockOnChange).toHaveBeenCalledWith({ status: undefined });
    });

    it('应该支持所有状态选项', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const statusSelect = screen.getByText('全部状态').closest('select');

      const statuses: CaseFilterDto['status'][] = ['draft', 'in_progress', 'under_review', 'completed', 'archived'];
      statuses.forEach((status) => {
        jest.clearAllMocks();
        fireEvent.change(statusSelect!, { target: { value: status } });
        expect(mockOnChange).toHaveBeenCalledWith({ status });
      });
    });
  });

  describe('用户交互 - 优先级筛选', () => {
    it('选择优先级应该触发 onChange', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const prioritySelect = screen.getByText('全部优先级').closest('select');
      fireEvent.change(prioritySelect!, { target: { value: 'urgent' } });

      expect(mockOnChange).toHaveBeenCalledWith({ priority: 'urgent' });
    });

    it('选择优先级应该合并现有筛选', () => {
      const filterWithStatus: CaseFilterDto = { status: 'in_progress' };
      render(<CaseFilter filter={filterWithStatus} onChange={mockOnChange} />);

      const prioritySelect = screen.getByText('全部优先级').closest('select');
      fireEvent.change(prioritySelect!, { target: { value: 'high' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        status: 'in_progress',
        priority: 'high',
      });
    });

    it('选择"全部优先级"应该设置 priority 为 undefined', () => {
      const filterWithPriority: CaseFilterDto = { priority: 'urgent' };
      render(<CaseFilter filter={filterWithPriority} onChange={mockOnChange} />);

      const prioritySelect = screen.getByText('全部优先级').closest('select');
      fireEvent.change(prioritySelect!, { target: { value: '' } });

      expect(mockOnChange).toHaveBeenCalledWith({ priority: undefined });
    });

    it('应该支持所有优先级选项', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const prioritySelect = screen.getByText('全部优先级').closest('select');

      const priorities: CaseFilterDto['priority'][] = ['urgent', 'high', 'medium', 'low'];
      priorities.forEach((priority) => {
        jest.clearAllMocks();
        fireEvent.change(prioritySelect!, { target: { value: priority } });
        expect(mockOnChange).toHaveBeenCalledWith({ priority });
      });
    });
  });

  describe('用户交互 - 评审类型筛选', () => {
    it('选择评审类型应该触发 onChange', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const reviewTypeSelect = screen.getByText('全部类型').closest('select');
      fireEvent.change(reviewTypeSelect!, { target: { value: 'preoperative' } });

      expect(mockOnChange).toHaveBeenCalledWith({ reviewType: 'preoperative' });
    });

    it('选择评审类型应该合并现有筛选', () => {
      const filterWithSearch: CaseFilterDto = { search: 'CASE-001' };
      render(<CaseFilter filter={filterWithSearch} onChange={mockOnChange} />);

      const reviewTypeSelect = screen.getByText('全部类型').closest('select');
      fireEvent.change(reviewTypeSelect!, { target: { value: 'postoperative' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        search: 'CASE-001',
        reviewType: 'postoperative',
      });
    });

    it('选择"全部类型"应该设置 reviewType 为 undefined', () => {
      const filterWithReviewType: CaseFilterDto = { reviewType: 'image_review' };
      render(<CaseFilter filter={filterWithReviewType} onChange={mockOnChange} />);

      const reviewTypeSelect = screen.getByText('全部类型').closest('select');
      fireEvent.change(reviewTypeSelect!, { target: { value: '' } });

      expect(mockOnChange).toHaveBeenCalledWith({ reviewType: undefined });
    });

    it('应该支持所有评审类型选项', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const reviewTypeSelect = screen.getByText('全部类型').closest('select');

      const reviewTypes: CaseFilterDto['reviewType'][] = ['image_review', 'preoperative', 'postoperative'];
      reviewTypes.forEach((reviewType) => {
        jest.clearAllMocks();
        fireEvent.change(reviewTypeSelect!, { target: { value: reviewType } });
        expect(mockOnChange).toHaveBeenCalledWith({ reviewType });
      });
    });
  });

  describe('清除筛选功能', () => {
    it('有活跃筛选时应该显示清除筛选按钮', () => {
      const filterWithSearch: CaseFilterDto = { search: 'test' };
      render(<CaseFilter filter={filterWithSearch} onChange={mockOnChange} />);

      expect(screen.getByText('清除筛选')).toBeInTheDocument();
    });

    it('有多个活跃筛选时应该显示清除筛选按钮', () => {
      const filterWithMany: CaseFilterDto = {
        search: 'CASE-001',
        status: 'draft',
        priority: 'urgent',
        reviewType: 'preoperative',
      };
      render(<CaseFilter filter={filterWithMany} onChange={mockOnChange} />);

      expect(screen.getByText('清除筛选')).toBeInTheDocument();
    });

    it('点击清除筛选应该重置所有筛选', () => {
      const filterWithMany: CaseFilterDto = {
        search: 'CASE-001',
        status: 'draft',
        priority: 'urgent',
      };
      render(<CaseFilter filter={filterWithMany} onChange={mockOnChange} />);

      const clearButton = screen.getByText('清除筛选');
      fireEvent.click(clearButton);

      expect(mockOnChange).toHaveBeenCalledWith({});
    });

    it('仅搜索时有筛选应该显示清除按钮', () => {
      const filterWithSearchOnly: CaseFilterDto = { search: 'test' };
      render(<CaseFilter filter={filterWithSearchOnly} onChange={mockOnChange} />);

      expect(screen.getByText('清除筛选')).toBeInTheDocument();
    });

    it('仅状态有筛选应该显示清除按钮', () => {
      const filterWithStatusOnly: CaseFilterDto = { status: 'in_progress' };
      render(<CaseFilter filter={filterWithStatusOnly} onChange={mockOnChange} />);

      expect(screen.getByText('清除筛选')).toBeInTheDocument();
    });

    it('仅优先级有筛选应该显示清除按钮', () => {
      const filterWithPriorityOnly: CaseFilterDto = { priority: 'high' };
      render(<CaseFilter filter={filterWithPriorityOnly} onChange={mockOnChange} />);

      expect(screen.getByText('清除筛选')).toBeInTheDocument();
    });

    it('仅评审类型有筛选应该显示清除按钮', () => {
      const filterWithReviewTypeOnly: CaseFilterDto = { reviewType: 'image_review' };
      render(<CaseFilter filter={filterWithReviewTypeOnly} onChange={mockOnChange} />);

      expect(screen.getByText('清除筛选')).toBeInTheDocument();
    });
  });

  describe('边界情况', () => {
    it('所有筛选同时激活应该正常工作', () => {
      const fullFilter: CaseFilterDto = {
        search: 'CASE-001',
        status: 'in_progress',
        priority: 'urgent',
        reviewType: 'preoperative',
      };
      render(<CaseFilter filter={fullFilter} onChange={mockOnChange} />);

      // 搜索框有值
      const searchInput = screen.getByPlaceholderText('搜索病例编号或患者姓名...');
      expect(searchInput).toHaveValue('CASE-001');

      // 状态下拉框有值
      const statusSelect = screen.getByText('全部状态').closest('select') as HTMLSelectElement;
      expect(statusSelect.value).toBe('in_progress');

      // 优先级下拉框有值
      const prioritySelect = screen.getByText('全部优先级').closest('select') as HTMLSelectElement;
      expect(prioritySelect.value).toBe('urgent');

      // 评审类型下拉框有值
      const reviewTypeSelect = screen.getByText('全部类型').closest('select') as HTMLSelectElement;
      expect(reviewTypeSelect.value).toBe('preoperative');

      // 清除按钮存在
      expect(screen.getByText('清除筛选')).toBeInTheDocument();
    });

    it('清空所有筛选后清除按钮应该消失', () => {
      const filterWithSearch: CaseFilterDto = { search: 'test' };
      const { rerender } = render(<CaseFilter filter={filterWithSearch} onChange={mockOnChange} />);

      expect(screen.getByText('清除筛选')).toBeInTheDocument();

      // 重新渲染为空筛选
      rerender(<CaseFilter filter={{}} onChange={mockOnChange} />);

      expect(screen.queryByText('清除筛选')).not.toBeInTheDocument();
    });

    it('特殊字符搜索应该正常处理', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const searchInput = screen.getByPlaceholderText('搜索病例编号或患者姓名...');
      fireEvent.change(searchInput, { target: { value: 'CASE@#$%^&*()' } });

      expect(mockOnChange).toHaveBeenCalledWith({ search: 'CASE@#$%^&*()' });
    });

    it('长搜索文本应该正常处理', () => {
      const longSearch = 'CASE-001-Patient-With-Very-Long-Name-And-Medical-Description';
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const searchInput = screen.getByPlaceholderText('搜索病例编号或患者姓名...');
      fireEvent.change(searchInput, { target: { value: longSearch } });

      expect(mockOnChange).toHaveBeenCalledWith({ search: longSearch });
    });

    it('连续快速输入应该正确更新筛选', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const searchInput = screen.getByPlaceholderText('搜索病例编号或患者姓名...');

      fireEvent.change(searchInput, { target: { value: 'C' } });
      expect(mockOnChange).toHaveBeenCalledWith({ search: 'C' });

      fireEvent.change(searchInput, { target: { value: 'CA' } });
      expect(mockOnChange).toHaveBeenCalledWith({ search: 'CA' });

      fireEvent.change(searchInput, { target: { value: 'CASE' } });
      expect(mockOnChange).toHaveBeenCalledWith({ search: 'CASE' });
    });
  });

  describe('错误处理', () => {
    it('onChange 抛出错误不应影响组件渲染', () => {
      const errorOnChange = jest.fn(() => {
        throw new Error('Callback error');
      });
      // 不应该抛出错误
      expect(() => {
        render(<CaseFilter filter={mockFilter} onChange={errorOnChange} />);
      }).not.toThrow();
    });

    it('空 className 应该正常工作', () => {
      const { container } = render(
        <CaseFilter filter={mockFilter} onChange={mockOnChange} className="" />
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('undefined className 应该正常工作', () => {
      const { container } = render(
        <CaseFilter filter={mockFilter} onChange={mockOnChange} />
      );

      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('组合交互测试', () => {
    it('先选择状态再输入搜索应该保留两者', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const statusSelect = screen.getByText('全部状态').closest('select');
      fireEvent.change(statusSelect!, { target: { value: 'draft' } });
      expect(mockOnChange).toHaveBeenCalledWith({ status: 'draft' });

      jest.clearAllMocks();

      const searchInput = screen.getByPlaceholderText('搜索病例编号或患者姓名...');
      fireEvent.change(searchInput, { target: { value: 'test' } });
      expect(mockOnChange).toHaveBeenCalledWith({
        status: 'draft',
        search: 'test',
      });
    });

    it('先输入搜索再选择优先级应该保留两者', () => {
      render(<CaseFilter filter={mockFilter} onChange={mockOnChange} />);

      const searchInput = screen.getByPlaceholderText('搜索病例编号或患者姓名...');
      fireEvent.change(searchInput, { target: { value: 'CASE-001' } });
      expect(mockOnChange).toHaveBeenCalledWith({ search: 'CASE-001' });

      jest.clearAllMocks();

      const prioritySelect = screen.getByText('全部优先级').closest('select');
      fireEvent.change(prioritySelect!, { target: { value: 'high' } });
      expect(mockOnChange).toHaveBeenCalledWith({
        search: 'CASE-001',
        priority: 'high',
      });
    });

    it('清除筛选后重新设置筛选应该正常工作', () => {
      const filterWithAll: CaseFilterDto = {
        search: 'test',
        status: 'draft',
        priority: 'urgent',
        reviewType: 'image_review',
      };

      const { rerender } = render(<CaseFilter filter={filterWithAll} onChange={mockOnChange} />);

      // 清除所有筛选
      const clearButton = screen.getByText('清除筛选');
      fireEvent.click(clearButton);
      expect(mockOnChange).toHaveBeenCalledWith({});

      // 重新渲染空筛选状态
      rerender(<CaseFilter filter={{}} onChange={mockOnChange} />);

      // 重新设置筛选
      const statusSelect = screen.getByText('全部状态').closest('select');
      fireEvent.change(statusSelect!, { target: { value: 'completed' } });
      expect(mockOnChange).toHaveBeenCalledWith({ status: 'completed' });
    });
  });
});
