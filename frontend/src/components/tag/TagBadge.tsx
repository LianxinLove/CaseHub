/**
 * 标签徽章组件
 * 用于显示单个标签
 */

import { X } from 'lucide-react';
import { cn } from '@/utils';
import type { Tag } from '@/types/tag.types';

interface TagBadgeProps {
  tag: Tag;
  onRemove?: () => void;
  removable?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function TagBadge({
  tag,
  onRemove,
  removable = false,
  size = 'md',
  className,
}: TagBadgeProps) {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium transition-colors',
        sizeClasses[size],
        className
      )}
      style={{
        backgroundColor: `${tag.color}20`,
        color: tag.color,
        border: `1px solid ${tag.color}40`,
      }}
    >
      <span>{tag.name}</span>
      {removable && onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className={cn(
            'rounded-full p-0.5 hover:bg-black/10 transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-offset-1',
            'focus:ring-' + tag.color
          )}
          title="移除标签"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}

/**
 * 标签列表组件
 * 用于显示多个标签
 */
interface TagBadgeListProps {
  tags: Tag[];
  onRemove?: (tagId: string) => void;
  removable?: boolean;
  size?: 'sm' | 'md' | 'lg';
  maxDisplay?: number;
  className?: string;
}

export function TagBadgeList({
  tags,
  onRemove,
  removable = false,
  size = 'md',
  maxDisplay,
  className,
}: TagBadgeListProps) {
  if (tags.length === 0) {
    return (
      <span className={cn('text-sm text-gray-400', className)}>
        暂无标签
      </span>
    );
  }

  const displayTags = maxDisplay ? tags.slice(0, maxDisplay) : tags;
  const remainingCount = maxDisplay && tags.length > maxDisplay ? tags.length - maxDisplay : 0;

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {displayTags.map((tag) => (
        <TagBadge
          key={tag.id}
          tag={tag}
          onRemove={onRemove ? () => onRemove(tag.id) : undefined}
          removable={removable}
          size={size}
        />
      ))}
      {remainingCount > 0 && (
        <span
          className={cn(
            'inline-flex items-center rounded-full',
            'text-xs px-2 py-1',
            'bg-gray-100 text-gray-600'
          )}
        >
          +{remainingCount}
        </span>
      )}
    </div>
  );
}
