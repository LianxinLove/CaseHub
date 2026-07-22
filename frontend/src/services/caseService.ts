/**
 * 病例服务
 */

import apiClient from './apiClient';
import type {
  ApiResponse,
  PaginatedResponse,
} from '@/types/api.types';
import type {
  Case,
  CaseCreateDto,
  CaseUpdateDto,
  CaseFilterDto,
} from '@/types/case.types';

export const caseService = {
  /**
   * 获取病例列表
   */
  async getCases(filter?: CaseFilterDto) {
    const params = {
      status: filter?.status,
      priority: filter?.priority,
      reviewType: filter?.reviewType,
      search: filter?.search,
      page: filter?.page || 1,
      limit: filter?.limit || 20,
    };

    const response = await apiClient.get<PaginatedResponse<Case>>('/cases', { params });
    return response.data;
  },

  /**
   * 获取病例详情
   */
  async getCaseById(id: string) {
    const response = await apiClient.get<ApiResponse<Case>>(`/cases/${id}`);
    return response.data.data;
  },

  /**
   * 创建病例
   */
  async createCase(data: CaseCreateDto) {
    const response = await apiClient.post<ApiResponse<Case>>('/cases', data);
    return response.data.data;
  },

  /**
   * 更新病例
   */
  async updateCase(id: string, data: CaseUpdateDto) {
    const response = await apiClient.put<ApiResponse<Case>>(`/cases/${id}`, data);
    return response.data.data;
  },

  /**
   * 删除病例
   */
  async deleteCase(id: string) {
    const response = await apiClient.delete<ApiResponse<{ success: boolean }>>(`/cases/${id}`);
    return response.data.data;
  },

  /**
   * 更新病例状态
   */
  async updateCaseStatus(id: string, status: Case['status']) {
    return this.updateCase(id, { status });
  },
};
