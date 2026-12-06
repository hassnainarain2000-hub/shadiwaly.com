import { AUTH_LIMITS } from '@shadiwaly/shared';

import { getRedis } from '@/lib/redis';

const failureKey = (email: string) => `login:fail:${email}`;
const lockKey = (email: string) => `login:lock:${email}`;

/**
 * Five wrong passwords lock the email for 15 minutes, as Step 4 asks.
 * The lock lives in Redis so it survives a restart of one app process.
 */
export async function isLoginLocked(email: string): Promise<boolean> {
  return (await getRedis().exists(lockKey(email))) === 1;
}

export async function recordLoginFailure(email: string): Promise<void> {
  const redis = getRedis();
  const key = failureKey(email);
  const hits = await redis.incr(key);

  if (hits === 1) {
    await redis.expire(key, AUTH_LIMITS.loginLockMinutes * 60);
  }

  if (hits >= AUTH_LIMITS.loginLockAttempts) {
    await redis.set(lockKey(email), '1', 'EX', AUTH_LIMITS.loginLockMinutes * 60);
    await redis.del(key);
  }
}

export async function clearLoginFailures(email: string): Promise<void> {
  const redis = getRedis();
  await redis.del(failureKey(email));
  await redis.del(lockKey(email));
}
