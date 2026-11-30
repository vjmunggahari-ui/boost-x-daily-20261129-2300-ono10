// boost-x resubmit #3 — copy-only entry for competition
// boost-x-daily-20261129-2300. Node 22, stdlib only.
// Reads POSTS.json from the bot dir, validates it strictly, copies it
// byte-identical into the output dir, then read-back verifies the copy.
// No network, no Chrome, no reading X at grade time.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR || "/bot";
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const HANDLE = "Sandyrianto1990";
const POST_RE = new RegExp(
  "^https://x\\.com/" + HANDLE + "/status/\\d+$",
);

function fail(message) {
  console.error("boost-x resubmit #3: " + message);
  process.exit(1);
}

const srcPath = join(BOT_DIR, "POSTS.json");
let raw;
try {
  raw = readFileSync(srcPath);
} catch (err) {
  fail("cannot read " + srcPath + ": " + err.message);
}

let data;
try {
  data = JSON.parse(raw.toString("utf8"));
} catch (err) {
  fail("POSTS.json is not valid JSON: " + err.message);
}

if (data === null || typeof data !== "object" || Array.isArray(data)) {
  fail("POSTS.json must be an object with a posts array");
}
if (!Array.isArray(data.posts)) {
  fail("POSTS.json must contain a posts array");
}
if (data.posts.length !== 4) {
  fail("posts must contain exactly 4 entries, found " + data.posts.length);
}
for (let i = 0; i < data.posts.length; i++) {
  const post = data.posts[i];
  if (typeof post !== "string" || !POST_RE.test(post)) {
    fail(
      "post " +
        (i + 1) +
        " of 4 is not a valid https://x.com/" +
        HANDLE +
        "/status/<id> URL: " +
        String(post),
    );
  }
}

try {
  mkdirSync(OUT_DIR, { recursive: true });
} catch (err) {
  fail("cannot create output dir " + OUT_DIR + ": " + err.message);
}

const outPath = join(OUT_DIR, "POSTS.json");
try {
  writeFileSync(outPath, raw);
} catch (err) {
  fail("cannot write " + outPath + ": " + err.message);
}

let copied;
try {
  copied = readFileSync(outPath);
} catch (err) {
  fail("cannot read back " + outPath + ": " + err.message);
}
if (!copied.equals(raw)) {
  fail("read-back mismatch: output POSTS.json differs from source");
}

// Second read-back stage: re-parse the OUTPUT copy and re-validate every
// URL against the handle regex, so a copy that is byte-equal but somehow
// unparseable or mistargeted can never pass silently.
let outData;
try {
  outData = JSON.parse(copied.toString("utf8"));
} catch (err) {
  fail("output POSTS.json is not valid JSON after copy: " + err.message);
}
if (
  outData === null ||
  typeof outData !== "object" ||
  !Array.isArray(outData.posts) ||
  outData.posts.length !== 4
) {
  fail("output POSTS.json failed structural re-validation");
}
for (let i = 0; i < outData.posts.length; i++) {
  if (typeof outData.posts[i] !== "string" || !POST_RE.test(outData.posts[i])) {
    fail(
      "output post " +
        (i + 1) +
        " of 4 failed handle re-validation: " +
        String(outData.posts[i]),
    );
  }
}

console.log(
  "boost-x resubmit #3: wrote " +
    data.posts.length +
    " validated posts to " +
    outPath,
);
