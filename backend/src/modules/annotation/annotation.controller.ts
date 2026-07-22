/**
 * Annotation Controller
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
  ParseUUIDPipe,
} from '@nestjs/common';
import { AnnotationService } from './annotation.service';
import {
  CreateAnnotationDto,
  UpdateAnnotationDto,
  QueryAnnotationDto,
} from './dto';

@Controller('annotations')
export class AnnotationController {
  constructor(private readonly annotationService: AnnotationService) {}

  @Post()
  create(@Body() createAnnotationDto: CreateAnnotationDto) {
    return this.annotationService.create(createAnnotationDto);
  }

  @Get()
  findAll(@Query() query: QueryAnnotationDto) {
    return this.annotationService.findAll(query);
  }

  @Get('asset/:assetId')
  findByAssetId(@Param('assetId', ParseUUIDPipe) assetId: string) {
    return this.annotationService.findByAssetId(assetId);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.annotationService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAnnotationDto: UpdateAnnotationDto,
  ) {
    return this.annotationService.update(id, updateAnnotationDto);
  }

  @Delete('batch')
  batchDelete(@Body() body: { ids: string[] }) {
    return this.annotationService.batchDelete(body.ids);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.annotationService.remove(id);
  }
}
