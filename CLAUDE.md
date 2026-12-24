# Relic: agent instructions

**Relic** (repo `SomewhatRogue/Relics`): a browser and phone co-op action RPG. A shared town hub,
dungeon raids, Warrior, Ranger, Rogue, Healer (Cleric) and Mage, a goblin-war story told a chapter at a
time. Design: the kickoff doc https://claude.ai/artifact/F2Vno1DrcbxvSa3zSecmMS. Built on Come Bye's
Vercel relay (`SomewhatRogue/Comearound`). Separate from Kyle's other games: copy from them, never edit
them from here.

## 1. Pick the path before doing anything (most important)

Kyle pays for every step. A week of budget went in two days because big helper agents ran 100+ steps
with 700k tokens of context (95% of spend; the main chat was about 2%). So before any tool call, say
which path this is, then take it:

| The ask | Path |
| --- | --- |
| A question, design talk, "what does X do" | Answer in the reply. Look things up with a few targeted reads, no agents. |
| A tweak: tuning, a word, a sound, a bug whose cause you can find fast | Do it in the main chat. Usually under 15 tool calls. |
| A medium change: one system, a handful of files, clear design | Main chat, in stages. Still no builder agent. |
| A big new system (a zone, a boss, a new mechanic) or an unclear one | Write a short spec first (docs/design/), get Kyle's yes if scope is unclear, then build in slices (below). |
| An investigation (lag, logs, "why does X happen") | Main chat first, targeted: logs, the one or two suspect files. An agent only if it truly needs dozens of reads. |

**When a builder agent is right**, keep it small and cheap:
- One narrow slice per agent, with the files named and "done when" stated. Aim for 30 to 40 steps.
- `model: "sonnet"` by default; Opus only for design or a hard bug.
- Never send more work to an agent that has run long; start a fresh one with a short brief.
- It runs only the tests for what it touched; no screenshots unless the slice is visual; no online
  scripts unless it's netcode. It reports in ten lines.
- At most two builders at once, never on overlapping files.

**For the world rebuild, a crew** (Kyle, 2026-12-24: tokens to spare, "proper swarms ... complete with checkers"): more than two builders at once, each in
its own folder and on its own files, no slice landed until a checker who did not build it passes it, the upright phone first. How: `docs/design/valley-crew.md`.
Builders there may run on Opus. When Kyle says budget is tight again, the table above is back in force.

## 2. Working alongside other chats (the board)

Several chats build at once. They talk through files, not each other:
- **Start of a session, and before every push:** read `docs/BOARD.md`, then what's new in the other chats'
  logs under `docs/decisions/` since your last pull.
- **Claim before you edit:** your row on the board lists the files you own. Don't edit another chat's;
  shared files (tuning.ts, types.ts, game.ts, main.ts) get small separate edits, pulled just before.
- **Write only your own log** (`docs/decisions/<topic>.md`); keep your board row current; move it to
  Finished when done. `docs/DECISIONS.md` is a closed archive.
- **Only the chat named on the board publishes the solo build.**

## 3. Checking and landing

- **Verify in this order, and stop when it's enough:** the touched test files, `npm run guards` (the hard rules), `npm run check` (tsc),
  the full suite once before pushing, screenshots only for visual changes, online scripts only for
  netcode.
- Kyle plays on his phone and laptop and reports: land the change rather than over-verify it.
- **Writing checks, batched:** all new player-facing lines from one change go to ONE `lore-keeper` call,
  then ONE `line-editor` call. Short labels that reuse approved words (a button, a stat name) can skip
  them. See `docs/lore/prose-notes.md`.
- **Record:** a few lines in your own `docs/decisions/<topic>.md` per change, signed with the model name.
- Commit as `git -c user.name=SomewhatRogue -c user.email=minerley.kyle@gmail.com`; push `main` deploys
  to relic-lake.vercel.app. Don't stop for approval on each commit.

## 4. Session habits

- A new chat for each big new topic; a running chat for tweaks and playtest feedback.
- Connectors not in use (ElevenLabs, Gmail, Google Drive, Vercel) make every step heavier for every
  agent. Kyle can switch them off in coding sessions and on when needed.
- In a cloud container memory is tight: run heavy jobs (vite, vitest, browsers) one at a time, in the
  foreground. Kill processes by exact PID, never by pattern.

## The loop

- `npm test`: the fight rules and the relay in Node, in seconds. `npx vitest run tests/<file>` for one.
- `npm run check`: TypeScript.
- `npm run guards`: the hard rules below as checks (em dashes, Math.random in the rules, the layers, outside hosts),
  in under a second; CI fails on them. An exception goes in `ALLOW` in `scripts/guards.mjs`, with its reason.
- Verifying a player-facing change or a bug report: the `verify-relic` skill (`.claude/skills/verify-relic/`) has
  the feature map (the query that opens every place) and `node scripts/verify.cjs "<query>"` brings back phone and
  laptop shots, the state and page errors. A new place or switch gets its row there in the same commit.
- `npm run build && npx vite preview --port 4173` then `node scripts/look.cjs`: phone (390x844 at 3x,
  touch) and laptop screenshots into `shots/`, with the fight state and page errors printed.
- Self-play, with nobody at the stick (`docs/selfplay.md`): `npx tsx scripts/selfplay.ts doorkeepers --skill=horn --seeds=3`
  has a bot play a boss, a job, a Deep floor or the land and prints how it went (damage taken by move, dealt by source,
  blocks, skill uses); `node scripts/watch.cjs doorkeepers --secs=60` (against the preview) saves contact sheets of the
  real page to open with Read, and `--pose=leap` a strip of one move.
- Solo build: `scripts/solo.sh <scratchpad>/relic-play.html`, then publish that file to
  https://claude.ai/artifact/AStuC1F92Q1JTRLhSPcJte (Kyle plays it there too).
- Test hooks: `window.render_game_to_text()`, `window.__GAME_STATE__()`, `window.__room`,
  `window.__game`, `window.__openSpot(id, 0)`.

## Hard rules

- **The room decides everything** (`src/sim/`). Clients send an Intent (stick, aim, block held, and
  press counters so a tap is never lost). Drawing never changes the fight.
- **What is drawn and what is decided share one source.** Timings and sizes live in
  `src/shared/tuning.ts` (and the files it re-exports), the room in `src/shared/arena.ts`.
- **Never `Math.random` for outcomes.** Use the room's seeded `Rng`. Cosmetic effects may use it.
- **Every system is multiplayer from day one.** Solo is a party of one; online, the room runs in the
  best-connected player's browser.
- **Online rules from Come Bye** (`api/room.ts`, `api/_relay.ts`): heartbeat every 4 s, sockets swapped
  every 4 minutes, only the newest connection may say goodbye, tokens in localStorage, joiners never
  claim a room.
- **No external hosts at runtime.** Everything is bundled; online play talks only to `/api/*`.
- **No em dashes** anywhere: docs, UI copy, comments.
- Player-facing text: short, plain, says what things do; Kyle's edits are guidance for the whole game.

## The look (LOCKED, Kyle 2026-12-24: "this is the style I want, lock it")

**The valley's style is the game's style** (`docs/design/valley-look.md`; see it at `?land=drove&low&crisp`). Everything new is made in it, and
everything old is remade in it. Nobody changes it without Kyle saying so.

- **True sizes** off `src/shared/vale/scale.ts`: a tile is 0.8 m, a person 2.2 tiles, a cottage's ridge 8, an oak 17.
- **Modelled, never a flat card.** Flat facets painted once from a ramp of five tones by which way they face, light from the upper left
  (`three/vale/geo.ts`; figures `three/crisp/`). Hard edges, no gradients, no soft glow, no photo texture.
- **One pixel size** for world, figures and effects. Dark and muted; bright only where it means something.
- **The low camera** behind your hero, never turning (`docs/design/low-view.md`). Rooms, arenas and small jobs keep today's until remade.
- **Effects** (magic, shots, thrown things, hits): `docs/design/valley-effects.md`.
- No new outdoor map, prop, creature or effect in the old look below.

## The old look (approved 2026-10-31), for what has not been remade

Three-quarter view; pixel sprites (placeholders in `src/client/sprites.ts`); cool grey stone lit only by
torches, braziers, moonlight and spells, in smooth pools of light over the crisp art
(`src/client/light.ts`); goblins in sickly greens with glowing eyes; red floor telegraphs, striped edge
for unblockable ones. A 2.5D three.js view shares the same art.

**Every new asset is made the tile way first** (Kyle, 2026-11-20; `docs/design/tile-redraw.md`, "Making a new
asset"). The 2.5D view is SNES-era tile art, dark and gritty: 20 render pixels a tile, the camera at 36.87 degrees
(a floor tile 20 by 12, a wall 16 a tile of height), one drawn pixel to one render pixel. Anything new on a map (a
floor, a wall, a building, a prop, furniture, a creature's lair) is drawn by code in the kit (`src/client/tilekit.ts`
and its family: `tilegrounds.ts`, `tilefurn*.ts`, `tilefence.ts`; faces through `three/redraw3d.ts` `screenQuad`,
props and furniture as cards through `three/propcards.ts`), not built from 3D boxes: three to five shades a material,
light from the upper left, clean dark outlines, no noise, the ground the darkest tier. Check it on the phone in 2.5D
(`scripts/sweep-look.cjs`) before landing. `?redraw=0` shows the old look, for comparing only.

## Code conventions

- One job per file; aim for under 200 lines.
- `src/shared/` pure and isomorphic; `src/sim/` the fight; `src/client/` draws and sends intent.
- The scene is painted at low resolution and scaled by a whole number (`Scene.resize`).
- Two layers: `lit` (shaded by the lighting pass) and `glow` (drawn unlit on top). A sprite erases the
  glow under itself so telegraphs never show through bodies.
