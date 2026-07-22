/**
 * 标签服务
 * 处理标签相关的 API 调用
 */

import { apiClient } from './apiClient';
import type {
  Tag,
  CaseTag,
  CreateTagDto,
  UpdateTagDto,
  TagFilterDto,
} from '@/types/tag.types';

/**
 * 获取标签列表
 */
export async function getTags(filter?: TagFilterDto): Promise<Tag[]> {
  const response = await apiClient.get<Tag[]>('/tags', { params: filter });
  return response.data;
}

/**
 * 获取标签详情
 */
export async function getTagById(id: string): Promise<Tag> {
  const response = await apiClient.get<Tag>(`/tags/${id}`);
  return response.data;
}

/**
 * 创建标签
 */
export async function createTag(data: CreateTagDto): Promise<Tag> {
  const response = await apiClient.post<Tag>('/tags', data);
  return response.data;
}

/**
 * 更新标签
 */
export async function updateTag(id: string, data: UpdateTagDto): Promise<Tag> {
  const response = await apiClient.put<Tag>(`/tags/${id}`, data);
  return response.data;
}

/**
 * 删除标签
 */
export async function deleteTag(id: string): Promise<void> {
  await apiClient.delete(`/tags/${id}`);
}

/**
 * 获取病例的标签
 */
export async function getCaseTags(caseId: string): Promise<Tag[]> {
  const response = await apiClient.get<Tag[]>(`/cases/${caseId}/tags`);
  return response.data;
}

/**
 * 添加标签到病例
 */
export async function addTagToCase(caseId: string, tagId: string): Promise<CaseTag> {
  const response = await apiClient.post<CaseTag>(`/cases/${caseId}/tags/${tagId}`);
  return response.data;
}

/**
 * 从病例移除标签
 */
export async function removeTagFromCase(caseId: string, tagId: string): Promise<void> {
  await apiClient.delete(`/cases/${caseId}/tags/${tagId}`);
}

/**
 * 获取预定义标签列表
 */
export async function getPredefinedTags(): Promise<Tag[]> {
  const response = await apiClient.get<Tag[]>('/tags/predefined');
  return response.data;
}

/**
 * 批量创建预定义标签
 */
export async function initializePredefinedTags(): Promise<Tag[]> {
  const response = await apiClient.post<Tag[]>('/tags/initialize');
  return response.data;
}

// 导出服务对象
export const tagService = {
  getTags,
  getTagById,
  createTag,
  updateTag,
  deleteTag,
  getCaseTags,
  addTagToCase,
  removeTagFromCase,
  getPredefinedTags,
  initializePredefinedTags,
};
