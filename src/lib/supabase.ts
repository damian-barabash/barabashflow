// Public Supabase config for barabashflow.pl.
// The anon key is a publishable JWT — safe in the browser. RLS restricts access:
// the public can read published projects/settings and insert contact_submissions
// only; everything else requires an authenticated session (admin/mail).

export const SUPABASE_URL = 'https://yhtzxkhfqzuaafvappln.supabase.co';
export const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlodHp4a2hmcXp1YWFmdmFwcGxuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2OTE4MDUsImV4cCI6MjA5NTI2NzgwNX0.xCW-p1_LTy9tC8BxkrHfarragLOY4kAWUBbnBBzYI3E';

export const MEDIA_BUCKET = 'media';

export function mediaUrl(path?: string | null): string | null {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  return `${SUPABASE_URL}/storage/v1/object/public/${MEDIA_BUCKET}/${path}`;
}

const REST = `${SUPABASE_URL}/rest/v1`;
const REST_HEADERS = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
};

// Build-time reader. Retries network errors, 429 and 5xx, then THROWS: a red
// build gets noticed, a site deployed without its projects does not. In a
// production build every query runs once and all pages share the same answer.
const cache = new Map<string, Promise<any[]>>();
export function restGet<T = any>(path: string): Promise<T[]> {
  const hit = import.meta.env.PROD ? cache.get(path) : undefined;
  if (hit) return hit as Promise<T[]>;
  const load = (async () => {
    for (let n = 1; ; n++) {
      let why = '', retry = true;
      try {
        const r = await fetch(`${REST}/${path}`, { headers: REST_HEADERS, signal: AbortSignal.timeout(20000) });
        if (r.ok) return (await r.json()) as T[];
        why = `HTTP ${r.status}`; retry = r.status === 429 || r.status >= 500;
      } catch (err) { why = String(err); }
      if (!retry || n === 4) throw new Error(`[build] Supabase fetch failed: ${why} for ${path}`);
      await new Promise((ok) => setTimeout(ok, 1000 * 2 ** n));
    }
  })();
  cache.set(path, load);
  return load;
}

// Single-row insert via REST (used by the contact form + mascot bot). RLS
// allows anon INSERT into contact_submissions only.
export async function restInsert(table: string, row: Record<string, unknown>) {
  // Never rejects: a dropped or stalled connection is an `error` like any other,
  // so the forms can show their message instead of waiting forever.
  try {
    const r = await fetch(`${REST}/${table}`, {
      method: 'POST',
      headers: { ...REST_HEADERS, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout?.(15000),
    });
    if (r.ok) return { error: null };
    return { error: new Error(`HTTP ${r.status} ${await r.text().catch(() => '')}`) };
  } catch (err) {
    return { error: err instanceof Error ? err : new Error(String(err)) };
  }
}

// One field for "e-mail or phone", the same rule in every form.
export function contactKind(v: string): { isMail: boolean; isPhone: boolean } {
  return { isMail: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), isPhone: !v.includes('@') && v.replace(/\D/g, '').length >= 9 };
}
