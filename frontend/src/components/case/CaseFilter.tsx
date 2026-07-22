/**
 * 病例筛选器组件
 */

import { Search, Filter } from 'lucide-react';
import { cn } from '@/utils';
import type { CaseFilterDto, CaseStatus, CasePriority, ReviewType } from '@/types';

interface CaseFilterProps {
  filter: CaseFilterDto;
  onChange: (filter: CaseFilterDto) => void;
  className?: string;
}

export const CaseFilter = ({ filter, onChange, className }: CaseFilterProps) => {
  const updateFilter = (updates: Partial<CaseFilterDto>) => {
    onChange({ ...filter, ...updates });
  };

  const clearFilters = () => {
    onChange({});
  };

  const hasActiveFilters =
    filter.status || filter.priority || filter.reviewType || filter.search;

  return (
    <div className={cn('space-y-4', className)}>
      {/* 搜索框 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="搜索病例编号或患者姓名..."
          value={filter.search || ''}
          onChange={(e) => updateFilter({ search: e.target.value || undefined })}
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
        {/* 状态筛选 */}
        <select
          value={filter.status || ''}
          onChange={(e) =>
            updateFilter({ status: (e.target.value || undefined) as CaseStatus })
          }
          className={cn(
            'h-9 px-3 rounded-lg border border-gray-300 bg-white text-sm',
            'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
            'transition-colors'
          )}
        >
          <option value="">全部状态</option>
          <option value="draft">草稿</option>
          <option value="in_progress">评审中</option>
          <option value="under_review">审核中</option>
          <option value="completed">已完成</option>
          <option value="archived">已归档</option>
        </select>

        {/* 优先级筛选 */}
        <select
          value={filter.priority || ''}
          onChange={(e) =>
            updateFilter({ priority: (e.target.value || undefined) as CasePriority })
          }
          className={cn(
            'h-9 px-3 rounded-lg border border-gray-300 bg-white text-sm',
            'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
            'transition-colors'
          )}
        >
          <option value="">全部优先级</option>
          <option value="urgent">紧急</option>
          <option value="high">高</option>
          <option value="medium">常规</option>
          <option value="low">低</option>
        </select>

        {/* 评审类型筛选 */}
        <select
          value={filter.reviewType || ''}
          onChange={(e) =>
            updateFilter({ reviewType: (e.target.value || undefined) as ReviewType })
          }
          className={cn(
            'h-9 px-3 rounded-lg border border-gray-300 bg-white text-sm',
            'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
            'transition-colors'
          )}
        >
          <option value="">全部类型</option>
          <option value="image_review">影像评审</option>
          <option value="preoperative">术前规划</option>
          <option value="postoperative">术后评估</option>
        </select>

        {/* 清除筛选按钮 */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className={cn(
              'h-9 px-3 rounded-lg text-sm font-medium',
              'text-gray-600 hover:text-gray-900',
              'hover:bg-gray-100',
              'transition-colors'
            )}
          >
            清除筛选
          </button>
        )}
      </div>
    </div>
  );
};
