import { prisma } from '@shadiwaly/db';
import { hashPassword, hashToken, resetPasswordSchema } from '@shadiwaly/shared/auth';

import { apiFail, apiOk, firstIssueField, readJson } from '@/lib/auth/http';
import { revokeAllSessions } from '@/lib/auth/session';
import { getRedis } from '@/lib/redis';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const body = await readJson(request);

  if (!body) {
    return apiFail('invalidInput', 400);
  }

  const parsed = resetPasswordSchema.safeParse(body);

  if (!parsed.success) {
    return apiFail('invalidInput', 400, firstIssueField(parsed.error.issues));
  }

  const input = parsed.data;
  const key = `prt:${hashToken(input.token)}`;
  const redis = getRedis();
  const raw = await redis.get(key);

  if (!raw) {
    return apiFail('badToken', 400);
  }

  const data = JSON.parse(raw) as { userId: string };
  await redis.del(key);

  const passwordHash = await hashPassword(input.password);

  await prisma.user.update({
    where: { id: data.userId },
    data: { passwordHash },
  });

  await revokeAllSessions(data.userId);

  return apiOk();
}
