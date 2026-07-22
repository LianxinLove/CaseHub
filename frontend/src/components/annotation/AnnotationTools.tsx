/**
 * 标注工具组件
 * 支持3D标注点、2D图片标注、结构备注
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  MapPin,
  Edit3,
  MessageSquare,
  Palette,
  Trash2,
  Save,
  X,
  Plus,
  ChevronDown,
  Check,
} from 'lucide-react';
import { cn } from '@/utils';

export type AnnotationType = 'point' | 'line' | 'area' | 'note';

export interface Annotation {
  id: string;
  type: AnnotationType;
  position: { x: number; y: number; z?: number };
  content?: string;
  color?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AnnotationNote {
  id: string;
  title: string;
  content: string;
  category?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface AnnotationToolsProps {
  annotations: Annotation[];
  notes: AnnotationNote[];
  onAnnotationAdd: (annotation: Omit<Annotation, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onAnnotationDelete: (id: string) => void;
  onNoteAdd: (note: Omit<AnnotationNote, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onNoteUpdate: (id: string, note: Partial<AnnotationNote>) => void;
  onNoteDelete: (id: string) => void;
  className?: string;
  mode?: '2d' | '3d';
}

// 颜色选择器
const colors = [
  { name: '红色', value: '#ef4444' },
  { name: '黄色', value: '#eab308' },
  { name: '绿色', value: '#22c55e' },
  { name: '蓝色', value: '#3b82f6' },
  { name: '紫色', value: '#a855f7' },
  { name: '白色', value: '#ffffff' },
];

// 标注类型选择器
function AnnotationTypeSelector({ type, onChange }: { type: AnnotationType; onChange: (type: AnnotationType) => void }) {
  const [isOpen, setIsOpen] = useState(false);

  const types: { value: AnnotationType; label: string; icon: React.ElementType }[] = [
    { value: 'point', label: '标注点', icon: MapPin },
    { value: 'line', label: '测量线', icon: Edit3 },
    { value: 'area', label: '区域', icon: Palette },
    { value: 'note', label: '备注', icon: MessageSquare },
  ];

  const currentType = types.find((t) => t.value === type);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-600 transition-colors"
      >
        {currentType && <currentType.icon className="h-4 w-4" />}
        <span className="text-sm">{currentType?.label}</span>
        <ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0" onClick={() => setIsOpen(false)} />
          <div className="absolute bottom-full left-0 mb-2 bg-gray-800 rounded-lg shadow-xl py-1 min-w-[140px] z-50">
            {types.map((t) => (
              <button
                key={t.value}
                onClick={() => {
                  onChange(t.value);
                  setIsOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors',
                  type === t.value ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-white/10'
                )}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// 颜色选择器
function ColorPicker({ color, onChange }: { color: string; onChange: (color: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-8 h-8 rounded-md border-2 border-white/20 transition-colors hover:border-white/40"
        style={{ backgroundColor: color }}
      />

      {isOpen && (
        <>
          <div className="fixed inset-0" onClick={() => setIsOpen(false)} />
          <div className="absolute bottom-full left-0 mb-2 bg-gray-800 rounded-lg shadow-xl p-2 z-50">
            <div className="grid grid-cols-3 gap-1">
              {colors.map((c) => (
                <button
                  key={c.value}
                  onClick={() => {
                    onChange(c.value);
                    setIsOpen(false);
                  }}
                  className={cn(
                    'w-8 h-8 rounded-md transition-transform hover:scale-110',
                    color === c.value && 'ring-2 ring-white'
                  )}
                  style={{ backgroundColor: c.value }}
                  title={c.name}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// 备注列表
function NotesList({
  notes,
  onNoteUpdate,
  onNoteDelete,
}: {
  notes: AnnotationNote[];
  onNoteUpdate: (id: string, note: Partial<AnnotationNote>) => void;
  onNoteDelete: (id: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ title: '', content: '' });

  const handleEdit = (note: AnnotationNote) => {
    setEditingId(note.id);
    setEditForm({ title: note.title, content: note.content });
  };

  const handleSave = (id: string) => {
    onNoteUpdate(id, editForm);
    setEditingId(null);
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm({ title: '', content: '' });
  };

  return (
    <div className="flex-1 overflow-y-auto space-y-2">
      {notes.length === 0 ? (
        <div className="text-center text-gray-400 py-8">
          <MessageSquare className="h-10 w-10 mx-auto mb-2 opacity-50" />
          <p className="text-sm">暂无备注</p>
          <p className="text-xs">点击下方按钮添加备注</p>
        </div>
      ) : (
        notes.map((note) => (
          <div
            key={note.id}
            className="bg-gray-700 rounded-lg p-3 group hover:bg-gray-600 transition-colors"
          >
            {editingId === note.id ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  placeholder="标题"
                  className="w-full px-2 py-1 bg-gray-800 border border-gray-600 rounded text-sm text-white placeholder-gray-400"
                />
                <textarea
                  value={editForm.content}
                  onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                  placeholder="内容"
                  rows={3}
                  className="w-full px-2 py-1 bg-gray-800 border border-gray-600 rounded text-sm text-white placeholder-gray-400 resize-none"
                />
                <div className="flex items-center gap-2 justify-end">
                  <button
                    onClick={() => handleSave(note.id)}
                    className="p-1.5 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    onClick={handleCancel}
                    className="p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-white truncate">{note.title}</h4>
                    {note.category && (
                      <span className="inline-block px-2 py-0.5 bg-blue-600/30 text-blue-300 text-xs rounded mt-1">
                        {note.category}
                      </span>
                    )}
                    <p className="text-xs text-gray-300 mt-1 line-clamp-2">{note.content}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(note.createdAt).toLocaleString('zh-CN')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEdit(note)}
                      className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onNoteDelete(note.id)}
                      className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-white/10 rounded transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        ))
      )}
    </div>
  );
}

// 新备注表单
function NewNoteForm({ onSubmit, onCancel }: {
  onSubmit: (note: { title: string; content: string; category?: string }) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({ title: '', content: '', category: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.title.trim() || form.content.trim()) {
      onSubmit(form);
      setForm({ title: '', content: '', category: '' });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-700 rounded-lg p-3 space-y-2">
      <input
        type="text"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
        placeholder="标题"
        className="w-full px-2 py-1.5 bg-gray-800 border border-gray-600 rounded text-sm text-white placeholder-gray-400"
      />
      <input
        type="text"
        value={form.category}
        onChange={(e) => setForm({ ...form, category: e.target.value })}
        placeholder="分类（可选）"
        className="w-full px-2 py-1.5 bg-gray-800 border border-gray-600 rounded text-sm text-white placeholder-gray-400"
      />
      <textarea
        value={form.content}
        onChange={(e) => setForm({ ...form, content: e.target.value })}
        placeholder="备注内容"
        rows={3}
        className="w-full px-2 py-1.5 bg-gray-800 border border-gray-600 rounded text-sm text-white placeholder-gray-400 resize-none"
      />
      <div className="flex items-center gap-2 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded transition-colors"
        >
          取消
        </button>
        <button
          type="submit"
          disabled={!form.title.trim() && !form.content.trim()}
          className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
        >
          <Save className="h-4 w-4" />
          保存
        </button>
      </div>
    </form>
  );
}

// 主组件
export function AnnotationTools({
  annotations,
  notes,
  onAnnotationAdd,
  onAnnotationDelete,
  onNoteAdd,
  onNoteUpdate,
  onNoteDelete,
  className,
  mode = '3d',
}: AnnotationToolsProps) {
  const [activeType, setActiveType] = useState<AnnotationType>('point');
  const [activeColor, setActiveColor] = useState('#ef4444');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [showAnnotations, setShowAnnotations] = useState(true);

  // 生成唯一ID
  const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // 添加标注
  const handleAddAnnotation = useCallback((position: { x: number; y: number; z?: number }) => {
    onAnnotationAdd({
      type: activeType,
      position,
      content: '',
      color: activeColor,
    });
  }, [activeType, activeColor, onAnnotationAdd]);

  // 添加备注
  const handleAddNote = (note: { title: string; content: string; category?: string }) => {
    onNoteAdd(note);
    setIsAddingNote(false);
  };

  return (
    <div className={cn('flex flex-col bg-gray-800 text-white', className)}>
      {/* 工具栏 */}
      <div className="flex items-center gap-2 p-3 border-b border-white/10">
        <AnnotationTypeSelector type={activeType} onChange={setActiveType} />
        <ColorPicker color={activeColor} onChange={setActiveColor} />

        <div className="flex-1" />

        <button
          onClick={() => setShowAnnotations(!showAnnotations)}
          className={cn(
            'p-2 rounded-md transition-colors',
            showAnnotations ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          )}
          title="显示标注"
        >
          <MapPin className="h-4 w-4" />
        </button>
      </div>

      {/* 标注列表 */}
      {showAnnotations && (
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {annotations.length === 0 ? (
            <div className="text-center text-gray-400 py-4">
              <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-xs">在场景中点击添加标注</p>
            </div>
          ) : (
            annotations.map((annotation) => (
              <div
                key={annotation.id}
                className="flex items-center gap-2 bg-gray-700 rounded-lg px-3 py-2 group"
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: annotation.color || activeColor }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">
                    {annotation.type === 'point' && '标注点'}
                    {annotation.type === 'line' && '测量线'}
                    {annotation.type === 'area' && '区域'}
                    {annotation.type === 'note' && '备注'}
                  </p>
                  {annotation.content && (
                    <p className="text-xs text-gray-400 truncate">{annotation.content}</p>
                  )}
                </div>
                <button
                  onClick={() => onAnnotationDelete(annotation.id)}
                  className="p-1 text-gray-400 hover:text-red-400 hover:bg-white/10 rounded transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* 备注部分 */}
      <div className="border-t border-white/10">
        <div className="flex items-center justify-between px-3 py-2">
          <h3 className="text-sm font-medium">结构备注</h3>
          {!isAddingNote && (
            <button
              onClick={() => setIsAddingNote(true)}
              className="p-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </div>

        {isAddingNote ? (
          <div className="px-3 pb-3">
            <NewNoteForm
              onSubmit={handleAddNote}
              onCancel={() => setIsAddingNote(false)}
            />
          </div>
        ) : (
          <div className="px-3 pb-3">
            <NotesList notes={notes} onNoteUpdate={onNoteUpdate} onNoteDelete={onNoteDelete} />
          </div>
        )}
      </div>
    </div>
  );
}

// 导出标注上下文 Hook
export function useAnnotation() {
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [notes, setNotes] = useState<AnnotationNote[]>([]);

  const addAnnotation = useCallback((annotation: Omit<Annotation, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newAnnotation: Annotation = {
      ...annotation,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setAnnotations((prev) => [...prev, newAnnotation]);
  }, []);

  const deleteAnnotation = useCallback((id: string) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const addNote = useCallback((note: Omit<AnnotationNote, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newNote: AnnotationNote = {
      ...note,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setNotes((prev) => [...prev, newNote]);
  }, []);

  const updateNote = useCallback((id: string, updates: Partial<AnnotationNote>) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...updates, updatedAt: new Date() } : n))
    );
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return {
    annotations,
    notes,
    addAnnotation,
    deleteAnnotation,
    addNote,
    updateNote,
    deleteNote,
  };
}
