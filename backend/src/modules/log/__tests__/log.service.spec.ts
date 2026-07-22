/**
 * Log Service 单元测试
 */

import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LogService } from '../log.service';
import { Log, LogAction, LogTargetType, LogStatus } from '../entities/log.entity';
import { CreateLogDto, QueryLogDto, LogStatisticsDto } from '../dto';

describe('LogService', () => {
  let service: LogService;
  let logRepository: Repository<Log>;

  const mockQueryBuilder = {
    andWhere: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getMany: jest.fn(),
    getCount: jest.fn(),
    getManyAndCount: jest.fn(),
  };

  const mockLogRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LogService,
        {
          provide: getRepositoryToken(Log),
          useValue: mockLogRepository,
        },
      ],
    }).compile();

    service = module.get<LogService>(LogService);
    logRepository = module.get<Repository<Log>>(getRepositoryToken(Log));

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new log entry', async () => {
      const createLogDto: CreateLogDto = {
        user: '张医生',
        action: LogAction.CREATE,
        targetType: LogTargetType.CASE,
        targetId: 'case-123',
        details: '创建了新病例',
        ipAddress: '127.0.0.1',
        status: LogStatus.SUCCESS,
      };

      const mockLog = {
        id: 'log-1',
        ...createLogDto,
        timestamp: new Date(),
      };

      mockLogRepository.create.mockReturnValue(mockLog);
      mockLogRepository.save.mockResolvedValue(mockLog);

      const result = await service.create(createLogDto);

      expect(result).toEqual(mockLog);
      expect(mockLogRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          ...createLogDto,
          timestamp: expect.any(Date),
        })
      );
      expect(mockLogRepository.save).toHaveBeenCalledWith(mockLog);
    });
  });

  describe('findAll', () => {
    const mockLogs: Log[] = [
      {
        id: 'log-1',
        timestamp: new Date('2024-01-15T10:30:00Z'),
        user: '张医生',
        action: LogAction.CREATE,
        targetType: LogTargetType.CASE,
        targetId: 'case-123',
        details: '创建了新病例',
        status: LogStatus.SUCCESS,
        ipAddress: '127.0.0.1',
        userAgent: 'Mozilla/5.0',
        errorMessage: null,
        createdAt: new Date(),
      },
      {
        id: 'log-2',
        timestamp: new Date('2024-01-15T09:15:00Z'),
        user: '李医生',
        action: LogAction.UPDATE,
        targetType: LogTargetType.ASSET,
        targetId: 'asset-456',
        details: '更新了素材',
        status: LogStatus.SUCCESS,
        ipAddress: '127.0.0.1',
        userAgent: 'Mozilla/5.0',
        errorMessage: null,
        createdAt: new Date(),
      },
    ];

    it('should return paginated log list', async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([mockLogs, 2]);

      const result = await service.findAll({});

      expect(result.items).toEqual(mockLogs);
      expect(result.total).toBe(2);
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(50);
      expect(result.totalPages).toBe(1);
    });

    it('should filter by user', async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([mockLogs, 2]);

      await service.findAll({ user: '张医生' });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('log.user = :user', {
        user: '张医生',
      });
    });

    it('should filter by action', async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([mockLogs, 2]);

      await service.findAll({ action: LogAction.CREATE });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('log.action = :action', {
        action: LogAction.CREATE,
      });
    });

    it('should filter by status', async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([mockLogs, 2]);

      await service.findAll({ status: LogStatus.SUCCESS });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('log.status = :status', {
        status: LogStatus.SUCCESS,
      });
    });

    it('should filter by date range', async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([mockLogs, 2]);

      const startDate = '2024-01-01';
      const endDate = '2024-01-31';

      await service.findAll({ startDate, endDate });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'log.timestamp BETWEEN :startDate AND :endDate',
        {
          startDate: new Date(startDate),
          endDate: new Date(endDate),
        }
      );
    });

    it('should support pagination', async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([mockLogs, 100]);

      await service.findAll({ page: 2, limit: 20 });

      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(20);
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(20);
    });

    it('should support custom sort', async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([mockLogs, 2]);

      await service.findAll({ sort: 'user', order: 'ASC' });

      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('log.user', 'ASC');
    });

    it('should use default sort when not specified', async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([mockLogs, 2]);

      await service.findAll({});

      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('log.timestamp', 'DESC');
    });
  });

  describe('findCaseLogs', () => {
    it('should return logs for a specific case', async () => {
      const mockLogs: Log[] = [
        {
          id: 'log-1',
          timestamp: new Date(),
          user: '张医生',
          action: LogAction.CREATE,
          targetType: LogTargetType.CASE,
          targetId: 'case-123',
          details: '创建了新病例',
          status: LogStatus.SUCCESS,
          createdAt: new Date(),
        },
      ];

      mockLogRepository.find.mockResolvedValue(mockLogs);

      const result = await service.findCaseLogs('case-123');

      expect(result).toEqual(mockLogs);
      expect(mockLogRepository.find).toHaveBeenCalledWith({
        where: { targetId: 'case-123' },
        order: { timestamp: 'DESC' },
      });
    });
  });

  describe('getStatistics', () => {
    it('should return log statistics', async () => {
      const mockLogs: Log[] = [
        {
          id: 'log-1',
          timestamp: new Date(),
          user: '张医生',
          action: LogAction.CREATE,
          targetType: LogTargetType.CASE,
          targetId: 'case-123',
          status: LogStatus.SUCCESS,
          createdAt: new Date(),
        },
        {
          id: 'log-2',
          timestamp: new Date(),
          user: '李医生',
          action: LogAction.UPDATE,
          targetType: LogTargetType.ASSET,
          targetId: 'asset-456',
          status: LogStatus.FAILURE,
          errorMessage: '网络错误',
          createdAt: new Date(),
        },
      ];

      mockQueryBuilder.where.mockReturnValue(mockQueryBuilder);
      mockQueryBuilder.getMany.mockResolvedValue(mockLogs);
      mockLogRepository.find.mockResolvedValue(mockLogs.slice(0, 10));

      const result = await service.getStatistics();

      expect(result.total).toBe(2);
      expect(result.byAction[LogAction.CREATE]).toBe(1);
      expect(result.byAction[LogAction.UPDATE]).toBe(1);
      expect(result.byStatus[LogStatus.SUCCESS]).toBe(1);
      expect(result.byStatus[LogStatus.FAILURE]).toBe(1);
      expect(result.byUser['张医生']).toBe(1);
      expect(result.byUser['李医生']).toBe(1);
      expect(result.recentActivity).toHaveLength(2);
    });

    it('should filter statistics by date range', async () => {
      mockQueryBuilder.where.mockReturnValue(mockQueryBuilder);
      mockQueryBuilder.getMany.mockResolvedValue([]);
      mockLogRepository.find.mockResolvedValue([]);

      const startDate = '2024-01-01';
      const endDate = '2024-01-31';

      await service.getStatistics({ startDate, endDate });

      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'log.timestamp BETWEEN :startDate AND :endDate',
        {
          startDate: new Date(startDate),
          endDate: new Date(endDate),
        }
      );
    });
  });

  describe('cleanup', () => {
    it('should delete old logs', async () => {
      const mockDeleteResult = { affected: 100 };
      const mockDeleteQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        delete: jest.fn().mockReturnValue({
          execute: jest.fn().mockResolvedValue(mockDeleteResult),
        }),
      };

      mockLogRepository.createQueryBuilder.mockReturnValue(mockDeleteQueryBuilder);

      const result = await service.cleanup(90);

      expect(result).toBe(100);
    });

    it('should use default 90 days when not specified', async () => {
      const mockDeleteQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        delete: jest.fn().mockReturnValue({
          execute: jest.fn().mockResolvedValue({ affected: 0 }),
        }),
      };

      mockLogRepository.createQueryBuilder.mockReturnValue(mockDeleteQueryBuilder);

      await service.cleanup();

      expect(mockDeleteQueryBuilder.where).toHaveBeenCalledWith(
        'log.timestamp < :cutoffDate',
        expect.objectContaining({
          cutoffDate: expect.any(Date),
        })
      );
    });
  });

  describe('export', () => {
    it('should export logs matching filter', async () => {
      const mockLogs: Log[] = [
        {
          id: 'log-1',
          timestamp: new Date(),
          user: '张医生',
          action: LogAction.CREATE,
          targetType: LogTargetType.CASE,
          targetId: 'case-123',
          status: LogStatus.SUCCESS,
          createdAt: new Date(),
        },
      ];

      mockQueryBuilder.getManyAndCount.mockResolvedValue([mockLogs, 1]);

      const result = await service.export({ user: '张医生' });

      expect(result).toEqual(mockLogs);
    });
  });

  describe('getUserActivitySummary', () => {
    it('should return user activity summary', async () => {
      const mockLogs: Log[] = [
        {
          id: 'log-1',
          timestamp: new Date(),
          user: '张医生',
          action: LogAction.CREATE,
          status: LogStatus.SUCCESS,
          createdAt: new Date(),
        },
        {
          id: 'log-2',
          timestamp: new Date(),
          user: '张医生',
          action: LogAction.UPDATE,
          status: LogStatus.SUCCESS,
          createdAt: new Date(),
        },
      ];

      mockLogRepository.find.mockResolvedValue(mockLogs);

      const result = await service.getUserActivitySummary('张医生', 30);

      expect(result.totalActions).toBe(2);
      expect(result.actionsByType[LogAction.CREATE]).toBe(1);
      expect(result.actionsByType[LogAction.UPDATE]).toBe(1);
      expect(result.successRate).toBe(100);
      expect(result.lastActivity).toEqual(mockLogs[0]);
    });

    it('should only count recent activity', async () => {
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 60);

      const recentDate = new Date();

      const mockLogs: Log[] = [
        {
          id: 'log-1',
          timestamp: oldDate,
          user: '张医生',
          action: LogAction.CREATE,
          status: LogStatus.SUCCESS,
          createdAt: oldDate,
        },
        {
          id: 'log-2',
          timestamp: recentDate,
          user: '张医生',
          action: LogAction.UPDATE,
          status: LogStatus.SUCCESS,
          createdAt: recentDate,
        },
      ];

      mockLogRepository.find.mockResolvedValue(mockLogs);

      const result = await service.getUserActivitySummary('张医生', 30);

      expect(result.totalActions).toBe(1);
      expect(result.actionsByType[LogAction.UPDATE]).toBe(1);
    });
  });

  describe('getMostActiveUsers', () => {
    it('should return most active users', async () => {
      const mockLogs: Log[] = [
        { id: 'log-1', user: '张医生', action: LogAction.CREATE, timestamp: new Date(), status: LogStatus.SUCCESS, createdAt: new Date() },
        { id: 'log-2', user: '张医生', action: LogAction.UPDATE, timestamp: new Date(), status: LogStatus.SUCCESS, createdAt: new Date() },
        { id: 'log-3', user: '李医生', action: LogAction.CREATE, timestamp: new Date(), status: LogStatus.SUCCESS, createdAt: new Date() },
      ];

      mockLogRepository.find.mockResolvedValue(mockLogs);

      const result = await service.getMostActiveUsers(10, 30);

      expect(result).toHaveLength(2);
      expect(result[0].user).toBe('张医生');
      expect(result[0].actionCount).toBe(2);
      expect(result[1].user).toBe('李医生');
      expect(result[1].actionCount).toBe(1);
    });

    it('should limit results', async () => {
      const mockLogs: Log[] = Array.from({ length: 20 }, (_, i) => ({
        id: `log-${i}`,
        user: `用户${i}`,
        action: LogAction.CREATE,
        timestamp: new Date(),
        status: LogStatus.SUCCESS,
        createdAt: new Date(),
      }));

      mockLogRepository.find.mockResolvedValue(mockLogs);

      const result = await service.getMostActiveUsers(5, 30);

      expect(result).toHaveLength(5);
    });
  });

  describe('createBatch', () => {
    it('should create multiple log entries', async () => {
      const createLogDtos: CreateLogDto[] = [
        {
          user: '张医生',
          action: LogAction.CREATE,
          targetType: LogTargetType.CASE,
          targetId: 'case-123',
        },
        {
          user: '李医生',
          action: LogAction.UPDATE,
          targetType: LogTargetType.ASSET,
          targetId: 'asset-456',
        },
      ];

      const mockLogs = createLogDtos.map((dto, index) => ({
        id: `log-${index}`,
        ...dto,
        timestamp: new Date(),
      }));

      mockLogRepository.create.mockImplementation((data) => data);
      mockLogRepository.save.mockResolvedValue(mockLogs);

      const result = await service.createBatch(createLogDtos);

      expect(result).toHaveLength(2);
      expect(mockLogRepository.create).toHaveBeenCalledTimes(2);
      expect(mockLogRepository.save).toHaveBeenCalledWith(mockLogs);
    });
  });
});
