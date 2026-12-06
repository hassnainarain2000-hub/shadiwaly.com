const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/**
 * In production a missing key fails closed, because the PRD asks for Turnstile
 * on signup, login and OTP. In local development without keys the check is
 * skipped so the rest of the flow can be tested.
 */
export async function verifyTurnstile(token: string | undefined, ip: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      console.error('[turnstile] TURNSTILE_SECRET_KEY is not set');
      return false;
    }

    return true;
  }

  if (!token) {
    return false;
  }

  const body = new URLSearchParams({ secret, response: token });

  if (ip) {
    body.set('remoteip', ip);
  }

  try {
    const response = await fetch(VERIFY_URL, { method: 'POST', body, cache: 'no-store' });
    const data = (await response.json()) as { success?: boolean };

    return data.success === true;
  } catch {
    return false;
  }
}
