---
name: verify-relic
description: Prove a Relic change works by driving the real game like a player and bringing back evidence (screenshots, state, page errors). Use after any change a player can see or feel, for a bug report or a bare screenshot from Kyle, or to answer "is this already fixed on main".
---

# Verify Relic

You are the verifier, not Kyle. Before saying a player-facing change works, open the place it lives,
do the thing, and look. A guess about the cause of a bug is not a finding until it is reproduced here.

Cost still rules (CLAUDE.md section 1): verify in the CLAUDE.md order and stop when it's enough. Rules
change: the touched tests. Anything drawn or touched by a player: one `verify.cjs` run on the place it
lives, phone first. Netcode: the online scripts. Never a screenshot sweep for a rules-only change.

## Launch and teardown

```
npm run build                                   # dist/ (about 2 s)
npx vite preview --port 4173 --strictPort &      # note the PID it prints; ready when port 4173 answers
node scripts/verify.cjs "<query>" [--do="<js>"] [--wait=1500] [--name=x] [--only=phone]
kill <that PID>                                  # by exact PID, never by pattern
```

`verify.cjs` opens `http://localhost:4173/<query>` on a phone (390x844, 3x, touch) and a laptop, runs
`--do` once the game is up, waits, saves `shots/<name>-<size>.png`, and prints the fight as text, the
mode, the room and every page error. It exits 1 on any page error. Open the shots with Read and look.

Online play needs the relay: `npm run test:online` (or one of its `scripts/*-online.cjs`) for netcode.

## Evidence to bring back

- The shot(s), read with your own eyes, and one line on what they show.
- The `render_game_to_text` line and `errors: none` (or the errors).
- For balance or "too easy" reports: numbers from self-play (`docs/selfplay.md`), not a feeling.

## Hooks in the page

- `window.render_game_to_text()`: mode, time, hero act, hp, stamina, every enemy's kind, act, hp, attack.
- `window.__GAME_STATE__()`: mode, inside (room name), hero, enemies, run, profile, world.
- `window.__game`: the game (`enterYard()`, `startJob(...)`, `skipWood()`).
- `window.__room`: the live room (move a hero: `__room.heroes[0].x = 9.3`).
- `window.__openSpot(id, arg, key)`: open a town place's panel.

## Feature map: how to reach every part of the game

Every quick start needs `?hero=<CLASS>` (WARRIOR, RANGER, ROGUE, HEALER, MAGE).

| Feature | Query | Notes |
| --- | --- | --- |
| Town (Wickhold) | `?hero=WARRIOR` | starts in town; the opening wood is skipped unless `wood=1` |
| Town remade for the low camera | `?hero=WARRIOR&low&crisp` | with `&look=3d`; `low=0` is today's town. Pictures at any spots, phone first: `node scripts/wick-look.cjs '[["arrive",0,0]]' --world=new\|mid\|full --port=N`; the same in Node in seconds, unlit: `npx tsx scripts/wick-draw.ts`; walk to and open every spot, door and person: `npx tsx scripts/wick-walk.ts --world=mid` |
| A town place's panel | `?hero=WARRIOR` + `--do="window.__openSpot('<id>', 0)"` | ids: keeping, board, council, church, smith, wright, trainer, market, infirmary, granary, home, chat, merren |
| Training Yard fight | `--do="window.__game.enterYard()"` | what `scripts/look.cjs` does |
| A board job | `?hero=WARRIOR&job=<day>:<n>` | `&area=<room>` starts at that room |
| Expedition (Barrowfields) | `?hero=WARRIOR&exped=1` | `exped=<day>` for a given day's map |
| Hangman's Wood | `?hero=WARRIOR&wood=1` | `wood=<day>` |
| Fenmere | `?hero=WARRIOR&fen=1` | `fen=<day>` |
| The Open Cut (instance) | `?hero=WARRIOR&cut=1` | `&area=<n>`, `&way=<fork>` |
| Doorkeepers hunt | `?hero=WARRIOR&barn=1` | `barn=arena` straight into the great barn |
| A territory or land | `?hero=WARRIOR&land=<id>` | ids: lowfurrow, tollan, sallow, hill, knoll, gatefields, fenroam, highwood; `&map=<n>`, `&party=<n>` |
| The low view | `?hero=WARRIOR&low` | town and the big lands; `low=0` off, `low=all` every map; with `&look=3d` (docs/design/low-view.md) |
| The valley's look test | `?hero=WARRIOR&land=drove&low&crisp` | with `&look=3d`; true sizes, the new style (docs/design/valley-look.md); two players in it: `node scripts/vale-online.cjs` |
| The whole valley | `?hero=WARRIOR&land=valley&low&crisp` | with `&look=3d`; 512 by 768, town's gate at the south. Pictures at any spots, phone first: `node scripts/vale-look.cjs '[["lane",256,712]]' --port=N`; can it be walked: `npx tsx scripts/vale-walk.ts`; two players at opposite ends: `LAND=valley node scripts/vale-online.cjs` |
| The Deep and its skills | `?hero=ROGUE&deepbest=20&deepskill=1` | the fifth button opens at floor 20 |
| A given world day | `&day=<n>` | changes the board, vendors and what is posted |
| Camera step | `&cam=wide` or `&cam=wider` | |
| Stress and big maps | `&stress=<party>`, `&bigmap=1` | load tests |
| A bot plays the page | `&selfplay=<scenario>` | scenarios in docs/selfplay.md |
| Art lineups | `?lineup`, `?lineup=heroes`, `?lineup=goblins`, `?gearlook` | |
| Crisp figures (docs/design/crisp-figures.md) | any query + `&look=3d&crisp` | the sword and shield Warrior at twice the pixels; `crisp=0` off again |
| Old looks, to compare only | `&redraw=0`, `&tiles=0`, `&light=bands`, `&layout=old`, `&rooms=small` | today's look is the default |
| Frame timing | `&perf=1` | |

Without a browser at all (rules and balance, seconds): `npx tsx scripts/selfplay.ts <scenario> --seeds=3`.
Focused look scripts already exist for most systems: `ls scripts/*-look.cjs` before writing a new one.

## From a vague report to a reproduction

1. Name the feature from the map (a screenshot of a panel: its title; of a fight: the place and the foe).
2. Open it with the matching query on the phone first (Kyle plays on his phone).
3. Do what the player did through `--do` and the hooks; shoot before and after.
4. Say plainly: reproduced, not reproduced, or already fixed on main (build main and run the same query).

## Keeping this map true

When a change adds a place, a quick-start switch, a town spot or a hook, add its row here in the same
commit. A row that no longer opens what it says is a bug in this skill: fix it when you find it.
