/**
 * Review Service Enhanced - 评审服务增强
 */

import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { ReviewHistory, ReviewHistoryAction, ReviewDraft } from './entities/review-history.entity';
import { CreateReviewDto, UpdateReviewDto, QueryReviewDto } from './dto';

interface ReviewWorkflowState {
  currentStatus: string;
  canEdit: boolean;
  canSubmit: boolean;
  canApprove: boolean;
  canReject: boolean;
  locked: boolean;
  lockedBy?: string;
  lockedAt?: Date;
  lastModified: Date;
  history: ReviewHistory[];
}

@Injectable()
export class ReviewServiceEnhanced {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    @InjectRepository(ReviewHistory)
    private readonly historyRepository: Repository<ReviewHistory>,
    @InjectRepository(ReviewDraft)
    private readonly draftRepository: Repository<ReviewDraft>,
  ) {}

  /**
   * Get review workflow state
   */
  async getWorkflowState(reviewId: string): Promise<ReviewWorkflowState> {
    const review = await this.reviewRepository.findOne({
      where: { id: reviewId },
    });

    if (!review) {
      throw new NotFoundException(`Review with ID ${reviewId} not found`);
    }

    const history = await this.historyRepository.find({
      where: { reviewId },
      order: { timestamp: 'DESC' },
      take: 10,
    });

    // Determine state based on review status and history
    const state: ReviewWorkflowState = {
      currentStatus: review.status,
      canEdit: review.status === 'draft',
      canSubmit: review.status === 'draft',
      canApprove: review.status === 'submitted',
      canReject: review.status === 'submitted',
      locked: review.status !== 'draft',
      lastModified: review.updatedAt,
      history,
    };

    return state;
  }

  /**
   * Create review with history tracking
   */
  async createWithHistory(
    createReviewDto: CreateReviewDto,
    actor: string,
    actorRole?: string
  ): Promise<Review> {
    const newReview = this.reviewRepository.create(createReviewDto);
    const savedReview = await this.reviewRepository.save(newReview);

    // Record history
    await this.recordHistory(savedReview.id, ReviewHistoryAction.CREATED, actor, actorRole);

    return savedReview;
  }

  /**
   * Update review with change tracking
   */
  async updateWithHistory(
    id: string,
    updateReviewDto: UpdateReviewDto,
    actor: string,
    actorRole?: string
  ): Promise<Review> {
    const review = await this.reviewRepository.findOne({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }

    // Check if review is locked
    if (review.status !== 'draft') {
      throw new ConflictException('Review is locked and cannot be modified');
    }

    // Track changes
    const changes: Array<{ field: string; oldValue?: any; newValue?: any }> = [];
    for (const [key, value] of Object.entries(updateReviewDto)) {
      if (value !== undefined && review[key] !== value) {
        changes.push({
          field: key,
          oldValue: review[key],
          newValue: value,
        });
      }
    }

    Object.assign(review, updateReviewDto);
    const savedReview = await this.reviewRepository.save(review);

    // Record history if there were changes
    if (changes.length > 0) {
      await this.recordHistory(
        id,
        ReviewHistoryAction.UPDATED,
        actor,
        actorRole,
        changes
      );
    }

    return savedReview;
  }

  /**
   * Submit review for approval
   */
  async submitForApproval(
    id: string,
    actor: string,
    actorRole?: string
  ): Promise<Review> {
    const review = await this.reviewRepository.findOne({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }

    if (review.status !== 'draft') {
      throw new ConflictException('Only draft reviews can be submitted');
    }

    review.status = 'submitted';
    const savedReview = await this.reviewRepository.save(review);

    // Record history
    await this.recordHistory(
      id,
      ReviewHistoryAction.SUBMITTED,
      actor,
      actorRole
    );

    return savedReview;
  }

  /**
   * Approve review
   */
  async approveReview(
    id: string,
    actor: string,
    actorRole?: string,
    comment?: string
  ): Promise<Review> {
    const review = await this.reviewRepository.findOne({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }

    if (review.status !== 'submitted') {
      throw new ConflictException('Only submitted reviews can be approved');
    }

    review.status = 'approved';
    review.conclusion = ReviewConclusion.APPROVED;
    const savedReview = await this.reviewRepository.save(review);

    // Record history
    await this.recordHistory(
      id,
      ReviewHistoryAction.APPROVED,
      actor,
      actorRole,
      undefined,
      comment
    );

    return savedReview;
  }

  /**
   * Reject review
   */
  async rejectReview(
    id: string,
    actor: string,
    actorRole?: string,
    comment?: string
  ): Promise<Review> {
    const review = await this.reviewRepository.findOne({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }

    if (review.status !== 'submitted') {
      throw new ConflictException('Only submitted reviews can be rejected');
    }

    review.status = 'revision_required';
    review.conclusion = ReviewConclusion.REJECTED;
    const savedReview = await this.reviewRepository.save(review);

    // Record history
    await this.recordHistory(
      id,
      ReviewHistoryAction.REJECTED,
      actor,
      actorRole,
      undefined,
      comment
    );

    return savedReview;
  }

  /**
   * Save draft
   */
  async saveDraft(
    caseId: string,
    author: string,
    content: ReviewDraft['content']
  ): Promise<ReviewDraft> {
    // Check for existing active draft
    const existingDraft = await this.draftRepository.findOne({
      where: { caseId, author, isActive: true },
    });

    if (existingDraft) {
      existingDraft.content = content;
      existingDraft.lastSaved = new Date();
      return this.draftRepository.save(existingDraft);
    }

    const newDraft = this.draftRepository.create({
      caseId,
      author,
      content,
      lastSaved: new Date(),
    });

    return this.draftRepository.save(newDraft);
  }

  /**
   * Get user's drafts
   */
  async getDrafts(author: string): Promise<ReviewDraft[]> {
    return this.draftRepository.find({
      where: { author, isActive: true },
      order: { lastSaved: 'DESC' },
    });
  }

  /**
   * Load draft
   */
  async loadDraft(draftId: string): Promise<ReviewDraft> {
    const draft = await this.draftRepository.findOne({
      where: { id: draftId, isActive: true },
    });

    if (!draft) {
      throw new NotFoundException(`Draft with ID ${draftId} not found`);
    }

    return draft;
  }

  /**
   * Delete draft
   */
  async deleteDraft(draftId: string): Promise<void> {
    const draft = await this.draftRepository.findOne({
      where: { id: draftId },
    });

    if (!draft) {
      throw new NotFoundException(`Draft with ID ${draftId} not found`);
    }

    draft.isActive = false;
    await this.draftRepository.save(draft);
  }

  /**
   * Get review history
   */
  async getHistory(reviewId: string): Promise<ReviewHistory[]> {
    return this.historyRepository.find({
      where: { reviewId },
      order: { timestamp: 'DESC' },
    });
  }

  /**
   * Add comment to review
   */
  async addComment(
    reviewId: string,
    comment: string,
    actor: string,
    actorRole?: string
  ): Promise<ReviewHistory> {
    return this.recordHistory(
      reviewId,
      ReviewHistoryAction.COMMENTED,
      actor,
      actorRole,
      undefined,
      comment
    );
  }

  /**
   * Record history entry
   */
  private async recordHistory(
    reviewId: string,
    action: ReviewHistoryAction,
    actor: string,
    actorRole?: string,
    changes?: Array<{ field: string; oldValue?: any; newValue?: any }>,
    comment?: string
  ): Promise<ReviewHistory> {
    const history = this.historyRepository.create({
      reviewId,
      action,
      actor,
      actorRole,
      changes,
      comment,
      timestamp: new Date(),
    });

    return this.historyRepository.save(history);
  }

  /**
   * Get review statistics
   */
  async getStatistics(filters?: {
    startDate?: Date;
    endDate?: Date;
    reviewer?: string;
  }): Promise<{
    total: number;
    byStatus: Record<string, number>;
    byConclusion: Record<string, number>;
    averageReviewTime: number;
    pendingReviews: number;
  }> {
    const qb = this.reviewRepository.createQueryBuilder('review');

    if (filters?.startDate) {
      qb.andWhere('review.createdAt >= :startDate', {
        startDate: filters.startDate,
      });
    }

    if (filters?.endDate) {
      qb.andWhere('review.createdAt <= :endDate', {
        endDate: filters.endDate,
      });
    }

    if (filters?.reviewer) {
      qb.andWhere('review.reviewer = :reviewer', {
        reviewer: filters.reviewer,
      });
    }

    const reviews = await qb.getMany();

    const byStatus: Record<string, number> = {};
    const byConclusion: Record<string, number> = {};
    let totalReviewTime = 0;
    let reviewTimeCount = 0;

    reviews.forEach((review) => {
      byStatus[review.status] = (byStatus[review.status] || 0) + 1;
      if (review.conclusion) {
        byConclusion[review.conclusion] = (byConclusion[review.conclusion] || 0) + 1;
      }

      // Calculate review time (from creation to approval)
      if (review.status === 'approved' && review.reviewDate) {
        const reviewTime = review.reviewDate.getTime() - review.createdAt.getTime();
        totalReviewTime += reviewTime;
        reviewTimeCount++;
      }
    });

    return {
      total: reviews.length,
      byStatus,
      byConclusion,
      averageReviewTime: reviewTimeCount > 0 ? totalReviewTime / reviewTimeCount : 0,
      pendingReviews: byStatus['submitted'] || 0,
    };
  }

  /**
   * Get pending reviews (submitted but not approved)
   */
  async getPendingReviews(limit: number = 20): Promise<Review[]> {
    return this.reviewRepository.find({
      where: { status: 'submitted' },
      order: { createdAt: 'ASC' },
      take: limit,
    });
  }

  /**
   * Cleanup old drafts
   */
  async cleanupOldDrafts(olderThanDays: number = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

    const result = await this.draftRepository
      .createQueryBuilder('draft')
      .where('draft.lastSaved < :cutoffDate', { cutoffDate })
      .update()
      .set({ isActive: false })
      .execute();

    return result.affected || 0;
  }
}

// Export ReviewConclusion enum for use
export enum ReviewConclusion {
  APPROVED = 'approved',
  APPROVED_WITH_CHANGES = 'approved_with_changes',
  REJECTED = 'rejected',
  NEEDS_REVIEW = 'needs_review',
}
