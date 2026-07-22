/**
 * 素材状态管理
 */

import { create } from 'zustand';
import type { Asset, AssetCategory } from '@/types/asset.types';
import { assetService } from '@/services';

interface AssetState {
  // 状态
  assets: Asset[];
  selectedAssets: Set<string>;
  loading: boolean;
  uploading: boolean;
  uploadProgress: number;
  error: string | null;

  // 操作
  fetchAssets: (caseId: string) => Promise<void>;
  uploadAsset: (
    caseId: string,
    file: File,
    category: AssetCategory
  ) => Promise<Asset>;
  deleteAsset: (assetId: string) => Promise<void>;
  toggleAssetSelection: (assetId: string) => void;
  selectAllAssets: () => void;
  clearSelection: () => void;
  clearError: () => void;
  reset: () => void;
}

export const useAssetStore = create<AssetState>((set, get) => ({
  // 初始状态
  assets: [],
  selectedAssets: new Set<string>(),
  loading: false,
  uploading: false,
  uploadProgress: 0,
  error: null,

  // 获取素材列表
  fetchAssets: async (caseId: string) => {
    set({ loading: true, error: null });
    try {
      const assets = await assetService.getAssets(caseId);
      set({ assets, loading: false });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '获取素材列表失败';
      set({ error: errorMessage, loading: false });
    }
  },

  // 上传素材
  uploadAsset: async (
    caseId: string,
    file: File,
    category: AssetCategory
  ) => {
    set({ uploading: true, uploadProgress: 0, error: null });
    try {
      const result = await assetService.uploadAsset(
        caseId,
        file,
        category,
        (progress) => {
          set({ uploadProgress: progress });
        }
      );

      // 重新获取素材列表
      await get().fetchAssets(caseId);

      set({ uploading: false, uploadProgress: 0 });
      return result as Asset;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '上传素材失败';
      set({ error: errorMessage, uploading: false, uploadProgress: 0 });
      throw error;
    }
  },

  // 删除素材
  deleteAsset: async (assetId: string) => {
    set({ loading: true, error: null });
    try {
      await assetService.deleteAsset(assetId);
      set((state) => ({
        assets: state.assets.filter((a) => a.id !== assetId),
        selectedAssets: new Set(
          [...state.selectedAssets].filter((id) => id !== assetId)
        ),
        loading: false,
      }));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '删除素材失败';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  // 切换素材选择状态
  toggleAssetSelection: (assetId: string) => {
    set((state) => {
      const newSelected = new Set(state.selectedAssets);
      if (newSelected.has(assetId)) {
        newSelected.delete(assetId);
      } else {
        newSelected.add(assetId);
      }
      return { selectedAssets: newSelected };
    });
  },

  // 全选素材
  selectAllAssets: () => {
    set((state) => ({
      selectedAssets: new Set(state.assets.map((a) => a.id)),
    }));
  },

  // 清除选择
  clearSelection: () => {
    set({ selectedAssets: new Set() });
  },

  // 清除错误
  clearError: () => {
    set({ error: null });
  },

  // 重置状态
  reset: () => {
    set({
      assets: [],
      selectedAssets: new Set(),
      loading: false,
      uploading: false,
      uploadProgress: 0,
      error: null,
    });
  },
}));
