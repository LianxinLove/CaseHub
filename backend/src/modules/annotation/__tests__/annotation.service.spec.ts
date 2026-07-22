import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { AnnotationService } from '../annotation.service';
import { Annotation, AnnotationType } from '../entities/annotation.entity';
import { CreateAnnotationDto, UpdateAnnotationDto, QueryAnnotationDto } from '../dto';

describe('AnnotationService', () => {
  let service: AnnotationService;
  let repository: Repository<Annotation>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    remove: jest.fn(),
    delete: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnnotationService,
        {
          provide: getRepositoryToken(Annotation),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<AnnotationService>(AnnotationService);
    repository = module.get<Repository<Annotation>>(getRepositoryToken(Annotation));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new annotation successfully', async () => {
      const createAnnotationDto: CreateAnnotationDto = {
        assetId: 'asset-1',
        type: AnnotationType.POINT,
        title: 'Test Annotation',
        content: 'Test content',
        x: 100,
        y: 200,
      };

      const mockAnnotation = {
        id: '1',
        ...createAnnotationDto,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRepository.create.mockReturnValue(mockAnnotation);
      mockRepository.save.mockResolvedValue(mockAnnotation);

      const result = await service.create(createAnnotationDto);

      expect(result).toEqual(mockAnnotation);
      expect(repository.create).toHaveBeenCalledWith(createAnnotationDto);
      expect(repository.save).toHaveBeenCalledWith(mockAnnotation);
    });

    it('should handle creation error', async () => {
      const createAnnotationDto: CreateAnnotationDto = {
        assetId: 'asset-1',
        type: AnnotationType.POINT,
        title: 'Test Annotation',
        x: 100,
        y: 200,
      };

      mockRepository.create.mockReturnValue(createAnnotationDto);
      mockRepository.save.mockRejectedValue(new Error('Database error'));

      await expect(service.create(createAnnotationDto)).rejects.toThrow('Database error');
    });
  });

  describe('findAll', () => {
    it('should return paginated annotations without filters', async () => {
      const mockAnnotations = [
        { id: '1', title: 'Annotation 1' },
        { id: '2', title: 'Annotation 2' },
      ];

      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([mockAnnotations, 2]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryAnnotationDto = {};
      const result = await service.findAll(query);

      expect(result).toEqual({
        items: mockAnnotations,
        total: 2,
        page: 1,
        limit: 50,
        totalPages: 1,
      });
    });

    it('should apply assetId filter', async () => {
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryAnnotationDto = { assetId: 'asset-1' };
      await service.findAll(query);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'annotation.assetId = :assetId',
        { assetId: 'asset-1' }
      );
    });

    it('should apply type filter', async () => {
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryAnnotationDto = { type: AnnotationType.POINT };
      await service.findAll(query);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('annotation.type = :type', {
        type: AnnotationType.POINT,
      });
    });

    it('should handle pagination correctly', async () => {
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryAnnotationDto = { page: 2, limit: 25 };
      await service.findAll(query);

      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(25);
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(25);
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

      const query: QueryAnnotationDto = { sortBy: 'invalidField' };
      await service.findAll(query);

      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('annotation.createdAt', 'DESC');
    });
  });

  describe('findOne', () => {
    it('should return annotation by ID', async () => {
      const mockAnnotation = {
        id: '1',
        title: 'Test Annotation',
        type: AnnotationType.POINT,
      };

      mockRepository.findOne.mockResolvedValue(mockAnnotation);

      const result = await service.findOne('1');

      expect(result).toEqual(mockAnnotation);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should throw NotFoundException when annotation not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent')).rejects.toThrow(NotFoundException);
      await expect(service.findOne('non-existent')).rejects.toThrow(
        'Annotation with ID non-existent not found'
      );
    });
  });

  describe('update', () => {
    it('should update annotation successfully', async () => {
      const existingAnnotation = { id: '1', title: 'Old Title' };
      const updateAnnotationDto: UpdateAnnotationDto = { title: 'New Title' };
      const updatedAnnotation = { ...existingAnnotation, ...updateAnnotationDto };

      mockRepository.findOne.mockResolvedValue(existingAnnotation);
      mockRepository.save.mockResolvedValue(updatedAnnotation);

      const result = await service.update('1', updateAnnotationDto);

      expect(result).toEqual(updatedAnnotation);
      expect(repository.save).toHaveBeenCalledWith(updatedAnnotation);
    });

    it('should throw error when updating non-existent annotation', async () => {
      mockRepository.findOne.mockRejectedValue(
        new NotFoundException('Annotation with ID non-existent not found')
      );

      await expect(service.update('non-existent', { title: 'New' })).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('remove', () => {
    it('should delete annotation successfully', async () => {
      const mockAnnotation = { id: '1', title: 'Test Annotation' };

      mockRepository.findOne.mockResolvedValue(mockAnnotation);
      mockRepository.remove.mockResolvedValue(undefined);

      await service.remove('1');

      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(repository.remove).toHaveBeenCalledWith(mockAnnotation);
    });

    it('should throw error when deleting non-existent annotation', async () => {
      mockRepository.findOne.mockRejectedValue(
        new NotFoundException('Annotation with ID non-existent not found')
      );

      await expect(service.remove('non-existent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByAssetId', () => {
    it('should return annotations sorted by createdAt', async () => {
      const mockAnnotations = [
        { id: 'annot-1', createdAt: new Date('2024-01-01') },
        { id: 'annot-2', createdAt: new Date('2024-01-02') },
      ];

      mockRepository.find.mockResolvedValue(mockAnnotations);

      const result = await service.findByAssetId('asset-1');

      expect(result).toEqual(mockAnnotations);
      expect(repository.find).toHaveBeenCalledWith({
        where: { assetId: 'asset-1' },
        order: { createdAt: 'ASC' },
      });
    });

    it('should return empty array when no annotations found', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.findByAssetId('non-existent-asset');

      expect(result).toEqual([]);
    });
  });

  describe('batchDelete', () => {
    it('should delete multiple annotations', async () => {
      const ids = ['annot-1', 'annot-2', 'annot-3'];
      mockRepository.delete.mockResolvedValue({ affected: 3 });

      await service.batchDelete(ids);

      expect(repository.delete).toHaveBeenCalledWith(ids);
    });

    it('should handle empty ids array', async () => {
      mockRepository.delete.mockResolvedValue({ affected: 0 });

      await service.batchDelete([]);

      expect(repository.delete).toHaveBeenCalledWith([]);
    });

    it('should handle delete with no matches', async () => {
      const ids = ['non-existent-1', 'non-existent-2'];
      mockRepository.delete.mockResolvedValue({ affected: 0 });

      await service.batchDelete(ids);

      expect(repository.delete).toHaveBeenCalledWith(ids);
    });
  });
});
