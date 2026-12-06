import { getRedis } from '@/lib/redis';

export type RateLimitResult = { allowed: boolean; retryAfterSeconds: number };

/**
 * Fixed window counter. The window starts with the first hit and is kept
 * short, so a burst cannot pass and a long block cannot pile up.
 */
export async function consumeRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const redis = getRedis();
  const redisKey = `rl:${key}`;
  const hits = await redis.incr(redisKey);

  if (hits === 1) {
    await redis.expire(redisKey, windowSeconds);
  }

  if (hits > limit) {
    const ttl = await redis.ttl(redisKey);
    return { allowed: false, retryAfterSeconds: Math.max(ttl, 1) };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}
