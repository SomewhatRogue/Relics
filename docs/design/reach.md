# Reach: how far things go in the valley

Kyle, 2026-12-24: "distance of attacks will become more important / some character who have long ranged things, etc which is a good tradeoff by weapon
type." Built in `src/shared/vale/reach.ts`. Only on the valley's maps; the old ones keep their numbers.

From behind your hero you see forty tiles and more. A bow that stopped at fifteen read as broken, and a goblin that noticed you at six as blind.

| Weapon | Reaches | Best | Worst |
| --- | --- | --- | --- |
| Longbow | furthest, 1.75 times | far off: up to a fifth harder | within 5 tiles: a third weaker |
| Staff | 1.6 | the same all the way | slow |
| Crossbow | 1.55 | the same all the way | once every winding |
| Mace (thrown light) | 1.5 | the same all the way | short to begin with |
| Shortbow | 1.45 | the middle, on the move | spent at the end: 0.6 |
| Wand | 1.35 | the middle | a little weaker far off |
| Daggers | 1.25 | close | 0.7 at the end |

**The hungry answer it.** They see twice as far and hear half as far again, their bows reach 1.6 times, and over open ground they run nearly twice as fast
until 8 tiles off, weaving as they come. Goblins wake at 36 tiles from a hero and doze again past 42, so nobody shoots a statue.

**Measured** (a hero standing still, three small goblins from 25 tiles): longbow downs 2.8 before they arrive, staff 3, crossbow 1 to 1.8, wand 1.2,
shortbow 0.5. On the old numbers from 14 tiles the longbow downed all 3, so the open ground has not made bows easier.

What to do with the distance: far-and-near.md. Choosing who to hit: aiming.md.
