/**
 * Seed Data Service - 种子数据服务
 * 用于初始化演示数据
 */

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';

import { Case, CaseStatus, CasePriority } from '../case/entities/case.entity';
import {
  Asset,
  AssetType,
  AssetFormat,
  AssetStatus,
} from '../asset/entities/asset.entity';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(Case)
    private readonly caseRepository: Repository<Case>,
    @InjectRepository(Asset)
    private readonly assetRepository: Repository<Asset>,
  ) {}

  async seedData() {
    this.logger.log('开始加载种子数据...');

    try {
      // 检查是否已有数据
      const existingCases = await this.caseRepository.count();
      if (existingCases > 0) {
        this.logger.log(
          `数据库中已有 ${existingCases} 条病例数据，跳过种子数据加载`,
        );
        return { success: true, message: '数据已存在，跳过加载', seeded: 0 };
      }

      // 加载病例数据
      const casesData = this.loadJsonFile<Case>('cases.json');
      const assetsData = this.loadJsonFile<Asset>('assets.json');

      let seededCases = 0;
      let seededAssets = 0;

      // 插入病例
      for (const caseData of casesData) {
        try {
          const caseEntity = this.caseRepository.create({
            ...caseData,
            priority: caseData.priority || CasePriority.MEDIUM,
            status: caseData.status || CaseStatus.DRAFT,
          });
          await this.caseRepository.save(caseEntity);
          seededCases++;
        } catch (error) {
          this.logger.error(`插入病例 ${caseData.id} 失败:`, error.message);
        }
      }

      // 插入素材
      for (const assetData of assetsData) {
        try {
          const assetEntity = this.assetRepository.create({
            ...assetData,
            status: assetData.status || AssetStatus.READY,
          });
          await this.assetRepository.save(assetEntity);
          seededAssets++;
        } catch (error) {
          this.logger.error(`插入素材 ${assetData.id} 失败:`, error.message);
        }
      }

      this.logger.log(
        `种子数据加载完成: ${seededCases} 条病例, ${seededAssets} 条素材`,
      );

      return {
        success: true,
        message: '种子数据加载成功',
        seeded: seededCases + seededAssets,
      };
    } catch (error) {
      this.logger.error('种子数据加载失败:', error.message);
      return { success: false, message: error.message, seeded: 0 };
    }
  }

  private loadJsonFile<T>(filename: string): T[] {
    const seedPath =
      process.env.SEED_DATA_PATH || path.join(process.cwd(), '../sample-cases');
    const filePath = path.join(seedPath, filename);

    if (!fs.existsSync(filePath)) {
      this.logger.warn(`种子数据文件不存在: ${filePath}`);
      return [];
    }

    try {
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(fileContent);
    } catch (error) {
      this.logger.error(`读取种子数据文件失败 ${filename}:`, error.message);
      return [];
    }
  }

  async clearSeedData() {
    this.logger.log('清除种子数据...');

    try {
      await this.assetRepository.delete({});
      await this.caseRepository.delete({});

      this.logger.log('种子数据已清除');
      return { success: true, message: '种子数据已清除' };
    } catch (error) {
      this.logger.error('清除种子数据失败:', error.message);
      return { success: false, message: error.message };
    }
  }

  async getSeedStats() {
    const caseCount = await this.caseRepository.count();
    const assetCount = await this.assetRepository.count();

    return {
      cases: caseCount,
      assets: assetCount,
      total: caseCount + assetCount,
    };
  }
}
