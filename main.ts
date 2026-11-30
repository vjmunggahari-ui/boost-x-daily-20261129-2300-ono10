// boost-x-daily-20261129-2300 entry: validate POSTS.json and copy it,
// byte-identical, into the grader output directory.
// The entry is four X posts (already live). This script only checks the
// list shape and copies the file; it makes no network calls, spawns no
// browser, reads no clock, and uses no randomness.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR || "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const sourcePath = join(botDir, "POSTS.json");
const destPath = join(outDir, "POSTS.json");

// One post address per line of the list: all four replies come from the
// same account, so the handle is part of the pattern itself. Any other
// handle fails the match and the entry is rejected here, before copying.
const POST_URL = /^https:\/\/x\.com\/Vjindra17\/status\/\d+$/;

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

const raw = readFileSync(sourcePath, "utf8");

let data;
try {
  data = JSON.parse(raw);
} catch {
  fail("POSTS.json is not valid JSON");
}

if (data === null || typeof data !== "object" || Array.isArray(data)) {
  fail("POSTS.json must be an object with a posts array");
}
if (!Array.isArray(data.posts)) {
  fail('POSTS.json must have a "posts" array');
}
if (data.posts.length !== 4) {
  fail(`expected exactly 4 posts, found ${data.posts.length}`);
}
for (const url of data.posts) {
  if (typeof url !== "string" || !POST_URL.test(url)) {
    fail(`not a @Vjindra17 post address: ${String(url)}`);
  }
}
if (new Set(data.posts).size !== 4) {
  fail("the 4 post addresses must be distinct");
}

mkdirSync(outDir, { recursive: true });
writeFileSync(destPath, raw, "utf8");

// Read-back check, in two parts: the written copy must match the source
// byte for byte, and the written file must also pass the same validation
// on its own (parsed fresh from disk), so a truncated or altered write
// cannot slip through even if the byte comparison were somehow skipped.
const written = readFileSync(destPath, "utf8");
if (written !== raw) {
  fail("read-back mismatch: output POSTS.json differs from the source");
}

let outData;
try {
  outData = JSON.parse(written);
} catch {
  fail("read-back mismatch: output POSTS.json is not valid JSON");
}
if (
  !Array.isArray(outData.posts) ||
  outData.posts.length !== 4 ||
  outData.posts.some((url, i) => url !== data.posts[i])
) {
  fail("read-back mismatch: output posts list differs from the source");
}

console.log(`posts.json written: ${destPath} | posts=4 | verified=4`);
