import { config as loadEnv } from 'dotenv';
import { defineConfig, env } from 'prisma/config';

// The shared .env lives at the monorepo root, two levels above this package.
loadEnv({ path: '../../.env' });
loadEnv();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
