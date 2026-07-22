/**
 * Tag Service - 标签服务
 */

import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tag, CaseTag, TagCategory } from './entities/tag.entity';
import { CreateTagDto, UpdateTagDto, QueryTagDto } from './dto';
import { Case } from '../case/entities/case.entity';

@Injectable()
export class TagService {
  constructor(
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,
    @InjectRepository(CaseTag)
    private readonly caseTagRepository: Repository<CaseTag>,
    @InjectRepository(Case)
    private readonly caseRepository: Repository<Case>,
  ) {}

  /**
   * 获取所有标签
   */
  async findAll(query?: QueryTagDto): Promise<Tag[]> {
    const qb = this.tagRepository.createQueryBuilder('tag');

    if (query?.category) {
      qb.andWhere('tag.category = :category', { category: query.category });
    }

    if (query?.search) {
      qb.andWhere('tag.name LIKE :search', { search: `%${query.search}%` });
    }

    if (query?.caseId) {
      qb.leftJoinAndSelect('tag.cases', 'case')
        .andWhere('case.id = :caseId', { caseId: query.caseId });
    }

    return qb.getMany();
  }

  /**
   * 获取标签详情
   */
  async findOne(id: string): Promise<Tag> {
    const tag = await this.tagRepository.findOne({
      where: { id },
      relations: ['cases'],
    });

    if (!tag) {
      throw new NotFoundException(`Tag with ID ${id} not found`);
    }

    return tag;
  }

  /**
   * 创建标签
   */
  async create(createTagDto: CreateTagDto): Promise<Tag> {
    // 检查标签名是否已存在
    const existingTag = await this.tagRepository.findOne({
      where: { name: createTagDto.name },
    });

    if (existingTag) {
      throw new ConflictException(`Tag with name '${createTagDto.name}' already exists`);
    }

    const tag = this.tagRepository.create(createTagDto);
    return this.tagRepository.save(tag);
  }

  /**
   * 更新标签
   */
  async update(id: string, updateTagDto: UpdateTagDto): Promise<Tag> {
    const tag = await this.findOne(id);

    // 如果更新名称，检查是否冲突
    if (updateTagDto.name && updateTagDto.name !== tag.name) {
      const existingTag = await this.tagRepository.findOne({
        where: { name: updateTagDto.name },
      });

      if (existingTag) {
        throw new ConflictException(`Tag with name '${updateTagDto.name}' already exists`);
      }
    }

    Object.assign(tag, updateTagDto);
    return this.tagRepository.save(tag);
  }

  /**
   * 删除标签
   */
  async remove(id: string): Promise<void> {
    const tag = await this.findOne(id);
    await this.tagRepository.remove(tag);
  }

  /**
   * 获取病例的标签
   */
  async findCaseTags(caseId: string): Promise<Tag[]> {
    const caseEntity = await this.caseRepository.findOne({
      where: { id: caseId },
      relations: ['tags'],
    });

    if (!caseEntity) {
      throw new NotFoundException(`Case with ID ${caseId} not found`);
    }

    return caseEntity.tags || [];
  }

  /**
   * 添加标签到病例
   */
  async addTagToCase(caseId: string, tagId: string): Promise<CaseTag> {
    // 验证病例存在
    const caseEntity = await this.caseRepository.findOne({
      where: { id: caseId },
    });

    if (!caseEntity) {
      throw new NotFoundException(`Case with ID ${caseId} not found`);
    }

    // 验证标签存在
    const tag = await this.tagRepository.findOne({
      where: { id: tagId },
    });

    if (!tag) {
      throw new NotFoundException(`Tag with ID ${tagId} not found`);
    }

    // 检查是否已关联
    const existingRelation = await this.caseTagRepository.findOne({
      where: { caseId, tagId },
    });

    if (existingRelation) {
      return existingRelation;
    }

    // 创建关联
    const caseTag = this.caseTagRepository.create({ caseId, tagId });
    return this.caseTagRepository.save(caseTag);
  }

  /**
   * 从病例移除标签
   */
  async removeTagFromCase(caseId: string, tagId: string): Promise<void> {
    const relation = await this.caseTagRepository.findOne({
      where: { caseId, tagId },
    });

    if (!relation) {
      throw new NotFoundException(`Tag relation not found`);
    }

    await this.caseTagRepository.remove(relation);
  }

  /**
   * 获取预定义标签列表
   */
  async findPredefinedTags(): Promise<Tag[]> {
    return this.tagRepository.find({
      where: { category: TagCategory.PREDEFINED },
    });
  }

  /**
   * 初始化预定义标签
   */
  async initializePredefinedTags(force = false): Promise<Tag[]> {
    const existingTags = await this.findPredefinedTags();

    // 如果已存在预定义标签且不强制重建，直接返回
    if (existingTags.length > 0 && !force) {
      return existingTags;
    }

    // 预定义标签配置
    const predefinedTagsConfig = [
      { name: '待讨论', color: '#f59e0b', description: '需要进一步讨论的病例' },
      { name: '重点关注', color: '#ef4444', description: '需要重点关注的病例' },
      { name: '正常', color: '#22c55e', description: '检查结果正常' },
      { name: '异常', color: '#ef4444', description: '检查结果异常' },
      { name: '建议手术', color: '#8b5cf6', description: '建议进行手术治疗' },
      { name: '需补充检查', color: '#f59e0b', description: '需要补充检查' },
      { name: '已安排', color: '#3b82f6', description: '已安排后续事宜' },
      { name: '紧急', color: '#dc2626', description: '紧急处理' },
    ];

    const createdTags: Tag[] = [];

    for (const config of predefinedTagsConfig) {
      let tag = await this.tagRepository.findOne({
        where: { name: config.name },
      });

      if (!tag) {
        tag = this.tagRepository.create({
          ...config,
          category: TagCategory.PREDEFINED,
        });
        tag = await this.tagRepository.save(tag);
      }

      createdTags.push(tag);
    }

    return createdTags;
  }

  /**
   * 获取标签统计信息
   */
  async getTagStatistics(): Promise<{
    total: number;
    byCategory: Record<TagCategory, number>;
    mostUsed: { tag: Tag; count: number }[];
  }> {
    const tags = await this.tagRepository.find({
      relations: ['cases'],
    });

    const byCategory = {
      [TagCategory.PREDEFINED]: 0,
      [TagCategory.CUSTOM]: 0,
      [TagCategory.AI_SUGGESTED]: 0,
    };

    const tagUsageCount = tags.map((tag) => ({
      tag,
      count: tag.cases?.length || 0,
    }));

    tags.forEach((tag) => {
      byCategory[tag.category]++;
    });

    const mostUsed = tagUsageCount
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      total: tags.length,
      byCategory,
      mostUsed,
    };
  }
}
