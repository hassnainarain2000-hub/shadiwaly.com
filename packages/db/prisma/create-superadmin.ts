import { config as loadEnv } from 'dotenv';
import path from 'node:path';

loadEnv({ path: path.resolve(process.cwd(), '../../.env') });
loadEnv();

const { prisma } = await import('../src/index.js');
const { hashPassword } = await import('@shadiwaly/shared/auth');

function argument(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);

  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main(): Promise<void> {
  const hasFlag = process.argv.includes('--reset-2fa');
  const email = (argument('email') ?? process.env.SUPERADMIN_EMAIL ?? '').trim().toLowerCase();
  const password = argument('password') ?? process.env.SUPERADMIN_PASSWORD ?? '';

  if (!email || !password) {
    console.error(
      'Usage: npm run superadmin --workspace @shadiwaly/db -- --email you@example.com --password "at least 14 characters"',
    );
    process.exit(1);
  }

  if (password.length < 14) {
    console.error('The superadmin password needs at least 14 characters.');
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      role: 'SUPERADMIN',
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
      deletedAt: null,
      ...(hasFlag ? { twoFactorEnabledAt: null, twoFactorSecret: null } : {}),
    },
    create: {
      email,
      passwordHash,
      role: 'SUPERADMIN',
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
    },
    select: { id: true, email: true, role: true },
  });

  console.log(`Superadmin ready: ${user.email} (${user.id}).`);
  console.log('Sign in at the admin app. The first sign in asks for the authenticator setup.');
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
