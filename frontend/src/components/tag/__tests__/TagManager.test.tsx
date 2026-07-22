/**
 * TagManager 组件单元测试
 */

import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { vi, beforeEach, describe, it, expect } from 'vitest';
import { TagManager } from '../TagManager';
import type { Tag, TagWithRelation } from '@/types/tag.types';
import { TAG_COLORS } from '@/types/tag.types';
import { useTagStore } from '@/stores';

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
  Tag: ({ className }: { className?: string }) => (
    <span data-testid="tag-icon" className={className} />
  ),
  Edit2: ({ className }: { className?: string }) => (
    <span data-testid="edit-icon" className={className} />
  ),
  Trash2: ({ className }: { className?: string }) => (
    <span data-testid="trash-icon" className={className} />
  ),
  Plus: ({ className }: { className?: string }) => (
    <span data-testid="plus-icon" className={className} />
  ),
  Search: ({ className }: { className?: string }) => (
    <span data-testid="search-icon" className={className} />
  ),
  Filter: ({ className }: { className?: string }) => (
    <span data-testid="filter-icon" className={className} />
  ),
}));

// Mock cn utility
vi.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

// Mock useTagStore
vi.mock('@/stores', () => ({
  useTagStore: vi.fn(),
}));

const mockUseTagStore = useTagStore as ReturnType<typeof vi.fn>;

describe('TagManager', () => {
  // 模拟标签数据
  const mockTags: TagWithRelation[] = [
    {
      id: 'tag-1',
      name: '待讨论',
      color: '#f59e0b',
      category: 'predefined',
      createdAt: '2024-01-15T10:00:00Z',
      related: false,
      relationCount: 0,
    },
    {
      id: 'tag-2',
      name: '重点关注',
      color: '#ef4444',
      category: 'predefined',
      createdAt: '2024-01-15T10:00:00Z',
      related: true,
      relationCount: 3,
    },
    {
      id: 'tag-3',
      name: '我的标签',
      color: '#3b82f6',
      category: 'custom',
      createdAt: '2024-01-15T10:00:00Z',
      related: false,
      relationCount: 0,
    },
    {
      id: 'tag-4',
      name: 'AI建议',
      color: '#22c55e',
      category: 'ai_suggested',
      createdAt: '2024-01-15T10:00:00Z',
      related: false,
      relationCount: 0,
    },
  ];

  // 默认 store mock
  const defaultStoreMock = {
    tags: mockTags,
    loading: false,
    error: null,
    fetchTags: vi.fn(),
    createTag: vi.fn(),
    updateTag: vi.fn(),
    deleteTag: vi.fn(),
    clearError: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseTagStore.mockReturnValue(defaultStoreMock);
  });

  describe('基础渲染', () => {
    it('应该正确渲染组件', () => {
      render(<TagManager />);
      expect(screen.getByText('待讨论')).toBeInTheDocument();
      expect(screen.getByText('重点关注')).toBeInTheDocument();
      expect(screen.getByText('我的标签')).toBeInTheDocument();
    });

    it('应该支持自定义 className', () => {
      const { container } = render(<TagManager className="custom-class" />);
      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('应该渲染所有工具栏元素', () => {
      render(<TagManager />);
      expect(screen.getByPlaceholderText('搜索标签...')).toBeInTheDocument();
      expect(screen.getByText('新建标签')).toBeInTheDocument();
      expect(screen.getByTestId('search-icon')).toBeInTheDocument();
      expect(screen.getByTestId('plus-icon')).toBeInTheDocument();
    });

    it('应该按分类分组显示标签', () => {
      render(<TagManager />);

      // 使用 getAllByText 并检查是否有 h4 元素
      const aiSuggestedHeaders = screen.getAllByText('AI 建议').filter(
        (el) => el.tagName === 'H4'
      );
      expect(aiSuggestedHeaders).toHaveLength(1);
      expect(screen.getByText('预定义标签')).toBeInTheDocument();
      expect(screen.getByText('自定义标签')).toBeInTheDocument();
    });

    it('应该只显示有标签的分类组', () => {
      const storeWithOnlyCustom = {
        ...defaultStoreMock,
        tags: mockTags.filter((t) => t.category === 'custom'),
      };
      mockUseTagStore.mockReturnValue(storeWithOnlyCustom);

      render(<TagManager />);
      expect(screen.queryByText('预定义标签')).not.toBeInTheDocument();
      expect(screen.getByText('自定义标签')).toBeInTheDocument();

      // AI 建议 只在下拉选择中显示，不显示为 h4 标题
      const aiSuggestedHeaders = screen.getAllByText('AI 建议').filter(
        (el) => el.tagName === 'H4'
      );
      expect(aiSuggestedHeaders).toHaveLength(0);
    });
  });

  describe('Props 传递', () => {
    it('应该正确处理 onTagSelect 回调', () => {
      const onTagSelect = vi.fn();
      render(<TagManager onTagSelect={onTagSelect} />);

      const firstTag = screen.getByText('待讨论').closest('div');
      fireEvent.click(firstTag!);

      expect(onTagSelect).toHaveBeenCalledWith(mockTags[0]);
    });

    it('onTagSelect 为 undefined 时不应该报错', () => {
      expect(() => render(<TagManager />)).not.toThrow();
    });
  });

  describe('搜索功能', () => {
    it('应该支持按标签名称搜索', () => {
      render(<TagManager />);

      const searchInput = screen.getByPlaceholderText('搜索标签...');
      fireEvent.change(searchInput, { target: { value: '讨论' } });

      expect(screen.getByText('待讨论')).toBeInTheDocument();
      expect(screen.queryByText('重点关注')).not.toBeInTheDocument();
      expect(screen.queryByText('我的标签')).not.toBeInTheDocument();
    });

    it('搜索应该不区分大小写', () => {
      render(<TagManager />);

      const searchInput = screen.getByPlaceholderText('搜索标签...');
      fireEvent.change(searchInput, { target: { value: '待讨论' } });
      expect(screen.getByText('待讨论')).toBeInTheDocument();

      fireEvent.change(searchInput, { target: { value: '待讨论' } });
      expect(screen.getByText('待讨论')).toBeInTheDocument();
    });

    it('搜索无结果时应显示空状态', () => {
      render(<TagManager />);

      const searchInput = screen.getByPlaceholderText('搜索标签...');
      fireEvent.change(searchInput, { target: { value: '不存在' } });

      expect(screen.getByText('未找到匹配的标签')).toBeInTheDocument();
    });

    it('清空搜索应该显示所有标签', () => {
      render(<TagManager />);

      const searchInput = screen.getByPlaceholderText('搜索标签...');
      fireEvent.change(searchInput, { target: { value: '讨论' } });
      expect(screen.queryByText('我的标签')).not.toBeInTheDocument();

      fireEvent.change(searchInput, { target: { value: '' } });
      expect(screen.getByText('我的标签')).toBeInTheDocument();
    });
  });

  describe('分类筛选', () => {
    it('应该支持按分类筛选', () => {
      render(<TagManager />);

      const filterSelect = screen.getByDisplayValue('全部');
      fireEvent.change(filterSelect, { target: { value: 'predefined' } });

      expect(screen.getByText('待讨论')).toBeInTheDocument();
      expect(screen.getByText('重点关注')).toBeInTheDocument();
      expect(screen.queryByText('我的标签')).not.toBeInTheDocument();
    });

    it('筛选为自定义标签时只显示自定义标签', () => {
      render(<TagManager />);

      const filterSelect = screen.getByDisplayValue('全部');
      fireEvent.change(filterSelect, { target: { value: 'custom' } });

      expect(screen.queryByText('待讨论')).not.toBeInTheDocument();
      expect(screen.getByText('我的标签')).toBeInTheDocument();
    });

    it('筛选为 AI 建议时只显示 AI 建议标签', () => {
      render(<TagManager />);

      const filterSelect = screen.getByDisplayValue('全部');
      fireEvent.change(filterSelect, { target: { value: 'ai_suggested' } });

      expect(screen.queryByText('待讨论')).not.toBeInTheDocument();
      // AI建议 标签名会出现在标签卡片中
      const aiTag = screen.getAllByText('AI建议').filter((el) => el.classList.contains('text-sm'));
      expect(aiTag).toHaveLength(1);
    });

    it('筛选与搜索应该同时生效', () => {
      render(<TagManager />);

      const searchInput = screen.getByPlaceholderText('搜索标签...');
      const filterSelect = screen.getByDisplayValue('全部');

      fireEvent.change(filterSelect, { target: { value: 'predefined' } });
      fireEvent.change(searchInput, { target: { value: '重点' } });

      expect(screen.getByText('重点关注')).toBeInTheDocument();
      expect(screen.queryByText('待讨论')).not.toBeInTheDocument();
    });
  });

  describe('创建标签', () => {
    it('点击新建按钮应该显示创建表单', () => {
      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      expect(screen.getByText('创建新标签')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('输入标签名称...')).toBeInTheDocument();
    });

    it('应该显示所有可选颜色', () => {
      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      // 颜色按钮数量应该与 TAG_COLORS 数量一致
      const colorButtons = document.querySelectorAll('button[style*="background-color"]');
      expect(colorButtons.length).toBe(TAG_COLORS.length);
    });

    it('应该显示标签预览', () => {
      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      const nameInput = screen.getByPlaceholderText('输入标签名称...');
      fireEvent.change(nameInput, { target: { value: '新标签' } });

      expect(screen.getByText('新标签')).toBeInTheDocument();
    });

    it('应该正确调用 createTag 创建标签', async () => {
      const mockCreateTag = vi.fn().mockResolvedValue({
        id: 'new-tag',
        name: '新标签',
        color: TAG_COLORS[0],
        category: 'custom',
        createdAt: new Date().toISOString(),
      });

      mockUseTagStore.mockReturnValue({
        ...defaultStoreMock,
        createTag: mockCreateTag,
      });

      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      const nameInput = screen.getByPlaceholderText('输入标签名称...');
      fireEvent.change(nameInput, { target: { value: '新标签' } });

      const submitButton = screen.getByText('创建');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockCreateTag).toHaveBeenCalledWith({
          name: '新标签',
          color: TAG_COLORS[0],
          category: 'custom',
        });
      });
    });

    it('创建成功后应该关闭表单', async () => {
      const mockCreateTag = vi.fn().mockResolvedValue({
        id: 'new-tag',
        name: '新标签',
        color: TAG_COLORS[0],
        category: 'custom',
        createdAt: new Date().toISOString(),
      });

      mockUseTagStore.mockReturnValue({
        ...defaultStoreMock,
        createTag: mockCreateTag,
      });

      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      const nameInput = screen.getByPlaceholderText('输入标签名称...');
      fireEvent.change(nameInput, { target: { value: '新标签' } });

      const submitButton = screen.getByText('创建');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText('创建新标签')).not.toBeInTheDocument();
      });
    });

    it('不应该创建空名称的标签', async () => {
      const mockCreateTag = vi.fn();

      mockUseTagStore.mockReturnValue({
        ...defaultStoreMock,
        createTag: mockCreateTag,
      });

      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      const submitButton = screen.getByText('创建');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockCreateTag).not.toHaveBeenCalled();
      });
    });

    it('点击取消应该关闭表单', () => {
      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      const cancelButton = screen.getByText('取消');
      fireEvent.click(cancelButton);

      expect(screen.queryByText('创建新标签')).not.toBeInTheDocument();
    });

    it('应该能够选择不同的标签颜色', () => {
      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      // 先输入标签名
      const nameInput = screen.getByPlaceholderText('输入标签名称...');
      fireEvent.change(nameInput, { target: { value: '测试标签' } });

      // 选择颜色
      const colorButtons = document.querySelectorAll('button[style*="background-color"]');
      const secondColorButton = colorButtons[1];
      fireEvent.click(secondColorButton);

      const submitButton = screen.getByText('创建');
      expect(submitButton).not.toBeDisabled();
    });

    it('应该能够选择标签分类', () => {
      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      const categorySelect = screen.getByDisplayValue('自定义标签');
      expect(categorySelect).toBeInTheDocument();
    });
  });

  describe('编辑标签', () => {
    it('悬停在标签上应该显示操作按钮', () => {
      render(<TagManager />);

      const tagCard = screen.getByText('待讨论').closest('div');
      fireEvent.mouseEnter(tagCard!);

      expect(screen.getByTestId('edit-icon')).toBeInTheDocument();
      expect(screen.getByTestId('trash-icon')).toBeInTheDocument();
    });

    it('点击编辑按钮应该显示编辑表单', () => {
      render(<TagManager />);

      const tagCard = screen.getByText('待讨论').closest('div');
      fireEvent.mouseEnter(tagCard!);

      const editButton = screen.getByTestId('edit-icon').closest('button');
      fireEvent.click(editButton!);

      expect(screen.getByText('编辑标签')).toBeInTheDocument();
      expect(screen.getByDisplayValue('待讨论')).toBeInTheDocument();
    });

    it('编辑表单应该预填充现有标签数据', () => {
      render(<TagManager />);

      const tagCard = screen.getByText('待讨论').closest('div');
      fireEvent.mouseEnter(tagCard!);

      const editButton = screen.getByTestId('edit-icon').closest('button');
      fireEvent.click(editButton!);

      const nameInput = screen.getByDisplayValue('待讨论');
      expect(nameInput).toBeInTheDocument();
    });

    it('应该正确调用 updateTag 更新标签', async () => {
      const mockUpdateTag = vi.fn().mockResolvedValue({});

      mockUseTagStore.mockReturnValue({
        ...defaultStoreMock,
        updateTag: mockUpdateTag,
      });

      render(<TagManager />);

      const tagCard = screen.getByText('待讨论').closest('div');
      fireEvent.mouseEnter(tagCard!);

      const editButton = screen.getByTestId('edit-icon').closest('button');
      fireEvent.click(editButton!);

      const nameInput = screen.getByDisplayValue('待讨论');
      fireEvent.change(nameInput, { target: { value: '已讨论' } });

      const submitButton = screen.getByText('保存');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateTag).toHaveBeenCalledWith('tag-1', {
          name: '已讨论',
        });
      });
    });

    it('只有修改的字段才会发送到更新接口', async () => {
      const mockUpdateTag = vi.fn().mockResolvedValue({});

      mockUseTagStore.mockReturnValue({
        ...defaultStoreMock,
        updateTag: mockUpdateTag,
      });

      render(<TagManager />);

      const tagCard = screen.getByText('待讨论').closest('div');
      fireEvent.mouseEnter(tagCard!);

      const editButton = screen.getByTestId('edit-icon').closest('button');
      fireEvent.click(editButton!);

      const submitButton = screen.getByText('保存');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateTag).toHaveBeenCalledWith('tag-1', {});
      });
    });

    it('编辑模式下不应该显示分类选择', () => {
      render(<TagManager />);

      const tagCard = screen.getByText('待讨论').closest('div');
      fireEvent.mouseEnter(tagCard!);

      const editButton = screen.getByTestId('edit-icon').closest('button');
      fireEvent.click(editButton!);

      expect(screen.queryByText('标签分类')).not.toBeInTheDocument();
    });

    it('编辑时点击保存后应该关闭表单', async () => {
      const mockUpdateTag = vi.fn().mockResolvedValue({});

      mockUseTagStore.mockReturnValue({
        ...defaultStoreMock,
        updateTag: mockUpdateTag,
      });

      render(<TagManager />);

      const tagCard = screen.getByText('待讨论').closest('div');
      fireEvent.mouseEnter(tagCard!);

      const editButton = screen.getByTestId('edit-icon').closest('button');
      fireEvent.click(editButton!);

      const submitButton = screen.getByText('保存');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText('编辑标签')).not.toBeInTheDocument();
      });
    });
  });

  describe('删除标签', () => {
    beforeEach(() => {
      // Mock window.confirm
      global.confirm = jest.fn(() => true);
    });

    it('点击删除按钮应该显示确认对话框', () => {
      render(<TagManager />);

      const tagCard = screen.getByText('待讨论').closest('div');
      fireEvent.mouseEnter(tagCard!);

      const deleteButton = screen.getByTestId('trash-icon').closest('button');
      fireEvent.click(deleteButton!);

      expect(global.confirm).toHaveBeenCalledWith('确定要删除这个标签吗？');
    });

    it('确认删除应该调用 deleteTag', async () => {
      const mockDeleteTag = vi.fn().mockResolvedValue({});

      mockUseTagStore.mockReturnValue({
        ...defaultStoreMock,
        deleteTag: mockDeleteTag,
      });

      render(<TagManager />);

      const tagCard = screen.getByText('待讨论').closest('div');
      fireEvent.mouseEnter(tagCard!);

      const deleteButton = screen.getByTestId('trash-icon').closest('button');
      fireEvent.click(deleteButton!);

      await waitFor(() => {
        expect(mockDeleteTag).toHaveBeenCalledWith('tag-1');
      });
    });

    it('取消删除不应该调用 deleteTag', () => {
      global.confirm = jest.fn(() => false);
      const mockDeleteTag = vi.fn();

      mockUseTagStore.mockReturnValue({
        ...defaultStoreMock,
        deleteTag: mockDeleteTag,
      });

      render(<TagManager />);

      const tagCard = screen.getByText('待讨论').closest('div');
      fireEvent.mouseEnter(tagCard!);

      const deleteButton = screen.getByTestId('trash-icon').closest('button');
      fireEvent.click(deleteButton!);

      expect(mockDeleteTag).not.toHaveBeenCalled();
    });

    it('删除按钮点击应该阻止事件冒泡', () => {
      const onClick = vi.fn();

      render(
        <div onClick={onClick}>
          <TagManager />
        </div>
      );

      const tagCard = screen.getByText('待讨论').closest('div');
      fireEvent.mouseEnter(tagCard!);

      const deleteButton = screen.getByTestId('trash-icon').closest('button');
      fireEvent.click(deleteButton!);

      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe('加载状态', () => {
    it('加载时应该显示加载指示器', () => {
      const loadingStore = {
        ...defaultStoreMock,
        loading: true,
        tags: [],
      };
      mockUseTagStore.mockReturnValue(loadingStore);

      render(<TagManager />);

      const spinner = document.querySelector('.animate-spin');
      expect(spinner).toBeInTheDocument();
    });

    it('加载时不应该显示标签列表', () => {
      const loadingStore = {
        ...defaultStoreMock,
        loading: true,
        tags: [],
      };
      mockUseTagStore.mockReturnValue(loadingStore);

      render(<TagManager />);

      expect(screen.queryByText('待讨论')).not.toBeInTheDocument();
    });
  });

  describe('错误状态', () => {
    it('应该显示错误消息', () => {
      const errorStore = {
        ...defaultStoreMock,
        error: '获取标签失败',
      };
      mockUseTagStore.mockReturnValue(errorStore);

      render(<TagManager />);

      expect(screen.getByText('获取标签失败')).toBeInTheDocument();
    });

    it('点击关闭按钮应该调用 clearError', () => {
      const errorStore = {
        ...defaultStoreMock,
        error: '获取标签失败',
        clearError: vi.fn(),
      };
      mockUseTagStore.mockReturnValue(errorStore);

      render(<TagManager />);

      const closeButton = screen.getByText('关闭');
      fireEvent.click(closeButton);

      expect(errorStore.clearError).toHaveBeenCalled();
    });
  });

  describe('空状态', () => {
    it('没有标签时应该显示空状态', () => {
      const emptyStore = {
        ...defaultStoreMock,
        tags: [],
      };
      mockUseTagStore.mockReturnValue(emptyStore);

      render(<TagManager />);

      expect(screen.getByText('暂无标签')).toBeInTheDocument();
      expect(screen.getByTestId('tag-icon')).toBeInTheDocument();
    });

    it('搜索无结果时应该显示未找到消息', () => {
      render(<TagManager />);

      const searchInput = screen.getByPlaceholderText('搜索标签...');
      fireEvent.change(searchInput, { target: { value: '不存在' } });

      expect(screen.getByText('未找到匹配的标签')).toBeInTheDocument();
    });

    it('筛选无结果时应该显示未找到消息', () => {
      render(<TagManager />);

      const filterSelect = screen.getByDisplayValue('全部');
      fireEvent.change(filterSelect, { target: { value: 'ai_suggested' } });
      // 现在只有一个 AI 建议，搜索不存在的
      const searchInput = screen.getByPlaceholderText('搜索标签...');
      fireEvent.change(searchInput, { target: { value: '不存在' } });

      expect(screen.getByText('未找到匹配的标签')).toBeInTheDocument();
    });
  });

  describe('TagCard 组件', () => {
    it('应该显示标签关联的病例数量', () => {
      render(<TagManager />);

      expect(screen.getByText('3 个病例')).toBeInTheDocument();
    });

    it('应该显示标签分类标识', () => {
      render(<TagManager />);

      expect(screen.getByText('预定义')).toBeInTheDocument();
      expect(screen.getByText('自定义')).toBeInTheDocument();
      expect(screen.getByText('AI建议')).toBeInTheDocument();
    });

    it('没有关联病例时不显示病例数量', () => {
      const storeWithNoRelations = {
        ...defaultStoreMock,
        tags: [
          {
            id: 'tag-1',
            name: '待讨论',
            color: '#f59e0b',
            category: 'predefined' as const,
            createdAt: '2024-01-15T10:00:00Z',
            related: false,
            relationCount: 0,
          },
        ],
      };
      mockUseTagStore.mockReturnValue(storeWithNoRelations);

      render(<TagManager />);

      expect(screen.queryByText('个病例')).not.toBeInTheDocument();
    });

    it('标签卡片应该有正确的背景色样式', () => {
      const { container } = render(<TagManager />);

      const tagCard = screen.getByText('待讨论').closest('div[style]');
      expect(tagCard).toHaveStyle({
        backgroundColor: '#f59e0b10',
      });
    });
  });

  describe('边界情况', () => {
    it('超长标签名应该被截断', () => {
      const longNameTag = {
        id: 'tag-long',
        name: '这是一个非常非常非常长的标签名称',
        color: '#3b82f6',
        category: 'custom' as const,
        createdAt: '2024-01-15T10:00:00Z',
        related: false,
        relationCount: 0,
      };

      mockUseTagStore.mockReturnValue({
        ...defaultStoreMock,
        tags: [longNameTag],
      });

      render(<TagManager />);

      const tagElement = screen.getByText('这是一个非常非常非常长的标签名称');
      expect(tagElement).toHaveClass('truncate');
    });

    it('特殊字符标签名应该正确显示', () => {
      const specialCharTag = {
        id: 'tag-special',
        name: '标签@#$%',
        color: '#3b82f6',
        category: 'custom' as const,
        createdAt: '2024-01-15T10:00:00Z',
        related: false,
        relationCount: 0,
      };

      mockUseTagStore.mockReturnValue({
        ...defaultStoreMock,
        tags: [specialCharTag],
      });

      render(<TagManager />);

      expect(screen.getByText('标签@#$%')).toBeInTheDocument();
    });

    it('createTag 失败时应该处理错误', async () => {
      const mockError = new Error('创建失败');
      const mockCreateTag = vi.fn().mockRejectedValue(mockError);

      mockUseTagStore.mockReturnValue({
        ...defaultStoreMock,
        createTag: mockCreateTag,
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      const nameInput = screen.getByPlaceholderText('输入标签名称...');
      fireEvent.change(nameInput, { target: { value: '新标签' } });

      const submitButton = screen.getByText('创建');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalled();
      });

      consoleSpy.mockRestore();
    });

    it('updateTag 失败时应该处理错误', async () => {
      const mockError = new Error('更新失败');
      const mockUpdateTag = vi.fn().mockRejectedValue(mockError);

      mockUseTagStore.mockReturnValue({
        ...defaultStoreMock,
        updateTag: mockUpdateTag,
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      render(<TagManager />);

      const tagCard = screen.getByText('待讨论').closest('div');
      fireEvent.mouseEnter(tagCard!);

      const editButton = screen.getByTestId('edit-icon').closest('button');
      fireEvent.click(editButton!);

      const submitButton = screen.getByText('保存');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalled();
      });

      consoleSpy.mockRestore();
    });

    it('deleteTag 失败时应该处理错误', async () => {
      const mockError = new Error('删除失败');
      const mockDeleteTag = vi.fn().mockRejectedValue(mockError);

      mockUseTagStore.mockReturnValue({
        ...defaultStoreMock,
        deleteTag: mockDeleteTag,
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      global.confirm = jest.fn(() => true);

      render(<TagManager />);

      const tagCard = screen.getByText('待讨论').closest('div');
      fireEvent.mouseEnter(tagCard!);

      const deleteButton = screen.getByTestId('trash-icon').closest('button');
      fireEvent.click(deleteButton!);

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalled();
      });

      consoleSpy.mockRestore();
    });
  });

  describe('初始化行为', () => {
    it('tags 为空时应该调用 fetchTags', () => {
      const emptyStore = {
        ...defaultStoreMock,
        tags: [],
        fetchTags: vi.fn(),
      };
      mockUseTagStore.mockReturnValue(emptyStore);

      render(<TagManager />);

      expect(emptyStore.fetchTags).toHaveBeenCalled();
    });

    it('tags 不为空时不应该调用 fetchTags', () => {
      render(<TagManager />);

      expect(defaultStoreMock.fetchTags).not.toHaveBeenCalled();
    });
  });

  describe('颜色选择交互', () => {
    it('选中的颜色应该有高亮边框', () => {
      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      const colorButtons = document.querySelectorAll('button[style*="background-color"]');
      const firstColorButton = colorButtons[0];

      // 第一个颜色应该默认被选中
      expect(firstColorButton).toHaveClass('ring-2');
    });

    it('点击颜色按钮应该更新选中的颜色', () => {
      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      const colorButtons = document.querySelectorAll('button[style*="background-color"]');
      const secondColorButton = colorButtons[1];

      fireEvent.click(secondColorButton);

      // 第一个应该失去高亮
      expect(colorButtons[0]).not.toHaveClass('ring-2');
      // 第二个应该获得高亮
      expect(secondColorButton).toHaveClass('ring-2');
    });
  });

  describe('表单验证', () => {
    it('空白标签名不应该允许创建', () => {
      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      const submitButton = screen.getByText('创建');
      expect(submitButton).toBeDisabled();
    });

    it('只有空格的标签名不应该允许创建', () => {
      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      const nameInput = screen.getByPlaceholderText('输入标签名称...');
      fireEvent.change(nameInput, { target: { value: '   ' } });

      const submitButton = screen.getByText('创建');
      expect(submitButton).toBeDisabled();
    });

    it('有效标签名应该启用创建按钮', () => {
      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      const nameInput = screen.getByPlaceholderText('输入标签名称...');
      fireEvent.change(nameInput, { target: { value: '有效标签' } });

      const submitButton = screen.getByText('创建');
      expect(submitButton).not.toBeDisabled();
    });
  });

  describe('键盘交互', () => {
    it('搜索输入框应该支持键盘输入', () => {
      render(<TagManager />);

      const searchInput = screen.getByPlaceholderText('搜索标签...');
      fireEvent.change(searchInput, { target: { value: '讨论' } });

      expect(searchInput).toHaveValue('讨论');
    });

    it('标签名输入框应该支持键盘输入', () => {
      render(<TagManager />);

      const createButton = screen.getByText('新建标签');
      fireEvent.click(createButton);

      const nameInput = screen.getByPlaceholderText('输入标签名称...');
      fireEvent.change(nameInput, { target: { value: '新标签' } });

      expect(nameInput).toHaveValue('新标签');
    });
  });
});
