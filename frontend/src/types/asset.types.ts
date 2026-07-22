/**
 * 素材相关类型定义
 */

export type AssetCategory = 'image' | 'model' | 'document';
export type AssetFormat = 'jpg' | 'jpeg' | 'png' | 'stl' | 'obj' | 'glb' | 'gltf' | 'pdf';
export type AssetStatus = 'active' | 'deleted' | 'processing';

export interface ImageMetadata {
  width: number;
  height: number;
  modality?: string; // CT, MRI, X-Ray
  sliceLocation?: string;
  seriesNumber?: string;
}

export interface ModelMetadata {
  vertices: number;
  faces: number;
  volume?: string;
  anatomicalStructure?: string;
}

export interface Asset {
  id: string;
  caseId: string;
  category: AssetCategory;
  name: string;
  format: AssetFormat;
  filePath: string;
  fileSize: number;
  thumbnailPath?: string;
  metadata?: string;
  modelMetadata?: string;
  sortOrder: number;
  status: AssetStatus;
  createdAt: string;
  updatedAt: string;
  uploadedBy: string;
}

export interface AssetCreateDto {
  caseId: string;
  category: AssetCategory;
  name: string;
  format: AssetFormat;
  filePath: string;
  fileSize: number;
  thumbnailPath?: string;
  metadata?: string;
  sortOrder?: number;
}

export interface AssetUploadResponse {
  assetId: string;
  url: string;
  thumbnailUrl?: string;
}

// 素材分类配置
export const AssetCategoryConfig: Record<AssetCategory, { label: string; icon: string }> = {
  image: { label: '影像', icon: 'image' },
  model: { label: '3D模型', icon: 'box' },
  document: { label: '文档', icon: 'file-text' },
};

// 支持的格式列表
export const SupportedFormats: Record<AssetCategory, AssetFormat[]> = {
  image: ['jpg', 'jpeg', 'png'],
  model: ['stl', 'obj', 'glb', 'gltf'],
  document: ['pdf'],
};
