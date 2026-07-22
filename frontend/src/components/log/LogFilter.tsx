/**
 * 日志筛选器组件
 */

import { Search, Filter, X, Calendar } from 'lucide-react';
import { cn } from '@/utils';
import type { LogFilterDto, LogAction, LogTargetType, LogStatus } from '@/types/log.types';

interface LogFilterProps {
  filter: LogFilterDto;
  onChange: (filter: LogFilterDto) => void;
  onClear: () => void;
  className?: string;
}

const ACTION_LABELS: Record<LogAction, string> = {
  create: '创建',
  update: '更新',
  delete: '删除',
  view: '查看',
  submit: '提交',
  approve: '批准',
  reject: '拒绝',
  upload: '上传',
  download: '下载',
  login: '登录',
  logout: '登出',
};

const TARGET_TYPE_LABELS: Record<LogTargetType, string> = {
  case: '病例',
  asset: '素材',
  annotation: '标注',
  review: '评审',
  tag: '标签',
  user: '用户',
};

const STATUS_LABELS: Record<LogStatus, string> = {
  success: '成功',
  failure: '失败',
};

export const LogFilter = ({ filter, onChange, onClear, className }: LogFilterProps) => {
  const updateFilter = (updates: Partial<LogFilterDto>) => {
    onChange({ ...filter, ...updates });
  };

  const hasActiveFilters =
    filter.user ||
    filter.action ||
    filter.targetType ||
    filter.status ||
    filter.startDate ||
    filter.endDate;

  const clearFilters = () => {
    onClear();
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* 搜索框 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="搜索用户名或详情..."
          value={filter.user || ''}
          onChange={(e) => updateFilter({ user: e.target.value || undefined })}
          className={cn(
            'w-full h-10 pl-10 pr-4 rounded-lg border border-gray-300',
            'text-sm placeholder:text-gray-400',
            'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
            'transition-colors'
          )}
        />
      </div>

      {/* 筛选选项 */}
      <div className="flex flex-wrap gap-2">
        {/* 操作类型筛选 */}
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          <select
            value={filter.action || ''}
            onChange={(e) =>
              updateFilter({ action: (e.target.value || undefined) as LogAction })
            }
            className={cn(
              'h-9 pl-9 pr-8 rounded-lg border border-gray-300 bg-white text-sm appearance-none',
              'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
              'transition-colors'
            )}
          >
            <option value="">全部操作</option>
            {Object.entries(ACTION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* 目标类型筛选 */}
        <select
          value={filter.targetType || ''}
          onChange={(e) =>
            updateFilter({ targetType: (e.target.value || undefined) as LogTargetType })
          }
          className={cn(
            'h-9 px-3 rounded-lg border border-gray-300 bg-white text-sm',
            'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
            'transition-colors'
          )}
        >
          <option value="">全部目标</option>
          {Object.entries(TARGET_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        {/* 状态筛选 */}
        <select
          value={filter.status || ''}
          onChange={(e) =>
            updateFilter({ status: (e.target.value || undefined) as LogStatus })
          }
          className={cn(
            'h-9 px-3 rounded-lg border border-gray-300 bg-white text-sm',
            'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
            'transition-colors'
          )}
        >
          <option value="">全部状态</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        {/* 开始日期 */}
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-gray-400" />
          <input
            type="date"
            value={filter.startDate || ''}
            onChange={(e) => updateFilter({ startDate: e.target.value || undefined })}
            className={cn(
              'h-9 px-3 rounded-lg border border-gray-300 text-sm',
              'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
              'transition-colors'
            )}
          />
        </div>

        {/* 结束日期 */}
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-gray-400" />
          <input
            type="date"
            value={filter.endDate || ''}
            onChange={(e) => updateFilter({ endDate: e.target.value || undefined })}
            className={cn(
              'h-9 px-3 rounded-lg border border-gray-300 text-sm',
              'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
              'transition-colors'
            )}
          />
        </div>

        {/* 清除筛选按钮 */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className={cn(
              'h-9 px-3 rounded-lg text-sm font-medium flex items-center gap-1',
              'text-gray-600 hover:text-gray-900',
              'hover:bg-gray-100',
              'transition-colors'
            )}
          >
            <X className="h-4 w-4" />
            清除筛选
          </button>
        )}
      </div>

      {/* 活跃筛选标签 */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {filter.user && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-100 text-blue-700 text-xs">
              用户: {filter.user}
              <button
                onClick={() => updateFilter({ user: undefined })}
                className="hover:text-blue-900"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filter.action && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-100 text-blue-700 text-xs">
              操作: {ACTION_LABELS[filter.action]}
              <button
                onClick={() => updateFilter({ action: undefined })}
                className="hover:text-blue-900"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filter.targetType && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-100 text-blue-700 text-xs">
              目标: {TARGET_TYPE_LABELS[filter.targetType]}
              <button
                onClick={() => updateFilter({ targetType: undefined })}
                className="hover:text-blue-900"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filter.status && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-100 text-blue-700 text-xs">
              状态: {STATUS_LABELS[filter.status]}
              <button
                onClick={() => updateFilter({ status: undefined })}
                className="hover:text-blue-900"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filter.startDate && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-100 text-blue-700 text-xs">
              从: {filter.startDate}
              <button
                onClick={() => updateFilter({ startDate: undefined })}
                className="hover:text-blue-900"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filter.endDate && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-100 text-blue-700 text-xs">
              至: {filter.endDate}
              <button
                onClick={() => updateFilter({ endDate: undefined })}
                className="hover:text-blue-900"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};
