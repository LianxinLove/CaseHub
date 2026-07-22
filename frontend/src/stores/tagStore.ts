/**
 * 标签状态管理
 */

import { create } from 'zustand';
import type {
  Tag,
  TagWithRelation,
  CaseTag,
  CreateTagDto,
  UpdateTagDto,
  TagFilterDto,
} from '@/types/tag.types';
import { tagService } from '@/services';

interface TagState {
  // 状态
  tags: TagWithRelation[];
  caseTags: CaseTag[];
  loading: boolean;
  error: string | null;

  // 操作
  fetchTags: (filter?: TagFilterDto) => Promise<void>;
  fetchTagsByCase: (caseId: string) => Promise<void>;
  createTag: (data: CreateTagDto) => Promise<Tag>;
  updateTag: (id: string, data: UpdateTagDto) => Promise<void>;
  deleteTag: (id: string) => Promise<void>;
  addTagToCase: (caseId: string, tagId: string) => Promise<void>;
  removeTagFromCase: (caseId: string, tagId: string) => Promise<void>;
  initializePredefinedTags: () => Promise<void>;
  clearError: () => void;
}

export const useTagStore = create<TagState>((set, get) => ({
  // 初始状态
  tags: [],
  caseTags: [],
  loading: false,
  error: null,

  // 获取标签列表
  fetchTags: async (filter?: TagFilterDto) => {
    set({ loading: true, error: null });
    try {
      const response = await tagService.getTags(filter);
      const tagsWithRelation = response.map((tag) => ({
        ...tag,
        related: false,
        relationCount: 0,
      }));
      set({ tags: tagsWithRelation, loading: false });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '获取标签列表失败';
      set({ error: errorMessage, loading: false });
      // 如果后端不可用，使用预定义标签
      const { initializePredefinedTags } = get();
      await initializePredefinedTags();
    }
  },

  // 获取病例的标签
  fetchTagsByCase: async (caseId: string) => {
    set({ loading: true, error: null });
    try {
      const response = await tagService.getCaseTags(caseId);
      const caseTags: CaseTag[] = response.map((tag) => ({
        caseId,
        tagId: tag.id,
        createdAt: tag.createdAt,
      }));
      set({ caseTags, loading: false });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '获取病例标签失败';
      set({ error: errorMessage, loading: false });
      set({ caseTags: [], loading: false });
    }
  },

  // 创建标签
  createTag: async (data: CreateTagDto) => {
    set({ loading: true, error: null });
    try {
      const newTag = await tagService.createTag(data);
      const tagWithRelation: TagWithRelation = {
        ...newTag,
        related: false,
        relationCount: 0,
      };
      set((state) => ({
        tags: [...state.tags, tagWithRelation],
        loading: false,
      }));
      return tagWithRelation;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '创建标签失败';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  // 更新标签
  updateTag: async (id: string, data: UpdateTagDto) => {
    set({ loading: true, error: null });
    try {
      const updatedTag = await tagService.updateTag(id, data);
      set((state) => ({
        tags: state.tags.map((tag) =>
          tag.id === id ? { ...tag, ...updatedTag, related: tag.related, relationCount: tag.relationCount } : tag
        ),
        loading: false,
      }));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '更新标签失败';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  // 删除标签
  deleteTag: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await tagService.deleteTag(id);
      set((state) => ({
        tags: state.tags.filter((tag) => tag.id !== id),
        caseTags: state.caseTags.filter((ct) => ct.tagId !== id),
        loading: false,
      }));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '删除标签失败';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  // 添加标签到病例
  addTagToCase: async (caseId: string, tagId: string) => {
    set({ loading: true, error: null });
    try {
      await tagService.addTagToCase(caseId, tagId);
      const newCaseTag: CaseTag = {
        caseId,
        tagId,
        createdAt: new Date().toISOString(),
      };
      set((state) => ({
        caseTags: [...state.caseTags, newCaseTag],
        tags: state.tags.map((tag) =>
          tag.id === tagId
            ? { ...tag, related: true, relationCount: (tag.relationCount || 0) + 1 }
            : tag
        ),
        loading: false,
      }));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '添加标签失败';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  // 从病例移除标签
  removeTagFromCase: async (caseId: string, tagId: string) => {
    set({ loading: true, error: null });
    try {
      await tagService.removeTagFromCase(caseId, tagId);
      set((state) => {
        const remainingCaseTags = state.caseTags.filter(
          (ct) => !(ct.caseId === caseId && ct.tagId === tagId)
        );
        const stillRelated = remainingCaseTags.some((ct) => ct.tagId === tagId);
        return {
          caseTags: remainingCaseTags,
          tags: state.tags.map((tag) =>
            tag.id === tagId
              ? {
                  ...tag,
                  related: stillRelated,
                  relationCount: Math.max(0, (tag.relationCount || 1) - 1),
                }
              : tag
          ),
          loading: false,
        };
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '移除标签失败';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  // 初始化预定义标签
  initializePredefinedTags: async () => {
    try {
      const { PREDEFINED_TAGS } = await import('@/types/tag.types');
      const predefinedTags: TagWithRelation[] = PREDEFINED_TAGS.map((config, index) => ({
        id: `predefined_${index}`,
        name: config.name,
        color: config.color,
        category: 'predefined' as const,
        createdAt: new Date().toISOString(),
        related: false,
        relationCount: 0,
      }));
      set({ tags: predefinedTags });
    } catch (error) {
      console.error('初始化预定义标签失败:', error);
    }
  },

  // 清除错误
  clearError: () => {
    set({ error: null });
  },
}));
