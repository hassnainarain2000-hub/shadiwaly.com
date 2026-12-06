import { NextResponse } from 'next/server';

import { writeAuditLog } from '@/lib/audit';
import { getAdminSession, logoutAdmin } from '@/lib/session';

export const runtime = 'nodejs';

export async function POST() {
  const admin = await getAdminSession();

  if (admin) {
    await writeAuditLog({
      actorId: admin.id,
      action: 'admin.logout',
      entity: 'user',
      entityId: admin.id,
    });
  }

  await logoutAdmin();

  const response = NextResponse.json({ ok: true });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
