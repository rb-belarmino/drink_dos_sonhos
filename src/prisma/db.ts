import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

const globalForDb = globalThis as unknown as {
  prismaPgDb?: ReturnType<typeof postgres<typeof contract>>;
};

export const db =
  globalForDb.prismaPgDb ??
  postgres({
    contract,
    url: process.env['DATABASE_URL']!,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.prismaPgDb = db;
}
