/**
 * 病例列表页面
 */

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useCaseStore } from '@/stores';
import { useUIStore } from '@/stores';
import { CaseFilter } from '@/components/case';
import { CaseCard } from '@/components/case';
import { Button, LoadingSpinner, EmptyState } from '@/components/common';
import type { CaseFilterDto } from '@/types';
// import { cn } from '@/utils'; // Unused: temporarily commented

export const CaseListPage = () => {
  const navigate = useNavigate();
  const { cases, loading, error, fetchCases } = useCaseStore();
  const { addNotification } = useUIStore();

  const [filter, setFilter] = useState<CaseFilterDto>({});

  useEffect(() => {
    fetchCases(filter);
  }, [filter, fetchCases]);

  const handleCaseClick = (caseId: string) => {
    navigate(`/cases/${caseId}`);
  };

  const handleCreateCase = () => {
    // TODO: 打开创建病例对话框
    addNotification('info', '创建病例功能开发中...');
  };

  return (
    <div className="space-y-6">
      {/* 页面标题和操作 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">病例列表</h1>
          <p className="text-sm text-gray-500 mt-1">
            共 {cases.length} 个病例
          </p>
        </div>
        <Button onClick={handleCreateCase}>
          <Plus className="h-4 w-4" />
          新建病例
        </Button>
      </div>

      {/* 筛选器 */}
      <CaseFilter filter={filter} onChange={setFilter} />

      {/* 错误状态 */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* 加载状态 */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {/* 病例列表 */}
      {!loading && cases.length === 0 && (
        <EmptyState
          title="暂无病例"
          description={
            Object.keys(filter).length > 0
              ? '没有找到符合条件的病例'
              : '还没有创建任何病例'
          }
          action={
            <Button onClick={handleCreateCase}>
              <Plus className="h-4 w-4" />
              创建第一个病例
            </Button>
          }
        />
      )}

      {!loading && cases.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cases.map((caseData) => (
            <CaseCard
              key={caseData.id}
              caseData={caseData}
              onClick={() => handleCaseClick(caseData.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
