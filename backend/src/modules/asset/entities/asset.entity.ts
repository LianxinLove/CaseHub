/**
 * Asset Entity - 素材实体
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';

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

export enum AssetStatus {
  UPLOADING = 'uploading',
  PROCESSING = 'processing',
  READY = 'ready',
  ERROR = 'error',
}

@Entity('assets')
export class Asset {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  caseId: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 20 })
  type: string;

  @Column({ type: 'varchar', length: 10 })
  format: string;

  @Column({ type: 'varchar', length: 20, default: AssetStatus.READY })
  status: string;

  @Column({ type: 'varchar', length: 500 })
  filePath: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  thumbnailPath: string;

  @Column({ type: 'int', nullable: true })
  fileSize: number;

  @Column({ type: 'int', nullable: true })
  width: number;

  @Column({ type: 'int', nullable: true })
  height: number;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>;

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

  @Column({ type: 'varchar', length: 100, default: 'system' })
  uploadedBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToOne('Case', 'assets', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'case_id' })
  case: any;

  @OneToMany('Annotation', 'asset', { cascade: true })
  annotations: any[];
}
