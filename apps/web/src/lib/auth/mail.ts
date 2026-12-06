import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

import type { Locale } from '@shadiwaly/i18n';
import { messages } from '@shadiwaly/i18n';

import { site } from '@/lib/site';

export type MailKind = 'verify' | 'reset';

export type Mail = { to: string; subject: string; text: string };

function fill(value: string): string {
  return value.replaceAll('{site}', site.name);
}

export function buildMail(kind: MailKind, locale: Locale, link: string): { subject: string; text: string } {
  const copy = messages[locale].emails;
  const isVerify = kind === 'verify';
  const subject = fill(isVerify ? copy.verifySubject : copy.resetSubject);
  const body = fill(isVerify ? copy.verifyBody : copy.resetBody);
  const action = fill(isVerify ? copy.verifyAction : copy.resetAction);

  return {
    subject,
    text: `${body}\n\n${action}:\n${link}\n\n${fill(copy.signature)}`,
  };
}

async function writeDevOutbox(mail: Mail): Promise<void> {
  const directory = path.resolve(process.cwd(), '../../.dev-outbox');
  await mkdir(directory, { recursive: true });
  const safeTo = mail.to.replace(/[^a-z0-9@.]/gi, '_');
  const file = path.join(directory, `${Date.now()}-${safeTo}.txt`);
  await appendFile(file, `To: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.text}\n`, 'utf8');
  console.log(`[mail] written to ${file}`);
}

export async function sendMail(mail: Mail): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? `no-reply@${site.domain}`;

  if (apiKey) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [mail.to],
        subject: mail.subject,
        text: mail.text,
      }),
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`Resend rejected the email with status ${response.status}`);
    }

    return;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('RESEND_API_KEY is not set');
  }

  await writeDevOutbox(mail);
}
