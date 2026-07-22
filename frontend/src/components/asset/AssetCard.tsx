/**
 * 素材卡片组件
 */

import { useState } from 'react';
import { FileImage, Box, FileText, Trash2, Eye, Check } from 'lucide-react';
import { cn } from '@/utils';
import type { Asset } from '@/types';
import { AssetCategoryConfig } from '@/types';

interface AssetCardProps {
  asset: Asset;
  isSelected?: boolean;
  onSelect?: () => void;
  onDelete?: () => void;
  onView?: () => void;
  className?: string;
}

export const AssetCard = ({
  asset,
  isSelected = false,
  onSelect,
  onDelete,
  onView,
  className,
}: AssetCardProps) => {
  const [imageError, setImageError] = useState(false);
  const categoryConfig = AssetCategoryConfig[asset.category];

  const getCategoryIcon = () => {
    switch (asset.category) {
      case 'image':
        return <FileImage className="h-5 w-5" />;
      case 'model':
        return <Box className="h-5 w-5" />;
      case 'document':
        return <FileText className="h-5 w-5" />;
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div
      className={cn(
        'group relative rounded-lg border bg-white transition-all',
        isSelected
          ? 'border-blue-500 ring-2 ring-blue-500/20'
          : 'border-gray-200 hover:border-gray-300',
        className
      )}
    >
      {/* 选择复选框 */}
      {onSelect && (
        <div className="absolute top-2 left-2 z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className={cn(
              'flex h-6 w-6 items-center justify-center rounded-md border-2 transition-colors',
              isSelected
                ? 'border-blue-500 bg-blue-500 text-white'
                : 'border-gray-300 bg-white text-transparent hover:border-gray-400'
            )}
          >
            <Check className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 预览区域 */}
      <div
        onClick={onView}
        className={cn(
          'relative aspect-square overflow-hidden rounded-t-lg bg-gray-100',
          onView && 'cursor-pointer'
        )}
      >
        {asset.thumbnailPath && !imageError ? (
          <img
            src={asset.thumbnailPath}
            alt={asset.name}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-400">
            {getCategoryIcon()}
          </div>
        )}

        {/* 悬浮操作按钮 */}
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          {onView && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onView();
              }}
              className="flex h-8 w-8 items-center justify-center rounded-md bg-white/90 text-gray-600 shadow-sm backdrop-blur-sm hover:bg-white hover:text-blue-600"
              title="查看"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="flex h-8 w-8 items-center justify-center rounded-md bg-white/90 text-gray-600 shadow-sm backdrop-blur-sm hover:bg-white hover:text-red-600"
              title="删除"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 分类标签 */}
        <div className="absolute bottom-2 left-2">
          <span className="inline-flex items-center rounded-md bg-black/50 px-2 py-1 text-xs font-medium text-white backdrop-blur-sm">
            {categoryConfig.label}
          </span>
        </div>
      </div>

      {/* 信息区域 */}
      <div className="p-3">
        <h4 className="text-sm font-medium text-gray-900 truncate" title={asset.name}>
          {asset.name}
        </h4>
        <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
          <span>{asset.format.toUpperCase()}</span>
          <span>•</span>
          <span>{formatFileSize(asset.fileSize)}</span>
        </div>
      </div>
    </div>
  );
};
