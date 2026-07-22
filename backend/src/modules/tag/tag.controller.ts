/**
 * Tag Controller - 标签控制器
 */

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { TagService } from './tag.service';
import { CreateTagDto, UpdateTagDto, QueryTagDto, InitializeTagsDto } from './dto';
import { Tag } from './entities/tag.entity';
import { CaseTag } from './entities/tag.entity';

@Controller('tags')
export class TagController {
  constructor(private readonly tagService: TagService) {}

  /**
   * 获取所有标签
   */
  @Get()
  findAll(@Query() query: QueryTagDto): Promise<Tag[]> {
    return this.tagService.findAll(query);
  }

  /**
   * 获取标签详情
   */
  @Get(':id')
  findOne(@Param('id') id: string): Promise<Tag> {
    return this.tagService.findOne(id);
  }

  /**
   * 创建标签
   */
  @Post()
  create(@Body() createTagDto: CreateTagDto): Promise<Tag> {
    return this.tagService.create(createTagDto);
  }

  /**
   * 更新标签
   */
  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() updateTagDto: UpdateTagDto,
  ): Promise<Tag> {
    return this.tagService.update(id, updateTagDto);
  }

  /**
   * 删除标签
   */
  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.tagService.remove(id);
  }

  /**
   * 获取预定义标签
   */
  @Get('predefined')
  findPredefinedTags(): Promise<Tag[]> {
    return this.tagService.findPredefinedTags();
  }

  /**
   * 初始化预定义标签
   */
  @Post('initialize')
  initializePredefinedTags(@Body() body?: InitializeTagsDto): Promise<Tag[]> {
    return this.tagService.initializePredefinedTags(body?.force);
  }

  /**
   * 获取标签统计
   */
  @Get('statistics')
  getStatistics() {
    return this.tagService.getTagStatistics();
  }

  /**
   * 获取病例的标签
   */
  @Get('cases/:caseId')
  findCaseTags(@Param('caseId') caseId: string): Promise<Tag[]> {
    return this.tagService.findCaseTags(caseId);
  }

  /**
   * 添加标签到病例
   */
  @Post('cases/:caseId/:tagId')
  addTagToCase(
    @Param('caseId') caseId: string,
    @Param('tagId') tagId: string,
  ): Promise<CaseTag> {
    return this.tagService.addTagToCase(caseId, tagId);
  }

  /**
   * 从病例移除标签
   */
  @Delete('cases/:caseId/:tagId')
  removeTagFromCase(
    @Param('caseId') caseId: string,
    @Param('tagId') tagId: string,
  ): Promise<void> {
    return this.tagService.removeTagFromCase(caseId, tagId);
  }
}
