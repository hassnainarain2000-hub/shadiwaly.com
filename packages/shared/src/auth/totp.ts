import { generateSecret, generateURI, verify } from 'otplib';

/** 160 bit base32 secret, readable by every authenticator app. */
export function createTotpSecret(): string {
  return generateSecret();
}

export function totpProvisioningUri(secret: string, label: string, issuer: string): string {
  return generateURI({ secret, label, issuer });
}

/**
 * Accepts the current step and one step on each side, so a small clock drift
 * on the phone still works.
 */
export async function verifyTotpCode(secret: string, token: string): Promise<boolean> {
  const code = token.replace(/\s+/g, '');

  if (!/^\d{6}$/.test(code)) {
    return false;
  }

  const result = await verify({ secret, token: code, epochTolerance: 30 });

  return result.valid === true;
}
