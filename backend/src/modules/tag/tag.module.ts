/**
 * Tag Module - 标签模块
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TagController } from './tag.controller';
import { TagService } from './tag.service';
import { Tag, CaseTag } from './entities/tag.entity';
import { CaseModule } from '../case/case.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tag, CaseTag]),
    CaseModule,
  ],
  controllers: [TagController],
  providers: [TagService],
  exports: [TagService],
})
export class TagModule {}
