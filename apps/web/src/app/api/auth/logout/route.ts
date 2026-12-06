import { apiOk } from '@/lib/auth/http';
import { revokeCurrentFamily } from '@/lib/auth/session';

export const runtime = 'nodejs';

export async function POST() {
  await revokeCurrentFamily();

  return apiOk();
}
