import { apiFail, apiOk } from '@/lib/auth/http';
import { rotateSession } from '@/lib/auth/session';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const result = await rotateSession(request);

  if (!result.ok) {
    return apiFail('unauthorized', 401);
  }

  return apiOk({ userId: result.userId });
}
