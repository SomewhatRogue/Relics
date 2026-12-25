# Crisp figures: every character redrawn at twice the pixels

Kyle, 2026-12-23: he likes the pixel world, but the 2.5D view's characters "need work ditto animations. I want stylized pixel
but hd". Shown a before and after (docs/mocks/hd-figures, the page "Relic HD Figures"), and what it would cost: "lets do it
for everything". Written by Claude Opus 5.6 (General chat).

"Crisp", because `hd` in this code is already the parked street look (hdlook.ts).

## What it is

- Every character in the 2.5D view (heroes, goblins, bosses, townsfolk, beasts) drawn at 40 pixels a tile. The world
  stays at 20: ground, walls, props and effects are not touched. The flat view is not touched.
- **The style, held to:** five hand-picked flat tones a material, hard steps, a dark line round and where a near part crosses
  a far one, muted colours with one strong accent. No gradients, no soft edges, no anti-aliasing (that is what was
  turned down on 2026-11-28 as soft, "like early Flash"). Goblins lean, sharp and dangerous, never round.
- Only drawing. The room, the rules, timings, reach and hit shapes do not change by a hair.
- Behind `?crisp` (kept for the tab) until Kyle has played it and says so. Without it, nothing changes and nothing extra loads
  on the graphics card.

## How it draws

1. The world is drawn as now, at 1x, with today's jointed figures left out (still posed, not drawn).
2. The crisp figures are drawn into their own target at 2x, with their own depth.
3. A last pass at 2x lays them over the world: a crisp pixel shows if it is nearer than the world's depth there. A hero
   behind a wall shows as the silhouette they show as now; a foe behind a tree as now. Fog, mist and the vignette fall on them.

## The skeleton (why this is affordable)

Today's figure is still made and posed by the game's own code, every frame, for every move. `readRig` reads its joints (hips,
chest, head, elbows, hands, knees, feet, the weapon's line, the shield's face) into one plain pose. A crisp body draws any
such pose. So every move the game has works at once: blocks, rolls, skills, stowing, fishing, being thrown.

Then a move worth it gets **its own key poses**, blended in and out in that same plain pose: standing, walking, running, each
kit's combo and held blow, a goblin's threat and strike, being hit. Timed from the room's own numbers (`actT`, `windup`,
`active`, `recover`), never from a clock of their own.

Cloaks, tabards, plumes, rags: points on strings, stepped at a fixed 60 a second, capped, asleep when off the screen.

## Rules for a slice

- New files in `src/client/three/crisp/`, one job a file, about 200 lines. Outside it, a line or two in `view3d.ts` and
  `actors3d.ts`.
- Paint comes from `crisp/paint.ts` (one table of ramps). Dyes and looks swap ramps, not models.
- One body, many wearers: a goblin sort is the goblin plus its gear; a townsperson is the townsperson plus a trade.
- Each body fuses into few draws (one mesh a joint).
- Judge by eye on phone shots at `?look=3d&crisp`, standing, running and in each blow, beside today's.

## Slices

| | What | Done when |
| --- | --- | --- |
| 1 | The layer, `readRig`, the Warrior with sword and shield | He plays a whole job at `?crisp`: every move, behind walls, at night, by a fire |
| 2 | The knife goblin on the same layer: prowl, scurry, threat, strike, hit, stagger, thrown, dead | A pack fights him and reads as in the mock |
| 3 | Frame time with 4 heroes and 14 goblins, phone settings; what to cut if it is dear | The cost written down |
| 4 | Greatsword, spear; the Rogue's kits | Each kit's combo, held blow and run |
| 5 | The Ranger's kits, the hound | as 4 |
| 6 | The Mage's kits | as 4 |
| 7 | The Cleric's kits | as 4 |
| 8 | Looks, dyes, worn gear by tier, the paper doll and hero cards | What you wear shows |
| 9 | The other goblin sorts (gear on the goblin), the heavies | Each told apart at a glance |
| 10 | The butcher, the meaty sorts, the Hempen Man | Big, jacked, wrong |
| 11 | The Doorkeepers | Faces you can see |
| 12 | The Haulier | |
| 13 | The Listener | |
| 14 | The Leechman | |
| 15 | Deaths, on every body | halved, beheaded, burned, thrown |
| 16 | Townsfolk, the freed, the caged (in: docs/decisions/crew-folk.md) | A guard is not a red block |
| 17 | Wolf, spiders, log carriers, dummies | |
| 18 | All together: shots of everyone, the frame time again, the suite; then Kyle plays it and says | |

## Who

Run from the General chat, a fresh helper a slice with a short brief, two at most and never on the same files.
