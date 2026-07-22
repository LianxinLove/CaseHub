/**
 * Application Module
 */

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { CaseModule } from './modules/case/case.module';
import { AssetModule } from './modules/asset/asset.module';
import { AnnotationModule } from './modules/annotation/annotation.module';
import { ReviewModule } from './modules/review/review.module';
import { TagModule } from './modules/tag/tag.module';
import { LogModule } from './modules/log/log.module';
import { SeedModule } from './modules/seed/seed.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'better-sqlite3',
        database: configService.get('DB_PATH') || './data/database.db',
        entities: [join(__dirname, '**', '*.entity{.ts,.js}')],
        synchronize: configService.get('NODE_ENV') !== 'production',
        logging: false,
        keepConnectionAlive: true,
      }),
    }),
    CaseModule,
    AssetModule,
    AnnotationModule,
    ReviewModule,
    TagModule,
    LogModule,
    SeedModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
