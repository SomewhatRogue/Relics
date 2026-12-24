# Crew: the goblins (slice 9 of docs/design/crisp-figures.md)

## 2026-12-24: the archer, the shield, the lunger, the brute, the thieves, and every pack's leader

- **One body, many wearers.** `gobarms.ts` is what each sort carries (its own bones where a thing moves by itself), `gobways.ts` how it stands,
  runs, strikes and reels, a line a sort. The gear is `gobbow.ts`, `gobboard.ts`, `gobpike.ts`, `gobmaul.ts`, `gobsack.ts`; the key poses
  `bowkeys.ts`, `boardkeys.ts`, `pikekeys.ts`, `maulkeys.ts`. The knife goblin's shape and poses did not change.
- **Told at twenty tiles by its outline and one pale thing on dark gear:** a bow of bone as tall as the archer; a cow's skull on a barn board; the leaf of a
  spear longer than a man; a block of stone on a gatepost; a gold candlestick out of a sack.
- **The archer.** Unaware it has no arrow out; awake, one is on the string, low across it. The draw is up in a third of the wind-up and dead still, eyes
  open under the hood. The string is in its fingers till the room looses. The bow tips away from the way it is turned, so it never crosses its face.
- **The shield is drawn as the room judges it** (`sim/board.ts`): square in front while it stops blows, heaved aside while it is open, shut again by
  `VARIANTS.shield.after`; down when staggered or unaware. `tests/crisp-gobsorts.test.ts` holds both to that.
- **Leaders.** `cutkit.ts pack` makes the first of every pack an elite, which the knife slice left in the old figure: one old goblin in each pack. They wear their
  marks now (`gobmarks.ts`): plates till cracked, blood, a horn, embers, oil. Quick shows only by its pace, as today.
- `paint.ts` gained ramps (PALE, PLANK, STONE, SACK, OILED, CHARRED); none it had were changed.
- `scripts/crisp-sheet.cjs` draws sheets and strips of any sort without the game; `scripts/gobpack-look.cjs` stands a mixed pack in the valley, or measures thirty (`--cost`).
