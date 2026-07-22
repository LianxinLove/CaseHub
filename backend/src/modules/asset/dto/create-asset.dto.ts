/**
 * Create Asset DTO
 */

import {
  IsString,
  IsOptional,
  IsEnum,
  IsUUID,
  IsNumber,
  IsObject,
  MaxLength,
} from 'class-validator';

export enum AssetType {
  IMAGE = 'image',
  MODEL_3D = 'model_3d',
  VIDEO = 'video',
  DOCUMENT = 'document',
  DESIGN = 'design',
  AI_GENERATED = 'ai_generated',
}

export enum AssetFormat {
  PNG = 'png',
  JPG = 'jpg',
  JPEG = 'jpeg',
  WEBP = 'webp',
  SVG = 'svg',
  STL = 'stl',
  GLB = 'glb',
  GLTF = 'gltf',
  OBJ = 'obj',
  FBX = 'fbx',
  MP4 = 'mp4',
  WEBM = 'webm',
  PDF = 'pdf',
  DOCX = 'docx',
}

export class CreateAssetDto {
  @IsUUID()
  caseId: string;

  @IsString()
  @MaxLength(200)
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(AssetType)
  type: AssetType;

  @IsEnum(AssetFormat)
  format: AssetFormat;

  @IsString()
  filePath: string;

  @IsOptional()
  @IsString()
  thumbnailPath?: string;

  @IsOptional()
  @IsNumber()
  fileSize?: number;

  @IsOptional()
  @IsNumber()
  width?: number;

  @IsOptional()
  @IsNumber()
  height?: number;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  uploadedBy?: string;
}
