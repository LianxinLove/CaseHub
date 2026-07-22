/**
 * Annotation Service
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Annotation } from './entities/annotation.entity';
import {
  CreateAnnotationDto,
  UpdateAnnotationDto,
  QueryAnnotationDto,
} from './dto';

@Injectable()
export class AnnotationService {
  constructor(
    @InjectRepository(Annotation)
    private readonly annotationRepository: Repository<Annotation>,
  ) {}

  /**
   * Create a new annotation
   */
  async create(createAnnotationDto: CreateAnnotationDto): Promise<Annotation> {
    const newAnnotation = this.annotationRepository.create(createAnnotationDto);
    return await this.annotationRepository.save(newAnnotation);
  }

  /**
   * Find all annotations with pagination and filtering
   */
  async findAll(query: QueryAnnotationDto) {
    const {
      assetId,
      type,
      page = 1,
      limit = 50,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder =
      this.annotationRepository.createQueryBuilder('annotation');

    // Asset filter
    if (assetId) {
      queryBuilder.andWhere('annotation.assetId = :assetId', { assetId });
    }

    // Type filter
    if (type) {
      queryBuilder.andWhere('annotation.type = :type', { type });
    }

    // Sorting
    const validSortFields = ['createdAt', 'updatedAt', 'type', 'title'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`annotation.${sortField}`, sortOrder);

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
   * Find an annotation by ID
   */
  async findOne(id: string): Promise<Annotation> {
    const annotation = await this.annotationRepository.findOne({
      where: { id },
    });

    if (!annotation) {
      throw new NotFoundException(`Annotation with ID ${id} not found`);
    }

    return annotation;
  }

  /**
   * Update an annotation
   */
  async update(
    id: string,
    updateAnnotationDto: UpdateAnnotationDto,
  ): Promise<Annotation> {
    const annotation = await this.findOne(id);
    Object.assign(annotation, updateAnnotationDto);
    return await this.annotationRepository.save(annotation);
  }

  /**
   * Delete an annotation
   */
  async remove(id: string): Promise<void> {
    const annotation = await this.findOne(id);
    await this.annotationRepository.remove(annotation);
  }

  /**
   * Get annotations by asset ID
   */
  async findByAssetId(assetId: string): Promise<Annotation[]> {
    return await this.annotationRepository.find({
      where: { assetId },
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Batch delete annotations
   */
  async batchDelete(ids: string[]): Promise<void> {
    await this.annotationRepository.delete(ids);
  }
}
