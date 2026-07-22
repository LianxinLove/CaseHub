/**
 * Create Annotation DTO
 */

import {
  IsString,
  IsOptional,
  IsEnum,
  IsUUID,
  IsObject,
} from 'class-validator';

export enum AnnotationType {
  POINT = 'point',
  LINE = 'line',
  AREA = 'area',
  NOTE = 'note',
  MEASUREMENT = 'measurement',
}

export class CreateAnnotationDto {
  @IsUUID()
  assetId: string;

  @IsEnum(AnnotationType)
  type: AnnotationType;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsString()
  color?: string;

  @IsObject()
  position: {
    x: number;
    y: number;
    z?: number;
  };

  @IsOptional()
  @IsObject()
  data?: Record<string, any>;

  @IsOptional()
  @IsString()
  createdBy?: string;
}
