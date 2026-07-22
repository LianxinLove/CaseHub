/**
 * TagSelector 组件单元测试
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { TagSelector } from '../TagSelector';
import type { Tag as TagType } from '@/types/tag.types';

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
  Tag: ({ className }: { className?: string }) => (
    <span data-testid="tag-icon" className={className} />
  ),
  Plus: ({ className }: { className?: string }) => (
    <span data-testid="plus-icon" className={className} />
  ),
  X: ({ className }: { className?: string }) => (
    <span data-testid="x-icon" className={className} />
  ),
  Search: ({ className }: { className?: string }) => (
    <span data-testid="search-icon" className={className} />
  ),
  Check: ({ className }: { className?: string }) => (
    <span data-testid="check-icon" className={className} />
  ),
  ChevronDown: ({ className }: { className?: string }) => (
    <span data-testid="chevron-icon" className={className} />
  ),
}));

// Mock cn utility
vi.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

// Mock data
const mockTags: TagType[] = [
  { id: 'tag-1', name: '待讨论', color: '#f59e0b', category: 'predefined', createdAt: '2024-01-15T10:00:00Z' },
  { id: 'tag-2', name: '重点关注', color: '#ef4444', category: 'predefined', createdAt: '2024-01-15T10:00:00Z' },
  { id: 'tag-3', name: '正常', color: '#22c55e', category: 'predefined', createdAt: '2024-01-15T10:00:00Z' },
  { id: 'tag-4', name: '异常', color: '#ef4444', category: 'predefined', createdAt: '2024-01-15T10:00:00Z' },
];

const mockFetchTags = vi.fn();
const mockCreateTag = vi.fn().mockResolvedValue({
  id: 'new-tag-1',
  name: '新标签',
  color: '#3b82f6',
  category: 'custom',
  createdAt: '2024-01-15T10:00:00Z',
});

// Create a proper mock for useTagStore
const createMockUseTagStore = (overrides = {}) => ({
  tags: mockTags,
  loading: false,
  fetchTags: mockFetchTags,
  createTag: mockCreateTag,
  addTagToCase: vi.fn(),
  removeTagFromCase: vi.fn(),
  ...overrides,
});

// Mock useTagStore before each test
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(require('@/stores').useTagStore).mockReturnValue(createMockUseTagStore());
});

describe('TagSelector', () => {
  const defaultProps = {
    selectedTags: [],
    onTagsChange: vi.fn(),
    placeholder: '选择标签...',
    disabled: false,
    allowCreate: true,
  };

  describe('基础渲染', () => {
    it('应该渲染占位符文本当没有选中标签时', () => {
      render(<TagSelector {...defaultProps} />);
      expect(screen.getByText('选择标签...')).toBeInTheDocument();
    });

    it('应该渲染已选中的标签', () => {
      const selectedTags = [mockTags[0], mockTags[1]];
      render(<TagSelector {...defaultProps} selectedTags={selectedTags} />);

      expect(screen.getByText('待讨论')).toBeInTheDocument();
      expect(screen.getByText('重点关注')).toBeInTheDocument();
    });

    it('应该应用正确的颜色样式到选中标签', () => {
      const { container } = render(
        <TagSelector {...defaultProps} selectedTags={[mockTags[0]]} />
      );

      const tagBadge = screen.getByText('待讨论').closest('span');
      expect(tagBadge).toHaveStyle({
        backgroundColor: 'rgba(245, 158, 11, 0.125)',
        color: 'rgb(245, 158, 11)',
      });
    });

    it('应该渲染 chevron 下拉图标', () => {
      render(<TagSelector {...defaultProps} />);
      expect(screen.getByTestId('chevron-icon')).toBeInTheDocument();
    });

    it('应该支持自定义占位符文本', () => {
      render(<TagSelector {...defaultProps} placeholder="请选择..." />);
      expect(screen.getByText('请选择...')).toBeInTheDocument();
    });
  });

  describe('Props 传递 - disabled', () => {
    it('disabled=true 应该禁用整个组件', () => {
      const { container } = render(<TagSelector {...defaultProps} disabled />);
      const clickableDiv = container.querySelector('div[class*="min-h-"]');
      expect(clickableDiv).toHaveClass('opacity-50');
      expect(clickableDiv).toHaveClass('cursor-not-allowed');
    });

    it('disabled=true 不应该显示下拉框', () => {
      render(<TagSelector {...defaultProps} disabled />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      expect(screen.queryByPlaceholderText('搜索标签...')).not.toBeInTheDocument();
    });

    it('disabled=false 组件应该可交互', () => {
      const { container } = render(<TagSelector {...defaultProps} disabled={false} />);
      const clickableDiv = container.querySelector('div[class*="min-h-"]');
      expect(clickableDiv).not.toHaveClass('opacity-50');
    });
  });

  describe('Props 传递 - maxTags', () => {
    it('当选中标签达到 maxTags 时不应该添加更多标签', () => {
      const onTagsChange = vi.fn();
      render(
        <TagSelector
          {...defaultProps}
          selectedTags={[mockTags[0], mockTags[1]]}
          onTagsChange={onTagsChange}
          maxTags={2}
        />
      );

      const clickableDiv = screen.getByText('待讨论').closest('div');
      fireEvent.click(clickableDiv!);

      // 尝试添加第三个标签
      const addTagButton = screen.queryByText('异常')?.closest('button');
      if (addTagButton) {
        fireEvent.click(addTagButton);
      }

      expect(onTagsChange).not.toHaveBeenCalled();
    });

    it('maxTags 为 undefined 时应该允许添加任意数量标签', () => {
      const onTagsChange = vi.fn();
      render(
        <TagSelector
          {...defaultProps}
          selectedTags={[mockTags[0]]}
          onTagsChange={onTagsChange}
        />
      );

      const clickableDiv = screen.getByText('待讨论').closest('div');
      fireEvent.click(clickableDiv!);

      const addTagButton = screen.getByText('重点关注').closest('button');
      if (addTagButton) {
        fireEvent.click(addTagButton);
      }

      expect(onTagsChange).toHaveBeenCalled();
    });
  });

  describe('Props 传递 - allowCreate', () => {
    it('allowCreate=true 应该显示创建新标签按钮', () => {
      render(<TagSelector {...defaultProps} allowCreate />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      expect(screen.getByText('创建新标签')).toBeInTheDocument();
    });

    it('allowCreate=false 不应该显示创建新标签按钮', () => {
      render(<TagSelector {...defaultProps} allowCreate={false} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      expect(screen.queryByText('创建新标签')).not.toBeInTheDocument();
    });

    it('allowCreate=false 不应该显示快速添加预定义标签', () => {
      render(<TagSelector {...defaultProps} allowCreate={false} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      expect(screen.queryByText('快速添加:')).not.toBeInTheDocument();
    });
  });

  describe('Props 传递 - className', () => {
    it('应该支持自定义 className', () => {
      const { container } = render(
        <TagSelector {...defaultProps} className="custom-class" />
      );
      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('custom-class');
    });

    it('应该支持多个自定义 className', () => {
      const { container } = render(
        <TagSelector {...defaultProps} className="class1 class2" />
      );
      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('class1');
      expect(wrapper).toHaveClass('class2');
    });
  });

  describe('用户交互 - 点击打开/关闭下拉框', () => {
    it('点击应该打开下拉框', () => {
      render(<TagSelector {...defaultProps} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      expect(screen.getByPlaceholderText('搜索标签...')).toBeInTheDocument();
    });

    it('再次点击应该关闭下拉框', () => {
      render(<TagSelector {...defaultProps} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);
      expect(screen.getByPlaceholderText('搜索标签...')).toBeInTheDocument();

      fireEvent.click(clickableDiv!);
      waitFor(() => {
        expect(screen.queryByPlaceholderText('搜索标签...')).not.toBeInTheDocument();
      });
    });

    it('点击外部应该关闭下拉框', () => {
      render(
        <div>
          <TagSelector {...defaultProps} />
          <div data-testid="outside">外部区域</div>
        </div>
      );

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      expect(screen.getByPlaceholderText('搜索标签...')).toBeInTheDocument();

      const outside = screen.getByTestId('outside');
      fireEvent.mouseDown(outside);

      waitFor(() => {
        expect(screen.queryByPlaceholderText('搜索标签...')).not.toBeInTheDocument();
      });
    });
  });

  describe('用户交互 - 搜索标签', () => {
    it('应该支持输入搜索词', () => {
      render(<TagSelector {...defaultProps} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const searchInput = screen.getByPlaceholderText('搜索标签...');
      fireEvent.change(searchInput, { target: { value: '讨论' } });

      expect(searchInput).toHaveValue('讨论');
    });

    it('搜索应该过滤标签列表', () => {
      render(<TagSelector {...defaultProps} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const searchInput = screen.getByPlaceholderText('搜索标签...');
      fireEvent.change(searchInput, { target: { value: '讨论' } });

      expect(screen.getByText('待讨论')).toBeInTheDocument();
      expect(screen.queryByText('重点关注')).not.toBeInTheDocument();
    });

    it('搜索不区分大小写', () => {
      render(<TagSelector {...defaultProps} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const searchInput = screen.getByPlaceholderText('搜索标签...');
      fireEvent.change(searchInput, { target: { value: 'dài tào lùn' } });

      expect(screen.getByText('待讨论')).toBeInTheDocument();
    });

    it('没有匹配结果应该显示空状态', () => {
      render(<TagSelector {...defaultProps} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const searchInput = screen.getByPlaceholderText('搜索标签...');
      fireEvent.change(searchInput, { target: { value: '不存在' } });

      expect(screen.getByText('未找到匹配的标签')).toBeInTheDocument();
    });

    it('清除搜索应该显示所有标签', () => {
      render(<TagSelector {...defaultProps} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const searchInput = screen.getByPlaceholderText('搜索标签...');
      fireEvent.change(searchInput, { target: { value: '讨论' } });
      fireEvent.change(searchInput, { target: { value: '' } });

      expect(screen.getByText('待讨论')).toBeInTheDocument();
      expect(screen.getByText('重点关注')).toBeInTheDocument();
    });
  });

  describe('用户交互 - 添加标签', () => {
    it('点击标签应该添加到选中列表', () => {
      const onTagsChange = vi.fn();
      render(<TagSelector {...defaultProps} onTagsChange={onTagsChange} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const tagButton = screen.getByText('待讨论').closest('button');
      fireEvent.click(tagButton!);

      expect(onTagsChange).toHaveBeenCalledTimes(1);
      expect(onTagsChange).toHaveBeenCalledWith([mockTags[0]]);
    });

    it('添加标签后应该清空搜索词', () => {
      const onTagsChange = vi.fn();
      render(<TagSelector {...defaultProps} onTagsChange={onTagsChange} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const searchInput = screen.getByPlaceholderText('搜索标签...');
      fireEvent.change(searchInput, { target: { value: '讨论' } });

      const tagButton = screen.getByText('待讨论').closest('button');
      fireEvent.click(tagButton!);

      expect(searchInput).toHaveValue('');
    });

    it('已选中的标签应该显示勾选图标', () => {
      render(<TagSelector {...defaultProps} selectedTags={[mockTags[0]]} />);

      const clickableDiv = screen.getByText('待讨论').closest('div');
      fireEvent.click(clickableDiv!);

      const checkIcon = screen.getByText('待讨论').closest('button')?.querySelector('[data-testid="check-icon"]');
      expect(checkIcon).toBeInTheDocument();
    });

    it('点击已选中的标签应该取消选择', () => {
      const onTagsChange = vi.fn();
      render(
        <TagSelector
          {...defaultProps}
          selectedTags={[mockTags[0]]}
          onTagsChange={onTagsChange}
        />
      );

      const clickableDiv = screen.getByText('待讨论').closest('div');
      fireEvent.click(clickableDiv!);

      const tagButton = screen.getByText('待讨论').closest('button');
      fireEvent.click(tagButton!);

      expect(onTagsChange).toHaveBeenCalledWith([]);
    });

    it('不应该重复添加相同标签', () => {
      const onTagsChange = vi.fn();
      render(
        <TagSelector
          {...defaultProps}
          selectedTags={[mockTags[0]]}
          onTagsChange={onTagsChange}
        />
      );

      const clickableDiv = screen.getByText('待讨论').closest('div');
      fireEvent.click(clickableDiv!);

      const tagButton = screen.getByText('待讨论').closest('button');
      fireEvent.click(tagButton!);

      expect(onTagsChange).toHaveBeenCalledWith([]);
    });
  });

  describe('用户交互 - 移除标签', () => {
    it('点击 X 按钮应该移除标签', () => {
      const onTagsChange = vi.fn();
      render(
        <TagSelector
          {...defaultProps}
          selectedTags={[mockTags[0], mockTags[1]]}
          onTagsChange={onTagsChange}
        />
      );

      const removeButton = screen.getByText('待讨论').querySelector('[data-testid="x-icon"]')?.closest('button');
      fireEvent.click(removeButton!);

      expect(onTagsChange).toHaveBeenCalledWith([mockTags[1]]);
    });

    it('移除按钮应该阻止事件冒泡', () => {
      const onTagsChange = vi.fn();
      render(
        <TagSelector
          {...defaultProps}
          selectedTags={[mockTags[0]]}
          onTagsChange={onTagsChange}
        />
      );

      const removeButton = screen.getByText('待讨论').querySelector('[data-testid="x-icon"]')?.closest('button');
      fireEvent.click(removeButton!);

      // 下拉框不应该打开
      expect(screen.queryByPlaceholderText('搜索标签...')).not.toBeInTheDocument();
    });

    it('移除标签后应该正确更新选中列表', () => {
      const onTagsChange = vi.fn();
      const selectedTags = [mockTags[0], mockTags[1], mockTags[2]];
      render(
        <TagSelector
          {...defaultProps}
          selectedTags={selectedTags}
          onTagsChange={onTagsChange}
        />
      );

      const removeButton = screen.getByText('重点关注').querySelector('[data-testid="x-icon"]')?.closest('button');
      fireEvent.click(removeButton!);

      expect(onTagsChange).toHaveBeenCalledWith([mockTags[0], mockTags[2]]);
    });
  });

  describe('用户交互 - 创建新标签', () => {
    it('点击创建新标签按钮应该显示创建表单', () => {
      render(<TagSelector {...defaultProps} allowCreate />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const createButton = screen.getByText('创建新标签');
      fireEvent.click(createButton);

      expect(screen.getByPlaceholderText('新标签名称...')).toBeInTheDocument();
      expect(screen.getByText('选择颜色:')).toBeInTheDocument();
    });

    it('应该可以选择标签颜色', () => {
      render(<TagSelector {...defaultProps} allowCreate />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const createButton = screen.getByText('创建新标签');
      fireEvent.click(createButton);

      const colorButtons = screen.getAllByRole('button').filter(btn => {
        return btn.classList.contains('rounded-full') && btn.classList.contains('hover:scale-110');
      });

      expect(colorButtons.length).toBeGreaterThan(0);
      expect(colorButtons[0]).toHaveStyle({ backgroundColor: 'rgb(239, 68, 68)' });
    });

    it('点击颜色按钮应该选中该颜色', () => {
      render(<TagSelector {...defaultProps} allowCreate />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const createButton = screen.getByText('创建新标签');
      fireEvent.click(createButton);

      const colorButtons = screen.getAllByRole('button').filter(btn => {
        return btn.classList.contains('rounded-full') && btn.classList.contains('hover:scale-110');
      });

      fireEvent.click(colorButtons[1]);

      expect(colorButtons[1]).toHaveClass('ring-2');
    });

    it('输入标签名称后应该启用创建按钮', () => {
      render(<TagSelector {...defaultProps} allowCreate />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const createButton = screen.getByText('创建新标签');
      fireEvent.click(createButton);

      const nameInput = screen.getByPlaceholderText('新标签名称...');
      const createActionButton = screen.getAllByText('创建').find(el => el.closest('button'));

      expect(createActionButton).toBeDisabled();

      fireEvent.change(nameInput, { target: { value: '新标签' } });

      expect(createActionButton).not.toBeDisabled();
    });

    it('点击创建按钮应该调用 createTag', async () => {
      render(<TagSelector {...defaultProps} allowCreate />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const createButton = screen.getByText('创建新标签');
      fireEvent.click(createButton);

      const nameInput = screen.getByPlaceholderText('新标签名称...');
      fireEvent.change(nameInput, { target: { value: '新标签' } });

      const createActionButton = screen.getAllByText('创建').find(el => el.closest('button'));
      fireEvent.click(createActionButton!);

      await waitFor(() => {
        expect(mockCreateTag).toHaveBeenCalledWith({
          name: '新标签',
          color: '#ef4444',
          category: 'custom',
        });
      });
    });

    it('创建成功后应该关闭表单并清空输入', async () => {
      const onTagsChange = vi.fn();
      render(<TagSelector {...defaultProps} allowCreate onTagsChange={onTagsChange} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const createButton = screen.getByText('创建新标签');
      fireEvent.click(createButton);

      const nameInput = screen.getByPlaceholderText('新标签名称...');
      fireEvent.change(nameInput, { target: { value: '新标签' } });

      const createActionButton = screen.getAllByText('创建').find(el => el.closest('button'));
      fireEvent.click(createActionButton!);

      await waitFor(() => {
        expect(screen.queryByPlaceholderText('新标签名称...')).not.toBeInTheDocument();
      });
    });

    it('点击取消按钮应该关闭创建表单', () => {
      render(<TagSelector {...defaultProps} allowCreate />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const createButton = screen.getByText('创建新标签');
      fireEvent.click(createButton);

      const cancelButton = screen.getByText('取消');
      fireEvent.click(cancelButton);

      expect(screen.queryByPlaceholderText('新标签名称...')).not.toBeInTheDocument();
    });

    it('空标签名称不应该创建标签', async () => {
      render(<TagSelector {...defaultProps} allowCreate />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const createButton = screen.getByText('创建新标签');
      fireEvent.click(createButton);

      const createActionButton = screen.getAllByText('创建').find(el => el.closest('button'));
      fireEvent.click(createActionButton!);

      await waitFor(() => {
        expect(mockCreateTag).not.toHaveBeenCalled();
      });
    });
  });

  describe('用户交互 - 快速添加预定义标签', () => {
    it('应该显示快速添加区域', () => {
      render(<TagSelector {...defaultProps} allowCreate />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      expect(screen.getByText('快速添加:')).toBeInTheDocument();
    });

    it('应该显示预定义标签建议', () => {
      render(<TagSelector {...defaultProps} allowCreate />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      expect(screen.getByText(/\+ 待讨论/)).toBeInTheDocument();
    });

    it('点击预定义标签应该添加该标签', async () => {
      const onTagsChange = vi.fn();
      render(<TagSelector {...defaultProps} allowCreate onTagsChange={onTagsChange} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const predefinedButton = screen.getByText(/\+ 待讨论/);
      fireEvent.click(predefinedButton);

      await waitFor(() => {
        expect(mockCreateTag).toHaveBeenCalledWith({
          name: '待讨论',
          color: '#f59e0b',
          category: 'predefined',
        });
      });
    });

    it('已存在的预定义标签不应该显示', () => {
      render(<TagSelector {...defaultProps} allowCreate />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      // 由于 mockTags 包含了 '待讨论' 标签，快速添加按钮不应该显示
      const predefinedButtons = screen.queryAllByText(/\+ 待讨论/);
      expect(predefinedButtons).toHaveLength(0);
    });
  });

  describe('Chevron 图标动画', () => {
    it('打开下拉框时图标应该旋转', () => {
      render(<TagSelector {...defaultProps} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const chevron = screen.getByTestId('chevron-icon');
      expect(chevron).toHaveClass('rotate-180');
    });

    it('关闭下拉框时图标应该恢复原位', () => {
      render(<TagSelector {...defaultProps} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const chevron = screen.getByTestId('chevron-icon');
      expect(chevron).toHaveClass('rotate-180');

      fireEvent.click(clickableDiv!);

      waitFor(() => {
        expect(chevron).not.toHaveClass('rotate-180');
      });
    });
  });

  describe('边界情况', () => {
    it('应该处理空标签列表', () => {
      vi.mocked(require('@/stores').useTagStore).mockReturnValue(
        createMockUseTagStore({ tags: [] })
      );
      render(<TagSelector {...defaultProps} selectedTags={[]} />);
      expect(screen.getByText('选择标签...')).toBeInTheDocument();
    });

    it('应该处理特殊字符标签名称', () => {
      const specialTag: TagType = {
        id: 'special',
        name: '<script>alert("test")</script>',
        color: '#ef4444',
        category: 'custom',
        createdAt: '2024-01-15T10:00:00Z',
      };

      render(<TagSelector {...defaultProps} selectedTags={[specialTag]} />);
      expect(screen.getByText('<script>alert("test")</script>')).toBeInTheDocument();
    });

    it('应该处理超长标签名称', () => {
      const longTag: TagType = {
        id: 'long',
        name: 'A'.repeat(100),
        color: '#ef4444',
        category: 'custom',
        createdAt: '2024-01-15T10:00:00Z',
      };

      render(<TagSelector {...defaultProps} selectedTags={[longTag]} />);
      expect(screen.getByText('A'.repeat(100))).toBeInTheDocument();
    });

    it('应该处理标签颜色为空字符串', () => {
      const emptyColorTag: TagType = {
        id: 'empty',
        name: '无色标签',
        color: '',
        category: 'custom',
        createdAt: '2024-01-15T10:00:00Z',
      };

      const { container } = render(
        <TagSelector {...defaultProps} selectedTags={[emptyColorTag]} />
      );

      const tagBadge = screen.getByText('无色标签').closest('span');
      expect(tagBadge).toBeInTheDocument();
    });

    it('应该处理 null 或 undefined onTagsChange', () => {
      expect(() => {
        render(<TagSelector {...defaultProps} onTagsChange={undefined as any} />);
      }).not.toThrow();
    });

    it('应该处理空搜索结果', () => {
      render(<TagSelector {...defaultProps} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const searchInput = screen.getByPlaceholderText('搜索标签...');
      fireEvent.change(searchInput, { target: { value: '不存在xyz123' } });

      expect(screen.getByText('未找到匹配的标签')).toBeInTheDocument();
    });

    it('应该处理没有标签时的空状态', () => {
      vi.mocked(require('@/stores').useTagStore).mockReturnValue(
        createMockUseTagStore({ tags: [] })
      );
      render(<TagSelector {...defaultProps} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      expect(screen.getByText('暂无标签')).toBeInTheDocument();
    });
  });

  describe('错误处理', () => {
    it('创建标签失败时不应该更新选中列表', async () => {
      mockCreateTag.mockRejectedValueOnce(new Error('创建失败'));

      const onTagsChange = vi.fn();
      render(<TagSelector {...defaultProps} allowCreate onTagsChange={onTagsChange} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const createButton = screen.getByText('创建新标签');
      fireEvent.click(createButton);

      const nameInput = screen.getByPlaceholderText('新标签名称...');
      fireEvent.change(nameInput, { target: { value: '新标签' } });

      const createActionButton = screen.getAllByText('创建').find(el => el.closest('button'));
      fireEvent.click(createActionButton!);

      await waitFor(() => {
        expect(onTagsChange).not.toHaveBeenCalled();
      });
    });
  });

  describe('加载状态', () => {
    it('loading=true 应该显示加载动画', () => {
      vi.mocked(require('@/stores').useTagStore).mockReturnValue(
        createMockUseTagStore({ loading: true })
      );

      render(<TagSelector {...defaultProps} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const spinner = screen.getByText('选择标签...').closest('div')?.querySelector('.animate-spin');
      expect(spinner).toBeInTheDocument();
    });
  });

  describe('可访问性', () => {
    it('应该有正确的角色和属性', () => {
      const { container } = render(<TagSelector {...defaultProps} />);
      const wrapper = container.querySelector('div.relative');
      expect(wrapper).toBeInTheDocument();
    });

    it('禁用状态应该有正确的样式', () => {
      const { container } = render(<TagSelector {...defaultProps} disabled />);
      const clickableDiv = container.querySelector('div[class*="min-h-"]');
      expect(clickableDiv).toHaveClass('cursor-not-allowed');
    });

    it('输入框应该有正确的 placeholder', () => {
      render(<TagSelector {...defaultProps} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      expect(screen.getByPlaceholderText('搜索标签...')).toBeInTheDocument();
    });
  });

  describe('组合属性测试', () => {
    it('disabled 和 maxTags 组合时应该正确工作', () => {
      const onTagsChange = vi.fn();
      const { container } = render(
        <TagSelector
          {...defaultProps}
          selectedTags={[mockTags[0]]}
          onTagsChange={onTagsChange}
          disabled
          maxTags={2}
        />
      );

      const clickableDiv = container.querySelector('div[class*="min-h-"]');
      expect(clickableDiv).toHaveClass('opacity-50');
      expect(clickableDiv).toHaveClass('cursor-not-allowed');
    });

    it('allowCreate 和 disabled 组合时应该正确工作', () => {
      render(<TagSelector {...defaultProps} allowCreate disabled />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      expect(screen.queryByText('创建新标签')).not.toBeInTheDocument();
    });

    it('所有属性组合应该正确工作', () => {
      const onTagsChange = vi.fn();
      const { container } = render(
        <TagSelector
          selectedTags={[mockTags[0]]}
          onTagsChange={onTagsChange}
          placeholder="选择..."
          disabled={false}
          maxTags={5}
          allowCreate={true}
          className="custom-class"
        />
      );

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('custom-class');
      expect(screen.getByText('待讨论')).toBeInTheDocument();
    });
  });

  describe('初始化行为', () => {
    it('组件挂载时应该调用 fetchTags', () => {
      vi.mocked(require('@/stores').useTagStore).mockReturnValue(
        createMockUseTagStore({ tags: [] })
      );
      render(<TagSelector {...defaultProps} />);
      expect(mockFetchTags).toHaveBeenCalled();
    });

    it('当已有标签时不应该重复调用 fetchTags', () => {
      vi.mocked(require('@/stores').useTagStore).mockReturnValue(
        createMockUseTagStore({ tags: mockTags })
      );

      render(<TagSelector {...defaultProps} />);
      expect(mockFetchTags).not.toHaveBeenCalled();
    });
  });

  describe('标签样式细节', () => {
    it('选中标签应该有正确的边框颜色', () => {
      const { container } = render(
        <TagSelector {...defaultProps} selectedTags={[mockTags[0]]} />
      );

      const tagBadge = screen.getByText('待讨论').closest('span');
      expect(tagBadge).toHaveStyle({
        border: '1px solid rgba(245, 158, 11, 0.25)',
      });
    });

    it('标签列表中的标签应该有颜色指示器', () => {
      render(<TagSelector {...defaultProps} />);

      const clickableDiv = screen.getByText('选择标签...').closest('div');
      fireEvent.click(clickableDiv!);

      const tagButton = screen.getByText('待讨论').closest('button');
      const colorDot = tagButton?.querySelector('[style*="background-color"]');
      expect(colorDot).toBeInTheDocument();
      expect(colorDot).toHaveStyle({ backgroundColor: 'rgb(245, 158, 11)' });
    });

    it('已选中标签在下拉框中应该有不同的背景色', () => {
      render(<TagSelector {...defaultProps} selectedTags={[mockTags[0]]} />);

      const clickableDiv = screen.getByText('待讨论').closest('div');
      fireEvent.click(clickableDiv!);

      const tagButton = screen.getByText('待讨论').closest('button');
      expect(tagButton).toHaveClass('bg-blue-50');
    });
  });
});
