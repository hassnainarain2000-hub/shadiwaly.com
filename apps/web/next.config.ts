import { config as loadEnv } from 'dotenv';
import createNextIntlPlugin from 'next-intl/plugin';
import path from 'node:path';
import type { NextConfig } from 'next';

// One shared .env at the repo root. Next only reads env files from the app
// directory, so the root file is loaded here before the config is used.
loadEnv({ path: path.resolve(process.cwd(), '../../.env') });
loadEnv({ path: path.resolve(process.cwd(), '.env.local') });

const nextConfig: NextConfig = {
  poweredByHeader: false,
  transpilePackages: ['@shadiwaly/db', '@shadiwaly/shared', '@shadiwaly/i18n'],
};

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

export default withNextIntl(nextConfig);
