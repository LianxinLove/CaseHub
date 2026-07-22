/**
 * 病例相关类型定义
 */

// 状态枚举 - 与后端保持一致
export type CaseStatus = 'draft' | 'in_progress' | 'under_review' | 'completed' | 'archived';

// 优先级枚举 - 与后端保持一致
export type CasePriority = 'urgent' | 'high' | 'medium' | 'low';

export type ReviewType = 'image_review' | 'preoperative' | 'postoperative';

export interface Case {
  id: string;
  patientName: string;
  patientAge?: number;
  reviewType: ReviewType;
  status: CaseStatus;
  priority: CasePriority;
  diagnosis?: string;
  description?: string;
  createdBy: string;
  assignedTo?: string;
  reviewDate?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface CaseCreateDto {
  patientName: string;
  patientAge?: number;
  reviewType: ReviewType;
  priority?: CasePriority;
  diagnosis?: string;
  description?: string;
  assignedTo?: string;
  reviewDate?: string;
}

export interface CaseUpdateDto {
  patientName?: string;
  patientAge?: number;
  status?: CaseStatus;
  priority?: CasePriority;
  diagnosis?: string;
  description?: string;
  assignedTo?: string;
  reviewDate?: string;
}

export interface CaseFilterDto {
  status?: CaseStatus;
  priority?: CasePriority;
  reviewType?: ReviewType;
  search?: string;
  page?: number;
  limit?: number;
}

// 状态标签配置
export const CaseStatusConfig: Record<CaseStatus, { label: string; color: string }> = {
  draft: { label: '草稿', color: 'default' },
  in_progress: { label: '评审中', color: 'processing' },
  under_review: { label: '审核中', color: 'warning' },
  completed: { label: '已完成', color: 'success' },
  archived: { label: '已归档', color: 'default' },
};

// 优先级配置
export const CasePriorityConfig: Record<CasePriority, { label: string; color: string }> = {
  urgent: { label: '紧急', color: 'error' },
  high: { label: '高', color: 'warning' },
  medium: { label: '常规', color: 'default' },
  low: { label: '低', color: 'default' },
};

// 评审类型配置
export const ReviewTypeConfig: Record<ReviewType, { label: string }> = {
  image_review: { label: '影像评审' },
  preoperative: { label: '术前规划' },
  postoperative: { label: '术后评估' },
};
