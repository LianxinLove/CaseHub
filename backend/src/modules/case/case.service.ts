/**
 * Case Service
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Case, CaseStatus, CasePriority } from './entities/case.entity';
import { CreateCaseDto, UpdateCaseDto, QueryCaseDto } from './dto';

@Injectable()
export class CaseService {
  constructor(
    @InjectRepository(Case)
    private readonly caseRepository: Repository<Case>,
  ) {}

  /**
   * Create a new case
   */
  async create(createCaseDto: CreateCaseDto): Promise<Case> {
    const newCase = this.caseRepository.create(createCaseDto);
    return await this.caseRepository.save(newCase);
  }

  /**
   * Find all cases with pagination and filtering
   */
  async findAll(query: QueryCaseDto) {
    const {
      search,
      status,
      priority,
      category,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.caseRepository.createQueryBuilder('case');

    // Search filter
    if (search) {
      queryBuilder.andWhere(
        '(case.patientName LIKE :search OR case.title LIKE :search OR case.description LIKE :search OR case.patientId LIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Status filter
    if (status) {
      queryBuilder.andWhere('case.status = :status', { status });
    }

    // Priority filter
    if (priority) {
      queryBuilder.andWhere('case.priority = :priority', { priority });
    }

    // Category filter
    if (category) {
      queryBuilder.andWhere('case.category = :category', { category });
    }

    // Sorting
    const validSortFields = [
      'createdAt',
      'updatedAt',
      'patientName',
      'title',
      'priority',
      'status',
    ];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`case.${sortField}`, sortOrder);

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
   * Find a case by ID
   */
  async findOne(id: string): Promise<Case> {
    const caseEntity = await this.caseRepository.findOne({
      where: { id },
      relations: {
        assets: true,
        reviews: true,
      },
    });

    if (!caseEntity) {
      throw new NotFoundException(`Case with ID ${id} not found`);
    }

    return caseEntity;
  }

  /**
   * Update a case
   */
  async update(id: string, updateCaseDto: UpdateCaseDto): Promise<Case> {
    const caseEntity = await this.findOne(id);
    Object.assign(caseEntity, updateCaseDto);
    return await this.caseRepository.save(caseEntity);
  }

  /**
   * Delete a case
   */
  async remove(id: string): Promise<void> {
    const caseEntity = await this.findOne(id);
    await this.caseRepository.remove(caseEntity);
  }

  /**
   * Update case status
   */
  async updateStatus(id: string, status: CaseStatus): Promise<Case> {
    const caseEntity = await this.findOne(id);
    caseEntity.status = status;
    return await this.caseRepository.save(caseEntity);
  }

  /**
   * Update case priority
   */
  async updatePriority(id: string, priority: CasePriority): Promise<Case> {
    const caseEntity = await this.findOne(id);
    caseEntity.priority = priority;
    return await this.caseRepository.save(caseEntity);
  }

  /**
   * Get case statistics
   */
  async getStatistics() {
    const total = await this.caseRepository.count();

    interface StatusCount {
      status: string;
      count: string;
    }

    interface PriorityCount {
      priority: string;
      count: string;
    }

    const byStatus = await this.caseRepository
      .createQueryBuilder('case')
      .select('case.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('case.status')
      .getRawMany<StatusCount>();

    const byPriority = await this.caseRepository
      .createQueryBuilder('case')
      .select('case.priority', 'priority')
      .addSelect('COUNT(*)', 'count')
      .groupBy('case.priority')
      .getRawMany<PriorityCount>();

    return {
      total,
      byStatus: byStatus.reduce(
        (acc, item) => ({ ...acc, [item.status]: parseInt(item.count, 10) }),
        {} as Record<string, number>,
      ),
      byPriority: byPriority.reduce(
        (acc, item) => ({ ...acc, [item.priority]: parseInt(item.count, 10) }),
        {} as Record<string, number>,
      ),
    };
  }
}
