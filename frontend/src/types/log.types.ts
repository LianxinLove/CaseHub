/**
 * 操作日志相关类型定义
 */

/**
 * 日志操作类型
 */
export type LogAction =
  | 'create'
  | 'update'
  | 'delete'
  | 'view'
  | 'submit'
  | 'approve'
  | 'reject'
  | 'upload'
  | 'download'
  | 'login'
  | 'logout';

/**
 * 日志目标类型
 */
export type LogTargetType =
  | 'case'
  | 'asset'
  | 'annotation'
  | 'review'
  | 'tag'
  | 'user';

/**
 * 日志状态
 */
export type LogStatus = 'success' | 'failure';

/**
 * 日志接口
 */
export interface Log {
  id: string;
  timestamp: string; // ISO 8601 格式
  user: string;
  action: LogAction;
  targetType?: LogTargetType;
  targetId?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
  status: LogStatus;
  errorMessage?: string;
  createdAt: string;
}

/**
 * 日志筛选条件
 */
export interface LogFilterDto {
  user?: string;
  action?: LogAction;
  targetType?: LogTargetType;
  targetId?: string;
  status?: LogStatus;
  startDate?: string;
  endDate?: string;
  caseId?: string;
}

/**
 * 日志统计
 */
export interface LogStatistics {
  total: number;
  byAction: Record<LogAction, number>;
  byStatus: Record<LogStatus, number>;
  byUser: Record<string, number>;
  recentActivity: Log[];
}

/**
 * 日志分组（按日期）
 */
export interface LogGroup {
  date: string; // YYYY-MM-DD 格式
  logs: Log[];
}
