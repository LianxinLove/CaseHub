/**
 * Log Controller - 操作日志控制器
 */

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { LogService } from './log.service';
import { CreateLogDto, QueryLogDto, LogStatisticsDto } from './dto';
import { Log } from './entities/log.entity';

@Controller('logs')
export class LogController {
  constructor(private readonly logService: LogService) {}

  /**
   * 获取日志列表
   */
  @Get()
  findAll(@Query() query: QueryLogDto) {
    return this.logService.findAll(query);
  }

  /**
   * 获取日志统计
   */
  @Get('statistics')
  getStatistics(@Query() query?: LogStatisticsDto) {
    return this.logService.getStatistics(query);
  }

  /**
   * 获取病例的日志
   */
  @Get('cases/:caseId')
  findCaseLogs(@Param('caseId') caseId: string): Promise<Log[]> {
    return this.logService.findCaseLogs(caseId);
  }

  /**
   * 导出日志
   */
  @Get('export')
  export(@Query() query: QueryLogDto): Promise<Log[]> {
    return this.logService.export(query);
  }

  /**
   * 创建日志记录
   */
  @Post()
  create(@Body() createLogDto: CreateLogDto): Promise<Log> {
    return this.logService.create(createLogDto);
  }

  /**
   * 清理旧日志
   */
  @Post('cleanup')
  cleanup(@Body('olderThanDays') olderThanDays?: number): Promise<number> {
    return this.logService.cleanup(olderThanDays);
  }

  /**
   * 获取用户活动摘要
   */
  @Get('users/:userId/activity')
  getUserActivitySummary(
    @Param('userId') userId: string,
    @Query('days') days?: number,
  ) {
    return this.logService.getUserActivitySummary(userId, days);
  }

  /**
   * 获取操作趋势
   */
  @Get('trends')
  getActionTrend(@Query('days') days?: number) {
    return this.logService.getActionTrend(days);
  }

  /**
   * 获取最活跃用户
   */
  @Get('users/active')
  getMostActiveUsers(
    @Query('limit') limit?: number,
    @Query('days') days?: number,
  ) {
    return this.logService.getMostActiveUsers(limit, days);
  }
}
