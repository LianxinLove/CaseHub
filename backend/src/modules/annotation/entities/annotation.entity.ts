/**
 * Annotation Entity - 标注实体
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

export enum AnnotationType {
  POINT = 'point',
  LINE = 'line',
  AREA = 'area',
  NOTE = 'note',
  MEASUREMENT = 'measurement',
}

@Entity('annotations')
export class Annotation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  assetId: string;

  @Column({ type: 'varchar', length: 20 })
  type: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  title: string;

  @Column({ type: 'text', nullable: true })
  content: string;

  @Column({ type: 'varchar', length: 50, default: '#ef4444' })
  color: string;

  @Column({ type: 'json' })
  position: {
    x: number;
    y: number;
    z?: number;
  };

  @Column({ type: 'json', nullable: true })
  data: Record<string, any>;

  @Column({ type: 'varchar', length: 100, default: 'system' })
  createdBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToOne('Asset', 'annotations', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: any;
}
