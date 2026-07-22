/**
 * Log DTOs - 操作日志数据传输对象
 */

import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { LogAction, LogTargetType, LogStatus } from '../entities/log.entity';

/**
 * 查询日志 DTO
 */
export class QueryLogDto {
  @IsString()
  @IsOptional()
  user?: string;

  @IsEnum(LogAction)
  @IsOptional()
  action?: LogAction;

  @IsEnum(LogTargetType)
  @IsOptional()
  targetType?: LogTargetType;

  @IsString()
  @IsOptional()
  targetId?: string;

  @IsEnum(LogStatus)
  @IsOptional()
  status?: LogStatus;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @IsString()
  @IsOptional()
  caseId?: string;

  // 分页参数
  @IsOptional()
  page?: number;

  @IsOptional()
  limit?: number;

  @IsOptional()
  sort?: 'timestamp' | 'user' | 'action' | 'status';

  @IsOptional()
  order?: 'ASC' | 'DESC';
}

/**
 * 创建日志 DTO
 */
export class CreateLogDto {
  @IsString()
  user: string;

  @IsEnum(LogAction)
  action: LogAction;

  @IsEnum(LogTargetType)
  @IsOptional()
  targetType?: LogTargetType;

  @IsString()
  @IsOptional()
  targetId?: string;

  @IsString()
  @IsOptional()
  details?: string;

  @IsString()
  @IsOptional()
  ipAddress?: string;

  @IsString()
  @IsOptional()
  userAgent?: string;

  @IsEnum(LogStatus)
  @IsOptional()
  status?: LogStatus;

  @IsString()
  @IsOptional()
  errorMessage?: string;
}

/**
 * 日志统计 DTO
 */
export class LogStatisticsDto {
  @IsString()
  @IsOptional()
  caseId?: string;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;
}
