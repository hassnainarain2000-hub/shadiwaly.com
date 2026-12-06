import IORedis from 'ioredis';

export function createRedisConnection(): IORedis {
  const url = process.env.REDIS_URL;

  if (!url) {
    throw new Error('REDIS_URL is not set. Copy .env.example to .env at the repo root.');
  }

  // BullMQ needs unlimited retries on blocking connections.
  return new IORedis(url, { maxRetriesPerRequest: null });
}
