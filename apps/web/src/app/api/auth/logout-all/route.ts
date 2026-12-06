import { apiFail, apiOk } from '@/lib/auth/http';
import { getSessionUser, revokeAllSessions } from '@/lib/auth/session';

export const runtime = 'nodejs';

export async function POST() {
  const user = await getSessionUser();

  if (!user) {
    return apiFail('unauthorized', 401);
  }

  await revokeAllSessions(user.id);

  return apiOk();
}
