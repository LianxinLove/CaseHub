/**
 * 标签相关类型定义
 */

/**
 * 标签分类
 */
export type TagCategory = 'predefined' | 'custom' | 'ai_suggested';

/**
 * 标签接口
 */
export interface Tag {
  id: string;
  name: string;
  color: string;
  category: TagCategory;
  createdAt: string;
}

/**
 * 病例-标签关联接口
 */
export interface CaseTag {
  caseId: string;
  tagId: string;
  createdAt: string;
}

/**
 * 扩展的标签（包含关联信息）
 */
export interface TagWithRelation extends Tag {
  related?: boolean; // 是否与当前病例关联
  relationCount?: number; // 关联的病例数量
}

/**
 * 创建标签 DTO
 */
export interface CreateTagDto {
  name: string;
  color: string;
  category?: TagCategory;
}

/**
 * 更新标签 DTO
 */
export interface UpdateTagDto {
  name?: string;
  color?: string;
}

/**
 * 标签筛选条件
 */
export interface TagFilterDto {
  category?: TagCategory;
  search?: string;
}

/**
 * 预定义标签配置
 */
export interface PredefinedTagConfig {
  name: string;
  color: string;
  description?: string;
}

/**
 * 预定义标签列表
 */
export const PREDEFINED_TAGS: PredefinedTagConfig[] = [
  { name: '待讨论', color: '#f59e0b', description: '需要进一步讨论的病例' },
  { name: '重点关注', color: '#ef4444', description: '需要重点关注的病例' },
  { name: '正常', color: '#22c55e', description: '检查结果正常' },
  { name: '异常', color: '#ef4444', description: '检查结果异常' },
  { name: '建议手术', color: '#8b5cf6', description: '建议进行手术治疗' },
  { name: '需补充检查', color: '#f59e0b', description: '需要补充检查' },
  { name: '已安排', color: '#3b82f6', description: '已安排后续事宜' },
  { name: '紧急', color: '#dc2626', description: '紧急处理' },
];

/**
 * 可选标签颜色
 */
export const TAG_COLORS: string[] = [
  '#ef4444', // red-500
  '#f59e0b', // amber-500
  '#22c55e', // green-500
  '#3b82f6', // blue-500
  '#8b5cf6', // violet-500
  '#ec4899', // pink-500
  '#06b6d4', // cyan-500
  '#84cc16', // lime-500
  '#6366f1', // indigo-500
  '#14b8a6', // teal-500
];
