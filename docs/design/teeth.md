# Teeth: a pass we can test ourselves

Kyle, 2026-12-08: "Not playtesting unless we have a way to test it ourselves... Better maps, less trees occluding
things, more interesting enemies or attack patterns, bosses being scarier. Big bosses can be a lot more nuanced,
including the ones from the job board. The free roam land outside of the gate can be more interesting, not even
necessarily more enemies. Quest lines that help you uncover what to do next. The gate out of town needs to look like
a gate. What happened to raids (mini bosses and stronger elite enemies)?" Written by Claude Fable 5.2 (General chat),
which runs it with builder agents, two at a time, each slice judged by the self-play tools and not by Kyle's hands.

## Where things stand (read 2026-12-08)

- **Elites** are in but rare: one meaty goblin in ten from a job's second room, at most one a room (shared/elites.ts).
  Six affixes, all on.
- **Mini-bosses** are only in the Open Cut (Rakehead's four) and Lowfurrow's mini quests. An ordinary board job ends
  in a room like its others.
- **Bosses:** five built (the Doorkeepers, the Haulier, Hempen, the Listener, the Leechman), each with 5 to 8 moves
  and a 2.5D figure. Three of the six planned never built (Antlers, Turnkey, the Mourner: docs/plans/bosses.md). The
  board posts one hunt (the Doorkeepers).
- **Meaty units:** five of the six planned are in the code (Swingle, Forker, Kegman, Pouncer, Gorger); how often a
  job shows them is for slice 3 to measure.

## Slices

0. **Self-play** (in build): `scripts/selfplay.ts` (a bot plays a boss, a job, a Deep floor in Node and reports:
   cleared, seconds, downs, damage taken by each attack, blocked, dodged, countered, the hero's damage by source) and
   `scripts/watch.cjs` (the same bot in the real page on a phone in 2.5D: contact sheets of frames, close-up strips
   of one move, the same report, page errors). docs/selfplay.md. Everything below is judged with these.
1. **The North Gate looks like a gate** (in build): a gatehouse in the wall, an arch, a portcullis, open doors,
   braziers; both views.
2. **Trees that hide nobody, everywhere:** the tutorial wood's rule (a tall tree with walkable ground north of it
   within its picture's reach shows only its top: `Round.top`, 2026-12-06) made one shared rule and run over every
   map with trees (the high wood, the hangman's wood, the fields, Lowfurrow, the land outside the gate, job rooms).
   Checked map by map with scripts/sweep-look.cjs on a phone.
3. **Every job has a moment ("raids"):**
   - Elites met more: about one meaty goblin in four; up to two a room on medium and long jobs.
   - **A champion in the last room** of every medium and long job that has no boss: a named big goblin drawn from a
     small pool, two affixes, one signature move taken from a meaty unit (the Swingle's flail ring, the Pouncer's
     leap, the Forker's lane, the Kegman's keg), a small boss plate, its own entrance, a better chest. Seeded by the
     job, so friends meet the same one. Names through the lore keeper.
   - The room composer checked with self-play: every room from the second asks something (a meaty unit, an elite or
     a mixed pack), never chaff alone twice running.
4. **Bosses with teeth** (after 0, from its numbers): each of the five measured first (a competent bot at the
   boss's level: how much it is hit, by what, how long each move is on screen). Then, for each:
   - a second half: at half health a new move or a changed arena, said by a roar and a held beat, the floors kept
     honest (the windup floors in bosstune stay);
   - moves that chain (a sweep into a charge) so standing still after one dodge is punished;
   - punishing the safe spot the bot finds (if the bot takes nothing by circling, the boss learns to cut the circle);
   - an entrance, a death, shake and sound worth a boss. One boss a slice, the Doorkeepers (the board's hunt) first.
   - Then a second hunt for the board: Turnkey (portcullis and braziers), from docs/plans/bosses.md.
5. **The land outside the gate, more to find, not more to kill:** things you come upon and choose about: a cart
   being looted you can save or leave, a snared traveller, a goblin camp asleep you can walk round or rob, tracks
   that lead somewhere, a locked cellar whose key is elsewhere on the map, a high place that shows the next shelter.
   Each a small seeded scene with a reward that is not only gold (a shortcut opened, a shelter's keeper who sells
   more, a rumour for the board). Through the lore keeper. Builds on outside-the-gate.md and living-world.md.
6. **A thread to follow:** one line always on screen in town and on the land saying the next thing worth doing and
   why, drawn from quest lines that chain (the trainer's errands, the land's bounties, the hunts, the Deep's gate):
   finishing one names the next. First an audit of what the errands already say (Town quests' five slices), then the
   chains. Through the lore keeper and the line editor.

## Added the same evening (Kyle, 2026-12-08)

7. **The enchanter in the Mage's tower:** Old Merren stands inside THE TOWER, on the left by the witchfire, as a
   wizard; every line of his redone (no chapel talk); the errand and its pin point there.
8. **Errands that land:** whenever an errand sends you to a trainer, the trainer says something about it (found by
   walking every such errand for every class in the page); and an early errand that says a weapon can be made
   better and leads to Halvard's forge.
9. **One way out of a panel:** no panel shows two closes, or a close and a back that do the same thing; the same
   word in the same place everywhere.
10. **The forge on the beat:** docs/design/forge-on-the-beat.md.
11. **The Mage Tower's roof** redrawn the tile way and kept off the gate's east tower.

12. **The Doorkeepers, a second pass** (Kyle, 2026-12-08: "ya do it"): **a blinded boss is not stunned** (Kyle:
    "blind can make bosses just swing wildly or have a chance to miss or just go in a random direction for a few
    seconds, not a true stun"): for a few seconds it keeps attacking but aims wrong, its blows thrown off the hero by
    a seeded angle (so some miss), its charge and its walk veering, the floors still drawn true where the blow will
    really land; for every boss (the Listener stays ALREADY BLIND). The longbow ended the fight in 43 s on blinds alone; the charge's end softened for a blocker pinned
    on a post or a wall; the Rogue's and the Ranger's easy ride looked at again once the bot's frame-perfect dodge is
    given a human's error; close-up poses for the two roars.
13. **Goblins with an edge** (Kyle, 2026-12-08: "goblins still don't look sharp enough or dangerous enough, especially
    the hit ones, it all still looks sort of... squishy"): looked at first in close strips (walk, wind-up, hit, stagger,
    death, for the small ones and the butcher). Then: harder silhouettes (ears, jaw, teeth, claws, a blade that
    glints), eyes that glow and narrow on a wind-up, and hits that land hard instead of soft: no squash or wobble, a
    one-or-two-frame white on the body only, a snap back along the blow with sharp joints, a held beat on a heavy
    hit, blood and sparks thrown along the blow, a cut that shows, deaths that drop and don't deflate.

14. **Blind is confusion, for every enemy** (Kyle, 2026-12-08: "I'd like blind to do that to all enemies, almost like
    a confuse: it makes them attack wildly near them, at you or even their allies"). A blinded goblin is not stunned
    and does not stand still: for the blind's few seconds it lashes out at whatever is nearest, hero or goblin, its
    blows aimed off by a seeded angle, its steps veering; its blows hurt goblins they land on (and can set off what a
    hero's blow would: a keg, a horn cut short). Its floors still draw true where each blow will land, so a hero can
    stand clear and let a pack cut itself up. Bosses the same, at their own scale (the Doorkeepers can catch each
    other); the Listener stays ALREADY BLIND. Every source of blind (the longbow's perfect shot and the rest) checked
    so none is left a stun. Replaces the stun everywhere blind used one; item 12's blind rule is this one.

Order: 0 and 1 now; then 2 and 3; then 4 (a boss at a time) beside 5; then 6. Each slice ends with self-play
numbers or sheets in its log entry (docs/decisions/teeth.md).
