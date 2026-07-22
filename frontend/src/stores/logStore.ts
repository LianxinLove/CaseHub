/**
 * 日志状态管理
 */

import { create } from 'zustand';
import type {
  Log,
  LogFilterDto,
  LogStatistics,
  LogGroup,
} from '@/types/log.types';
import { logService } from '@/services';

interface LogState {
  // 状态
  logs: Log[];
  groupedLogs: LogGroup[];
  statistics: LogStatistics | null;
  loading: boolean;
  error: string | null;
  total: number;
  currentPage: number;
  pageSize: number;
  hasMore: boolean;
  realTimeEnabled: boolean;

  // 操作
  fetchLogs: (filter?: LogFilterDto, page?: number) => Promise<void>;
  fetchCaseLogs: (caseId: string) => Promise<void>;
  fetchStatistics: (query?: { caseId?: string; startDate?: string; endDate?: string }) => Promise<void>;
  loadMore: () => Promise<void>;
  exportLogs: (filter?: LogFilterDto) => Promise<Log[]>;
  refresh: () => Promise<void>;
  groupLogsByDate: (logs: Log[]) => LogGroup[];
  enableRealTime: (enabled: boolean) => void;
  clearError: () => void;
  reset: () => void;
}

const DEFAULT_PAGE_SIZE = 50;

export const useLogStore = create<LogState>((set, get) => ({
  // 初始状态
  logs: [],
  groupedLogs: [],
  statistics: null,
  loading: false,
  error: null,
  total: 0,
  currentPage: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  hasMore: true,
  realTimeEnabled: false,

  // 获取日志列表（分页）
  fetchLogs: async (filter?: LogFilterDto, page: number = 1) => {
    set({ loading: true, error: null });
    try {
      const response = await logService.getLogs({
        ...filter,
        // 简单分页实现，后端需要支持 skip/limit 参数
      });

      const logs = response.items;
      const groupedLogs = get().groupLogsByDate(logs);

      set({
        logs,
        groupedLogs,
        total: response.total,
        currentPage: page,
        hasMore: logs.length >= get().pageSize,
        loading: false,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '获取日志列表失败';
      set({ error: errorMessage, loading: false, logs: [], groupedLogs: [] });
    }
  },

  // 获取病例的日志
  fetchCaseLogs: async (caseId: string) => {
    set({ loading: true, error: null });
    try {
      const logs = await logService.getCaseLogs(caseId);
      const groupedLogs = get().groupLogsByDate(logs);

      set({
        logs,
        groupedLogs,
        total: logs.length,
        hasMore: false,
        loading: false,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '获取病例日志失败';
      set({ error: errorMessage, loading: false, logs: [], groupedLogs: [] });
    }
  },

  // 获取日志统计
  fetchStatistics: async (query?: { caseId?: string; startDate?: string; endDate?: string }) => {
    set({ loading: true, error: null });
    try {
      const statistics = await logService.getLogStatistics(query);
      set({ statistics, loading: false });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '获取日志统计失败';
      set({ error: errorMessage, loading: false, statistics: null });
    }
  },

  // 加载更多日志
  loadMore: async () => {
    const { currentPage, hasMore, loading } = get();
    if (!hasMore || loading) return;

    const nextPage = currentPage + 1;
    set({ loading: true });

    try {
      // 这里假设后端支持分页，需要根据实际 API 调整
      // const response = await logService.getLogs({ skip: nextPage * get().pageSize });
      // const newLogs = response.items;

      // 临时实现：追加空数组表示需要更多日志
      set((state) => ({
        currentPage: nextPage,
        loading: false,
      }));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '加载更多日志失败';
      set({ error: errorMessage, loading: false });
    }
  },

  // 导出日志
  exportLogs: async (filter?: LogFilterDto) => {
    set({ loading: true, error: null });
    try {
      const logs = await logService.exportLogs(filter);
      set({ loading: false });
      return logs;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '导出日志失败';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  // 刷新当前日志列表
  refresh: async () => {
    const { currentPage, logs } = get();
    // 保持当前过滤条件，重新获取第一页
    await get().fetchLogs(undefined, 1);
  },

  // 按日期分组日志
  groupLogsByDate: (logs: Log[]): LogGroup[] => {
    const groups: Record<string, Log[]> = {};

    logs.forEach((log) => {
      const date = new Date(log.timestamp);
      const dateKey = formatDateKey(date);

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(log);
    });

    // 转换为数组并按日期倒序排列
    return Object.entries(groups)
      .map(([date, logs]) => ({
        date,
        logs: logs.sort((a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        ),
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  // 启用/禁用实时更新
  enableRealTime: (enabled: boolean) => {
    set({ realTimeEnabled: enabled });

    // 如果启用实时更新，可以设置定时刷新
    // 这里简化处理，实际项目可能需要 WebSocket
    if (enabled) {
      const interval = setInterval(() => {
        get().refresh();
      }, 30000); // 每 30 秒刷新一次

      // 保存 interval ID 以便后续清除（需要在 state 中添加）
      return () => clearInterval(interval);
    }
  },

  // 清除错误
  clearError: () => {
    set({ error: null });
  },

  // 重置状态
  reset: () => {
    set({
      logs: [],
      groupedLogs: [],
      statistics: null,
      loading: false,
      error: null,
      total: 0,
      currentPage: 1,
      hasMore: true,
      realTimeEnabled: false,
    });
  },
}));

/**
 * 格式化日期为 YYYY-MM-DD 格式
 */
function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 判断是否为今天
 */
export function isToday(dateString: string): boolean {
  const today = new Date();
  const date = new Date(dateString);
  return (
    today.getFullYear() === date.getFullYear() &&
    today.getMonth() === date.getMonth() &&
    today.getDate() === date.getDate()
  );
}

/**
 * 判断是否为昨天
 */
export function isYesterday(dateString: string): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const date = new Date(dateString);
  return (
    yesterday.getFullYear() === date.getFullYear() &&
    yesterday.getMonth() === date.getMonth() &&
    yesterday.getDate() === date.getDate()
  );
}

/**
 * 获取友好的日期显示文本
 */
export function getFriendlyDateLabel(dateString: string): string {
  if (isToday(dateString)) {
    return '今天';
  }
  if (isYesterday(dateString)) {
    return '昨天';
  }

  const date = new Date(dateString);
  const now = new Date();
  const daysDiff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

  if (daysDiff < 7) {
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return weekdays[date.getDay()];
  }

  return dateString;
}
