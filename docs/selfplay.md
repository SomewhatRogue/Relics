# Self-play: watching the game without a player

Kyle, 2026-12-08: "Not playtesting unless we have a way to test it ourselves." This is that way. A bot plays any part
of the game through the game's own input (an Intent, like a real player's), and a chat reads how it went: numbers from
Node, pictures from the real page.

Use it to judge a new boss, elite, ability or map before Kyle ever sees it. It does not replace how a thing feels in
the hand; it does catch a boss nobody can hurt, a move that never fires, an ability that deals nothing, a figure
drawn wrong.

## 1. Numbers: `scripts/selfplay.ts` (Node, a few seconds)

```
npx tsx scripts/selfplay.ts <scenario> [--class=WARRIOR|RANGER|ROGUE|HEALER|MAGE] [--kit=<weapon id>]
    [--skill=<skill id>] [--party=1..4] [--level=N] [--gear=starter|level|good] [--player=good|average|new|machine] [--seeds=N] [--seed=1] [--most=240] [--undying] [--json]
```

Prints one JSON line a seed, then a short table. Light enough to run without the heavy lock.

| Scenario | What it is | Ends when |
| --- | --- | --- |
| `doorkeepers`, `haulier`, `listener`, `leechman` | the boss in its own arena | no boss is left standing |
| `hempen` | Hempen's ground in Hangman's Wood, the rest of the wood gone | Hempen is down |
| `job:short`, `job:medium`, `job:long` | an ordinary board job, room by room (the seed is the day: the new meaty sorts are common in packs only from about day 76, so `--seed=80` to see them; a long job wants `--most=900`) | the job is won |
| `deep:<floor>` | one floor of the Deep (every fifth is a boss) | the floor's goal is done |
| `land`, `land:<id>` | a roam land (`land` is the North Fields outside the gate) | only the clock (`--most`, 120 s) |

Kits: sword, greatsword, spear (Warrior); daggers, rapier (the CLAWS), poisoner (Rogue); longbow, shortbow, crossbow
(Ranger); wand, staff, spellblade (Mage); mace, censer, flail (Healer). Skills: bash, horn (the LEAP), stamp (the
COUNTER) for a Warrior; net, volley, sic; vanish, knives, smoke; grasp, firering, tether; sanctuary, chain, light.
Left out, the class's first kit and first skill.

- `--undying`: a fallen bot is stood up again at once (each fall counted), so the whole fight is measured. Use it to
  compare bosses or abilities; leave it off to ask "does a plain player clear this".
- `--level=N` sets the hero's level, which the job's goblins and loot go by. Judge a boss at the level it is met at
  (the table below). The hero has no perks or drills, so it is still a little weaker than a real hero of that level.
- `--gear=`: what the bots wear (`src/sim/bot/gearbot.ts`, seeded by the run's seed and the level, so a run repeats).
  `level` (the default above level 1) is a typical hero of that level, `good` a strong but plausible one for the top
  of the range, `starter` the new hero's kit (the default at level 1). See "Gear" below.
- `--player=good|average|new` (left out, `good`): who the bot plays as, its reaction time and how often it misreads a
  floor (see "Reaction" below). `--skill=` was already the hero's skill, hence the other name.
- `--party=N`: N bots with the same kit. A boss arena and a Deep floor are built for N; on a board job only the first
  room is (the rest are built for one).

### The level each boss is met at

| Boss | Where | Met at | Judge at |
| --- | --- | --- | --- |
| The Doorkeepers | the board's barn hunt, posted once three are brought home (bosstune.ts `BARN_HUNT`); a hero is level 3 after about three jobs (progress.ts) | 2 to 3 | `--level=3` |
| Hempen | Hangman's Wood, opened by the level-4 quest at Sallow Carr (heroquests.ts `q4`) | 4 to 6 | `--level=5` |
| The champions | the last room of a medium or long board job (champions.ts `hasChampion`), at any level, scaled by it | 2 to 10 | `--level=5` |
| The Haulier | the Deep's floor 5 (or the Doorkeepers there, in turn: deep.ts `DEEP_BOSS`); the Deep opens at the level-7 quest, and the level-9 quest is to kill it (and opens the Open Cut) | 7 to 9 | `--level=8` |
| The Doorkeepers, deep | the Deep's floor 5, in turn with the Haulier | 7 to 9 | `--level=8` |
| The Listener | the Deep's floor 10 (deep-layer-bosses.md), two levels on the party's for the goblins (deepbands.ts) | 8 to 10 | `--level=9` |
| The Leechman | the Deep's floor 15, four levels on the party's | 10 (the cap) | `--level=10` |

### Gear

`src/sim/bot/gearbot.ts` dresses every slot (weapon, body, legs, two rings, head, hands, feet, neck) the way loot rolls
a piece (`rollGear`: the tier's modifiers from the slot's own list, armor of the class's weight), raised to its item
level as a drop is (`raise`), then given Halvard's plus. Its assumptions, from docs/design/gear-levels.md section 2
and `scripts/rarity.ts` (a few FINE and one or two FORGED a job, a PRE-WAR every hour or two, a TOUCHED in six hours):

- `level`: most slots FINE or FORGED, FORGED likelier with level (the weapon and body 30% plus 5% a level, at most
  65%; the rest 20% plus 5%, at most 60%); the weapon and body PRE-WAR 4% a level past the first (at most 30%);
  nothing rarer. Each piece the hero's level, one under or two under (half, 30%, 20%). Pluses as the forge's prices
  allow (+1 one job, +2 two and a half, +3 five and hides, +4 thirty): the weapon +1 from level 2, +2 from 5, +3
  from 8; the body +1 from 4, +2 from 8; the rest +1 from 6.
- `good`: every piece at the hero's level, rolled halfway to the top of its band; the weapon and body PRE-WAR (the
  weapon TOUCHED one time in three, with its trait and cost), the rest FORGED or PRE-WAR (one in three). A plus every
  two levels on the weapon (at most +4), every three on the body (at most +3), every four on the rest (at most +2).
- Left out of both: uniques, hungry gear, Merren's edges, perks and drills.

### Reaction

The bot does not see a floor on its first frame (`src/sim/bot/react.ts`, its numbers in `PLAYERS` in one place). Each
new floor (a telegraph, a quake circle, a rope, a rail, a cart's way, a burning floor) and each boss's wind-up pose is
noticed only after a delay drawn for that one event, seeded by the run's seed, the hero and the event, so a run
repeats. Till then the bot fights on as if it were not there. Mid-swing, mid-draw or mid-throw it notices a little
later (`busy`). Once noticed, a floor is now and then misread (`misread`): the bot steps the wrong way for `wrongFor`,
then the right way. The roll's own timing error (`src/sim/bot/slip.ts`) stays on top, scaled by `slip`.

| `--player=` | Who | Reaction (mean, spread, floor) | Busy | Slip | Misread |
| --- | --- | --- | --- | --- | --- |
| `good` | a practised player on a phone (a simple visual reaction is about 0.2 s; the touch screen adds a little) | 0.22, 0.06, 0.15 s | +0.06 s | x1 | 4%, 0.2 s |
| `average` | a regular who has played a few evenings | 0.30, 0.08, 0.18 s | +0.10 s | x1.5 | 10%, 0.25 s |
| `new` | someone in their first hour | 0.42, 0.10, 0.22 s | +0.15 s | x2.2 | 22%, 0.35 s |
| `machine` | the old bot: every floor on its first frame (only to compare with numbers from before 2026-12-09's reaction pass) | 0 | 0 | x1 | never |

Judge a boss at `good` (can a good player be touched by it?) and `average` (is it fair to most?); `new` should lose to
a boss now and then even in level gear. The boss tests' plain fighter (`bossfight.ts`) keeps its instant eyes, so the
numbers those tests hold do not move.

### Reading the report

| Field | Means |
| --- | --- |
| `level`, `gear` | the hero's level and the kit worn (`starter`, `level`, `good`) |
| `cleared`, `how` | cleared, `lost` (three downs alone), `time` (ran out the clock), or `stuck: <the goal's words>` |
| `secs`, `rooms`, `forced`, `notes` | fight time on the room's clock; rooms reached; rooms the bot was moved on from with the way still shut, and why |
| `downs` | times a bot went down |
| `taken.by` | health lost, by the blow: a boss's move by name (`LATCH lock`), else the goblin and its blow (`archer shot`), or the room's word (`poison`, `fire`, `friendly`) |
| `blocked`, `dodged`, `countered`, `perfects`, `staggers` | blocks that held, dodges through a blow, COUNTER catches, holds let go on the flash, boss staggers |
| `skills` | uses of the skill carried (by id), the class's button (`sign`), and `potion` |
| `dealt` | damage by source: `taps`, `held` (a charged blow, a shot, the pounce's cut), `counter` (blows in the counter window, the stance's answer), `skill`, `bleed`, `ticks` (fire, poison, lightning over time), `other`; `bySrc` is the room's own word for each |
| `moves` | each boss move, and a champion's blows (its signature move by name: `champion lane lane`): times begun (`n`) and seconds on screen from wind-up to recovery |
| `met` | bosses, named mini-bosses and champions (`champion flail`), and elites by kind and affix; `kills` by kind |
| `held` | a job only: what each room held as the bot came into it (small ones, backers, meaty sorts by role, butchers, BIG ONEs, each elite and its affixes, a champion and the seconds it stood), the seconds the room took, and `asks` (more than chaff alone). The table adds a `rooms:` line a seed and, over several seeds, how many rooms are chaff alone, what a job shows, and how long the last room and the champion took |

"Is this boss scary": `taken.by` and `downs` against `secs`, with `--undying`, over a few seeds. "Is this ability
worth carrying": the same scenario and seeds with each skill, comparing `secs`, `dealt.skill`, `taken.total`.
With a party the counts are the party's together (and `friendly` is the bots hitting each other).

### The valley's own abilities: `scripts/abil.ts`

`npx tsx scripts/abil.ts [--seeds=12] [--level=3] [--player=average] [--only=camp|reapers] [--say]` plays one camp of the real valley with and
without each: a Ranger's long draw at a camp 45 tiles off, a Rogue going unseen through the rye on the way in. What the bot knows of them is
`src/sim/bot/abilsee.ts` (`ABIL_SENSE` turns either off); `land:valley` uses both. Pictures: `scripts/abil-look.cjs draw|hide`.

## 2. Pictures: `scripts/watch.cjs` (the real page, headless)

```
npm run build && npx vite preview --port 4173     # once, in another shell (or --url= another port)
node scripts/watch.cjs <scenario> [the same options] [--secs=60] [--every=2] [--view=3d|flat]
    [--gear=]
    [--device=phone|laptop] [--follow=hero|boss] [--out=shots/selfplay] [--night] [--fps=20] [--name=]
node scripts/watch.cjs --pose=leap|counter|pounce|claws
node scripts/watch.cjs <boss scenario> --pose=<a move's name, as in the report's moves: lock, spin, overhead..>
node scripts/watch.cjs job:medium --seed=81 --from=champion --follow=boss --secs=60   (sheets from the champion's call)
node scripts/watch.cjs job:medium --seed=81 --pose=lane --wait=400   (a champion's move: flail, leap, lane)
```

It opens the page at `?hero=..&selfplay=<scenario>..`, where the same bot brain drives the hero, steps the page's
clock itself (so a slow machine still shows true timing), and saves into `--out`:

- `<name>-sheet-N.png`: a contact sheet, a frame every `--every` seconds, twelve to a sheet, the time and a line of
  state (the hero's health and act, each boss's health and move) stamped on each. Open it with the Read tool.
- `<name>-hero-N.png` (or `<name>-boss-N.png` with `--follow=boss`): the same frames cropped round that figure, forty
  to a sheet. On a phone the fight is a small part of the screen, so this is the one to open first.
- `<name>-report.json`: the report above, read from the room, plus page errors and what a frame cost.

Default: a phone (390 by 844, touch) in 2.5D, by daylight (`--night` keeps the job's own hour). A browser is a heavy
job: run it under the heavy lock, one at a time.

`--pose` takes no fight: one move on a still stage, a frame every fifteenth of a second for two seconds, cropped
close round the figure at three device pixels to one, each stamped with what the room says the hero and the goblin
are doing, to judge a single animation. The four hero poses are done against one plain goblin held in place (it
cannot die); a boss move's strip starts the moment the bot's fight reaches that move (`--secs=1.2 --every=0.2` is
plenty), and `--full` adds the whole screen. A boss's move that shares a hero pose's name takes `boss-` in front
(`--pose=boss-leap` is the Haulier's leap; it only leaps at a hero 3.5 tiles off, which a melee bot seldom is).

Frame cost is one frame of sim and drawing on this machine's software GL: good for comparing two runs, not a phone's rate.

## 3. How it is built

| Piece | File |
| --- | --- |
| The brain: one hero's Intent for a tick | `src/sim/bot/brain.ts` (floors, targets), `botkit.ts` (kit, skill, button, belt), `chores.ts` (cages, racks, nests, the way on) |
| The boss tests' plain fighter (no skills; `tests/bossbot.ts` re-exports it) | `src/sim/bot/bossfight.ts` |
| The scenarios | `src/sim/bot/scenarios.ts` |
| The bots' gear for a level | `src/sim/bot/gearbot.ts` |
| Its reaction time, by player (`--player=`) | `src/sim/bot/react.ts`; the roll's timing error `slip.ts` |
| The report | `src/sim/bot/tally.ts` |
| The driver over the client's Game (Node and page) | `src/client/selfplay.ts` |
| The page's side, behind `?selfplay=` (a dynamic import) | `src/client/selfplaypage.ts`, `selfplaypose.ts` |
| The tools | `scripts/selfplay.ts` (and `selfplayrun.ts`), `scripts/watch.cjs` (and `watchsheet.cjs`) |

Adding a boss: give it a scenario in `scenarios.ts` (its job, and anything to clear out of the room). Its moves show
in `moves` and `taken.by` by themselves if its attacks carry `boss: <name>`. Adding a skill or kit: teach the bot when
to press it in `botkit.ts` (one line in `useKit`, or a hold in `HOLD_EVERY`).

## 4. What the bot is and is not

It reads every floor telegraph, a human's reaction time after it shows (a boss's charge for as long as it is being run, a Doorkeeper's quake circles; on a lane
that turns with it, it keeps to the side it set off for), blocks red blows late (a Warrior or Healer), dodges through them (the others), walks
out of striped ones, taps, holds to the full draw and lets go on the flash, uses its skill when it is ready and a goblin
is in reach, drinks under 40% health, mends itself or marks its target. It breaks cages and larder racks, burns nests,
and leads the freed out. It does not go into houses, read a puzzle, use found relics or the Deep skill, or aim a skill
cleverly. Its holds are always perfect, which a player's are not. So read its numbers one against another (this boss
against that one, this skill against that one), never as what a player will score.
