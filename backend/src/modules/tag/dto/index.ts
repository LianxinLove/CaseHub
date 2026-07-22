/**
 * Tag DTOs - 标签数据传输对象
 */

import { IsString, IsNotEmpty, IsOptional, IsEnum, Matches, MaxLength } from 'class-validator';
import { TagCategory } from '../entities/tag.entity';

/**
 * 创建标签 DTO
 */
export class CreateTagDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^#[0-9A-Fa-f]{6}$/, {
    message: 'Color must be a valid hex color code (e.g., #ff0000)',
  })
  color: string;

  @IsEnum(TagCategory)
  @IsOptional()
  category?: TagCategory;

  @IsString()
  @IsOptional()
  description?: string;
}

/**
 * 更新标签 DTO
 */
export class UpdateTagDto {
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @IsString()
  @IsOptional()
  @Matches(/^#[0-9A-Fa-f]{6}$/, {
    message: 'Color must be a valid hex color code (e.g., #ff0000)',
  })
  color?: string;

  @IsEnum(TagCategory)
  @IsOptional()
  category?: TagCategory;

  @IsString()
  @IsOptional()
  description?: string;
}

/**
 * 查询标签 DTO
 */
export class QueryTagDto {
  @IsEnum(TagCategory)
  @IsOptional()
  category?: TagCategory;

  @IsString()
  @IsOptional()
  search?: string;

  @IsString()
  @IsOptional()
  caseId?: string;
}

/**
 * 初始化预定义标签 DTO
 */
export class InitializeTagsDto {
  @IsOptional()
  force?: boolean;
}
