/**
 * Database Configuration
 */

import { registerAs } from '@nestjs/config';
import { join } from 'path';

export default registerAs('database', () => ({
  type: 'better-sqlite3' as const,
  database: process.env.DB_PATH || './data/database.db',
  entities: [join(__dirname, '..', '**', '*.entity{.ts,.js}')],
  synchronize: process.env.NODE_ENV !== 'production',
  logging: false,
}));
