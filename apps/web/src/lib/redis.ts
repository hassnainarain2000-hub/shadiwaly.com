import Redis from 'ioredis';

const globalForRedis = globalThis as unknown as { redis?: Redis };

export function getRedis(): Redis {
  if (!globalForRedis.redis) {
    const url = process.env.REDIS_URL;

    if (!url) {
      throw new Error('REDIS_URL is not set. Copy .env.example to .env at the repo root.');
    }

    globalForRedis.redis = new Redis(url, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
    });
  }

  return globalForRedis.redis;
}
