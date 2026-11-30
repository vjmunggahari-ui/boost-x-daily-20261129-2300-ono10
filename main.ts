// main.ts — boost-x resubmit: copy POSTS.json to the grader output dir.
// Node 22, standard library only. No network, no Chrome, no reading X.
// The program reads POSTS.json from the bot dir, validates it strictly,
// copies it byte-identical to MAKEFUN_OUTPUT_DIR, then reads the copy back
// and verifies it matches the source byte for byte (sha256 both sides).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const HANDLE = 'Qayladiandra24';
const POST_RE = new RegExp(`^https://x\\.com/${HANDLE}/status/\\d+$`);
const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function sha256(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex');
}

function main(): void {
  const srcPath = join(BOT_DIR, 'POSTS.json');
  if (!existsSync(srcPath)) fail(`POSTS.json not found at ${srcPath}`);
  const src = readFileSync(srcPath);

  let data: unknown;
  try {
    data = JSON.parse(src.toString('utf8'));
  } catch {
    fail('POSTS.json is not valid JSON');
  }

  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    fail('POSTS.json must be an object with a "posts" key');
  }
  const posts = (data as Record<string, unknown>).posts;
  if (!Array.isArray(posts)) fail('"posts" must be an array');
  if (posts.length !== 4) fail(`"posts" must have exactly 4 entries, got ${posts.length}`);
  for (let i = 0; i < posts.length; i++) {
    const url = posts[i];
    if (typeof url !== 'string') fail(`posts[${i}] is not a string`);
    if (!POST_RE.test(url)) {
      fail(`posts[${i}] does not match ^https://x.com/${HANDLE}/status/<digits>$: ${url}`);
    }
    if (posts.indexOf(url) !== i) fail(`posts[${i}] duplicates posts[${posts.indexOf(url)}]: ${url}`);
  }
  // Self-check: every status id must be distinct too (same post twice is a
  // wasted slot even if the URLs were written differently).
  const ids = posts.map((u) => (u as string).split('/').pop());
  if (new Set(ids).size !== 4) fail('status ids are not all distinct');

  mkdirSync(OUT_DIR, { recursive: true });
  const outPath = join(OUT_DIR, 'POSTS.json');
  writeFileSync(outPath, src);

  const back = readFileSync(outPath);
  if (!back.equals(src)) fail('read-back mismatch: output differs from source');
  const srcHash = sha256(src);
  const outHash = sha256(back);
  if (srcHash !== outHash) fail(`read-back sha mismatch: ${srcHash} vs ${outHash}`);
  // Self-check extension: re-parse the COPY and re-run the full validation
  // on it, so a corrupt or truncated write fails here instead of at grade.
  let backData: unknown;
  try {
    backData = JSON.parse(back.toString('utf8'));
  } catch {
    fail('read-back copy is not valid JSON');
  }
  const backPosts = (backData as Record<string, unknown>).posts;
  if (!Array.isArray(backPosts) || backPosts.length !== 4) {
    fail('read-back copy failed re-validation: posts is not 4 entries');
  }
  for (let i = 0; i < backPosts.length; i++) {
    if (typeof backPosts[i] !== 'string' || !POST_RE.test(backPosts[i] as string)) {
      fail(`read-back copy failed re-validation at posts[${i}]`);
    }
  }
  for (let i = 0; i < posts.length; i++) {
    console.log(`main.ts: post ${i} status ${(posts[i] as string).split('/').pop()} OK`);
  }
  console.log(`main.ts: OK, 4 posts from @${HANDLE}, sha256 ${outHash}`);
}

main();
