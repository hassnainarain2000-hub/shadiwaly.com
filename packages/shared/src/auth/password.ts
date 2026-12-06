import { hash, verify } from '@node-rs/argon2';

/**
 * argon2id with the OWASP baseline: 19 MiB memory, 2 passes, 1 lane.
 * The binding defaults to argon2id and writes it into the hash string, so the
 * parameters travel with the hash and old passwords stay verifiable.
 */
const ARGON_OPTIONS = {
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const;

export async function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON_OPTIONS);
}

export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}
