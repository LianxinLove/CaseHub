/**
 * Review Service
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { CreateReviewDto, UpdateReviewDto, QueryReviewDto } from './dto';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
  ) {}

  /**
   * Create a new review
   */
  async create(createReviewDto: CreateReviewDto): Promise<Review> {
    const newReview = this.reviewRepository.create(createReviewDto);
    return await this.reviewRepository.save(newReview);
  }

  /**
   * Find all reviews with pagination and filtering
   */
  async findAll(query: QueryReviewDto) {
    const {
      caseId,
      status,
      reviewer,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.reviewRepository.createQueryBuilder('review');

    // Case filter
    if (caseId) {
      queryBuilder.andWhere('review.caseId = :caseId', { caseId });
    }

    // Status filter
    if (status) {
      queryBuilder.andWhere('review.status = :status', { status });
    }

    // Reviewer filter
    if (reviewer) {
      queryBuilder.andWhere('review.reviewer LIKE :reviewer', {
        reviewer: `%${reviewer}%`,
      });
    }

    // Sorting
    const validSortFields = [
      'createdAt',
      'updatedAt',
      'title',
      'reviewDate',
      'status',
    ];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`review.${sortField}`, sortOrder);

    // Pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Get data and total count
    const [items, total] = await queryBuilder.getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Find a review by ID
   */
  async findOne(id: string): Promise<Review> {
    const review = await this.reviewRepository.findOne({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }

    return review;
  }

  /**
   * Update a review
   */
  async update(id: string, updateReviewDto: UpdateReviewDto): Promise<Review> {
    const review = await this.findOne(id);
    Object.assign(review, updateReviewDto);
    return await this.reviewRepository.save(review);
  }

  /**
   * Delete a review
   */
  async remove(id: string): Promise<void> {
    const review = await this.findOne(id);
    await this.reviewRepository.remove(review);
  }

  /**
   * Get reviews by case ID
   */
  async findByCaseId(caseId: string): Promise<Review[]> {
    return await this.reviewRepository.find({
      where: { caseId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Submit review for approval
   */
  async submit(id: string): Promise<Review> {
    const review = await this.findOne(id);
    review.status = 'submitted';
    return await this.reviewRepository.save(review);
  }

  /**
   * Approve or reject review
   */
  async conclude(
    id: string,
    conclusion: 'approved' | 'rejected' | 'approved_with_changes',
  ): Promise<Review> {
    const review = await this.findOne(id);
    review.conclusion = conclusion;
    review.status = 'approved';
    return await this.reviewRepository.save(review);
  }
}
