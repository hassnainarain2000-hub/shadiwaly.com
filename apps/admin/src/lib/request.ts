import { hashToken } from '@shadiwaly/shared/auth';

export function clientIp(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-for');

  if (forwarded) {
    return forwarded.split(',')[0]?.trim() ?? null;
  }

  return request.headers.get('x-real-ip');
}

export function deviceFingerprint(request: Request): string {
  const agent = request.headers.get('user-agent') ?? 'unknown';

  return hashToken(agent).slice(0, 32);
}
