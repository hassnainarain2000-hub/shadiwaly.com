import { config as loadEnv } from 'dotenv';
import path from 'node:path';

loadEnv({ path: path.resolve(process.cwd(), '../../.env') });
loadEnv();

const { Queue, Worker } = await import('bullmq');
const { createRedisConnection } = await import('./connection.js');

const QUEUE_NAME = 'system';

const connection = createRedisConnection();
const queue = new Queue(QUEUE_NAME, { connection });

const worker = new Worker(
  QUEUE_NAME,
  async (job) => {
    switch (job.name) {
      case 'health':
        return { ok: true, at: new Date().toISOString() };
      default:
        throw new Error(`No handler for job ${job.name}`);
    }
  },
  { connection, concurrency: 2 },
);

worker.on('completed', (job) => {
  console.log(`[worker] completed ${job.name} (${job.id})`);
});

worker.on('failed', (job, error) => {
  console.error(`[worker] failed ${job?.name ?? 'unknown'}:`, error.message);
});

await queue.add(
  'health',
  { source: 'worker-boot' },
  { removeOnComplete: 50, removeOnFail: 50 },
);

console.log(`[worker] ready on queue "${QUEUE_NAME}"`);

let shuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  console.log(`[worker] ${signal} received, closing`);

  await worker.close();
  await queue.close();
  connection.disconnect();
  process.exit(0);
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});
