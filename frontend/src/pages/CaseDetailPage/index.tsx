/**
 * 病例详情页面
 */

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, FileText, MessageSquare } from 'lucide-react';
import { useCaseStore, useAssetStore } from '@/stores';
import { useUIStore } from '@/stores';
import { AssetGrid } from '@/components/asset';
import { Button, LoadingSpinner } from '@/components/common';
import { formatDate } from '@/utils';
import { cn } from '@/utils';

export const CaseDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentCase, loading: caseLoading, fetchCaseById } = useCaseStore();
  const {
    assets,
    loading: assetsLoading,
    selectedAssets,
    fetchAssets,
    deleteAsset,
    toggleAssetSelection,
    clearSelection,
  } = useAssetStore();
  const { addNotification, openModal } = useUIStore();

  const [activeTab, setActiveTab] = useState<'assets' | 'review'>('assets');

  useEffect(() => {
    if (id) {
      fetchCaseById(id);
      fetchAssets(id);
    }
  }, [id]);

  const handleBack = () => {
    navigate('/cases');
  };

  const handleAssetClick = (asset) => {
    // TODO: 打开素材查看器
    addNotification('info', '素材查看器开发中...');
  };

  const handleAssetDelete = async (asset) => {
    if (confirm(`确定要删除素材 "${asset.name}" 吗？`)) {
      try {
        await deleteAsset(asset.id);
        addNotification('success', '素材删除成功');
      } catch (error) {
        addNotification('error', '素材删除失败');
      }
    }
  };

  const handleUpload = () => {
    // TODO: 打开上传对话框
    addNotification('info', '素材上传功能开发中...');
  };

  if (caseLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!currentCase) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">病例不存在</p>
        <Button onClick={handleBack} className="mt-4">
          返回列表
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 返回按钮 */}
      <button
        onClick={handleBack}
        className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        返回列表
      </button>

      {/* 病例信息 */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                {currentCase.patientName}
                {currentCase.patientAge && (
                  <span className="ml-2 text-lg font-normal text-gray-500">
                    {currentCase.patientAge}岁
                  </span>
                )}
              </h1>
              <p className="text-sm text-gray-500 mt-1">{currentCase.id}</p>
            </div>

            {currentCase.diagnosis && (
              <div>
                <h3 className="text-sm font-medium text-gray-700">诊断</h3>
                <p className="text-gray-900 mt-1">{currentCase.diagnosis}</p>
              </div>
            )}

            {currentCase.description && (
              <div>
                <h3 className="text-sm font-medium text-gray-700">描述</h3>
                <p className="text-gray-600 mt-1">{currentCase.description}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-6 text-sm">
              <div>
                <span className="text-gray-500">创建人：</span>
                <span className="text-gray-900">{currentCase.createdBy}</span>
              </div>
              {currentCase.assignedTo && (
                <div>
                  <span className="text-gray-500">分配给：</span>
                  <span className="text-gray-900">{currentCase.assignedTo}</span>
                </div>
              )}
              <div>
                <span className="text-gray-500">创建时间：</span>
                <span className="text-gray-900">{formatDate(currentCase.createdAt, 'time')}</span>
              </div>
              {currentCase.reviewDate && (
                <div>
                  <span className="text-gray-500">评审日期：</span>
                  <span className="text-gray-900">{formatDate(currentCase.reviewDate)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 标签页 */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-8 -mb-px">
          <button
            onClick={() => setActiveTab('assets')}
            className={cn(
              'flex items-center gap-2 px-1 py-3 border-b-2 transition-colors',
              activeTab === 'assets'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            )}
          >
            <Upload className="h-4 w-4" />
            素材管理
            <span className="text-xs">({assets.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('review')}
            className={cn(
              'flex items-center gap-2 px-1 py-3 border-b-2 transition-colors',
              activeTab === 'review'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            )}
          >
            <MessageSquare className="h-4 w-4" />
            评审结论
          </button>
        </nav>
      </div>

      {/* 标签页内容 */}
      <div className="min-h-[400px]">
        {activeTab === 'assets' ? (
          <AssetGrid
            assets={assets}
            selectedAssets={selectedAssets}
            loading={assetsLoading}
            onAssetClick={handleAssetClick}
            onAssetSelect={(asset) => toggleAssetSelection(asset.id)}
            onAssetDelete={handleAssetDelete}
            onUpload={handleUpload}
          />
        ) : (
          <div className="text-center py-12 text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>评审结论功能开发中...</p>
          </div>
        )}
      </div>
    </div>
  );
};
