/**
 * 标注服务
 */

import apiClient from './apiClient';
import type { ApiResponse } from '@/types/api.types';
import type {
  Annotation,
  AnnotationCreateDto,
  AnnotationUpdateDto,
} from '@/types/annotation.types';

export const annotationService = {
  /**
   * 获取素材标注列表
   */
  async getAnnotations(assetId: string) {
    const response = await apiClient.get<ApiResponse<Annotation[]>>(
      `/assets/${assetId}/annotations`
    );
    return response.data.data;
  },

  /**
   * 获取病例所有标注
   */
  async getCaseAnnotations(caseId: string) {
    const response = await apiClient.get<ApiResponse<Annotation[]>>(
      `/cases/${caseId}/annotations`
    );
    return response.data.data;
  },

  /**
   * 创建标注
   */
  async createAnnotation(data: AnnotationCreateDto) {
    const response = await apiClient.post<ApiResponse<Annotation>>(
      `/assets/${data.assetId}/annotations`,
      data
    );
    return response.data.data;
  },

  /**
   * 更新标注
   */
  async updateAnnotation(id: string, data: AnnotationUpdateDto) {
    const response = await apiClient.put<ApiResponse<Annotation>>(
      `/annotations/${id}`,
      data
    );
    return response.data.data;
  },

  /**
   * 删除标注
   */
  async deleteAnnotation(id: string) {
    const response = await apiClient.delete<ApiResponse<{ success: boolean }>>(
      `/annotations/${id}`
    );
    return response.data.data;
  },
};
