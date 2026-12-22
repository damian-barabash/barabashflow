// Social preview image for a page: public/assets/img/og/<name>.jpg made by
// scripts/gen-og.mjs, or the given fallback when there is no file yet.
import fs from 'node:fs';
import { SITE } from './site';
export function ogFor(name: string, fallback?: string | null): string | undefined {
  return fs.existsSync(`public/assets/img/og/${name}.jpg`) ? `${SITE}/assets/img/og/${name}.jpg` : fallback || undefined;
}
