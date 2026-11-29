// Boost X Daily entry — boost-x-daily-20261129-2300
// Reads POSTS.json (4 direct replies to @makefunai posts, play-code order n=0..3)
// and writes a deterministic dossier.json to MAKEFUN_OUTPUT_DIR.
// Node 22 stdlib only. No Chrome, no network, no clock, no randomness:
// the same POSTS.json always produces the same dossier bytes.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || join(ROOT, "output");
const POSTS_PATH = join(ROOT, "POSTS.json");
const DOSSIER_PATH = join(OUT_DIR, "dossier.json");

const COMPETITION = "boost-x-daily-20261129-2300";
const ACCOUNT = "@Vjindra17";
const EXPECTED_CODES = [
  "makefun-pueblo-bongo-deer",
  "makefun-bouquet-bamboo-funnel",
  "makefun-zebra-soda-drum",
  "makefun-museum-toffee-eclipse",
];
const TARGET_RE = /^https:\/\/x\.com\/makefunai\/status\/(\d+)$/;
const REPLY_RE = /^https:\/\/x\.com\/Vjindra17\/status\/\d+$/;

function fail(message) {
  throw new Error("dossier build failed: " + message);
}

function checkEntry(entry, index) {
  const problems = [];
  if (entry.n !== index) problems.push("n out of order");
  if (entry.play_code !== EXPECTED_CODES[index]) problems.push("play code mismatch");
  if (typeof entry.target_url !== "string" || !TARGET_RE.test(entry.target_url)) {
    problems.push("bad target_url");
  }
  const idMatch = TARGET_RE.exec(entry.target_url || "");
  if (idMatch && entry.target_id !== idMatch[1]) problems.push("target_id mismatch");
  if (typeof entry.reply_text !== "string" || entry.reply_text.length === 0) {
    problems.push("empty reply_text");
  }
  if ([...entry.reply_text].length > 280) problems.push("reply over 280 chars");
  if (!entry.reply_text.includes("make.fun") && !entry.reply_text.includes("@makefunai")) {
    problems.push("reply lacks make.fun/@makefunai");
  }
  const codesInText = (entry.reply_text.match(/makefun-[a-z-]+/g) || []).filter((c) =>
    EXPECTED_CODES.includes(c)
  );
  if (codesInText.length !== 1 || codesInText[0] !== entry.play_code) {
    problems.push("reply must carry exactly its own play code");
  }
  if (typeof entry.reply_url !== "string") problems.push("reply_url not a string");
  if (entry.reply_url !== "" && !REPLY_RE.test(entry.reply_url)) {
    problems.push("reply_url not a @Vjindra17 status URL");
  }
  return problems;
}

function main() {
  const raw = readFileSync(POSTS_PATH, "utf8");
  const data = JSON.parse(raw);
  if (data.competition !== COMPETITION) fail("competition slug mismatch in POSTS.json");
  if (data.account !== ACCOUNT) fail("account mismatch in POSTS.json");
  if (!Array.isArray(data.posts) || data.posts.length !== 4) fail("need exactly 4 posts");

  const seenCodes = new Set();
  const posts = data.posts.map((entry, index) => {
    const problems = checkEntry(entry, index);
    if (problems.length > 0) fail("post n=" + index + ": " + problems.join("; "));
    if (seenCodes.has(entry.play_code)) fail("duplicate play code " + entry.play_code);
    seenCodes.add(entry.play_code);
    return {
      n: entry.n,
      target_id: entry.target_id,
      target_url: entry.target_url,
      target_about: entry.target_about,
      play_code: entry.play_code,
      reply_text: entry.reply_text,
      reply_chars: [...entry.reply_text].length,
      reply_url: entry.reply_url,
      reply_posted: entry.reply_url !== "",
    };
  });

  const dossier = {
    account: ACCOUNT,
    competition: COMPETITION,
    entry_kind: "boost-x-daily",
    generated_by: "main.ts (boostx-work)",
    posts,
    score_rule: "likes + 2*reposts + 2*quotes per reply, read by the house at the deadline",
    validation: {
      checks: "all passed",
      post_count: 4,
      distinct_play_codes: 4,
      max_reply_chars: Math.max(...posts.map((p) => p.reply_chars)),
      replies_posted: posts.filter((p) => p.reply_posted).length,
    },
  };

  const text = JSON.stringify(dossier, null, 2) + "\n";
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(DOSSIER_PATH, text, "utf8");

  // Read-back self-check: the file on disk must parse and match what we built.
  const back = JSON.parse(readFileSync(DOSSIER_PATH, "utf8"));
  if (back.competition !== COMPETITION) fail("read-back competition mismatch");
  if (!Array.isArray(back.posts) || back.posts.length !== 4) fail("read-back post count mismatch");
  // Extended read-back: every post on disk must deep-match its POSTS.json source
  // (reply text, play code, target URL), and the on-disk bytes must equal the
  // serialized text we wrote — guards against partial writes and silent drift.
  for (let i = 0; i < 4; i++) {
    const disk = back.posts[i];
    const src = data.posts[i];
    if (disk.reply_text !== src.reply_text) fail("read-back reply_text mismatch at n=" + i);
    if (disk.play_code !== src.play_code) fail("read-back play_code mismatch at n=" + i);
    if (disk.target_url !== src.target_url) fail("read-back target_url mismatch at n=" + i);
    if (disk.reply_chars !== [...src.reply_text].length) {
      fail("read-back reply_chars mismatch at n=" + i);
    }
  }
  if (readFileSync(DOSSIER_PATH, "utf8") !== text) fail("read-back bytes differ from written text");
  console.log(
    "dossier written: " + DOSSIER_PATH +
    " | posts=" + back.posts.length +
    " | posted=" + back.validation.replies_posted +
    " | max_reply_chars=" + back.validation.max_reply_chars
  );
}

main();
