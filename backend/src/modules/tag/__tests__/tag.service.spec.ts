/**
 * Tag Service 单元测试
 */

import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { TagService } from '../tag.service';
import { Tag, CaseTag, TagCategory } from '../entities/tag.entity';
import { Case } from '../../case/entities/case.entity';
import { CreateTagDto, UpdateTagDto } from '../dto';

describe('TagService', () => {
  let service: TagService;
  let tagRepository: Repository<Tag>;
  let caseTagRepository: Repository<CaseTag>;
  let caseRepository: Repository<Case>;

  const mockTagRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockCaseTagRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  const mockCaseRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TagService,
        {
          provide: getRepositoryToken(Tag),
          useValue: mockTagRepository,
        },
        {
          provide: getRepositoryToken(CaseTag),
          useValue: mockCaseTagRepository,
        },
        {
          provide: getRepositoryToken(Case),
          useValue: mockCaseRepository,
        },
      ],
    }).compile();

    service = module.get<TagService>(TagService);
    tagRepository = module.get<Repository<Tag>>(getRepositoryToken(Tag));
    caseTagRepository = module.get<Repository<CaseTag>>(
      getRepositoryToken(CaseTag)
    );
    caseRepository = module.get<Repository<Case>>(getRepositoryToken(Case));

    // Reset mocks
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of tags', async () => {
      const mockTags = [
        {
          id: '1',
          name: 'Tag 1',
          color: '#ef4444',
          category: TagCategory.CUSTOM,
          createdAt: new Date(),
        },
      ];

      mockTagRepository.find.mockResolvedValue(mockTags);

      const result = await service.findAll();

      expect(result).toEqual(mockTags);
      expect(mockTagRepository.find).toHaveBeenCalled();
    });

    it('should filter by category', async () => {
      const mockTags = [
        {
          id: '1',
          name: 'Tag 1',
          color: '#ef4444',
          category: TagCategory.PREDEFINED,
          createdAt: new Date(),
        },
      ];

      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockTags),
      };

      mockTagRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.findAll({ category: TagCategory.PREDEFINED });

      expect(result).toEqual(mockTags);
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'tag.category = :category',
        { category: TagCategory.PREDEFINED }
      );
    });
  });

  describe('findOne', () => {
    it('should return a tag by id', async () => {
      const mockTag = {
        id: '1',
        name: 'Tag 1',
        color: '#ef4444',
        category: TagCategory.CUSTOM,
        createdAt: new Date(),
        cases: [],
      };

      mockTagRepository.findOne.mockResolvedValue(mockTag);

      const result = await service.findOne('1');

      expect(result).toEqual(mockTag);
      expect(mockTagRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['cases'],
      });
    });

    it('should throw NotFoundException if tag not found', async () => {
      mockTagRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('create', () => {
    const createTagDto: CreateTagDto = {
      name: 'New Tag',
      color: '#3b82f6',
      category: TagCategory.CUSTOM,
    };

    it('should create a new tag', async () => {
      const mockTag = {
        id: '1',
        ...createTagDto,
        createdAt: new Date(),
      };

      mockTagRepository.findOne.mockResolvedValue(null);
      mockTagRepository.create.mockReturnValue(mockTag);
      mockTagRepository.save.mockResolvedValue(mockTag);

      const result = await service.create(createTagDto);

      expect(result).toEqual(mockTag);
      expect(mockTagRepository.findOne).toHaveBeenCalledWith({
        where: { name: createTagDto.name },
      });
      expect(mockTagRepository.create).toHaveBeenCalledWith(createTagDto);
      expect(mockTagRepository.save).toHaveBeenCalledWith(mockTag);
    });

    it('should throw ConflictException if tag name already exists', async () => {
      const existingTag = {
        id: '1',
        name: 'Existing Tag',
        color: '#ef4444',
        category: TagCategory.CUSTOM,
        createdAt: new Date(),
      };

      mockTagRepository.findOne.mockResolvedValue(existingTag);

      await expect(service.create(createTagDto)).rejects.toThrow(
        ConflictException
      );
    });
  });

  describe('update', () => {
    const updateTagDto: UpdateTagDto = {
      name: 'Updated Tag',
    };

    it('should update a tag', async () => {
      const existingTag = {
        id: '1',
        name: 'Old Tag',
        color: '#ef4444',
        category: TagCategory.CUSTOM,
        createdAt: new Date(),
      };

      const updatedTag = {
        ...existingTag,
        name: 'Updated Tag',
      };

      mockTagRepository.findOne.mockResolvedValueOnce(existingTag);
      mockTagRepository.findOne.mockResolvedValueOnce(null);
      mockTagRepository.save.mockResolvedValue(updatedTag);

      const result = await service.update('1', updateTagDto);

      expect(result.name).toBe('Updated Tag');
      expect(mockTagRepository.findOne).toHaveBeenCalledTimes(2);
    });

    it('should throw ConflictException if new name already exists', async () => {
      const existingTag = {
        id: '1',
        name: 'Tag 1',
        color: '#ef4444',
        category: TagCategory.CUSTOM,
        createdAt: new Date(),
      };

      const conflictingTag = {
        id: '2',
        name: 'Existing Tag',
        color: '#22c55e',
        category: TagCategory.CUSTOM,
        createdAt: new Date(),
      };

      mockTagRepository.findOne.mockResolvedValueOnce(existingTag);
      mockTagRepository.findOne.mockResolvedValueOnce(conflictingTag);

      await expect(
        service.update('1', { name: 'Existing Tag' })
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should delete a tag', async () => {
      const mockTag = {
        id: '1',
        name: 'Tag 1',
        color: '#ef4444',
        category: TagCategory.CUSTOM,
        createdAt: new Date(),
      };

      mockTagRepository.findOne.mockResolvedValue(mockTag);
      mockTagRepository.remove.mockResolvedValue(mockTag);

      await service.remove('1');

      expect(mockTagRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['cases'],
      });
      expect(mockTagRepository.remove).toHaveBeenCalledWith(mockTag);
    });
  });

  describe('addTagToCase', () => {
    it('should add a tag to a case', async () => {
      const mockCase = { id: 'case-1' };
      const mockTag = { id: 'tag-1' };

      mockCaseRepository.findOne.mockResolvedValue(mockCase);
      mockTagRepository.findOne.mockResolvedValue(mockTag);
      mockCaseTagRepository.findOne.mockResolvedValue(null);

      const mockCaseTag = {
        id: 'ct-1',
        caseId: 'case-1',
        tagId: 'tag-1',
        createdAt: new Date(),
      };

      mockCaseTagRepository.create.mockReturnValue(mockCaseTag);
      mockCaseTagRepository.save.mockResolvedValue(mockCaseTag);

      const result = await service.addTagToCase('case-1', 'tag-1');

      expect(result).toEqual(mockCaseTag);
      expect(mockCaseRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'case-1' },
      });
      expect(mockTagRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'tag-1' },
      });
    });

    it('should throw NotFoundException if case not found', async () => {
      mockCaseRepository.findOne.mockResolvedValue(null);

      await expect(
        service.addTagToCase('nonexistent', 'tag-1')
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if tag not found', async () => {
      const mockCase = { id: 'case-1' };

      mockCaseRepository.findOne.mockResolvedValue(mockCase);
      mockTagRepository.findOne.mockResolvedValue(null);

      await expect(
        service.addTagToCase('case-1', 'nonexistent')
      ).rejects.toThrow(NotFoundException);
    });

    it('should return existing relation if already associated', async () => {
      const mockCase = { id: 'case-1' };
      const mockTag = { id: 'tag-1' };
      const existingRelation = {
        id: 'ct-1',
        caseId: 'case-1',
        tagId: 'tag-1',
        createdAt: new Date(),
      };

      mockCaseRepository.findOne.mockResolvedValue(mockCase);
      mockTagRepository.findOne.mockResolvedValue(mockTag);
      mockCaseTagRepository.findOne.mockResolvedValue(existingRelation);

      const result = await service.addTagToCase('case-1', 'tag-1');

      expect(result).toEqual(existingRelation);
      expect(mockCaseTagRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('removeTagFromCase', () => {
    it('should remove a tag from a case', async () => {
      const mockRelation = {
        id: 'ct-1',
        caseId: 'case-1',
        tagId: 'tag-1',
        createdAt: new Date(),
      };

      mockCaseTagRepository.findOne.mockResolvedValue(mockRelation);
      mockCaseTagRepository.remove.mockResolvedValue(mockRelation);

      await service.removeTagFromCase('case-1', 'tag-1');

      expect(mockCaseTagRepository.findOne).toHaveBeenCalledWith({
        where: { caseId: 'case-1', tagId: 'tag-1' },
      });
      expect(mockCaseTagRepository.remove).toHaveBeenCalledWith(mockRelation);
    });

    it('should throw NotFoundException if relation not found', async () => {
      mockCaseTagRepository.findOne.mockResolvedValue(null);

      await expect(
        service.removeTagFromCase('case-1', 'tag-1')
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('initializePredefinedTags', () => {
    it('should create predefined tags', async () => {
      mockTagRepository.find.mockResolvedValue([]);
      mockTagRepository.findOne.mockResolvedValue(null);

      const createdTags = [];
      mockTagRepository.create.mockImplementation((data) => ({
        ...data,
        id: `tag-${createdTags.length}`,
      }));
      mockTagRepository.save.mockImplementation((tag) => {
        createdTags.push(tag);
        return Promise.resolve(tag);
      });

      const result = await service.initializePredefinedTags();

      expect(result).toHaveLength(8);
      expect(result[0].category).toBe(TagCategory.PREDEFINED);
    });

    it('should return existing predefined tags if they exist', async () => {
      const existingTags = [
        {
          id: '1',
          name: '待讨论',
          color: '#f59e0b',
          category: TagCategory.PREDEFINED,
          createdAt: new Date(),
        },
      ];

      mockTagRepository.find.mockResolvedValue(existingTags);

      const result = await service.initializePredefinedTags();

      expect(result).toEqual(existingTags);
      expect(mockTagRepository.create).not.toHaveBeenCalled();
    });

    it('should force recreate when force is true', async () => {
      const existingTags = [
        {
          id: '1',
          name: 'Old Tag',
          color: '#ef4444',
          category: TagCategory.PREDEFINED,
          createdAt: new Date(),
        },
      ];

      mockTagRepository.find.mockResolvedValue(existingTags);
      mockTagRepository.findOne.mockResolvedValue(null);

      const createdTags = [];
      mockTagRepository.create.mockImplementation((data) => ({
        ...data,
        id: `tag-${createdTags.length}`,
      }));
      mockTagRepository.save.mockImplementation((tag) => {
        createdTags.push(tag);
        return Promise.resolve(tag);
      });

      const result = await service.initializePredefinedTags(true);

      expect(result).toHaveLength(8);
    });
  });

  describe('getTagStatistics', () => {
    it('should return tag statistics', async () => {
      const mockTags = [
        {
          id: '1',
          name: 'Tag 1',
          color: '#ef4444',
          category: TagCategory.CUSTOM,
          createdAt: new Date(),
          cases: [{ id: 'case-1' }, { id: 'case-2' }],
        },
        {
          id: '2',
          name: 'Tag 2',
          color: '#22c55e',
          category: TagCategory.PREDEFINED,
          createdAt: new Date(),
          cases: [],
        },
      ];

      mockTagRepository.find.mockResolvedValue(mockTags);

      const result = await service.getTagStatistics();

      expect(result.total).toBe(2);
      expect(result.byCategory[TagCategory.CUSTOM]).toBe(1);
      expect(result.byCategory[TagCategory.PREDEFINED]).toBe(1);
      expect(result.mostUsed).toHaveLength(2);
      expect(result.mostUsed[0].count).toBe(2);
    });
  });
});
