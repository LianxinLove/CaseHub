/**
 * 评审相关类型定义
 */

export type ReviewConclusion = 'approved' | 'needs_revision' | 'rejected' | 'refer_to_specialist';

export interface Review {
  id: string;
  caseId: string;
  conclusion: ReviewConclusion;
  findings?: string; // Markdown
  recommendations?: string; // Markdown
  reviewer: string;
  reviewerRole?: string;
  followUpRequired: boolean;
  followUpDate?: string;
  submittedAt: string;
  updatedAt: string;
}

export interface ReviewCreateDto {
  caseId: string;
  conclusion: ReviewConclusion;
  findings?: string;
  recommendations?: string;
  followUpRequired?: boolean;
  followUpDate?: string;
}

export interface ReviewUpdateDto {
  conclusion?: ReviewConclusion;
  findings?: string;
  recommendations?: string;
  followUpRequired?: boolean;
  followUpDate?: string;
}

// 评审结论配置
export const ReviewConclusionConfig: Record<ReviewConclusion, { label: string; color: string }> = {
  approved: { label: '通过', color: 'success' },
  needs_revision: { label: '需补充', color: 'warning' },
  rejected: { label: '不通过', color: 'error' },
  refer_to_specialist: { label: '建议会诊', color: 'processing' },
};
