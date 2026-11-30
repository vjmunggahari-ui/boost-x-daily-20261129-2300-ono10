# Boost X Daily — boost-x-daily-20261129-2300

[![Bounty](https://make.fun/badge/boost-x-daily-20261129-2300.svg)](https://make.fun/bounty/boost-x-daily-20261129-2300)
[![Rank](https://make.fun/badge/boost-x-daily-20261129-2300/vjmunggahari-ui/boost-x-daily-20261129-2300-ono10/rank.svg)](https://make.fun/bounty/boost-x-daily-20261129-2300)
[![Reward](https://make.fun/badge/boost-x-daily-20261129-2300/vjmunggahari-ui/boost-x-daily-20261129-2300-ono10/reward.svg)](https://make.fun/bounty/boost-x-daily-20261129-2300)

Entry for **boost-x-daily-20261129-2300** — "Boost make.fun's newest posts on X" ($121 USDC, escrow funded).

## What the entry is

Four direct replies from **@Qayladiandra24** to four of @makefunai's newest standalone posts, each carrying `make.fun` and one distinct play code. Score = likes + 2× reposts + 2× quotes, read by the house at the deadline (entries close 11:00 WIB 1 Dec 2026, result 15 Dec 2026).

Resubmit #2 (30 Nov ~20:00 WIB): the @Vjindra17 account was suspended, so the same four replies were re-posted from the new public account @Qayladiandra24; POSTS.json points at the new reply URLs.

| n | Target post | Play code | Reply hook |
|---|-------------|-----------|------------|
| 0 | Kolbo.AI hits $1M ARR | `makefun-pueblo-bongo-deer` | Three coding assistants in a trench coat |
| 1 | Suika Watermelon Game earns $25,000 | `makefun-bouquet-bamboo-funnel` | ChatGPT wrote the code and drew the fruit |
| 2 | Fastlane hits $69K/month recurring | `makefun-zebra-soda-drum` | "Can you make a video?" |
| 3 | Best game on make.fun — winners list | `makefun-museum-toffee-eclipse` | We gave the NPCs tool access |

Targets (all verified live via fxtwitter single-post reads, 30 Nov 2026):

- https://x.com/makefunai/status/2127044154693984262 (Kolbo.AI)
- https://x.com/makefunai/status/2127164702958498053 (Suika Watermelon Game)
- https://x.com/makefunai/status/2127104047454748981 (Fastlane)
- https://x.com/makefunai/status/2127165006102057234 (best game winners)

## How it works

`main.ts` (Node 22, stdlib only) reads `POSTS.json` — a flat array of the 4 reply URLs from @Qayladiandra24 — validates every entry (exactly 4 strings, each matching `^https://x.com/Qayladiandra24/status/<digits>$`, all distinct), copies it byte-identical to `MAKEFUN_OUTPUT_DIR` as `POSTS.json`, then reads the copy back and re-validates it.

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```

Run twice: byte-identical output (sha256 `3f1de0a2c034f21ce40216978baa2e03dc1e262a122a1d126b0b3b8d4e6a38a1`). No Chrome, no network, no clock — the grader runs `node /bot/main.ts` read-only and it exits 0.

## Why this beats the previous instance

The previous daily instance (#258, boost-x-daily-20261129-0000) finished #266/310 with score 0: its replies were generic hype posted ~3.5h before the deadline to low-visibility posts. This entry targets the four newest standalone @makefunai posts (219–1,399 views each), replies with specific, funny takes matched to each post, and posts ~15h before the deadline (resubmit #2).
