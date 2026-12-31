// Round sixteen of daily Boost X, opened 31 Dec 2026 on make.fun.
// POSTS.json in, verified list out.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const src = process.env.MAKEFUN_BOT_DIR ?? '.';
const dst = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function stop(msg: string): never {
  console.error(`round16: ${msg}`);
  process.exit(1);
}

let parsed: { posts?: unknown };
try {
  parsed = JSON.parse(readFileSync(join(src, 'POSTS.json'), 'utf8'));
} catch {
  stop('cannot read POSTS.json');
}

const raw = parsed.posts;
if (!Array.isArray(raw) || raw.length === 0 || raw.length > 4) stop('want 1-4 posts');

const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/([0-9]+)$/;
const ids = new Set<string>(); // accepted ids
const clean: string[] = [];
let handle = '';

for (const entry of raw) {
  if (typeof entry !== 'string') stop('non-string entry');
  const url = entry.trim();
  const hit = pattern.exec(url);
  if (!hit) stop(`bad url ${url}`);
  if (handle === '') handle = hit[1].toLowerCase();
  if (hit[1].toLowerCase() !== handle) stop('two authors');
  if (ids.has(hit[2])) stop('same post twice');
  ids.add(hit[2]);
  clean.push(url);
}

if (handle === 'makefunai') stop('pool account');

mkdirSync(dst, { recursive: true });
writeFileSync(join(dst, 'POSTS.json'), JSON.stringify({ posts: clean }, null, 2) + '\n');
console.log(`round16 accepted ${clean.length} from @${handle}`);
