import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../generated/prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('DATABASE_URL is not set. Copy .env.example to .env at the repo root.');
  }

  // Prisma qualifies every table with a schema name, and the pg adapter does not
  // read the ?schema= parameter itself. Hosted databases (Supabase) keep their
  // own apps in public, so this project can live in a schema of its own.
  const url = new URL(connectionString);
  const schema = url.searchParams.get('schema') ?? undefined;
  const sslmode = url.searchParams.get('sslmode');

  url.searchParams.delete('schema');
  url.searchParams.delete('sslmode');

  // libpq treats sslmode=require as encrypted without certificate checks, but pg
  // verifies the chain and hosted poolers such as Supabase send a self signed
  // root. Keep the encryption and match libpq.
  const ssl = sslmode && sslmode !== 'disable' ? { rejectUnauthorized: false } : undefined;

  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: url.toString(), ssl }, { schema }),
  });
}

export const prisma: PrismaClient = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export * from '../generated/prisma/client';
