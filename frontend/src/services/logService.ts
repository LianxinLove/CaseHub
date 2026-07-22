/**
 * 操作日志服务
 * 处理日志相关的 API 调用
 */

import { apiClient } from './apiClient';
import type {
  Log,
  LogFilterDto,
  LogStatistics,
} from '@/types/log.types';

/**
 * 获取日志列表
 */
export async function getLogs(filter?: LogFilterDto): Promise<{
  items: Log[];
  total: number;
}> {
  const response = await apiClient.get<{ items: Log[]; total: number }>('/logs', {
    params: filter,
  });
  return response.data;
}

/**
 * 获取日志统计
 */
export async function getLogStatistics(
  query?: { caseId?: string; startDate?: string; endDate?: string }
): Promise<LogStatistics> {
  const response = await apiClient.get<LogStatistics>('/logs/statistics', {
    params: query,
  });
  return response.data;
}

/**
 * 获取病例的日志
 */
export async function getCaseLogs(caseId: string): Promise<Log[]> {
  const response = await apiClient.get<Log[]>(`/logs/cases/${caseId}`);
  return response.data;
}

/**
 * 导出日志
 */
export async function exportLogs(filter?: LogFilterDto): Promise<Log[]> {
  const response = await apiClient.get<Log[]>('/logs/export', {
    params: filter,
  });
  return response.data;
}

/**
 * 创建日志记录
 */
export async function createLog(data: {
  user: string;
  action: string;
  targetType?: string;
  targetId?: string;
  details?: string;
  status?: string;
}): Promise<Log> {
  const response = await apiClient.post<Log>('/logs', data);
  return response.data;
}

/**
 * 清理旧日志
 */
export async function cleanupLogs(olderThanDays?: number): Promise<number> {
  const response = await apiClient.post<number>('/logs/cleanup', null, {
    params: { olderThanDays },
  });
  return response.data;
}

// 导出服务对象
export const logService = {
  getLogs,
  getLogStatistics,
  getCaseLogs,
  exportLogs,
  createLog,
  cleanupLogs,
};
