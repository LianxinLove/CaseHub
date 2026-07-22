/**
 * Create Review DTO
 */

import {
  IsString,
  IsOptional,
  IsEnum,
  IsUUID,
  IsArray,
  IsDate,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum ReviewStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  REVISION_REQUIRED = 'revision_required',
}

export enum ReviewConclusion {
  APPROVED = 'approved',
  APPROVED_WITH_CHANGES = 'approved_with_changes',
  REJECTED = 'rejected',
  NEEDS_REVIEW = 'needs_review',
}

export class CreateReviewDto {
  @IsUUID()
  caseId: string;

  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsEnum(ReviewStatus)
  status?: ReviewStatus;

  @IsOptional()
  @IsEnum(ReviewConclusion)
  conclusion?: ReviewConclusion;

  @IsOptional()
  @IsArray()
  findings?: {
    category: string;
    description: string;
    severity: 'low' | 'medium' | 'high';
    assetId?: string;
  }[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  recommendations?: string[];

  @IsOptional()
  @IsString()
  notes?: string;

  @IsString()
  reviewer: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  reviewDate?: Date;

  @IsOptional()
  metadata?: Record<string, any>;
}
