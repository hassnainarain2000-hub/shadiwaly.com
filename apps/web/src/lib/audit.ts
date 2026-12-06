import { prisma, type Prisma } from '@shadiwaly/db';

export type AuditEntry = {
  actorId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  before?: unknown;
  after?: unknown;
  ip?: string | null;
};

function jsonValue(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  return value as Prisma.InputJsonValue;
}

/** Audit rows are only ever added. Nothing in the app deletes them. */
export async function writeAuditLog(entry: AuditEntry): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: entry.actorId ?? null,
        action: entry.action,
        entity: entry.entity,
        entityId: entry.entityId ?? null,
        before: jsonValue(entry.before),
        after: jsonValue(entry.after),
        ip: entry.ip ?? null,
      },
    });
  } catch (error) {
    console.error('[audit] could not write the entry', error);
  }
}
