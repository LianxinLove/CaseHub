import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { CaseService } from '../case.service';
import { Case, CaseStatus, CasePriority } from '../entities/case.entity';
import { CreateCaseDto, UpdateCaseDto, QueryCaseDto } from '../dto';

describe('CaseService', () => {
  let service: CaseService;
  let repository: Repository<Case>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
    count: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CaseService,
        {
          provide: getRepositoryToken(Case),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<CaseService>(CaseService);
    repository = module.get<Repository<Case>>(getRepositoryToken(Case));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new case successfully', async () => {
      const createCaseDto: CreateCaseDto = {
        title: 'Test Case',
        patientId: 'P001',
        patientName: 'John Doe',
        description: 'Test description',
      };

      const mockCase = {
        id: '1',
        ...createCaseDto,
        status: CaseStatus.DRAFT,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRepository.create.mockReturnValue(mockCase);
      mockRepository.save.mockResolvedValue(mockCase);

      const result = await service.create(createCaseDto);

      expect(result).toEqual(mockCase);
      expect(repository.create).toHaveBeenCalledWith(createCaseDto);
      expect(repository.save).toHaveBeenCalledWith(mockCase);
    });

    it('should handle creation error', async () => {
      const createCaseDto: CreateCaseDto = {
        title: 'Test Case',
        patientId: 'P001',
        patientName: 'John Doe',
      };

      mockRepository.create.mockReturnValue(createCaseDto);
      mockRepository.save.mockRejectedValue(new Error('Database error'));

      await expect(service.create(createCaseDto)).rejects.toThrow('Database error');
    });
  });

  describe('findAll', () => {
    it('should return paginated cases without filters', async () => {
      const mockCases = [
        { id: '1', title: 'Case 1' },
        { id: '2', title: 'Case 2' },
      ];

      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([mockCases, 2]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryCaseDto = {};
      const result = await service.findAll(query);

      expect(result).toEqual({
        items: mockCases,
        total: 2,
        page: 1,
        limit: 20,
        totalPages: 1,
      });
    });

    it('should apply search filter', async () => {
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryCaseDto = { search: 'test' };
      await service.findAll(query);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        '(case.patientName LIKE :search OR case.title LIKE :search OR case.description LIKE :search OR case.patientId LIKE :search)',
        { search: '%test%' }
      );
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

      const query: QueryCaseDto = { status: CaseStatus.PENDING };
      await service.findAll(query);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('case.status = :status', {
        status: CaseStatus.PENDING,
      });
    });

    it('should apply priority filter', async () => {
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryCaseDto = { priority: CasePriority.HIGH };
      await service.findAll(query);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('case.priority = :priority', {
        priority: CasePriority.HIGH,
      });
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

      const query: QueryCaseDto = {
        search: 'heart',
        status: CaseStatus.PENDING,
        priority: CasePriority.HIGH,
      };
      await service.findAll(query);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledTimes(3);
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

      const query: QueryCaseDto = { page: 2, limit: 10 };
      await service.findAll(query);

      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(10);
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(10);
    });

    it('should calculate total pages correctly', async () => {
      const mockCases = Array(25).fill(null).map((_, i) => ({ id: String(i) }));
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([mockCases.slice(0, 10), 25]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryCaseDto = { page: 1, limit: 10 };
      const result = await service.findAll(query);

      expect(result.totalPages).toBe(3);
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

      const query: QueryCaseDto = { sortBy: 'invalidField' };
      await service.findAll(query);

      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('case.createdAt', 'DESC');
    });
  });

  describe('findOne', () => {
    it('should return case with relations', async () => {
      const mockCase = {
        id: '1',
        title: 'Test Case',
        assets: [],
        reviews: [],
      };

      mockRepository.findOne.mockResolvedValue(mockCase);

      const result = await service.findOne('1');

      expect(result).toEqual(mockCase);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: { assets: true, reviews: true },
      });
    });

    it('should throw NotFoundException when case not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent')).rejects.toThrow(
        NotFoundException
      );
      await expect(service.findOne('non-existent')).rejects.toThrow(
        'Case with ID non-existent not found'
      );
    });
  });

  describe('update', () => {
    it('should update case successfully', async () => {
      const existingCase = { id: '1', title: 'Old Title' };
      const updateCaseDto: UpdateCaseDto = { title: 'New Title' };
      const updatedCase = { ...existingCase, ...updateCaseDto };

      mockRepository.findOne.mockResolvedValue(existingCase);
      mockRepository.save.mockResolvedValue(updatedCase);

      const result = await service.update('1', updateCaseDto);

      expect(result).toEqual(updatedCase);
      expect(repository.save).toHaveBeenCalledWith(updatedCase);
    });

    it('should throw error when updating non-existent case', async () => {
      mockRepository.findOne.mockRejectedValue(
        new NotFoundException('Case with ID non-existent not found')
      );

      await expect(service.update('non-existent', { title: 'New' })).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('remove', () => {
    it('should delete case successfully', async () => {
      const mockCase = { id: '1', title: 'Test Case' };

      mockRepository.findOne.mockResolvedValue(mockCase);
      mockRepository.remove.mockResolvedValue(undefined);

      await service.remove('1');

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: { assets: true, reviews: true },
      });
      expect(repository.remove).toHaveBeenCalledWith(mockCase);
    });

    it('should throw error when deleting non-existent case', async () => {
      mockRepository.findOne.mockRejectedValue(
        new NotFoundException('Case with ID non-existent not found')
      );

      await expect(service.remove('non-existent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateStatus', () => {
    it('should update case status', async () => {
      const mockCase = { id: '1', title: 'Test', status: CaseStatus.DRAFT };
      const updatedCase = { ...mockCase, status: CaseStatus.PENDING };

      mockRepository.findOne.mockResolvedValue(mockCase);
      mockRepository.save.mockResolvedValue(updatedCase);

      const result = await service.updateStatus('1', CaseStatus.PENDING);

      expect(result.status).toBe(CaseStatus.PENDING);
      expect(repository.save).toHaveBeenCalledWith(updatedCase);
    });
  });

  describe('updatePriority', () => {
    it('should update case priority', async () => {
      const mockCase = { id: '1', title: 'Test', priority: CasePriority.LOW };
      const updatedCase = { ...mockCase, priority: CasePriority.HIGH };

      mockRepository.findOne.mockResolvedValue(mockCase);
      mockRepository.save.mockResolvedValue(updatedCase);

      const result = await service.updatePriority('1', CasePriority.HIGH);

      expect(result.priority).toBe(CasePriority.HIGH);
      expect(repository.save).toHaveBeenCalledWith(updatedCase);
    });
  });

  describe('getStatistics', () => {
    it('should return case statistics', async () => {
      mockRepository.count.mockResolvedValue(100);

      mockRepository.createQueryBuilder
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          addSelect: jest.fn().mockReturnThis(),
          groupBy: jest.fn().mockReturnThis(),
          getRawMany: jest.fn().mockResolvedValue([
            { status: 'draft', count: '30' },
            { status: 'pending', count: '40' },
            { status: 'approved', count: '30' },
          ]),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          addSelect: jest.fn().mockReturnThis(),
          groupBy: jest.fn().mockReturnThis(),
          getRawMany: jest.fn().mockResolvedValue([
            { priority: 'low', count: '20' },
            { priority: 'medium', count: '50' },
            { priority: 'high', count: '30' },
          ]),
        });

      const result = await service.getStatistics();

      expect(result).toEqual({
        total: 100,
        byStatus: {
          draft: 30,
          pending: 40,
          approved: 30,
        },
        byPriority: {
          low: 20,
          medium: 50,
          high: 30,
        },
      });
    });

    it('should return empty statistics when no cases exist', async () => {
      mockRepository.count.mockResolvedValue(0);
      mockRepository.createQueryBuilder
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          addSelect: jest.fn().mockReturnThis(),
          groupBy: jest.fn().mockReturnThis(),
          getRawMany: jest.fn().mockResolvedValue([]),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          addSelect: jest.fn().mockReturnThis(),
          groupBy: jest.fn().mockReturnThis(),
          getRawMany: jest.fn().mockResolvedValue([]),
        });

      const result = await service.getStatistics();

      expect(result).toEqual({
        total: 0,
        byStatus: {},
        byPriority: {},
      });
    });
  });
});
