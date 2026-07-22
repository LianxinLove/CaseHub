/**
 * Application Bootstrap
 */

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Ensure data directory exists
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // Ensure uploads directory exists
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Enable CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Enable validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Set global prefix
  app.setGlobalPrefix('api');

  const port = process.env.PORT || 8000;
  await app.listen(port);

  console.log(`🚀 Server is running on: http://localhost:${port}/api`);
  console.log(`📁 Data directory: ${dataDir}`);
  console.log(`📁 Uploads directory: ${uploadsDir}`);

  // Auto-seed data in development if database is empty
  if (process.env.NODE_ENV !== 'production') {
    console.log('🌱 检查是否需要加载种子数据...');
    // The seed endpoint can be called manually via:
    // curl -X POST http://localhost:8000/api/seed
    console.log(
      '💡 如需加载示例数据，请运行: curl -X POST http://localhost:8000/api/seed',
    );
  }
}
bootstrap();
