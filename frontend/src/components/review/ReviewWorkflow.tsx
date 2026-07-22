/**
 * 评审工作流组件
 * 支持评审流程状态管理、草稿保存、结论变更流程
 */

import { useState, useEffect } from 'react';
import { Clock, Edit3, Lock, User, FileText, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { cn } from '@/utils';
import type { Review, ReviewConclusion } from '@/types/review.types';
import { ReviewConclusionConfig } from '@/types/review.types';

// 评审状态
export type ReviewStatus = 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected';

// 评审历史记录
export interface ReviewHistory {
  id: string;
  reviewId: string;
  action: 'created' | 'updated' | 'submitted' | 'approved' | 'rejected' | 'locked';
  actor: string;
  actorRole?: string;
  timestamp: string;
  changes?: {
        field: string;
        oldValue?: any;
        newValue?: any;
      }[];
  comment?: string;
}

// 评审工作流状态
export interface ReviewWorkflowState {
  currentStatus: ReviewStatus;
  canEdit: boolean;
  canSubmit: boolean;
  canApprove: boolean;
  canReject: boolean;
  locked: boolean;
  lockedBy?: string;
  lockedAt?: string;
  lastModified: string;
  history: ReviewHistory[];
}

interface ReviewWorkflowProps {
  caseId: string;
  review?: Review;
  workflowState?: ReviewWorkflowState;
  onEdit?: () => void;
  onSubmit?: () => void;
  onApprove?: (comment: string) => void;
  onReject?: (comment: string) => void;
  onRequestUnlock?: () => void;
  className?: string;
}

// 状态徽章
function StatusBadge({ status, className }: { status: ReviewStatus; className?: string }) {
  const config: Record<ReviewStatus, { label: string; icon: typeof CheckCircle; color: string }> = {
    draft: { label: '草稿', icon: FileText, color: 'bg-gray-100 text-gray-700' },
    submitted: { label: '已提交', icon: Clock, color: 'bg-blue-100 text-blue-700' },
    under_review: { label: '审核中', icon: Clock, color: 'bg-yellow-100 text-yellow-700' },
    approved: { label: '已批准', icon: CheckCircle, color: 'bg-green-100 text-green-700' },
    rejected: { label: '已拒绝', icon: XCircle, color: 'bg-red-100 text-red-700' },
  };

  const { label, icon: Icon, color } = config[status];

  return (
    <div className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium', color, className)}>
      <Icon className="w-3.5 h-3.5" />
      <span>{label}</span>
    </div>
  );
}

// 审批操作弹窗
interface ApprovalModalProps {
  isOpen: boolean;
  type: 'approve' | 'reject';
  onSubmit: (comment: string) => void;
  onCancel: () => void;
}

function ApprovalModal({ isOpen, type, onSubmit, onCancel }: ApprovalModalProps) {
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit(comment);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {type === 'approve' ? '批准评审结论' : '拒绝评审结论'}
        </h3>

        <div className="space-y-4 mb-6">
          {type === 'approve' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-sm text-green-800">
                确认批准此评审结论？批准后病例将进入下一阶段。
              </p>
            </div>
          )}

          {type === 'reject' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5" />
              <p className="text-sm text-red-800">
                拒绝后评审结论将被退回给评审人修改。
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              审批意见 {type === 'reject' && <span className="text-red-500">*</span>}
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="请输入审批意见..."
              className="w-full px-3 py-2 border rounded-lg text-sm resize-none"
              rows={3}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || (type === 'reject' && !comment.trim())}
            className={cn(
              'px-4 py-2 text-sm font-medium rounded-lg transition-colors',
              type === 'approve'
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-red-600 text-white hover:bg-red-700',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            {isSubmitting ? '处理中...' : type === 'approve' ? '确认批准' : '确认拒绝'}
          </button>
        </div>
      </div>
    </div>
  );
}

// 历史记录项
interface HistoryItemProps {
  history: ReviewHistory;
}

function HistoryItem({ history }: HistoryItemProps) {
  const getActionInfo = () => {
    switch (history.action) {
      case 'created':
        return { label: '创建评审', color: 'text-blue-600', icon: FileText };
      case 'updated':
        return { label: '更新内容', color: 'text-yellow-600', icon: Edit3 };
      case 'submitted':
        return { label: '提交评审', color: 'text-green-600', icon: CheckCircle };
      case 'approved':
        return { label: '审批通过', color: 'text-green-600', icon: CheckCircle };
      case 'rejected':
        return { label: '审批拒绝', color: 'text-red-600', icon: XCircle };
      case 'locked':
        return { label: '锁定评审', color: 'text-gray-600', icon: Lock };
      default:
        return { label: history.action, color: 'text-gray-600', icon: FileText };
    }
  };

  const { label, color, icon: Icon } = getActionInfo();
  const date = new Date(history.timestamp);

  return (
    <div className="flex items-start gap-3 pb-4 border-b last:border-0 last:pb-0">
      <div className={cn('w-8 h-8 rounded-full flex items-center justify-center', 'bg-gray-100')}>
        <Icon className={cn('w-4 h-4', color)} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-gray-900">{history.actor}</span>
          {history.actorRole && (
            <span className="text-xs text-gray-500">({history.actorRole})</span>
          )}
          <span className="text-xs text-gray-500">•</span>
          <span className={cn('text-xs', color)}>{label}</span>
        </div>

        {history.changes && history.changes.length > 0 && (
          <div className="mt-2 text-xs">
            <span className="text-gray-500">变更内容：</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {history.changes.map((change, index) => (
                <span
                  key={index}
                  className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded"
                >
                  {change.field}
                </span>
              ))}
            </div>
          </div>
        )}

        {history.comment && (
          <p className="mt-2 text-sm text-gray-600 line-clamp-2">{history.comment}</p>
        )}

        <p className="mt-1 text-xs text-gray-400">
          {date.toLocaleString('zh-CN')}
        </p>
      </div>
    </div>
  );
}

export function ReviewWorkflow({
  caseId,
  review,
  workflowState,
  onEdit,
  onSubmit,
  onApprove,
  onReject,
  onRequestUnlock,
  className,
}: ReviewWorkflowProps) {
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalType, setApprovalType] = useState<'approve' | 'reject'>('approve');
  const [comment, setComment] = useState('');

  // 默认工作流状态（如果没有提供）
  const defaultWorkflowState: ReviewWorkflowState = {
    currentStatus: review ? 'submitted' : 'draft',
    canEdit: !review,
    canSubmit: !review,
    canApprove: false,
    canReject: false,
    locked: false,
    lastModified: review?.updatedAt || new Date().toISOString(),
    history: [],
  };

  const state = workflowState || defaultWorkflowState;

  const handleApprove = async (comment: string) => {
    await onApprove?.(comment);
    setShowApprovalModal(false);
  };

  const handleReject = async (comment: string) => {
    await onReject?.(comment);
    setShowApprovalModal(false);
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* 状态栏 */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <StatusBadge status={state.currentStatus} />
            {state.locked && state.lockedBy && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Lock className="w-3.5 h-3.5" />
                <span>由 {state.lockedBy} 编辑</span>
              </div>
            )}
          </div>
          <div className="text-xs text-gray-500">
            最后修改: {new Date(state.lastModified).toLocaleString('zh-CN')}
          </div>
        </div>

        {/* 进度指示器 */}
        <div className="flex items-center gap-2">
          <div className={cn(
            'flex-1 h-1 rounded-full',
            state.currentStatus === 'draft' ? 'bg-gray-200' : 'bg-green-500'
          )} />
          <div className={cn(
            'flex-1 h-1 rounded-full',
            ['submitted', 'under_review', 'approved', 'rejected'].includes(state.currentStatus)
              ? 'bg-green-500'
              : 'bg-gray-200'
          )} />
          <div className={cn(
            'flex-1 h-1 rounded-full',
            ['approved', 'rejected'].includes(state.currentStatus) ? 'bg-green-500' : 'bg-gray-200'
          )} />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>草稿</span>
          <span>审核中</span>
          <span>完成</span>
        </div>
      </div>

      {/* 锁定提示 */}
      {state.locked && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <Lock className="w-4 h-4 text-yellow-600 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-yellow-800">
                评审结论当前被锁定，仅 {state.lockedBy} 可以编辑。
              </p>
              {onRequestUnlock && (
                <button
                  onClick={onRequestUnlock}
                  className="mt-2 text-xs text-yellow-700 hover:text-yellow-900 font-medium"
                >
                  请求解锁权限
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 操作按钮 */}
      {!state.locked && (
        <div className="flex items-center gap-2">
          {state.canEdit && onEdit && (
            <button
              onClick={onEdit}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              编辑评审
            </button>
          )}

          {state.canSubmit && onSubmit && (
            <button
              onClick={onSubmit}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors"
            >
              <CheckCircle className="w-4 h-4" />
              提交审核
            </button>
          )}

          {state.canApprove && (
            <button
              onClick={() => {
                setApprovalType('approve');
                setShowApprovalModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-green-600 text-white hover:bg-green-700 rounded-lg transition-colors"
            >
              <CheckCircle className="w-4 h-4" />
              批准
            </button>
          )}

          {state.canReject && (
            <button
              onClick={() => {
                setApprovalType('reject');
                setShowApprovalModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors"
            >
              <XCircle className="w-4 h-4" />
              拒绝
            </button>
          )}
        </div>
      )}

      {/* 历史记录 */}
      {state.history && state.history.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-3">操作历史</h4>
          <div className="space-y-0">
            {state.history.map((history) => (
              <HistoryItem key={history.id} history={history} />
            ))}
          </div>
        </div>
      )}

      {/* 审批弹窗 */}
      <ApprovalModal
        isOpen={showApprovalModal}
        type={approvalType}
        onSubmit={approvalType === 'approve' ? handleApprove : handleReject}
        onCancel={() => setShowApprovalModal(false)}
      />
    </div>
  );
}

// 草稿管理组件
export function DraftManager({
  drafts,
  onLoadDraft,
  onDeleteDraft,
  className,
}: {
  drafts: Array<{ id: string; caseId: string; content: Partial<Review>; savedAt: string }>;
  onLoadDraft: (draft: any) => void;
  onDeleteDraft: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={cn('space-y-3', className)}>
      <h4 className="text-sm font-semibold text-gray-900">草稿箱 ({drafts.length})</h4>

      {drafts.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-500">暂无草稿</p>
        </div>
      ) : (
        <div className="space-y-2">
          {drafts.map((draft) => (
            <div
              key={draft.id}
              className="flex items-center justify-between p-3 bg-white border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900">
                    病例 {draft.caseId.slice(0, 8)}
                  </span>
                  <StatusBadge status="draft" />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  保存于 {new Date(draft.savedAt).toLocaleString('zh-CN')}
                </p>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => onLoadDraft(draft)}
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                  title="加载草稿"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDeleteDraft(draft.id)}
                  className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                  title="删除草稿"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ReviewWorkflow;
