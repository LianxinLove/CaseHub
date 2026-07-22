/**
 * 日志导出组件
 * 支持多种格式导出和自定义导出选项
 */

import { useState } from 'react';
import { Download, FileText, FileSpreadsheet, Code, Check } from 'lucide-react';
import { cn } from '@/utils';
import type { Log, LogFilterDto } from '@/types/log.types';

type ExportFormat = 'csv' | 'json' | 'txt' | 'excel';

interface ExportOptions {
  includeHeaders: boolean;
  includeDetails: boolean;
  includeNetworkInfo: boolean;
  dateFormat: 'iso' | 'locale' | 'timestamp';
}

interface LogExportProps {
  logs: Log[];
  filter?: LogFilterDto;
  onExport?: (format: ExportFormat, options: ExportOptions) => void;
  className?: string;
}

// 格式配置
const FORMAT_CONFIG: Record<
  ExportFormat,
  { icon: typeof FileText; label: string; description: string; mimeType: string }
> = {
  csv: {
    icon: FileSpreadsheet,
    label: 'CSV',
    description: '电子表格格式',
    mimeType: 'text/csv',
  },
  json: {
    icon: Code,
    label: 'JSON',
    description: '结构化数据格式',
    mimeType: 'application/json',
  },
  txt: {
    icon: FileText,
    label: 'TXT',
    description: '纯文本格式',
    mimeType: 'text/plain',
  },
  excel: {
    icon: FileSpreadsheet,
    label: 'Excel',
    description: 'Excel 表格',
    mimeType: 'application/vnd.ms-excel',
  },
};

export const LogExport = ({ logs, filter, onExport, className }: LogExportProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');
  const [options, setOptions] = useState<ExportOptions>({
    includeHeaders: true,
    includeDetails: true,
    includeNetworkInfo: false,
    dateFormat: 'iso',
  });
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  // 格式化日期
  const formatDate = (dateString: string, format: ExportOptions['dateFormat']): string => {
    const date = new Date(dateString);

    switch (format) {
      case 'iso':
        return date.toISOString();
      case 'locale':
        return date.toLocaleString('zh-CN');
      case 'timestamp':
        return String(date.getTime());
      default:
        return dateString;
    }
  };

  // 获取操作类型中文标签
  const getActionLabel = (action: string): string => {
    const labels: Record<string, string> = {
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
    return labels[action] || action;
  };

  // 获取目标类型中文标签
  const getTargetTypeLabel = (targetType?: string): string => {
    if (!targetType) return '';
    const labels: Record<string, string> = {
      case: '病例',
      asset: '素材',
      annotation: '标注',
      review: '评审',
      tag: '标签',
      user: '用户',
    };
    return labels[targetType] || targetType;
  };

  // 导出为 CSV
  const exportCSV = (): string => {
    const headers = ['时间', '用户', '操作', '目标类型', '目标ID'];

    if (options.includeDetails) {
      headers.push('详情');
    }

    if (options.includeNetworkInfo) {
      headers.push('IP地址', 'User Agent');
    }

    headers.push('状态');

    const rows = logs.map((log) => {
      const row = [
        formatDate(log.timestamp, options.dateFormat),
        log.user,
        getActionLabel(log.action),
        getTargetTypeLabel(log.targetType),
        log.targetId || '',
      ];

      if (options.includeDetails) {
        row.push(log.details || '');
      }

      if (options.includeNetworkInfo) {
        row.push(log.ipAddress || '', log.userAgent || '');
      }

      row.push(log.status === 'success' ? '成功' : '失败');

      return row;
    });

    return [
      options.includeHeaders ? headers.join(',') : '',
      ...rows.map((row) => row.map((cell) => `"${(cell || '').replace(/"/g, '""')}"`).join(',')),
    ].filter(Boolean).join('\n');
  };

  // 导出为 JSON
  const exportJSON = (): string => {
    const data = logs.map((log) => {
      const base = {
        timestamp: formatDate(log.timestamp, options.dateFormat),
        user: log.user,
        action: getActionLabel(log.action),
        status: log.status === 'success' ? '成功' : '失败',
      };

      if (log.targetType) {
        (base as any).targetType = getTargetTypeLabel(log.targetType);
      }
      if (log.targetId) {
        (base as any).targetId = log.targetId;
      }
      if (options.includeDetails && log.details) {
        (base as any).details = log.details;
      }
      if (options.includeNetworkInfo) {
        if (log.ipAddress) {
          (base as any).ipAddress = log.ipAddress;
        }
        if (log.userAgent) {
          (base as any).userAgent = log.userAgent;
        }
      }

      return base;
    });

    return JSON.stringify(data, null, 2);
  };

  // 导出为 TXT
  const exportTXT = (): string => {
    const lines: string[] = [];

    if (options.includeHeaders) {
      lines.push('=== 操作日志导出 ===');
      lines.push(`导出时间: ${new Date().toLocaleString('zh-CN')}`);
      lines.push(`记录数量: ${logs.length}`);
      if (filter) {
        lines.push('筛选条件:', JSON.stringify(filter, null, 2));
      }
      lines.push('');
    }

    logs.forEach((log, index) => {
      lines.push(`[${index + 1}] ${formatDate(log.timestamp, options.dateFormat)}`);
      lines.push(`    用户: ${log.user}`);
      lines.push(`    操作: ${getActionLabel(log.action)}`);

      if (log.targetType) {
        lines.push(`    目标: ${getTargetTypeLabel(log.targetType)}${log.targetId ? ` (${log.targetId})` : ''}`);
      }

      if (options.includeDetails && log.details) {
        lines.push(`    详情: ${log.details}`);
      }

      if (options.includeNetworkInfo) {
        if (log.ipAddress) {
          lines.push(`    IP: ${log.ipAddress}`);
        }
      }

      lines.push(`    状态: ${log.status === 'success' ? '成功' : '失败'}`);
      lines.push('');
    });

    return lines.join('\n');
  };

  // 导出为 Excel (简化版 CSV)
  const exportExcel = (): string => {
    // Excel 实际上是 CSV 格式，但添加 BOM 以支持中文
    return '﻿' + exportCSV();
  };

  // 执行导出
  const handleExport = async () => {
    setIsExporting(true);

    try {
      let content: string;
      let filename: string;

      switch (selectedFormat) {
        case 'csv':
          content = exportCSV();
          filename = `logs_${new Date().toISOString().slice(0, 10)}.csv`;
          break;
        case 'json':
          content = exportJSON();
          filename = `logs_${new Date().toISOString().slice(0, 10)}.json`;
          break;
        case 'txt':
          content = exportTXT();
          filename = `logs_${new Date().toISOString().slice(0, 10)}.txt`;
          break;
        case 'excel':
          content = exportExcel();
          filename = `logs_${new Date().toISOString().slice(0, 10)}.csv`;
          break;
        default:
          content = exportCSV();
          filename = `logs_${new Date().toISOString().slice(0, 10)}.csv`;
      }

      // 创建下载链接
      const blob = new Blob([content], {
        type: FORMAT_CONFIG[selectedFormat].mimeType,
      });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      link.click();

      // 回调
      onExport?.(selectedFormat, options);

      // 显示成功状态
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 2000);
    } catch (error) {
      console.error('导出失败:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className={cn('relative', className)}>
      {/* 导出按钮 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={logs.length === 0}
        className={cn(
          'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium',
          'transition-colors',
          logs.length === 0
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        )}
      >
        {exportSuccess ? (
          <>
            <Check className="w-4 h-4" />
            已导出
          </>
        ) : (
          <>
            <Download className="w-4 h-4" />
            导出
          </>
        )}
        <span className="text-xs opacity-70">({logs.length})</span>
      </button>

      {/* 导出面板 */}
      {isOpen && (
        <>
          {/* 遮罩 */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />

          {/* 面板内容 */}
          <div
            className={cn(
              'absolute right-0 top-full mt-2 z-20',
              'w-80 bg-white rounded-lg shadow-xl border',
              'p-4 space-y-4'
            )}
          >
            {/* 格式选择 */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">导出格式</h4>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(FORMAT_CONFIG).map(([format, config]) => {
                  const Icon = config.icon;
                  return (
                    <button
                      key={format}
                      onClick={() => setSelectedFormat(format as ExportFormat)}
                      className={cn(
                        'flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 transition-all',
                        selectedFormat === format
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      <Icon className={cn(
                        'w-5 h-5',
                        selectedFormat === format ? 'text-blue-600' : 'text-gray-400'
                      )} />
                      <span className="text-xs font-medium">{config.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 导出选项 */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">导出选项</h4>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.includeHeaders}
                    onChange={(e) =>
                      setOptions({ ...options, includeHeaders: e.target.checked })
                    }
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600">包含表头信息</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.includeDetails}
                    onChange={(e) =>
                      setOptions({ ...options, includeDetails: e.target.checked })
                    }
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600">包含详细信息</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.includeNetworkInfo}
                    onChange={(e) =>
                      setOptions({ ...options, includeNetworkInfo: e.target.checked })
                    }
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600">包含网络信息</span>
                </label>
              </div>
            </div>

            {/* 日期格式 */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">日期格式</h4>
              <select
                value={options.dateFormat}
                onChange={(e) =>
                  setOptions({ ...options, dateFormat: e.target.value as any })
                }
                className="w-full h-9 px-3 rounded-lg border border-gray-300 text-sm"
              >
                <option value="iso">ISO 8601 (2024-01-01T00:00:00Z)</option>
                <option value="locale">本地格式 (2024/1/1 00:00:00)</option>
                <option value="timestamp">时间戳 (1704067200000)</option>
              </select>
            </div>

            {/* 导出按钮 */}
            <button
              onClick={handleExport}
              disabled={isExporting || logs.length === 0}
              className={cn(
                'w-full flex items-center justify-center gap-2',
                'px-4 py-2 rounded-lg text-sm font-medium',
                'bg-blue-600 text-white hover:bg-blue-700',
                'disabled:bg-gray-300 disabled:cursor-not-allowed',
                'transition-colors'
              )}
            >
              {isExporting ? (
                <>
                  <span className="animate-spin">⏳</span>
                  导出中...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  导出 {logs.length} 条记录
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default LogExport;
