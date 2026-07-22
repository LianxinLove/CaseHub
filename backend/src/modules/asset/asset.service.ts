/**
 * Asset Service
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asset } from './entities/asset.entity';
import { CreateAssetDto, UpdateAssetDto, QueryAssetDto } from './dto';

@Injectable()
export class AssetService {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepository: Repository<Asset>,
  ) {}

  /**
   * Create a new asset
   */
  async create(createAssetDto: CreateAssetDto): Promise<Asset> {
    const newAsset = this.assetRepository.create(createAssetDto);
    return await this.assetRepository.save(newAsset);
  }

  /**
   * Find all assets with pagination and filtering
   */
  async findAll(query: QueryAssetDto) {
    const {
      caseId,
      type,
      format,
      page = 1,
      limit = 20,
      sortBy = 'sortOrder',
      sortOrder = 'ASC',
    } = query;

    const queryBuilder = this.assetRepository.createQueryBuilder('asset');

    // Case filter
    if (caseId) {
      queryBuilder.andWhere('asset.caseId = :caseId', { caseId });
    }

    // Type filter
    if (type) {
      queryBuilder.andWhere('asset.type = :type', { type });
    }

    // Format filter
    if (format) {
      queryBuilder.andWhere('asset.format = :format', { format });
    }

    // Sorting
    const validSortFields = [
      'createdAt',
      'updatedAt',
      'title',
      'sortOrder',
      'type',
    ];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'sortOrder';
    queryBuilder.orderBy(`asset.${sortField}`, sortOrder);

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
   * Find an asset by ID
   */
  async findOne(id: string): Promise<Asset> {
    const asset = await this.assetRepository.findOne({
      where: { id },
      relations: {
        annotations: true,
      },
    });

    if (!asset) {
      throw new NotFoundException(`Asset with ID ${id} not found`);
    }

    return asset;
  }

  /**
   * Update an asset
   */
  async update(id: string, updateAssetDto: UpdateAssetDto): Promise<Asset> {
    const asset = await this.findOne(id);
    Object.assign(asset, updateAssetDto);
    return await this.assetRepository.save(asset);
  }

  /**
   * Delete an asset
   */
  async remove(id: string): Promise<void> {
    const asset = await this.findOne(id);
    await this.assetRepository.remove(asset);
  }

  /**
   * Update asset sort order
   */
  async updateSortOrder(
    caseId: string,
    assetOrders: { id: string; sortOrder: number }[],
  ) {
    await this.assetRepository.manager.transaction(async (manager) => {
      for (const { id, sortOrder } of assetOrders) {
        await manager.update(Asset, { id }, { sortOrder });
      }
    });

    return this.findAll({ caseId });
  }

  /**
   * Get assets by case ID
   */
  async findByCaseId(caseId: string): Promise<Asset[]> {
    return await this.assetRepository.find({
      where: { caseId },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });
  }
}
