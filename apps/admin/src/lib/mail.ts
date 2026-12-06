import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

function fromAddress(): string {
  return process.env.EMAIL_FROM ?? 'no-reply@shadiwaly.com';
}

async function writeDevOutbox(to: string, subject: string, text: string): Promise<void> {
  const directory = path.resolve(process.cwd(), '../../.dev-outbox');
  await mkdir(directory, { recursive: true });
  const file = path.join(directory, `${Date.now()}-admin-${to.replace(/[^a-z0-9@.]/gi, '_')}.txt`);
  await appendFile(file, `To: ${to}\nSubject: ${subject}\n\n${text}\n`, 'utf8');
  console.log(`[admin mail] written to ${file}`);
}

/** Security alerts go to the admin mailbox, never to the browser. */
export async function sendAdminMail(to: string, subject: string, text: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;

  if (apiKey) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: fromAddress(), to: [to], subject, text }),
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

  await writeDevOutbox(to, subject, text);
}
