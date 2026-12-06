import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';

export type SessionScope = 'web' | 'admin';

export type AccessClaims = {
  sub: string;
  role: string;
  email: string | null;
  scope: SessionScope;
  /** "enroll" marks the short lived admin token used before 2FA is on. */
  stage?: 'enroll';
  /** Admin session row id, so sign out can revoke this device only. */
  sid?: string;
};

const ISSUERS: Record<SessionScope, string> = {
  web: 'shadiwaly-web',
  admin: 'shadiwaly-admin',
};

function accessSecret(): Uint8Array {
  const value = process.env.JWT_ACCESS_SECRET;

  if (!value || value.length < 32) {
    throw new Error('JWT_ACCESS_SECRET is missing or shorter than 32 characters.');
  }

  return new TextEncoder().encode(value);
}

export async function signAccessToken(claims: AccessClaims, ttlSeconds: number): Promise<string> {
  const now = Math.floor(Date.now() / 1000);

  return new SignJWT({
    role: claims.role,
    email: claims.email,
    scope: claims.scope,
    ...(claims.stage ? { stage: claims.stage } : {}),
    ...(claims.sid ? { sid: claims.sid } : {}),
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(claims.sub)
    .setIssuer(ISSUERS[claims.scope])
    .setAudience(claims.scope)
    .setIssuedAt(now)
    .setExpirationTime(now + ttlSeconds)
    .sign(accessSecret());
}

export async function verifyAccessToken(
  token: string,
  scope: SessionScope,
): Promise<AccessClaims | null> {
  try {
    const { payload } = await jwtVerify(token, accessSecret(), {
      issuer: ISSUERS[scope],
      audience: scope,
      algorithms: ['HS256'],
    });

    if (!payload.sub || payload.scope !== scope) {
      return null;
    }

    return {
      sub: payload.sub,
      role: typeof payload.role === 'string' ? payload.role : 'USER',
      email: typeof payload.email === 'string' ? payload.email : null,
      scope,
      stage: payload.stage === 'enroll' ? 'enroll' : undefined,
      sid: typeof payload.sid === 'string' ? payload.sid : undefined,
    };
  } catch {
    return null;
  }
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function createRefreshToken(): { token: string; hash: string } {
  const token = randomBytes(48).toString('base64url');
  return { token, hash: hashToken(token) };
}

export function generateToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}

export function hmac(value: string, key: string): string {
  return createHmac('sha256', key).update(value).digest('hex');
}

export function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);

  if (a.length !== b.length) {
    return false;
  }

  return timingSafeEqual(a, b);
}
