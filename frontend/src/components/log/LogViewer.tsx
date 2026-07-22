/**
 * 日志查看器组件
 */

import { useState, useEffect } from 'react';
import { RefreshCw, Download, Maximize2, Search, Info } from 'lucide-react';
import { cn } from '@/utils';
import { useLogStore } from '@/stores';
import type { Log, LogFilterDto } from '@/types/log.types';
import { LogFilter } from './LogFilter';
import { LogTimeline } from './LogTimeline';

interface LogViewerProps {
  caseId?: string;
  filter?: LogFilterDto;
  className?: string;
}

interface LogDetailModalProps {
  log: Log | null;
  isOpen: boolean;
  onClose: () => void;
}

// 日志详情弹窗
function LogDetailModal({ log, isOpen, onClose }: LogDetailModalProps) {
  if (!isOpen || !log) return null;

  const config: Record<
    string,
    { icon: string; color: string; bgColor: string; label: string }
  > = {
    create: { icon: '➕', color: 'text-green-600', bgColor: 'bg-green-100', label: '创建' },
    update: { icon: '✏️', color: 'text-blue-600', bgColor: 'bg-blue-100', label: '更新' },
    delete: { icon: '🗑️', color: 'text-red-600', bgColor: 'bg-red-100', label: '删除' },
    view: { icon: '👁️', color: 'text-gray-600', bgColor: 'bg-gray-100', label: '查看' },
    submit: { icon: '📤', color: 'text-purple-600', bgColor: 'bg-purple-100', label: '提交' },
    approve: { icon: '✅', color: 'text-green-600', bgColor: 'bg-green-100', label: '批准' },
    reject: { icon: '❌', color: 'text-red-600', bgColor: 'bg-red-100', label: '拒绝' },
    upload: { icon: '⬆️', color: 'text-blue-600', bgColor: 'bg-blue-100', label: '上传' },
    download: { icon: '⬇️', color: 'text-blue-600', bgColor: 'bg-blue-100', label: '下载' },
    login: { icon: '🔐', color: 'text-green-600', bgColor: 'bg-green-100', label: '登录' },
    logout: { icon: '🔓', color: 'text-gray-600', bgColor: 'bg-gray-100', label: '登出' },
  };

  const actionConfig = config[log.action] || config.view;
  const date = new Date(log.timestamp);

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center',
        'bg-black/50 backdrop-blur-sm'
      )}
      onClick={onClose}
    >
      <div
        className={cn(
          'bg-white rounded-lg shadow-xl w-full max-w-lg mx-4',
          'max-h-[80vh] overflow-auto'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">日志详情</h3>
          <button
            onClick={onClose}
            className={cn(
              'w-8 h-8 rounded-lg flex items-center justify-center',
              'hover:bg-gray-100 transition-colors'
            )}
          >
            ×
          </button>
        </div>

        {/* 内容 */}
        <div className="p-4 space-y-4">
          {/* 操作类型 */}
          <div className="flex items-center gap-3">
            <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', actionConfig.bgColor)}>
              <span className="text-lg">{actionConfig.icon}</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">{actionConfig.label}</p>
              <p className="text-sm text-gray-500">{log.user}</p>
            </div>
            <div className={cn('ml-auto', log.status === 'success' ? 'text-green-500' : 'text-red-500')}>
              {log.status === 'success' ? '成功' : '失败'}
            </div>
          </div>

          {/* 时间信息 */}
          <div className="bg-gray-50 rounded-lg p-3 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">时间戳</span>
              <span className="text-gray-900">{log.timestamp}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">创建时间</span>
              <span className="text-gray-900">{log.createdAt}</span>
            </div>
          </div>

          {/* 目标信息 */}
          {(log.targetType || log.targetId) && (
            <div className="bg-blue-50 rounded-lg p-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-blue-700">目标类型</span>
                <span className="text-blue-900 font-medium">
                  {log.targetType === 'case' && '病例'}
                  {log.targetType === 'asset' && '素材'}
                  {log.targetType === 'annotation' && '标注'}
                  {log.targetType === 'review' && '评审'}
                  {log.targetType === 'tag' && '标签'}
                  {log.targetType === 'user' && '用户'}
                </span>
              </div>
              {log.targetId && (
                <div className="flex justify-between text-sm">
                  <span className="text-blue-700">目标 ID</span>
                  <span className="text-blue-900 font-mono text-xs">{log.targetId}</span>
                </div>
              )}
            </div>
          )}

          {/* 详情 */}
          {log.details && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">操作详情</h4>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{log.details}</p>
              </div>
            </div>
          )}

          {/* 错误信息 */}
          {log.errorMessage && (
            <div>
              <h4 className="text-sm font-medium text-red-700 mb-2">错误信息</h4>
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-700">{log.errorMessage}</p>
              </div>
            </div>
          )}

          {/* 网络信息 */}
          {(log.ipAddress || log.userAgent) && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">网络信息</h4>
              <div className="bg-gray-50 rounded-lg p-3 space-y-1">
                {log.ipAddress && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">IP 地址</span>
                    <span className="text-gray-900 font-mono">{log.ipAddress}</span>
                  </div>
                )}
                {log.userAgent && (
                  <div className="pt-2">
                    <span className="text-gray-500 text-sm">User Agent:</span>
                    <p className="text-xs text-gray-600 mt-1 break-all">{log.userAgent}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ID 信息 */}
        <div className="px-4 pb-4">
          <p className="text-xs text-gray-400 font-mono">ID: {log.id}</p>
        </div>
      </div>
    </div>
  );
}

export const LogViewer = ({ caseId, filter: initialFilter, className }: LogViewerProps) => {
  const {
    logs,
    groupedLogs,
    loading,
    error,
    total,
    fetchLogs,
    fetchCaseLogs,
    exportLogs,
    refresh,
  } = useLogStore();

  const [filter, setFilter] = useState<LogFilterDto>(initialFilter || {});
  const [selectedLog, setSelectedLog] = useState<Log | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);

  // 初始化加载
  useEffect(() => {
    if (caseId) {
      fetchCaseLogs(caseId);
    } else {
      fetchLogs(filter);
    }
  }, [caseId]);

  // 自动刷新
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      refresh();
    }, 30000); // 每 30 秒刷新

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const handleFilterChange = (newFilter: LogFilterDto) => {
    setFilter(newFilter);
    fetchLogs(newFilter);
  };

  const handleClearFilters = () => {
    setFilter({});
    fetchLogs({});
  };

  const handleRefresh = () => {
    refresh();
  };

  const handleExport = async () => {
    try {
      const exportedLogs = await exportLogs(filter);

      // 创建 CSV 内容
      const headers = ['时间', '用户', '操作', '目标类型', '目标ID', '详情', '状态'];
      const rows = exportedLogs.map((log) => [
        log.timestamp,
        log.user,
        log.action,
        log.targetType || '',
        log.targetId || '',
        log.details || '',
        log.status,
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
      ].join('\n');

      // 下载文件
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `logs_${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
    } catch (error) {
      console.error('导出失败:', error);
    }
  };

  const handleLogClick = (log: Log) => {
    setSelectedLog(log);
    setIsModalOpen(true);
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* 头部工具栏 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-gray-900">操作日志</h2>
          <span className="text-sm text-gray-500">({total} 条)</span>
        </div>

        <div className="flex items-center gap-2">
          {/* 自动刷新开关 */}
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm',
              'transition-colors',
              autoRefresh
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            )}
            title={autoRefresh ? '自动刷新已开启' : '开启自动刷新'}
          >
            <RefreshCw className={cn('w-4 h-4', autoRefresh && 'animate-spin')} />
            <span className="hidden sm:inline">{autoRefresh ? '自动刷新' : '自动'}</span>
          </button>

          {/* 刷新按钮 */}
          <button
            onClick={handleRefresh}
            disabled={loading}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm',
              'bg-gray-100 text-gray-700 hover:bg-gray-200',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-colors'
            )}
          >
            <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
            <span className="hidden sm:inline">刷新</span>
          </button>

          {/* 导出按钮 */}
          <button
            onClick={handleExport}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm',
              'bg-blue-100 text-blue-700 hover:bg-blue-200',
              'transition-colors'
            )}
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">导出</span>
          </button>

          {/* 统计信息开关 */}
          <button
            onClick={() => setShowStats(!showStats)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm',
              'bg-gray-100 text-gray-700 hover:bg-gray-200',
              'transition-colors'
            )}
            title="显示统计信息"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 筛选器 */}
      {!caseId && (
        <LogFilter
          filter={filter}
          onChange={handleFilterChange}
          onClear={handleClearFilters}
        />
      )}

      {/* 统计信息 */}
      {showStats && (
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">今日统计</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-3">
              <p className="text-2xl font-semibold text-gray-900">{total}</p>
              <p className="text-xs text-gray-500">总记录</p>
            </div>
            <div className="bg-white rounded-lg p-3">
              <p className="text-2xl font-semibold text-green-600">
                {logs.filter((l) => l.status === 'success').length}
              </p>
              <p className="text-xs text-gray-500">成功</p>
            </div>
            <div className="bg-white rounded-lg p-3">
              <p className="text-2xl font-semibold text-red-600">
                {logs.filter((l) => l.status === 'failure').length}
              </p>
              <p className="text-xs text-gray-500">失败</p>
            </div>
            <div className="bg-white rounded-lg p-3">
              <p className="text-2xl font-semibold text-blue-600">
                {new Set(logs.map((l) => l.user)).size}
              </p>
              <p className="text-xs text-gray-500">活跃用户</p>
            </div>
          </div>
        </div>
      )}

      {/* 错误提示 */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* 加载状态 */}
      {loading && logs.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="w-8 h-8 text-gray-400 animate-spin" />
        </div>
      ) : (
        <>
          {/* 日志时间线 */}
          <LogTimeline
            groups={groupedLogs}
            onLogClick={handleLogClick}
          />

          {/* 加载更多 */}
          {logs.length > 0 && (
            <div className="flex justify-center pt-4">
              <button
                onClick={handleRefresh}
                disabled={loading}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm',
                  'bg-gray-100 text-gray-700 hover:bg-gray-200',
                  'disabled:opacity-50 disabled:cursor-not-allowed',
                  'transition-colors'
                )}
              >
                {loading ? '加载中...' : '加载更多'}
              </button>
            </div>
          )}
        </>
      )}

      {/* 日志详情弹窗 */}
      <LogDetailModal
        log={selectedLog}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default LogViewer;
