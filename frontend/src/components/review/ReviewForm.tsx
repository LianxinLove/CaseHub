/**
 * 评审表单增强组件
 * 支持 Markdown 编辑、模板功能、草稿保存
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { Save, Send, FileText, Clock, AlertCircle, Check } from 'lucide-react';
import { cn } from '@/utils';
import type {
  Review,
  ReviewConclusion,
  ReviewCreateDto,
  ReviewUpdateDto,
} from '@/types/review.types';
import { ReviewConclusionConfig } from '@/types/review.types';

// Markdown 编辑器组件
interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  readOnly?: boolean;
  className?: string;
}

function MarkdownEditor({
  value,
  onChange,
  placeholder = '输入 Markdown 内容...',
  minHeight = 150,
  readOnly = false,
  className,
}: MarkdownEditorProps) {
  const [isPreview, setIsPreview] = useState(false);
  const [wordCount, setWordCount] = useState(0);

  useEffect(() => {
    // 简单的字数统计
    const text = value.trim();
    setWordCount(text ? text.split(/\s+/).length : 0);
  }, [value]);

  // 简单的 Markdown 渲染（生产环境应使用专业库如 react-markdown）
  const renderMarkdown = (text: string) => {
    if (!text) return '';

    // 简单的 Markdown 解析
    let html = text
      // 标题
      .replace(/^### (.*$)/gim, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="text-xl font-semibold mt-4 mb-2">$1</h2>')
      .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mt-4 mb-2">$1</h1>')
      // 粗体和斜体
      .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*)\*/gim, '<em>$1</em>')
      // 列表
      .replace(/^\* (.*$)/gim, '<li class="ml-4">$1</li>')
      .replace(/^\d+\. (.*$)/gim, '<li class="ml-4">$1</li>')
      // 代码块
      .replace(/```([^`]+)```/gim, '<pre class="bg-gray-100 p-2 rounded my-2 text-sm overflow-x-auto"><code>$1</code></pre>')
      // 换行
      .replace(/\n/gim, '<br>');

    return html;
  };

  return (
    <div className={cn('border rounded-lg overflow-hidden', className)}>
      {/* 工具栏 */}
      <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-b">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPreview(false)}
            className={cn(
              'px-3 py-1 rounded text-xs font-medium transition-colors',
              !isPreview ? 'bg-white shadow-sm' : 'text-gray-600 hover:bg-gray-200'
            )}
          >
            编辑
          </button>
          <button
            onClick={() => setIsPreview(true)}
            className={cn(
              'px-3 py-1 rounded text-xs font-medium transition-colors',
              isPreview ? 'bg-white shadow-sm' : 'text-gray-600 hover:bg-gray-200'
            )}
          >
            预览
          </button>
        </div>
        <div className="text-xs text-gray-500">{wordCount} 字</div>
      </div>

      {/* 编辑/预览区域 */}
      {isPreview ? (
        <div
          className="p-4 prose prose-sm max-w-none min-h-[150px]"
          style={{ minHeight: `${minHeight}px` }}
          dangerouslySetInnerHTML={{ __html: renderMarkdown(value) }}
        />
      ) : (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          readOnly={readOnly}
          className="w-full p-4 min-h-[150px] resize-none focus:outline-none"
          style={{ minHeight: `${minHeight}px` }}
        />
      )}
    </div>
  );
}

// 评审模板
export const REVIEW_TEMPLATES = {
  standard: {
    name: '标准评审模板',
    findings: `### 影像发现
* 影像质量：良好/一般/差
* 解剖结构清晰度：清晰/一般/模糊
* 主要发现：
  -
  -

### 诊断意见
* 初步诊断：
* 鉴别诊断：

### 建议
`,
    recommendations: `### 治疗建议
1.
2.

### 随访计划
* 随访时间：
* 随访项目：
* 注意事项：
`,
  },
  preoperative: {
    name: '术前评估模板',
    findings: `### 术前影像评估
**手术指征：**

**解剖评估：**
* 关键结构位置：
* 血管分布：
* 组织毗邻关系：

**风险评估：**
* 难度等级：
* 潜在并发症：
`,
    recommendations: `### 手术方案建议
**手术入路：**

**器械准备：**

**注意事项：**
1.
2.
`,
  },
  postoperative: {
    name: '术后评估模板',
    findings: `### 术后影像评估
**手术完成度：**
* 完全切除/部分切除/姑息治疗

**术后改变：**
* 术区表现：
* 邻近结构影响：
* 并发症征象：

**残余病灶：**
* 有/无
* 位置：
* 大小：
`,
    recommendations: `### 术后管理建议
**进一步治疗：**
* 辅助治疗：
* 康复计划：

**随访安排：**
* 随访频率：
* 随访项目：
`,
  },
  multidisciplinary: {
    name: '多学科会诊模板',
    findings: `### 各学科评估意见

**影像科意见：**


**外科意见：**


**肿瘤科意见：**


**病理科意见：**


### 综合评估
`,
    recommendations: `### 治疗方案共识
**推荐方案：**

**理由：**

**实施计划：**
1.
2.

**预期结果：**
`,
  },
};

// 模板选择器
interface TemplateSelectorProps {
  onSelect: (template: typeof REVIEW_TEMPLATES[keyof typeof REVIEW_TEMPLATES]) => void;
  className?: string;
}

function TemplateSelector({ onSelect, className }: TemplateSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={cn('relative', className)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 text-sm border rounded-lg hover:bg-gray-50 transition-colors"
      >
        <FileText className="w-4 h-4" />
        <span>选择模板</span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-full mt-1 z-20 w-64 bg-white rounded-lg shadow-xl border">
            <div className="p-2">
              <div className="text-xs font-medium text-gray-500 px-2 py-1">评审模板</div>
              {Object.entries(REVIEW_TEMPLATES).map(([key, template]) => (
                <button
                  key={key}
                  onClick={() => {
                    onSelect(template);
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <div className="font-medium text-gray-900">{template.name}</div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

interface ReviewFormProps {
  caseId: string;
  existingReview?: Review;
  onSubmit: (data: ReviewCreateDto | ReviewUpdateDto) => Promise<void>;
  onSaveDraft?: (data: Partial<ReviewCreateDto>) => Promise<void>;
  onCancel?: () => void;
  readOnly?: boolean;
  className?: string;
}

export function ReviewForm({
  caseId,
  existingReview,
  onSubmit,
  onSaveDraft,
  onCancel,
  readOnly = false,
  className,
}: ReviewFormProps) {
  const [conclusion, setConclusion] = useState<ReviewConclusion>(
    existingReview?.conclusion || 'needs_revision'
  );
  const [findings, setFindings] = useState(existingReview?.findings || '');
  const [recommendations, setRecommendations] = useState(existingReview?.recommendations || '');
  const [followUpRequired, setFollowUpRequired] = useState(
    existingReview?.followUpRequired || false
  );
  const [followUpDate, setFollowUpDate] = useState(existingReview?.followUpDate || '');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [draftLastSaved, setDraftLastSaved] = useState<Date | null>(null);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 自动保存草稿
  useEffect(() => {
    if (!onSaveDraft || readOnly) return;

    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = setTimeout(async () => {
      try {
        await onSaveDraft({
          conclusion,
          findings,
          recommendations,
          followUpRequired,
          followUpDate,
        });
        setDraftLastSaved(new Date());
      } catch (error) {
        console.error('自动保存草稿失败:', error);
      }
    }, 2000); // 2秒后自动保存

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [conclusion, findings, recommendations, followUpRequired, followUpDate, onSaveDraft, readOnly]);

  // 验证表单
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!findings.trim()) {
      newErrors.findings = '请填写评审发现';
    }

    if (followUpRequired && !followUpDate) {
      newErrors.followUpDate = '请选择随访日期';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 提交评审
  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const data: ReviewCreateDto | ReviewUpdateDto = {
        conclusion,
        findings,
        recommendations,
        followUpRequired,
        followUpDate: followUpRequired ? followUpDate : undefined,
      };

      await onSubmit(data);
      setShowSubmitConfirm(false);
    } catch (error) {
      console.error('提交评审失败:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 选择模板
  const handleSelectTemplate = (template: typeof REVIEW_TEMPLATES[keyof typeof REVIEW_TEMPLATES]) => {
    setFindings(template.findings);
    setRecommendations(template.recommendations);
  };

  // 格式化最后保存时间
  const formatLastSaved = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);

    if (seconds < 60) return '刚刚保存';
    if (minutes < 60) return `${minutes} 分钟前保存`;
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">评审结论</h3>
        <div className="flex items-center gap-2">
          {draftLastSaved && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              <span>{formatLastSaved(draftLastSaved)}</span>
            </div>
          )}
          {!readOnly && (
            <TemplateSelector onSelect={handleSelectTemplate} />
          )}
        </div>
      </div>

      {/* 评审结论选择 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          评审结论 <span className="text-red-500">*</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(ReviewConclusionConfig) as ReviewConclusion[]).map((key) => (
            <button
              key={key}
              onClick={() => setConclusion(key)}
              disabled={readOnly}
              className={cn(
                'px-4 py-2 rounded-lg border-2 transition-all',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                conclusion === key
                  ? `${getConclusionColor(key)} border-current`
                  : 'border-gray-300 hover:border-gray-400'
              )}
            >
              {ReviewConclusionConfig[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* 评审发现 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          评审发现 <span className="text-red-500">*</span>
        </label>
        <MarkdownEditor
          value={findings}
          onChange={setFindings}
          placeholder="详细描述影像发现、诊断意见等..."
          minHeight={200}
          readOnly={readOnly}
          className={errors.findings ? 'border-red-500' : ''}
        />
        {errors.findings && (
          <p className="text-xs text-red-500 mt-1">{errors.findings}</p>
        )}
      </div>

      {/* 建议 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          治疗建议
        </label>
        <MarkdownEditor
          value={recommendations}
          onChange={setRecommendations}
          placeholder="输入治疗建议、随访计划等..."
          minHeight={150}
          readOnly={readOnly}
        />
      </div>

      {/* 随访设置 */}
      <div className="bg-gray-50 rounded-lg p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-medium text-gray-900">需要随访</h4>
            <p className="text-xs text-gray-500">标记此病例是否需要后续随访</p>
          </div>
          <button
            onClick={() => setFollowUpRequired(!followUpRequired)}
            disabled={readOnly}
            className={cn(
              'w-12 h-6 rounded-full transition-colors relative',
              followUpRequired ? 'bg-blue-600' : 'bg-gray-300',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            <div
              className={cn(
                'absolute top-0.5 bottom-0.5 w-5 bg-white rounded-full transition-transform',
                followUpRequired ? 'translate-x-6' : 'translate-x-0.5'
              )}
            />
          </button>
        </div>

        {followUpRequired && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              随访日期 <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              disabled={readOnly}
              className={cn(
                'w-full px-3 py-2 border rounded-lg text-sm',
                'disabled:bg-gray-100 disabled:cursor-not-allowed',
                errors.followUpDate ? 'border-red-500' : ''
              )}
            />
            {errors.followUpDate && (
              <p className="text-xs text-red-500 mt-1">{errors.followUpDate}</p>
            )}
          </div>
        )}
      </div>

      {/* 操作按钮 */}
      {!readOnly && (
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center gap-2">
            {onCancel && (
              <button
                onClick={onCancel}
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                取消
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onSaveDraft && (
              <button
                onClick={async () => {
                  setIsSavingDraft(true);
                  try {
                    await onSaveDraft({
                      conclusion,
                      findings,
                      recommendations,
                      followUpRequired,
                      followUpDate,
                    });
                    setDraftLastSaved(new Date());
                  } finally {
                    setIsSavingDraft(false);
                  }
                }}
                disabled={isSavingDraft || isSubmitting}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors',
                  'bg-gray-100 text-gray-700 hover:bg-gray-200',
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
              >
                <Save className="w-4 h-4" />
                {isSavingDraft ? '保存中...' : '保存草稿'}
              </button>
            )}

            <button
              onClick={() => setShowSubmitConfirm(true)}
              disabled={isSubmitting}
              className={cn(
                'flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors',
                'bg-blue-600 text-white hover:bg-blue-700',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? '提交中...' : '提交评审'}
            </button>
          </div>
        </div>
      )}

      {/* 提交确认弹窗 */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">确认提交评审</h3>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-500">评审结论：</span>
                <span className={cn('font-medium', getConclusionColor(conclusion))}>
                  {ReviewConclusionConfig[conclusion].label}
                </span>
              </div>

              {findings && (
                <div className="text-sm">
                  <span className="text-gray-500">评审发现：</span>
                  <p className="text-gray-900 mt-1 line-clamp-3">{findings}</p>
                </div>
              )}

              {followUpRequired && followUpDate && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-500">随访日期：</span>
                  <span className="font-medium text-gray-900">{followUpDate}</span>
                </div>
              )}

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5" />
                <p className="text-sm text-yellow-800">
                  提交后评审结论将被锁定，如需修改请联系管理员
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowSubmitConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                返回修改
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors',
                  'bg-blue-600 text-white hover:bg-blue-700',
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
              >
                <Check className="w-4 h-4" />
                确认提交
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 辅助函数：获取结论颜色
function getConclusionColor(conclusion: ReviewConclusion): string {
  const colors: Record<ReviewConclusion, string> = {
    approved: 'bg-green-100 text-green-700 border-green-300',
    needs_revision: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    rejected: 'bg-red-100 text-red-700 border-red-300',
    refer_to_specialist: 'bg-blue-100 text-blue-700 border-blue-300',
  };
  return colors[conclusion];
}

export default ReviewForm;
