/**
 * Tag Entity - 标签实体
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Case } from '../../case/entities/case.entity';

export enum TagCategory {
  PREDEFINED = 'predefined',
  CUSTOM = 'custom',
  AI_SUGGESTED = 'ai_suggested',
}

@Entity('tags')
export class Tag {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 7 })
  color: string;

  @Column({
    type: 'enum',
    enum: TagCategory,
    default: TagCategory.CUSTOM,
  })
  category: TagCategory;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToMany(() => Case, (case) => case.tags)
  cases: Case[];
}

/**
 * CaseTag Entity - 病例标签关联实体
 * 使用中间表存储关联关系和额外信息
 */
@Entity('case_tags')
export class CaseTag {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'case_id' })
  caseId: string;

  @Column({ name: 'tag_id' })
  tagId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // 可以添加额外字段，如 created_by
  @Column({ name: 'created_by', nullable: true })
  createdBy?: string;
}
