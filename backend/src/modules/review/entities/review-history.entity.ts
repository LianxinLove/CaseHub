/**
 * Review History Entity - 评审历史实体
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

export enum ReviewHistoryAction {
  CREATED = 'created',
  UPDATED = 'updated',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  LOCKED = 'locked',
  UNLOCKED = 'unlocked',
  COMMENTED = 'commented',
}

@Entity('review_history')
@Index(['reviewId'])
@Index(['action'])
@Index(['timestamp'])
export class ReviewHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  reviewId: string;

  @Column({
    type: 'enum',
    enum: ReviewHistoryAction,
  })
  action: ReviewHistoryAction;

  @Column({ type: 'varchar', length: 100 })
  actor: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  actorRole?: string;

  @Column({ type: 'json', nullable: true })
  changes?: Array<{
    field: string;
    oldValue?: any;
    newValue?: any;
  }>;

  @Column({ type: 'text', nullable: true })
  comment?: string;

  @Column({ type: 'timestamp' })
  @Index()
  timestamp: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}

/**
 * Review Draft Entity - 评审草稿实体
 */
@Entity('review_drafts')
@Index(['caseId'])
@Index(['author'])
@Index(['lastSaved'])
export class ReviewDraft {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  caseId: string;

  @Column({ type: 'varchar', length: 100 })
  author: string;

  @Column({ type: 'json' })
  content: {
    conclusion?: string;
    findings?: string;
    recommendations?: string;
    followUpRequired?: boolean;
    followUpDate?: string;
  };

  @Column({ type: 'timestamp' })
  @Index()
  lastSaved: Date;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
