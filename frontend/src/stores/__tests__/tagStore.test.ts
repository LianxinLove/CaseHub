/**
 * TagStore 单元测试
 */

import { renderHook, act } from '@testing-library/react';
import { useTagStore } from '../tagStore';
import { tagService } from '@/services';
import type { Tag, CreateTagDto, UpdateTagDto } from '@/types/tag.types';

// Mock tagService
jest.mock('@/services', () => ({
  tagService: {
    getTags: jest.fn(),
    getCaseTags: jest.fn(),
    createTag: jest.fn(),
    updateTag: jest.fn(),
    deleteTag: jest.fn(),
    addTagToCase: jest.fn(),
    removeTagFromCase: jest.fn(),
  },
}));

describe('TagStore', () => {
  beforeEach(() => {
    // 重置 store 状态
    useTagStore.setState({
      tags: [],
      caseTags: [],
      loading: false,
      error: null,
    });
    // 清除所有 mocks
    jest.clearAllMocks();
  });

  describe('初始状态', () => {
    it('应该有正确的初始状态', () => {
      const { result } = renderHook(() => useTagStore());

      expect(result.current.tags).toEqual([]);
      expect(result.current.caseTags).toEqual([]);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe(null);
    });
  });

  describe('fetchTags', () => {
    it('应该成功获取标签列表', async () => {
      const mockTags: Tag[] = [
        {
          id: 'tag-1',
          name: '标签1',
          color: '#ef4444',
          category: 'custom',
          createdAt: '2024-01-15T10:00:00Z',
        },
        {
          id: 'tag-2',
          name: '标签2',
          color: '#22c55e',
          category: 'predefined',
          createdAt: '2024-01-15T10:00:00Z',
        },
      ];

      (tagService.getTags as jest.Mock).mockResolvedValue(mockTags);

      const { result } = renderHook(() => useTagStore());

      await act(async () => {
        await result.current.fetchTags();
      });

      expect(result.current.loading).toBe(false);
      expect(result.current.tags).toHaveLength(2);
      expect(result.current.tags[0]).toMatchObject({
        ...mockTags[0],
        related: false,
        relationCount: 0,
      });
      expect(tagService.getTags).toHaveBeenCalled();
    });

    it('应该处理获取标签失败的情况', async () => {
      const mockError = new Error('获取标签失败');
      (tagService.getTags as jest.Mock).mockRejectedValue(mockError);

      const { result } = renderHook(() => useTagStore());

      await act(async () => {
        await result.current.fetchTags();
      });

      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe('获取标签失败');
    });

    it('API 失败时应该使用预定义标签作为后备', async () => {
      const mockError = new Error('API Error');
      (tagService.getTags as jest.Mock).mockRejectedValue(mockError);

      const { result } = renderHook(() => useTagStore());

      await act(async () => {
        await result.current.fetchTags();
      });

      // 应该初始化预定义标签
      expect(result.current.tags.length).toBeGreaterThan(0);
      expect(result.current.error).toBeNull();
    });
  });

  describe('createTag', () => {
    it('应该成功创建标签', async () => {
      const newTagData: CreateTagDto = {
        name: '新标签',
        color: '#3b82f6',
        category: 'custom',
      };

      const createdTag: Tag = {
        id: 'tag-new',
        ...newTagData,
        createdAt: '2024-01-15T10:00:00Z',
      };

      (tagService.createTag as jest.Mock).mockResolvedValue(createdTag);

      const { result } = renderHook(() => useTagStore());

      let returnedTag;
      await act(async () => {
        returnedTag = await result.current.createTag(newTagData);
      });

      expect(result.current.loading).toBe(false);
      expect(result.current.tags).toHaveLength(1);
      expect(result.current.tags[0]).toMatchObject({
        ...createdTag,
        related: false,
        relationCount: 0,
      });
      expect(tagService.createTag).toHaveBeenCalledWith(newTagData);
    });

    it('应该处理创建标签失败的情况', async () => {
      const newTagData: CreateTagDto = {
        name: '新标签',
        color: '#3b82f6',
        category: 'custom',
      };

      const mockError = new Error('创建失败');
      (tagService.createTag as jest.Mock).mockRejectedValue(mockError);

      const { result } = renderHook(() => useTagStore());

      await expect(
        act(async () => {
          await result.current.createTag(newTagData);
        })
      ).rejects.toThrow('创建失败');

      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe('创建失败');
    });
  });

  describe('updateTag', () => {
    it('应该成功更新标签', async () => {
      const existingTag: Tag = {
        id: 'tag-1',
        name: '旧名称',
        color: '#ef4444',
        category: 'custom',
        createdAt: '2024-01-15T10:00:00Z',
      };

      const updateData: UpdateTagDto = {
        name: '新名称',
      };

      const updatedTag: Tag = {
        ...existingTag,
        name: '新名称',
      };

      // 初始化 store
      useTagStore.setState({
        tags: [{ ...existingTag, related: false, relationCount: 0 }],
        caseTags: [],
        loading: false,
        error: null,
      });

      (tagService.updateTag as jest.Mock).mockResolvedValue(updatedTag);

      const { result } = renderHook(() => useTagStore());

      await act(async () => {
        await result.current.updateTag('tag-1', updateData);
      });

      expect(result.current.tags[0].name).toBe('新名称');
      expect(tagService.updateTag).toHaveBeenCalledWith('tag-1', updateData);
    });
  });

  describe('deleteTag', () => {
    it('应该成功删除标签', async () => {
      const existingTag: Tag = {
        id: 'tag-1',
        name: '要删除的标签',
        color: '#ef4444',
        category: 'custom',
        createdAt: '2024-01-15T10:00:00Z',
      };

      useTagStore.setState({
        tags: [{ ...existingTag, related: false, relationCount: 0 }],
        caseTags: [],
        loading: false,
        error: null,
      });

      (tagService.deleteTag as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useTagStore());

      await act(async () => {
        await result.current.deleteTag('tag-1');
      });

      expect(result.current.tags).toHaveLength(0);
      expect(tagService.deleteTag).toHaveBeenCalledWith('tag-1');
    });
  });

  describe('addTagToCase', () => {
    it('应该成功添加标签到病例', async () => {
      const tag: Tag = {
        id: 'tag-1',
        name: '标签1',
        color: '#ef4444',
        category: 'custom',
        createdAt: '2024-01-15T10:00:00Z',
      };

      useTagStore.setState({
        tags: [{ ...tag, related: false, relationCount: 0 }],
        caseTags: [],
        loading: false,
        error: null,
      });

      (tagService.addTagToCase as jest.Mock).mockResolvedValue({
        caseId: 'case-1',
        tagId: 'tag-1',
        createdAt: '2024-01-15T10:00:00Z',
      });

      const { result } = renderHook(() => useTagStore());

      await act(async () => {
        await result.current.addTagToCase('case-1', 'tag-1');
      });

      expect(result.current.tags[0].related).toBe(true);
      expect(result.current.tags[0].relationCount).toBe(1);
      expect(result.current.caseTags).toHaveLength(1);
      expect(tagService.addTagToCase).toHaveBeenCalledWith('case-1', 'tag-1');
    });
  });

  describe('removeTagFromCase', () => {
    it('应该成功从病例移除标签', async () => {
      const tag: Tag = {
        id: 'tag-1',
        name: '标签1',
        color: '#ef4444',
        category: 'custom',
        createdAt: '2024-01-15T10:00:00Z',
      };

      useTagStore.setState({
        tags: [{ ...tag, related: true, relationCount: 1 }],
        caseTags: [
          {
            caseId: 'case-1',
            tagId: 'tag-1',
            createdAt: '2024-01-15T10:00:00Z',
          },
        ],
        loading: false,
        error: null,
      });

      (tagService.removeTagFromCase as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useTagStore());

      await act(async () => {
        await result.current.removeTagFromCase('case-1', 'tag-1');
      });

      expect(result.current.tags[0].related).toBe(false);
      expect(result.current.tags[0].relationCount).toBe(0);
      expect(result.current.caseTags).toHaveLength(0);
      expect(tagService.removeTagFromCase).toHaveBeenCalledWith('case-1', 'tag-1');
    });
  });

  describe('initializePredefinedTags', () => {
    it('应该初始化预定义标签', async () => {
      const { result } = renderHook(() => useTagStore());

      await act(async () => {
        await result.current.initializePredefinedTags();
      });

      expect(result.current.tags.length).toBeGreaterThan(0);
      expect(result.current.tags[0].category).toBe('predefined');
    });
  });

  describe('clearError', () => {
    it('应该清除错误状态', () => {
      useTagStore.setState({ error: 'Some error' });

      const { result } = renderHook(() => useTagStore());

      act(() => {
        result.current.clearError();
      });

      expect(result.current.error).toBe(null);
    });
  });

  describe('loading 状态', () => {
    it('在操作过程中应该设置 loading 为 true', async () => {
      (tagService.getTags as jest.Mock).mockImplementation(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve([]), 100);
          })
      );

      const { result } = renderHook(() => useTagStore());

      act(() => {
        result.current.fetchTags();
      });

      // 立即检查 loading 状态
      expect(result.current.loading).toBe(true);
    });
  });
});
