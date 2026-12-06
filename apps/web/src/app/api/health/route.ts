import { NextResponse } from 'next/server';
import Redis from 'ioredis';

import { prisma } from '@shadiwaly/db';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type CheckResult = { ok: true } | { ok: false; error: string };

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error';
}

async function checkDatabase(): Promise<CheckResult> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { ok: true };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}

async function checkRedis(): Promise<CheckResult> {
  const url = process.env.REDIS_URL;

  if (!url) {
    return { ok: false, error: 'REDIS_URL is not set' };
  }

  const client = new Redis(url, {
    lazyConnect: true,
    connectTimeout: 2000,
    maxRetriesPerRequest: 1,
    retryStrategy: () => null,
  });

  client.on('error', () => {
    // Errors are reported in the JSON body below.
  });

  try {
    await client.connect();
    const pong = await client.ping();
    return pong === 'PONG' ? { ok: true } : { ok: false, error: `Unexpected reply: ${pong}` };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  } finally {
    client.disconnect();
  }
}

export async function GET() {
  const [database, redis] = await Promise.all([checkDatabase(), checkRedis()]);
  const healthy = database.ok && redis.ok;

  return NextResponse.json(
    {
      status: healthy ? 'ok' : 'degraded',
      checks: { database, redis },
      timestamp: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 },
  );
}
