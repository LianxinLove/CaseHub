/**
 * 素材服务
 */

import apiClient from './apiClient';
import type {
  ApiResponse,
} from '@/types/api.types';
import type {
  Asset,
  AssetUploadResponse,
} from '@/types/asset.types';

export const assetService = {
  /**
   * 获取病例素材列表
   */
  async getAssets(caseId: string) {
    const response = await apiClient.get<ApiResponse<Asset[]>>(`/cases/${caseId}/assets`);
    return response.data.data;
  },

  /**
   * 获取素材详情
   */
  async getAssetById(id: string) {
    const response = await apiClient.get<ApiResponse<Asset>>(`/assets/${id}`);
    return response.data.data;
  },

  /**
   * 上传素材
   */
  async uploadAsset(
    caseId: string,
    file: File,
    category: Asset['category'],
    onProgress?: (progress: number) => void
  ) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);

    const response = await apiClient.post<ApiResponse<AssetUploadResponse>>(
      `/cases/${caseId}/assets`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress(percentCompleted);
          }
        },
      }
    );
    return response.data.data;
  },

  /**
   * 删除素材
   */
  async deleteAsset(id: string) {
    const response = await apiClient.delete<ApiResponse<{ success: boolean }>>(`/assets/${id}`);
    return response.data.data;
  },

  /**
   * 获取素材文件 URL
   */
  getAssetUrl(filePath: string): string {
    // 如果是完整 URL，直接返回
    if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
      return filePath;
    }
    // 否则拼接 API 基础 URL
    const baseUrl = import.meta.env.VITE_API_BASE_URL || '/api/v1';
    return `${baseUrl.replace('/api/v1', '')}${filePath}`;
  },
};
