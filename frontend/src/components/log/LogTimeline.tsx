/**
 * 日志时间线组件
 */

import { Clock, CheckCircle, XCircle, ChevronDown, ChevronRight } from 'lucide-react';
import { cn, getFriendlyDateLabel } from '@/utils';
import type { Log, LogGroup } from '@/types/log.types';

interface LogTimelineProps {
  groups: LogGroup[];
  expanded?: boolean;
  onToggleExpand?: () => void;
  className?: string;
  onLogClick?: (log: Log) => void;
}

interface LogItemProps {
  log: Log;
  onClick?: () => void;
}

// 操作类型图标和颜色配置
const ACTION_CONFIG: Record<
  string,
  { icon: string; color: string; bgColor: string; label: string }
> = {
  create: {
    icon: '➕',
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    label: '创建',
  },
  update: {
    icon: '✏️',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    label: '更新',
  },
  delete: {
    icon: '🗑️',
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    label: '删除',
  },
  view: {
    icon: '👁️',
    color: 'text-gray-600',
    bgColor: 'bg-gray-100',
    label: '查看',
  },
  submit: {
    icon: '📤',
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    label: '提交',
  },
  approve: {
    icon: '✅',
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    label: '批准',
  },
  reject: {
    icon: '❌',
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    label: '拒绝',
  },
  upload: {
    icon: '⬆️',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    label: '上传',
  },
  download: {
    icon: '⬇️',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    label: '下载',
  },
  login: {
    icon: '🔐',
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    label: '登录',
  },
  logout: {
    icon: '🔓',
    color: 'text-gray-600',
    bgColor: 'bg-gray-100',
    label: '登出',
  },
};

// 单个日志项
function LogItem({ log, onClick }: LogItemProps) {
  const config = ACTION_CONFIG[log.action] || ACTION_CONFIG.view;
  const isFailure = log.status === 'failure';
  const time = new Date(log.timestamp);
  const timeStr = time.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div
      onClick={onClick}
      className={cn(
        'group relative pl-6 pb-4 last:pb-0',
        'cursor-pointer hover:bg-gray-50 rounded-lg -mx-2 px-2 py-1',
        'transition-colors'
      )}
    >
      {/* 时间线 */}
      <div className="absolute left-0 top-0 bottom-4 w-px bg-gray-200 last:bottom-2" />
      <div
        className={cn(
          'absolute left-0 top-1.5 w-3 h-3 rounded-full border-2 border-white',
          config.bgColor.replace('bg-', 'bg-').replace('100', '500'),
          'z-10'
        )}
      >
        <div className={cn('absolute inset-0.5 rounded-full', config.bgColor)} />
      </div>

      {/* 内容 */}
      <div className="flex items-start gap-3">
        {/* 图标 */}
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', config.bgColor)}>
          <span className="text-sm">{config.icon}</span>
        </div>

        {/* 详情 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm text-gray-900">{log.user}</span>
            <span className={cn('text-xs px-1.5 py-0.5 rounded', config.bgColor, config.color)}>
              {config.label}
            </span>
            {log.targetType && (
              <span className="text-xs text-gray-500">
                {log.targetType === 'case' && '病例'}
                {log.targetType === 'asset' && '素材'}
                {log.targetType === 'annotation' && '标注'}
                {log.targetType === 'review' && '评审'}
                {log.targetType === 'tag' && '标签'}
                {log.targetType === 'user' && '用户'}
                {log.targetId && `#${log.targetId.slice(0, 8)}`}
              </span>
            )}
            <span className="text-xs text-gray-400">{timeStr}</span>
          </div>

          {log.details && (
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">{log.details}</p>
          )}

          {isFailure && log.errorMessage && (
            <div className="mt-2 p-2 rounded-md bg-red-50 border border-red-200">
              <p className="text-xs text-red-600">{log.errorMessage}</p>
            </div>
          )}

          {/* IP 地址 */}
          {log.ipAddress && (
            <div className="flex items-center gap-1 mt-1">
              <span className="text-xs text-gray-400">IP: {log.ipAddress}</span>
            </div>
          )}
        </div>

        {/* 状态图标 */}
        {isFailure && (
          <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
        )}
        {!isFailure && (
          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
        )}
      </div>
    </div>
  );
}

export const LogTimeline = ({
  groups,
  expanded = true,
  onToggleExpand,
  className,
  onLogClick,
}: LogTimelineProps) => {
  if (groups.length === 0) {
    return (
      <div className={cn('flex flex-col items-center justify-center py-12', className)}>
        <Clock className="w-12 h-12 text-gray-300 mb-3" />
        <p className="text-sm text-gray-500">暂无日志记录</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      {groups.map((group) => (
        <div key={group.date} className="space-y-3">
          {/* 日期分组标题 */}
          <div
            className={cn(
              'flex items-center gap-2 cursor-pointer select-none',
              'group hover:bg-gray-50 rounded-lg px-2 py-1 -mx-2',
              'transition-colors'
            )}
            onClick={onToggleExpand}
          >
            {onToggleExpand && (
              expanded ? (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-400" />
              )
            )}
            <div className={cn('h-px bg-gray-200 flex-1', onToggleExpand && 'flex-none')} />
            <h3 className={cn('text-sm font-medium text-gray-700 whitespace-nowrap')}>
              {getFriendlyDateLabel(group.date)}
            </h3>
            <span className="text-xs text-gray-400">({group.logs.length})</span>
            <div className={cn('h-px bg-gray-200 flex-1', onToggleExpand && 'flex-none')} />
          </div>

          {/* 该日期的日志列表 */}
          {expanded && (
            <div className="space-y-1">
              {group.logs.map((log) => (
                <LogItem key={log.id} log={log} onClick={() => onLogClick?.(log)} />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// 默认导出
export default LogTimeline;
