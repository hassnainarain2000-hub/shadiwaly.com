import { OAuth2Client } from 'google-auth-library';

export type GoogleProfile = {
  sub: string;
  email: string;
  emailVerified: boolean;
};

let client: OAuth2Client | null = null;

function googleClient(): OAuth2Client | null {
  const clientId = process.env.GOOGLE_CLIENT_ID;

  if (!clientId) {
    return null;
  }

  client ??= new OAuth2Client(clientId);

  return client;
}

/**
 * The browser gets an ID token from Google Identity Services. Signature,
 * audience, issuer and expiry are checked by Google's own library, and the
 * password never reaches this site.
 */
export async function verifyGoogleCredential(credential: string): Promise<GoogleProfile | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const oauth = googleClient();

  if (!clientId || !oauth) {
    return null;
  }

  try {
    const ticket = await oauth.verifyIdToken({ idToken: credential, audience: clientId });
    const payload = ticket.getPayload();

    if (!payload?.sub || !payload.email) {
      return null;
    }

    return {
      sub: payload.sub,
      email: payload.email.toLowerCase(),
      emailVerified: payload.email_verified === true,
    };
  } catch (error) {
    // A swallowed error here turns every Google sign in into the same generic
    // message, so keep the real reason in the server log.
    console.error('[google] id token verification failed:', error instanceof Error ? error.message : error);
    return null;
  }
}
