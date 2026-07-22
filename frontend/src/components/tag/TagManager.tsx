/**
 * 标签管理组件
 * 用于管理标签的创建、编辑、删除
 */

import { useState } from 'react';
import { Tag, Edit2, Trash2, Plus, Search, Filter } from 'lucide-react';
import { cn } from '@/utils';
import { useTagStore } from '@/stores';
import { TAG_COLORS, PREDEFINED_TAGS, type Tag as TagType } from '@/types/tag.types';
import type { CreateTagDto, UpdateTagDto, TagFilterDto, TagCategory } from '@/types/tag.types';

interface TagManagerProps {
  className?: string;
  onTagSelect?: (tag: TagType) => void;
}

export function TagManager({ className, onTagSelect }: TagManagerProps) {
  const {
    tags,
    loading,
    error,
    fetchTags,
    createTag,
    updateTag,
    deleteTag,
    clearError,
  } = useTagStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<TagCategory | 'all'>('all');
  const [editingTag, setEditingTag] = useState<TagType | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState<CreateTagDto>({
    name: '',
    color: TAG_COLORS[0],
    category: 'custom',
  });

  // 初始化
  useState(() => {
    if (tags.length === 0) {
      fetchTags();
    }
  });

  // 过滤标签
  const filteredTags = tags.filter((tag) => {
    const matchesSearch = tag.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || tag.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // 按分类分组
  const groupedTags = {
    predefined: filteredTags.filter((t) => t.category === 'predefined'),
    custom: filteredTags.filter((t) => t.category === 'custom'),
    ai_suggested: filteredTags.filter((t) => t.category === 'ai_suggested'),
  };

  // 创建标签
  const handleCreateTag = async () => {
    if (!createForm.name.trim()) return;

    try {
      await createTag(createForm);
      setCreateForm({ name: '', color: TAG_COLORS[0], category: 'custom' });
      setShowCreateForm(false);
    } catch (error) {
      console.error('创建标签失败:', error);
    }
  };

  // 更新标签
  const handleUpdateTag = async () => {
    if (!editingTag) return;

    try {
      const updateData: UpdateTagDto = {};
      if (createForm.name !== editingTag.name) {
        updateData.name = createForm.name;
      }
      if (createForm.color !== editingTag.color) {
        updateData.color = createForm.color;
      }

      if (Object.keys(updateData).length > 0) {
        await updateTag(editingTag.id, updateData);
      }
      setEditingTag(null);
      setCreateForm({ name: '', color: TAG_COLORS[0], category: 'custom' });
    } catch (error) {
      console.error('更新标签失败:', error);
    }
  };

  // 删除标签
  const handleDeleteTag = async (tagId: string) => {
    if (!confirm('确定要删除这个标签吗？')) return;

    try {
      await deleteTag(tagId);
    } catch (error) {
      console.error('删除标签失败:', error);
    }
  };

  // 开始编辑
  const startEdit = (tag: TagType) => {
    setEditingTag(tag);
    setCreateForm({
      name: tag.name,
      color: tag.color,
      category: tag.category,
    });
    setShowCreateForm(true);
  };

  // 取消编辑
  const cancelEdit = () => {
    setEditingTag(null);
    setCreateForm({ name: '', color: TAG_COLORS[0], category: 'custom' });
    setShowCreateForm(false);
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* 错误提示 */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
          <button
            onClick={clearError}
            className="mt-2 text-sm text-red-600 hover:text-red-700 underline"
          >
            关闭
          </button>
        </div>
      )}

      {/* 工具栏 */}
      <div className="flex items-center gap-3">
        {/* 搜索 */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="搜索标签..."
            className={cn(
              'w-full pl-10 pr-4 py-2',
              'bg-white border border-gray-200 rounded-lg',
              'text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
            )}
          />
        </div>

        {/* 分类筛选 */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as TagCategory | 'all')}
          className={cn(
            'px-3 py-2',
            'bg-white border border-gray-200 rounded-lg',
            'text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
          )}
        >
          <option value="all">全部</option>
          <option value="predefined">预定义</option>
          <option value="custom">自定义</option>
          <option value="ai_suggested">AI 建议</option>
        </select>

        {/* 创建按钮 */}
        <button
          onClick={() => setShowCreateForm(true)}
          className={cn(
            'flex items-center gap-2 px-4 py-2',
            'bg-blue-600 text-white rounded-lg',
            'hover:bg-blue-700 transition-colors'
          )}
        >
          <Plus className="h-4 w-4" />
          新建标签
        </button>
      </div>

      {/* 创建/编辑表单 */}
      {showCreateForm && (
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-700 mb-3">
            {editingTag ? '编辑标签' : '创建新标签'}
          </h3>
          <div className="space-y-3">
            {/* 标签名称 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                标签名称
              </label>
              <input
                type="text"
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                placeholder="输入标签名称..."
                className={cn(
                  'w-full px-3 py-2',
                  'bg-white border border-gray-200 rounded-lg',
                  'text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                )}
              />
            </div>

            {/* 颜色选择 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                标签颜色
              </label>
              <div className="flex flex-wrap gap-2">
                {TAG_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setCreateForm({ ...createForm, color })}
                    className={cn(
                      'w-8 h-8 rounded-full transition-transform hover:scale-110',
                      createForm.color === color && 'ring-2 ring-offset-2 ring-gray-400'
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* 分类 */}
            {!editingTag && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  标签分类
                </label>
                <select
                  value={createForm.category}
                  onChange={(e) => setCreateForm({ ...createForm, category: e.target.value as TagCategory })}
                  className={cn(
                    'w-full px-3 py-2',
                    'bg-white border border-gray-200 rounded-lg',
                    'text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  )}
                >
                  <option value="custom">自定义标签</option>
                  <option value="predefined">预定义标签</option>
                  <option value="ai_suggested">AI 建议</option>
                </select>
              </div>
            )}

            {/* 预览 */}
            {createForm.name && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  预览
                </label>
                <span
                  className={cn(
                    'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium'
                  )}
                  style={{
                    backgroundColor: `${createForm.color}20`,
                    color: createForm.color,
                    border: `1px solid ${createForm.color}40`,
                  }}
                >
                  {createForm.name || '标签名称'}
                </span>
              </div>
            )}

            {/* 操作按钮 */}
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={editingTag ? handleUpdateTag : handleCreateTag}
                disabled={!createForm.name.trim()}
                className={cn(
                  'flex items-center gap-2 px-4 py-2',
                  'bg-blue-600 text-white rounded-lg',
                  'hover:bg-blue-700 transition-colors',
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
              >
                {editingTag ? '保存' : '创建'}
              </button>
              <button
                onClick={cancelEdit}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 标签列表 */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      ) : (
        <div className="space-y-4">
          {/* 预定义标签 */}
          {groupedTags.predefined.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">预定义标签</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {groupedTags.predefined.map((tag) => (
                  <TagCard
                    key={tag.id}
                    tag={tag}
                    onEdit={startEdit}
                    onDelete={handleDeleteTag}
                    onSelect={onTagSelect}
                  />
                ))}
              </div>
            </div>
          )}

          {/* 自定义标签 */}
          {groupedTags.custom.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">自定义标签</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {groupedTags.custom.map((tag) => (
                  <TagCard
                    key={tag.id}
                    tag={tag}
                    onEdit={startEdit}
                    onDelete={handleDeleteTag}
                    onSelect={onTagSelect}
                  />
                ))}
              </div>
            </div>
          )}

          {/* AI 建议标签 */}
          {groupedTags.ai_suggested.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">AI 建议</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {groupedTags.ai_suggested.map((tag) => (
                  <TagCard
                    key={tag.id}
                    tag={tag}
                    onEdit={startEdit}
                    onDelete={handleDeleteTag}
                    onSelect={onTagSelect}
                  />
                ))}
              </div>
            </div>
          )}

          {/* 空状态 */}
          {filteredTags.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <Tag className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">
                {searchTerm || categoryFilter !== 'all' ? '未找到匹配的标签' : '暂无标签'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface TagCardProps {
  tag: TagType;
  onEdit?: (tag: TagType) => void;
  onDelete?: (tagId: string) => void;
  onSelect?: (tag: TagType) => void;
}

function TagCard({ tag, onEdit, onDelete, onSelect }: TagCardProps) {
  const [showActions, setShowActions] = useState(false);

  return (
    <div
      className={cn(
        'relative group p-3 rounded-lg border transition-all',
        'hover:shadow-md',
        onSelect && 'cursor-pointer hover:border-blue-300'
      )}
      style={{
        backgroundColor: `${tag.color}10`,
        borderColor: `${tag.color}30`,
      }}
      onClick={() => onSelect?.(tag)}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="flex items-center gap-2">
        <div
          className="w-3 h-3 rounded-full flex-shrink-0"
          style={{ backgroundColor: tag.color }}
        />
        <span className="text-sm font-medium truncate flex-1">{tag.name}</span>
      </div>

      {/* 操作按钮 */}
      {showActions && (
        <div className="absolute top-2 right-2 flex items-center gap-1">
          {onEdit && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(tag);
              }}
              className="p-1.5 bg-white rounded-md shadow hover:bg-gray-50 transition-colors"
            >
              <Edit2 className="h-3 w-3 text-gray-600" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(tag.id);
              }}
              className="p-1.5 bg-white rounded-md shadow hover:bg-red-50 transition-colors"
            >
              <Trash2 className="h-3 w-3 text-red-500" />
            </button>
          )}
        </div>
      )}

      {/* 分类标识 */}
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-gray-500">
          {tag.category === 'predefined' && '预定义'}
          {tag.category === 'custom' && '自定义'}
          {tag.category === 'ai_suggested' && 'AI建议'}
        </span>
        {tag.relationCount !== undefined && tag.relationCount > 0 && (
          <span className="text-xs text-gray-400">{tag.relationCount} 个病例</span>
        )}
      </div>
    </div>
  );
}
