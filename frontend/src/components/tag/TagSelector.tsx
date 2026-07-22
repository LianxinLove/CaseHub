/**
 * 标签选择器组件
 * 用于选择和添加标签
 */

import { useState, useRef, useEffect } from 'react';
import { Tag, Plus, X, Search, Check, ChevronDown } from 'lucide-react';
import { cn } from '@/utils';
import { useTagStore } from '@/stores';
import { TAG_COLORS, PREDEFINED_TAGS } from '@/types/tag.types';
import type { Tag as TagType, CreateTagDto } from '@/types/tag.types';

interface TagSelectorProps {
  selectedTags: TagType[];
  onTagsChange: (tags: TagType[]) => void;
  placeholder?: string;
  disabled?: boolean;
  maxTags?: number;
  allowCreate?: boolean;
  className?: string;
}

export function TagSelector({
  selectedTags,
  onTagsChange,
  placeholder = '选择标签...',
  disabled = false,
  maxTags,
  allowCreate = true,
  className,
}: TagSelectorProps) {
  const {
    tags,
    loading,
    fetchTags,
    createTag,
    addTagToCase,
    removeTagFromCase,
  } = useTagStore();

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [selectedColor, setSelectedColor] = useState(TAG_COLORS[0]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 初始化标签
  useEffect(() => {
    if (tags.length === 0) {
      fetchTags();
    }
  }, []);

  // 点击外部关闭下拉框
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setShowCreateForm(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 过滤标签
  const filteredTags = tags.filter((tag) =>
    tag.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 检查标签是否已选择
  const isTagSelected = (tagId: string) =>
    selectedTags.some((t) => t.id === tagId);

  // 添加标签
  const handleAddTag = (tag: TagType) => {
    if (maxTags && selectedTags.length >= maxTags) {
      return;
    }
    if (!isTagSelected(tag.id)) {
      onTagsChange([...selectedTags, tag]);
    }
    setSearchTerm('');
  };

  // 移除标签
  const handleRemoveTag = (tagId: string) => {
    onTagsChange(selectedTags.filter((t) => t.id !== tagId));
  };

  // 创建新标签
  const handleCreateTag = async () => {
    if (!newTagName.trim()) return;

    try {
      const newTag = await createTag({
        name: newTagName.trim(),
        color: selectedColor,
        category: 'custom',
      });
      onTagsChange([...selectedTags, newTag]);
      setNewTagName('');
      setShowCreateForm(false);
      setSearchTerm('');
    } catch (error) {
      console.error('创建标签失败:', error);
    }
  };

  // 添加预定义标签
  const handleAddPredefinedTag = async (config: typeof PREDEFINED_TAGS[0]) => {
    try {
      // 检查是否已存在
      const existingTag = tags.find((t) => t.name === config.name);
      if (existingTag) {
        handleAddTag(existingTag);
      } else {
        const newTag = await createTag({
          name: config.name,
          color: config.color,
          category: 'predefined',
        });
        handleAddTag(newTag);
      }
    } catch (error) {
      console.error('添加预定义标签失败:', error);
    }
  };

  return (
    <div ref={dropdownRef} className={cn('relative', className)}>
      {/* 选中的标签列表 */}
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={cn(
          'flex flex-wrap items-center gap-2 min-h-[40px] px-3 py-2',
          'bg-white border border-gray-300 rounded-lg',
          'cursor-pointer transition-colors',
          disabled && 'opacity-50 cursor-not-allowed',
          isOpen && 'border-blue-500 ring-1 ring-blue-500'
        )}
      >
        {selectedTags.length === 0 ? (
          <span className="text-sm text-gray-400">{placeholder}</span>
        ) : (
          selectedTags.map((tag) => (
            <span
              key={tag.id}
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-medium',
                'transition-colors'
              )}
              style={{
                backgroundColor: `${tag.color}20`,
                color: tag.color,
                border: `1px solid ${tag.color}40`,
              }}
            >
              <span>{tag.name}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveTag(tag.id);
                }}
                className="rounded-full p-0.5 hover:bg-black/10 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))
        )}
        <ChevronDown
          className={cn(
            'ml-auto h-4 w-4 text-gray-400 transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </div>

      {/* 下拉框 */}
      {isOpen && !disabled && (
        <div className="absolute z-50 w-full mt-2 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden">
          {/* 搜索框 */}
          <div className="p-3 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索标签..."
                className={cn(
                  'w-full pl-10 pr-4 py-2',
                  'bg-gray-50 border border-gray-200 rounded-lg',
                  'text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                )}
              />
            </div>
          </div>

          {/* 创建新标签 */}
          {allowCreate && showCreateForm && (
            <div className="p-3 border-b border-gray-100 bg-gray-50">
              <input
                type="text"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="新标签名称..."
                className={cn(
                  'w-full px-3 py-2 mb-2',
                  'bg-white border border-gray-200 rounded-lg',
                  'text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                )}
                autoFocus
              />
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-gray-500">选择颜色:</span>
                <div className="flex flex-wrap gap-1">
                  {TAG_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={cn(
                        'w-6 h-6 rounded-full transition-transform hover:scale-110',
                        selectedColor === color && 'ring-2 ring-offset-2 ring-gray-400'
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCreateTag}
                  disabled={!newTagName.trim()}
                  className={cn(
                    'flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium',
                    'bg-blue-600 text-white hover:bg-blue-700',
                    'disabled:opacity-50 disabled:cursor-not-allowed'
                  )}
                >
                  <Plus className="h-3 w-3" />
                  创建
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false);
                    setNewTagName('');
                  }}
                  className="px-3 py-1.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100"
                >
                  取消
                </button>
              </div>
            </div>
          )}

          {/* 标签列表 */}
          <div className="max-h-60 overflow-y-auto p-2">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
              </div>
            ) : filteredTags.length === 0 ? (
              <div className="text-center py-8 text-sm text-gray-400">
                {searchTerm ? '未找到匹配的标签' : '暂无标签'}
              </div>
            ) : (
              <div className="space-y-1">
                {/* 预定义标签建议 */}
                {searchTerm === '' && allowCreate && (
                  <div className="px-2 py-1.5">
                    <span className="text-xs text-gray-500">快速添加:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {PREDEFINED_TAGS.slice(0, 4).map((config) => {
                        const exists = tags.some((t) => t.name === config.name);
                        return exists ? null : (
                          <button
                            key={config.name}
                            type="button"
                            onClick={() => handleAddPredefinedTag(config)}
                            className={cn(
                              'px-2 py-1 rounded-md text-xs font-medium transition-colors',
                              'hover:bg-gray-100'
                            )}
                            style={{
                              backgroundColor: `${config.color}20`,
                              color: config.color,
                            }}
                          >
                            + {config.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 可选标签 */}
                {filteredTags.map((tag) => {
                  const selected = isTagSelected(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => (selected ? handleRemoveTag(tag.id) : handleAddTag(tag))}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
                        'hover:bg-gray-50',
                        selected && 'bg-blue-50'
                      )}
                    >
                      <div
                        className="w-4 h-4 rounded-full flex-shrink-0"
                        style={{ backgroundColor: tag.color }}
                      />
                      <span className="flex-1 text-left text-sm">{tag.name}</span>
                      {selected && (
                        <Check className="h-4 w-4 text-blue-600 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 底部操作 */}
          {allowCreate && !showCreateForm && (
            <div className="p-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowCreateForm(true)}
                className={cn(
                  'w-full flex items-center justify-center gap-2 px-3 py-2',
                  'text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors'
                )}
              >
                <Plus className="h-4 w-4" />
                创建新标签
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
