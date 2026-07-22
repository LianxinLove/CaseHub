/**
 * 病例卡片组件
 */

// import { useState } from 'react'; // Unused: temporarily commented
import { Calendar, Clock, User } from 'lucide-react';
import { cn, formatDate, getRelativeTime } from '@/utils';
import type { Case } from '@/types';
import { CaseStatusConfig, CasePriorityConfig } from '@/types';

interface CaseCardProps {
  caseData: Case;
  onClick?: () => void;
  className?: string;
}

export const CaseCard = ({ caseData, onClick, className }: CaseCardProps) => {
  const statusConfig = CaseStatusConfig[caseData.status];
  const priorityConfig = CasePriorityConfig[caseData.priority];

  return (
    <div
      onClick={onClick}
      className={cn(
        'group relative rounded-lg border border-gray-200 bg-white p-4',
        'transition-all duration-200',
        'hover:border-blue-300 hover:shadow-md',
        'cursor-pointer',
        className
      )}
    >
      {/* 优先级指示条 */}
      <div
        className={cn(
          'absolute left-0 top-4 bottom-4 w-1 rounded-r-full',
          caseData.priority === 'urgent' && 'bg-red-500',
          caseData.priority === 'high' && 'bg-orange-500',
          caseData.priority === 'medium' && 'bg-blue-500',
          caseData.priority === 'low' && 'bg-gray-400'
        )}
      />

      <div className="ml-3 flex items-start justify-between gap-4">
        {/* 左侧信息 */}
        <div className="flex-1 min-w-0">
          {/* 病例编号和状态 */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono text-gray-500">
              {caseData.id}
            </span>
            <span
              className={cn(
                'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                caseData.status === 'draft' && 'bg-gray-50 text-gray-700',
                caseData.status === 'in_progress' && 'bg-blue-50 text-blue-700',
                caseData.status === 'under_review' && 'bg-yellow-50 text-yellow-700',
                caseData.status === 'completed' && 'bg-green-50 text-green-700',
                caseData.status === 'archived' && 'bg-gray-50 text-gray-500'
              )}
            >
              {statusConfig.label}
            </span>
          </div>

          {/* 患者信息 */}
          <h3 className="text-base font-semibold text-gray-900 mb-1">
            {caseData.patientName}
            {caseData.patientAge && (
              <span className="ml-2 font-normal text-gray-500">
                {caseData.patientAge}岁
              </span>
            )}
          </h3>

          {/* 诊断 */}
          {caseData.diagnosis && (
            <p className="text-sm text-gray-600 mb-2 line-clamp-1">
              {caseData.diagnosis}
            </p>
          )}

          {/* 底部信息 */}
          <div className="flex items-center gap-4 text-xs text-gray-500 mt-3">
            <div className="flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              <span>{caseData.assignedTo || caseData.createdBy}</span>
            </div>
            {caseData.reviewDate && (
              <div className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                <span>{formatDate(caseData.reviewDate)}</span>
              </div>
            )}
            <div className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              <span>{getRelativeTime(caseData.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* 右侧操作 */}
        <div className="flex flex-col items-end gap-2">
          {/* 优先级标签 */}
          <span
            className={cn(
              'inline-flex items-center rounded px-2 py-1 text-xs font-medium',
              caseData.priority === 'urgent' && 'bg-red-50 text-red-700',
              caseData.priority === 'high' && 'bg-orange-50 text-orange-700',
              caseData.priority === 'medium' && 'bg-blue-50 text-blue-700',
              caseData.priority === 'low' && 'bg-gray-50 text-gray-600'
            )}
          >
            {priorityConfig.label}
          </span>
        </div>
      </div>
    </div>
  );
};
