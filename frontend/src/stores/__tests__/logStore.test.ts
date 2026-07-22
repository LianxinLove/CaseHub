/**
 * logStore 单元测试
 */

import { useLogStore } from '../logStore';
import type { Log, LogFilterDto } from '@/types/log.types';

// Mock logService
jest.mock('@/services', () => ({
  logService: {
    getLogs: jest.fn(),
    getLogStatistics: jest.fn(),
    getCaseLogs: jest.fn(),
    exportLogs: jest.fn(),
    createLog: jest.fn(),
  },
}));

// Mock imports
const mockLogService = require('@/services').logService;

describe('logStore', () => {
  const mockLogs: Log[] = [
    {
      id: 'log-1',
      timestamp: '2024-01-15T10:30:00Z',
      user: '张医生',
      action: 'create',
      targetType: 'case',
      targetId: 'case-123',
      details: '创建了新病例',
      status: 'success',
      createdAt: '2024-01-15T10:30:00Z',
    },
    {
      id: 'log-2',
      timestamp: '2024-01-15T09:15:00Z',
      user: '李医生',
      action: 'update',
      targetType: 'asset',
      targetId: 'asset-456',
      details: '更新了素材信息',
      status: 'success',
      createdAt: '2024-01-15T09:15:00Z',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset store state before each test
    useLogStore.getState().reset();
  });

  describe('初始状态', () => {
    it('应该有正确的初始状态', () => {
      const state = useLogStore.getState();

      expect(state.logs).toEqual([]);
      expect(state.groupedLogs).toEqual([]);
      expect(statistics).toBeNull();
      expect(loading).toBe(false);
      expect(error).toBeNull();
      expect(total).toBe(0);
      expect(currentPage).toBe(1);
      expect(pageSize).toBe(50);
      expect(hasMore).toBe(true);
    });
  });

  describe('fetchLogs', () => {
    it('应该成功获取日志列表', async () => {
      mockLogService.getLogs.mockResolvedValue({
        items: mockLogs,
        total: 2,
      });

      await useLogStore.getState().fetchLogs();

      const state = useLogStore.getState();
      expect(state.logs).toEqual(mockLogs);
      expect(state.total).toBe(2);
      expect(state.loading).toBe(false);
      expect(state.error).toBeNull();
    });

    it('应该处理错误状态', async () => {
      mockLogService.getLogs.mockRejectedValue(new Error('网络错误'));

      await useLogStore.getState().fetchLogs();

      const state = useLogStore.getState();
      expect(state.logs).toEqual([]);
      expect(state.error).toBe('网络错误');
      expect(state.loading).toBe(false);
    });

    it('应该使用筛选参数', async () => {
      mockLogService.getLogs.mockResolvedValue({
        items: mockLogs,
        total: 2,
      });

      const filter: LogFilterDto = {
        user: '张医生',
        action: 'create',
      };

      await useLogStore.getState().fetchLogs(filter);

      expect(mockLogService.getLogs).toHaveBeenCalledWith(expect.objectContaining(filter));
    });
  });

  describe('fetchCaseLogs', () => {
    it('应该成功获取病例日志', async () => {
      mockLogService.getCaseLogs.mockResolvedValue(mockLogs);

      await useLogStore.getState().fetchCaseLogs('case-123');

      const state = useLogStore.getState();
      expect(state.logs).toEqual(mockLogs);
      expect(state.total).toBe(2);
      expect(state.loading).toBe(false);
      expect(mockLogService.getCaseLogs).toHaveBeenCalledWith('case-123');
    });

    it('应该处理错误状态', async () => {
      mockLogService.getCaseLogs.mockRejectedValue(new Error('获取病例日志失败'));

      await useLogStore.getState().fetchCaseLogs('case-123');

      const state = useLogStore.getState();
      expect(state.error).toBe('获取病例日志失败');
    });
  });

  describe('fetchStatistics', () => {
    it('应该成功获取日志统计', async () => {
      const mockStats = {
        total: 100,
        byAction: { create: 50, update: 30, delete: 20 },
        byStatus: { success: 90, failure: 10 },
        byUser: { '张医生': 60, '李医生': 40 },
        recentActivity: mockLogs,
      };

      mockLogService.getLogStatistics.mockResolvedValue(mockStats);

      await useLogStore.getState().fetchStatistics();

      const state = useLogStore.getState();
      expect(state.statistics).toEqual(mockStats);
      expect(state.loading).toBe(false);
    });

    it('应该支持查询参数', async () => {
      const mockStats = {
        total: 100,
        byAction: {},
        byStatus: {},
        byUser: {},
        recentActivity: [],
      };

      mockLogService.getLogStatistics.mockResolvedValue(mockStats);

      await useLogStore.getState().fetchStatistics({
        caseId: 'case-123',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      });

      expect(mockLogService.getLogStatistics).toHaveBeenCalledWith(
        expect.objectContaining({
          caseId: 'case-123',
          startDate: '2024-01-01',
          endDate: '2024-01-31',
        })
      );
    });
  });

  describe('exportLogs', () => {
    it('应该成功导出日志', async () => {
      mockLogService.exportLogs.mockResolvedValue(mockLogs);

      const result = await useLogStore.getState().exportLogs();

      expect(result).toEqual(mockLogs);
      expect(mockLogService.exportLogs).toHaveBeenCalled();
      expect(useLogStore.getState().loading).toBe(false);
    });

    it('应该处理导出错误', async () => {
      mockLogService.exportLogs.mockRejectedValue(new Error('导出失败'));

      await expect(useLogStore.getState().exportLogs()).rejects.toThrow('导出失败');
      expect(useLogStore.getState().error).toBe('导出失败');
    });
  });

  describe('groupLogsByDate', () => {
    it('应该正确按日期分组日志', () => {
      const logs: Log[] = [
        { ...mockLogs[0], timestamp: '2024-01-15T10:00:00Z' },
        { ...mockLogs[1], timestamp: '2024-01-15T09:00:00Z' },
        { ...mockLogs[0], id: 'log-3', timestamp: '2024-01-14T10:00:00Z' },
      ];

      const groups = useLogStore.getState().groupLogsByDate(logs);

      expect(groups).toHaveLength(2);
      expect(groups[0].date).toBe('2024-01-15');
      expect(groups[0].logs).toHaveLength(2);
      expect(groups[1].date).toBe('2024-01-14');
      expect(groups[1].logs).toHaveLength(1);
    });

    it('应该按时间倒序排列日志', () => {
      const logs: Log[] = [
        { ...mockLogs[0], timestamp: '2024-01-15T09:00:00Z' },
        { ...mockLogs[1], timestamp: '2024-01-15T10:00:00Z' },
      ];

      const groups = useLogStore.getState().groupLogsByDate(logs);

      expect(groups[0].logs[0].timestamp).toBe('2024-01-15T10:00:00Z');
      expect(groups[0].logs[1].timestamp).toBe('2024-01-15T09:00:00Z');
    });

    it('应该按日期倒序排列分组', () => {
      const logs: Log[] = [
        { ...mockLogs[0], timestamp: '2024-01-14T10:00:00Z' },
        { ...mockLogs[1], timestamp: '2024-01-15T10:00:00Z' },
      ];

      const groups = useLogStore.getState().groupLogsByDate(logs);

      expect(groups[0].date).toBe('2024-01-15');
      expect(groups[1].date).toBe('2024-01-14');
    });
  });

  describe('refresh', () => {
    it('应该刷新当前日志列表', async () => {
      mockLogService.getLogs
        .mockResolvedValueOnce({ items: mockLogs, total: 2 })
        .mockResolvedValueOnce({ items: [mockLogs[0]], total: 1 });

      await useLogStore.getState().fetchLogs();
      expect(useLogStore.getState().logs).toHaveLength(2);

      await useLogStore.getState().refresh();
      expect(useLogStore.getState().logs).toHaveLength(1);
    });
  });

  describe('enableRealTime', () => {
    it('应该更新实时更新状态', () => {
      useLogStore.getState().enableRealTime(true);
      expect(useLogStore.getState().realTimeEnabled).toBe(true);

      useLogStore.getState().enableRealTime(false);
      expect(useLogStore.getState().realTimeEnabled).toBe(false);
    });
  });

  describe('clearError', () => {
    it('应该清除错误状态', async () => {
      mockLogService.getLogs.mockRejectedValue(new Error('测试错误'));
      await useLogStore.getState().fetchLogs();

      expect(useLogStore.getState().error).toBe('测试错误');

      useLogStore.getState().clearError();
      expect(useLogStore.getState().error).toBeNull();
    });
  });

  describe('reset', () => {
    it('应该重置所有状态', async () => {
      mockLogService.getLogs.mockResolvedValue({ items: mockLogs, total: 2 });
      await useLogStore.getState().fetchLogs();

      expect(useLogStore.getState().logs).toHaveLength(2);

      useLogStore.getState().reset();

      expect(useLogStore.getState().logs).toEqual([]);
      expect(useLogStore.getState().groupedLogs).toEqual([]);
      expect(useLogStore.getState().statistics).toBeNull();
      expect(useLogStore.getState().error).toBeNull();
      expect(useLogStore.getState().total).toBe(0);
      expect(useLogStore.getState().currentPage).toBe(1);
      expect(useLogStore.getState().hasMore).toBe(true);
      expect(useLogStore.getState().realTimeEnabled).toBe(false);
    });
  });
});
