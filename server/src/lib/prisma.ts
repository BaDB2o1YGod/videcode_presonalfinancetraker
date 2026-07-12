/**
 * Prisma singleton — ensures DATABASE_URL is loaded from .env
 * before PrismaClient is instantiated.
 *
 * Import this instead of creating `new PrismaClient()` in services.
 */
import * as dotenv from 'dotenv';
import path from 'path';

// Load .env from the server/ directory explicitly
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
