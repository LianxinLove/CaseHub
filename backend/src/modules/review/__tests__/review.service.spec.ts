import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { ReviewService } from '../review.service';
import { Review, ReviewStatus } from '../entities/review.entity';
import { CreateReviewDto, UpdateReviewDto, QueryReviewDto } from '../dto';

describe('ReviewService', () => {
  let service: ReviewService;
  let repository: Repository<Review>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewService,
        {
          provide: getRepositoryToken(Review),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<ReviewService>(ReviewService);
    repository = module.get<Repository<Review>>(getRepositoryToken(Review));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new review successfully', async () => {
      const createReviewDto: CreateReviewDto = {
        caseId: 'case-1',
        title: 'Test Review',
        reviewer: 'Dr. Smith',
        content: 'Test content',
      };

      const mockReview = {
        id: '1',
        ...createReviewDto,
        status: ReviewStatus.DRAFT,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRepository.create.mockReturnValue(mockReview);
      mockRepository.save.mockResolvedValue(mockReview);

      const result = await service.create(createReviewDto);

      expect(result).toEqual(mockReview);
      expect(repository.create).toHaveBeenCalledWith(createReviewDto);
      expect(repository.save).toHaveBeenCalledWith(mockReview);
    });

    it('should handle creation error', async () => {
      const createReviewDto: CreateReviewDto = {
        caseId: 'case-1',
        title: 'Test Review',
        reviewer: 'Dr. Smith',
      };

      mockRepository.create.mockReturnValue(createReviewDto);
      mockRepository.save.mockRejectedValue(new Error('Database error'));

      await expect(service.create(createReviewDto)).rejects.toThrow('Database error');
    });
  });

  describe('findAll', () => {
    it('should return paginated reviews without filters', async () => {
      const mockReviews = [
        { id: '1', title: 'Review 1' },
        { id: '2', title: 'Review 2' },
      ];

      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([mockReviews, 2]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryReviewDto = {};
      const result = await service.findAll(query);

      expect(result).toEqual({
        items: mockReviews,
        total: 2,
        page: 1,
        limit: 20,
        totalPages: 1,
      });
    });

    it('should apply caseId filter', async () => {
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryReviewDto = { caseId: 'case-1' };
      await service.findAll(query);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('review.caseId = :caseId', {
        caseId: 'case-1',
      });
    });

    it('should apply status filter', async () => {
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryReviewDto = { status: ReviewStatus.SUBMITTED };
      await service.findAll(query);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('review.status = :status', {
        status: ReviewStatus.SUBMITTED,
      });
    });

    it('should apply reviewer filter with LIKE', async () => {
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryReviewDto = { reviewer: 'Smith' };
      await service.findAll(query);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'review.reviewer LIKE :reviewer',
        { reviewer: '%Smith%' }
      );
    });

    it('should apply multiple filters', async () => {
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryReviewDto = {
        caseId: 'case-1',
        status: ReviewStatus.APPROVED,
        reviewer: 'Smith',
      };
      await service.findAll(query);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledTimes(3);
    });

    it('should use default sort field when invalid field provided', async () => {
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryReviewDto = { sortBy: 'invalidField' };
      await service.findAll(query);

      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('review.createdAt', 'DESC');
    });
  });

  describe('findOne', () => {
    it('should return review by ID', async () => {
      const mockReview = {
        id: '1',
        title: 'Test Review',
        status: ReviewStatus.DRAFT,
      };

      mockRepository.findOne.mockResolvedValue(mockReview);

      const result = await service.findOne('1');

      expect(result).toEqual(mockReview);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should throw NotFoundException when review not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent')).rejects.toThrow(NotFoundException);
      await expect(service.findOne('non-existent')).rejects.toThrow(
        'Review with ID non-existent not found'
      );
    });
  });

  describe('update', () => {
    it('should update review successfully', async () => {
      const existingReview = { id: '1', title: 'Old Title' };
      const updateReviewDto: UpdateReviewDto = { title: 'New Title' };
      const updatedReview = { ...existingReview, ...updateReviewDto };

      mockRepository.findOne.mockResolvedValue(existingReview);
      mockRepository.save.mockResolvedValue(updatedReview);

      const result = await service.update('1', updateReviewDto);

      expect(result).toEqual(updatedReview);
      expect(repository.save).toHaveBeenCalledWith(updatedReview);
    });

    it('should throw error when updating non-existent review', async () => {
      mockRepository.findOne.mockRejectedValue(
        new NotFoundException('Review with ID non-existent not found')
      );

      await expect(service.update('non-existent', { title: 'New' })).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('remove', () => {
    it('should delete review successfully', async () => {
      const mockReview = { id: '1', title: 'Test Review' };

      mockRepository.findOne.mockResolvedValue(mockReview);
      mockRepository.remove.mockResolvedValue(undefined);

      await service.remove('1');

      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(repository.remove).toHaveBeenCalledWith(mockReview);
    });

    it('should throw error when deleting non-existent review', async () => {
      mockRepository.findOne.mockRejectedValue(
        new NotFoundException('Review with ID non-existent not found')
      );

      await expect(service.remove('non-existent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByCaseId', () => {
    it('should return reviews sorted by createdAt descending', async () => {
      const mockReviews = [
        { id: 'review-1', createdAt: new Date('2024-01-02') },
        { id: 'review-2', createdAt: new Date('2024-01-01') },
      ];

      mockRepository.find.mockResolvedValue(mockReviews);

      const result = await service.findByCaseId('case-1');

      expect(result).toEqual(mockReviews);
      expect(repository.find).toHaveBeenCalledWith({
        where: { caseId: 'case-1' },
        order: { createdAt: 'DESC' },
      });
    });

    it('should return empty array when no reviews found', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.findByCaseId('non-existent-case');

      expect(result).toEqual([]);
    });
  });

  describe('submit', () => {
    it('should submit review successfully', async () => {
      const draftReview = {
        id: '1',
        title: 'Test Review',
        status: ReviewStatus.DRAFT,
      };

      const submittedReview = {
        ...draftReview,
        status: ReviewStatus.SUBMITTED,
      };

      mockRepository.findOne.mockResolvedValue(draftReview);
      mockRepository.save.mockResolvedValue(submittedReview);

      const result = await service.submit('1');

      expect(result.status).toBe(ReviewStatus.SUBMITTED);
      expect(repository.save).toHaveBeenCalledWith(submittedReview);
    });

    it('should throw error when submitting non-existent review', async () => {
      mockRepository.findOne.mockRejectedValue(
        new NotFoundException('Review with ID non-existent not found')
      );

      await expect(service.submit('non-existent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('conclude', () => {
    it('should approve review successfully', async () => {
      const submittedReview = {
        id: '1',
        title: 'Test Review',
        status: ReviewStatus.SUBMITTED,
        conclusion: null,
      };

      const concludedReview = {
        ...submittedReview,
        conclusion: 'approved',
        status: ReviewStatus.APPROVED,
      };

      mockRepository.findOne.mockResolvedValue(submittedReview);
      mockRepository.save.mockResolvedValue(concludedReview);

      const result = await service.conclude('1', 'approved');

      expect(result.conclusion).toBe('approved');
      expect(result.status).toBe(ReviewStatus.APPROVED);
      expect(repository.save).toHaveBeenCalledWith(concludedReview);
    });

    it('should reject review successfully', async () => {
      const submittedReview = {
        id: '1',
        title: 'Test Review',
        status: ReviewStatus.SUBMITTED,
        conclusion: null,
      };

      const concludedReview = {
        ...submittedReview,
        conclusion: 'rejected',
        status: ReviewStatus.APPROVED,
      };

      mockRepository.findOne.mockResolvedValue(submittedReview);
      mockRepository.save.mockResolvedValue(concludedReview);

      const result = await service.conclude('1', 'rejected');

      expect(result.conclusion).toBe('rejected');
      expect(result.status).toBe(ReviewStatus.APPROVED);
    });

    it('should approve review with changes successfully', async () => {
      const submittedReview = {
        id: '1',
        title: 'Test Review',
        status: ReviewStatus.SUBMITTED,
        conclusion: null,
      };

      const concludedReview = {
        ...submittedReview,
        conclusion: 'approved_with_changes',
        status: ReviewStatus.APPROVED,
      };

      mockRepository.findOne.mockResolvedValue(submittedReview);
      mockRepository.save.mockResolvedValue(concludedReview);

      const result = await service.conclude('1', 'approved_with_changes');

      expect(result.conclusion).toBe('approved_with_changes');
      expect(result.status).toBe(ReviewStatus.APPROVED);
    });

    it('should throw error when concluding non-existent review', async () => {
      mockRepository.findOne.mockRejectedValue(
        new NotFoundException('Review with ID non-existent not found')
      );

      await expect(service.conclude('non-existent', 'approved')).rejects.toThrow(
        NotFoundException
      );
    });
  });
});
