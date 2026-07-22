/**
 * 标注相关类型定义
 */

export type AnnotationType = 'marker' | 'measurement' | 'region' | 'note';

export interface Position3D {
  x: number;
  y: number;
  z: number;
}

export interface Position2D {
  x: number;
  y: number;
  width?: number;
  height?: number;
}

export interface MeasurementData {
  start: Position3D;
  end: Position3D;
  value?: number; // 测量值
  unit?: string; // 单位
}

export interface RegionData {
  points: Position3D[];
}

export interface Annotation {
  id: string;
  assetId: string;
  caseId: string;
  type: AnnotationType;
  position: string; // JSON 字符串
  content?: string;
  color?: string;
  metadata?: string;
  author: string;
  isResolved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AnnotationCreateDto {
  assetId: string;
  caseId: string;
  type: AnnotationType;
  position: string | Position3D | Position2D | MeasurementData | RegionData;
  content?: string;
  color?: string;
  metadata?: string;
}

export interface AnnotationUpdateDto {
  content?: string;
  color?: string;
  isResolved?: boolean;
}

// 标注类型配置
export const AnnotationTypeConfig: Record<AnnotationType, { label: string; icon: string; defaultColor: string }> =
  {
    marker: { label: '标记点', icon: 'map-pin', defaultColor: '#ef4444' },
    measurement: { label: '测量', icon: 'ruler', defaultColor: '#3b82f6' },
    region: { label: '区域', icon: 'square', defaultColor: '#10b981' },
    note: { label: '备注', icon: 'message-square', defaultColor: '#f59e0b' },
  };
