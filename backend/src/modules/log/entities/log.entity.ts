/**
 * Log Entity - 操作日志实体
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

export enum LogAction {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  VIEW = 'view',
  SUBMIT = 'submit',
  APPROVE = 'approve',
  REJECT = 'reject',
  UPLOAD = 'upload',
  DOWNLOAD = 'download',
  LOGIN = 'login',
  LOGOUT = 'logout',
}

export enum LogTargetType {
  CASE = 'case',
  ASSET = 'asset',
  ANNOTATION = 'annotation',
  REVIEW = 'review',
  TAG = 'tag',
  USER = 'user',
}

export enum LogStatus {
  SUCCESS = 'success',
  FAILURE = 'failure',
}

@Entity('logs')
@Index(['timestamp'])
@Index(['user'])
@Index(['action'])
@Index(['target_type', 'target_id'])
export class Log {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'timestamp' })
  @Index()
  timestamp: Date;

  @Column({ type: 'varchar', length: 100 })
  user: string;

  @Column({
    type: 'enum',
    enum: LogAction,
  })
  action: LogAction;

  @Column({
    type: 'enum',
    enum: LogTargetType,
    nullable: true,
  })
  targetType: LogTargetType;

  @Column({ type: 'varchar', length: 255, nullable: true })
  targetId: string;

  @Column({ type: 'text', nullable: true })
  details?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  ipAddress?: string;

  @Column({ type: 'text', nullable: true })
  userAgent?: string;

  @Column({
    type: 'enum',
    enum: LogStatus,
    default: LogStatus.SUCCESS,
  })
  status: LogStatus;

  @Column({ type: 'text', nullable: true })
  errorMessage?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
