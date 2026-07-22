/**
 * 评审服务
 */

import apiClient from './apiClient';
import type { ApiResponse } from '@/types/api.types';
import type { Review, ReviewCreateDto, ReviewUpdateDto } from '@/types/review.types';

export const reviewService = {
  /**
   * 获取评审结论
   */
  async getReview(caseId: string) {
    const response = await apiClient.get<ApiResponse<Review>>(`/cases/${caseId}/review`);
    return response.data.data;
  },

  /**
   * 提交评审结论
   */
  async createReview(data: ReviewCreateDto) {
    const response = await apiClient.post<ApiResponse<Review>>(
      `/cases/${data.caseId}/review`,
      data
    );
    return response.data.data;
  },

  /**
   * 更新评审结论
   */
  async updateReview(caseId: string, data: ReviewUpdateDto) {
    const response = await apiClient.put<ApiResponse<Review>>(
      `/cases/${caseId}/review`,
      data
    );
    return response.data.data;
  },
};
