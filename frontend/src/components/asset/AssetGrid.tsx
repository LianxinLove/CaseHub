/**
 * 素材网格组件
 */

import { Fragment } from 'react';
import { Upload } from 'lucide-react';
import { cn } from '@/utils';
import type { Asset, AssetCategory } from '@/types';
import { AssetCard } from './AssetCard';
import { EmptyState } from '../common';
import { Button } from '../common';

interface AssetGridProps {
  assets: Asset[];
  selectedAssets?: Set<string>;
  loading?: boolean;
  onAssetClick?: (asset: Asset) => void;
  onAssetSelect?: (asset: Asset) => void;
  onAssetDelete?: (asset: Asset) => void;
  onUpload?: () => void;
  className?: string;
}

export const AssetGrid = ({
  assets,
  selectedAssets = new Set(),
  loading = false,
  onAssetClick,
  onAssetSelect,
  onAssetDelete,
  onUpload,
  className,
}: AssetGridProps) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
          <p className="mt-4 text-sm text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  if (assets.length === 0) {
    return (
      <EmptyState
        title="暂无素材"
        description="此病例还没有上传任何素材文件"
        action={
          onUpload && (
            <Button onClick={onUpload}>
              <Upload className="h-4 w-4" />
              上传素材
            </Button>
          )
        }
      />
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* 操作栏 */}
      {(onAssetSelect || onUpload) && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            共 {assets.length} 个素材
            {selectedAssets.size > 0 && `，已选择 ${selectedAssets.size} 个`}
          </div>
          {onUpload && (
            <Button size="sm">
              <Upload className="h-4 w-4" />
              上传素材
            </Button>
          )}
        </div>
      )}

      {/* 素材网格 */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {assets.map((asset) => (
          <AssetCard
            key={asset.id}
            asset={asset}
            isSelected={selectedAssets.has(asset.id)}
            onSelect={onAssetSelect ? () => onAssetSelect(asset) : undefined}
            onView={onAssetClick ? () => onAssetClick(asset) : undefined}
            onDelete={onAssetDelete ? () => onAssetDelete(asset) : undefined}
          />
        ))}
      </div>
    </div>
  );
};
