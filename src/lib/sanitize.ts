// Strips active content from trusted-but-unchecked markdown (owner, blog agent).
export function cleanMd(src?: string | null): string {
  return String(src ?? '')
    .replace(/<\s*\/?\s*(script|style|iframe|object|embed|form|base|meta|link)\b[^>]*>/gi, '')
    .replace(/<[a-z][^>]*>/gi, (tag) => tag.replace(/[\s/]on\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/(href|src)\s*=\s*(["']?)\s*javascript:[^"'\s>]*/gi, '$1=$2#'))
    .replace(/\]\(\s*javascript:[^)]*\)/gi, '](#)');
}

