import { getRedis } from './redis';

export async function consumeRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const redis = getRedis();
  const redisKey = `rl:${key}`;
  const hits = await redis.incr(redisKey);

  if (hits === 1) {
    await redis.expire(redisKey, windowSeconds);
  }

  return hits <= limit;
}
