/**
 * Query Annotation DTO
 */

import { IsOptional, IsEnum, IsString, IsUUID, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { AnnotationType } from './create-annotation.dto';

export class QueryAnnotationDto {
  @IsOptional()
  @IsUUID()
  assetId?: string;

  @IsOptional()
  @IsEnum(AnnotationType)
  type?: AnnotationType;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  limit?: number = 50;

  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
