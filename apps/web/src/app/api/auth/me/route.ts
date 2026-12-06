import { apiOk } from '@/lib/auth/http';
import { getSessionUser } from '@/lib/auth/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getSessionUser();

  return apiOk({ user: user ? { email: user.email } : null });
}
