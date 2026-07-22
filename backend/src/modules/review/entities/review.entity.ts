/**
 * Review Entity - 评审实体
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

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  caseId: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  summary: string;

  @Column({ type: 'varchar', length: 20, default: ReviewStatus.DRAFT })
  status: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  conclusion: string;

  @Column({ type: 'json', nullable: true })
  findings: {
    category: string;
    description: string;
    severity: 'low' | 'medium' | 'high';
    assetId?: string;
  }[];

  @Column({ type: 'json', nullable: true })
  recommendations: string[];

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'varchar', length: 100 })
  reviewer: string;

  @Column({ type: 'date', nullable: true })
  reviewDate: Date;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToOne('Case', 'reviews', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'case_id' })
  case: any;
}
