import { NextResponse } from 'next/server';

export function apiOk(data: Record<string, unknown> = {}, status = 200): NextResponse {
  const response = NextResponse.json({ ok: true, ...data }, { status });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export function apiFail(error: string, status = 400, field?: string): NextResponse {
  const response = NextResponse.json({ ok: false, error, field }, { status });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return null;
    }

    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function firstIssueField(issues: { path: PropertyKey[] }[]): string {
  const value = issues[0]?.path[0];

  return typeof value === 'string' ? value : '';
}
