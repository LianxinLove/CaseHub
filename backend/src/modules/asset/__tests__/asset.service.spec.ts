import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { AssetService } from '../asset.service';
import { Asset, AssetType, AssetFormat } from '../entities/asset.entity';
import { CreateAssetDto, UpdateAssetDto, QueryAssetDto } from '../dto';

describe('AssetService', () => {
  let service: AssetService;
  let repository: Repository<Asset>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
    manager: {
      transaction: jest.fn(),
    },
  };

  const mockTransactionManager = {
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssetService,
        {
          provide: getRepositoryToken(Asset),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<AssetService>(AssetService);
    repository = module.get<Repository<Asset>>(getRepositoryToken(Asset));

    // Setup transaction manager mock
    mockRepository.manager.transaction.mockImplementation((callback) =>
      callback(mockTransactionManager)
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new asset successfully', async () => {
      const createAssetDto: CreateAssetDto = {
        caseId: 'case-1',
        title: 'Test Asset',
        type: AssetType.IMAGE,
        format: AssetFormat.PNG,
        url: 'https://example.com/image.png',
      };

      const mockAsset = {
        id: '1',
        ...createAssetDto,
        sortOrder: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRepository.create.mockReturnValue(mockAsset);
      mockRepository.save.mockResolvedValue(mockAsset);

      const result = await service.create(createAssetDto);

      expect(result).toEqual(mockAsset);
      expect(repository.create).toHaveBeenCalledWith(createAssetDto);
      expect(repository.save).toHaveBeenCalledWith(mockAsset);
    });

    it('should handle creation error', async () => {
      const createAssetDto: CreateAssetDto = {
        caseId: 'case-1',
        title: 'Test Asset',
        type: AssetType.IMAGE,
        format: AssetFormat.PNG,
        url: 'https://example.com/image.png',
      };

      mockRepository.create.mockReturnValue(createAssetDto);
      mockRepository.save.mockRejectedValue(new Error('Database error'));

      await expect(service.create(createAssetDto)).rejects.toThrow('Database error');
    });
  });

  describe('findAll', () => {
    it('should return paginated assets without filters', async () => {
      const mockAssets = [
        { id: '1', title: 'Asset 1' },
        { id: '2', title: 'Asset 2' },
      ];

      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([mockAssets, 2]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryAssetDto = {};
      const result = await service.findAll(query);

      expect(result).toEqual({
        items: mockAssets,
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

      const query: QueryAssetDto = { caseId: 'case-1' };
      await service.findAll(query);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('asset.caseId = :caseId', {
        caseId: 'case-1',
      });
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

      const query: QueryAssetDto = { type: AssetType.IMAGE };
      await service.findAll(query);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('asset.type = :type', {
        type: AssetType.IMAGE,
      });
    });

    it('should apply format filter', async () => {
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const query: QueryAssetDto = { format: AssetFormat.STL };
      await service.findAll(query);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('asset.format = :format', {
        format: AssetFormat.STL,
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

      const query: QueryAssetDto = {
        caseId: 'case-1',
        type: AssetType.MODEL,
        format: AssetFormat.STL,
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

      const query: QueryAssetDto = { page: 2, limit: 10 };
      await service.findAll(query);

      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(10);
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(10);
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

      const query: QueryAssetDto = { sortBy: 'invalidField' };
      await service.findAll(query);

      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('asset.sortOrder', 'ASC');
    });
  });

  describe('findOne', () => {
    it('should return asset with annotations relation', async () => {
      const mockAsset = {
        id: '1',
        title: 'Test Asset',
        annotations: [],
      };

      mockRepository.findOne.mockResolvedValue(mockAsset);

      const result = await service.findOne('1');

      expect(result).toEqual(mockAsset);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: { annotations: true },
      });
    });

    it('should throw NotFoundException when asset not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent')).rejects.toThrow(NotFoundException);
      await expect(service.findOne('non-existent')).rejects.toThrow(
        'Asset with ID non-existent not found'
      );
    });
  });

  describe('update', () => {
    it('should update asset successfully', async () => {
      const existingAsset = { id: '1', title: 'Old Title' };
      const updateAssetDto: UpdateAssetDto = { title: 'New Title' };
      const updatedAsset = { ...existingAsset, ...updateAssetDto };

      mockRepository.findOne.mockResolvedValue(existingAsset);
      mockRepository.save.mockResolvedValue(updatedAsset);

      const result = await service.update('1', updateAssetDto);

      expect(result).toEqual(updatedAsset);
      expect(repository.save).toHaveBeenCalledWith(updatedAsset);
    });

    it('should throw error when updating non-existent asset', async () => {
      mockRepository.findOne.mockRejectedValue(
        new NotFoundException('Asset with ID non-existent not found')
      );

      await expect(service.update('non-existent', { title: 'New' })).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('remove', () => {
    it('should delete asset successfully', async () => {
      const mockAsset = { id: '1', title: 'Test Asset' };

      mockRepository.findOne.mockResolvedValue(mockAsset);
      mockRepository.remove.mockResolvedValue(undefined);

      await service.remove('1');

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: { annotations: true },
      });
      expect(repository.remove).toHaveBeenCalledWith(mockAsset);
    });

    it('should throw error when deleting non-existent asset', async () => {
      mockRepository.findOne.mockRejectedValue(
        new NotFoundException('Asset with ID non-existent not found')
      );

      await expect(service.remove('non-existent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateSortOrder', () => {
    it('should update sort orders in transaction', async () => {
      const assetOrders = [
        { id: 'asset-1', sortOrder: 1 },
        { id: 'asset-2', sortOrder: 2 },
        { id: 'asset-3', sortOrder: 3 },
      ];

      const mockAssets = [
        { id: 'asset-1', sortOrder: 1 },
        { id: 'asset-2', sortOrder: 2 },
        { id: 'asset-3', sortOrder: 3 },
      ];

      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([mockAssets, 3]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      await service.updateSortOrder('case-1', assetOrders);

      expect(mockRepository.manager.transaction).toHaveBeenCalled();
      expect(mockTransactionManager.update).toHaveBeenCalledTimes(3);
      expect(mockTransactionManager.update).toHaveBeenCalledWith(
        Asset,
        { id: 'asset-1' },
        { sortOrder: 1 }
      );
      expect(mockTransactionManager.update).toHaveBeenCalledWith(
        Asset,
        { id: 'asset-2' },
        { sortOrder: 2 }
      );
      expect(mockTransactionManager.update).toHaveBeenCalledWith(
        Asset,
        { id: 'asset-3' },
        { sortOrder: 3 }
      );
    });

    it('should return updated assets after sort order update', async () => {
      const assetOrders = [{ id: 'asset-1', sortOrder: 1 }];

      const mockAssets = [{ id: 'asset-1', sortOrder: 1 }];

      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([mockAssets, 1]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.updateSortOrder('case-1', assetOrders);

      expect(result.items).toEqual(mockAssets);
    });
  });

  describe('findByCaseId', () => {
    it('should return assets sorted by sortOrder and createdAt', async () => {
      const mockAssets = [
        { id: 'asset-1', sortOrder: 1, createdAt: new Date('2024-01-01') },
        { id: 'asset-2', sortOrder: 1, createdAt: new Date('2024-01-02') },
        { id: 'asset-3', sortOrder: 2, createdAt: new Date('2024-01-01') },
      ];

      mockRepository.find.mockResolvedValue(mockAssets);

      const result = await service.findByCaseId('case-1');

      expect(result).toEqual(mockAssets);
      expect(repository.find).toHaveBeenCalledWith({
        where: { caseId: 'case-1' },
        order: { sortOrder: 'ASC', createdAt: 'ASC' },
      });
    });

    it('should return empty array when no assets found', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.findByCaseId('non-existent-case');

      expect(result).toEqual([]);
    });
  });
});
