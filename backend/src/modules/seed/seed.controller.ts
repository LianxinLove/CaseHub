/**
 * Seed Data Controller - 种子数据控制器
 */

import { Controller, Get, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { SeedService } from './seed.service';

@Controller('seed')
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async seedData() {
    return await this.seedService.seedData();
  }

  @Post('clear')
  @HttpCode(HttpStatus.OK)
  async clearSeedData() {
    return await this.seedService.clearSeedData();
  }

  @Get('stats')
  async getStats() {
    return await this.seedService.getSeedStats();
  }
}
