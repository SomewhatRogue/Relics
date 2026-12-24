# Crisp figures: decisions

## 2026-12-23: begun

- Kyle saw the mock and what the whole job costs, and said "lets do it for everything". Spec: docs/design/crisp-figures.md.
- Bodies read today's posed skeleton, so every move works before any is redrawn. Behind `?crisp` until he has played it.

Claude Opus 5.6

## 2026-12-23: slice 1, the layer and the Warrior with sword and shield

- In: `?crisp` (kept for the tab, `?crisp=0` off), the 2x layer and last pass (`crisp/layer.ts`, `laypass.ts`), `readRig`, the knight, his own
  standing, shoulder carry, walk, run, three blows and roll; everything else is today's figure read. Off, the same scene came out
  pixel for pixel as the commit before (job 3:0, phone).
- One mesh a body, not one a joint: every vertex rides one bone, so he is 2 draws (3 in a cut) and about 8,800 triangles, plus 2 in the shadow.
- Light is summed once a figure on the CPU from lights3d.ts (`crisp/light.ts`) and never bleaches; the sun's shadow is asked for
  0.9 tiles toward the sun, so walls shade him and his own shield never speckles him.
- The room walks him on in the wind-up, not the cut (sim/hero.ts), so blows two and three are set back by it (`knightkeys.ts`).
- Kyle's standing calls over the mock: at rest and walking the sword lies on the right shoulder; leaner waist, longer leg.
- The roll has its own tucked pose: today's puts his head through the floor, which shows at twice the pixels.
- Known: smoke and steam (drawn into the world) never pass in front of a crisp figure; on a phone with an odd render scale
  (5 on a 390 wide at 3x) a crisp pixel is 2 or 3 screen pixels by turns; worn gear and looks do not show yet (slice 8);
  the sprint slide has no trail.

Claude Opus 5.6

## 2026-12-23: slice 2, the knife goblin

- In: the plain knife goblin (`scrapper`, no variant, bow, name, elite or champion): `crispgob.ts` (its shape, 3,170 triangles, one mesh),
  `crispgobbody.ts` (posed, two rags and a scrap of cloak), `gobkeys.ts` and `gobmoves.ts` (prowl, creep and run, the odd scramble, threat, strike,
  recovery, hit, staggered), `gobread.ts` (today's figure read for the rest: held, thrown, pinned, netted, asleep, feeding), `crispgobs.ts`
  (who is drawn crisp; bodies pooled). 2 draws, 2 more in the shadow, one for the knife's trail in a strike.
- A goblin off the screen (1.7 tiles past the edge) has no crisp body at all: big maps hold 150 of them.
- The room does not move a goblin in its stab, so the leap reaches out from over its own feet, less far than the mock's.
- Staggered it stays on its feet (the mock had it down on its knife hand): Kyle's own call of 2026-12-08, "a thing crawling" from this camera.
- Skin a step greyer than the mock and no brighter. The second and third cuts are on the shoulders and the flank: its cloak covers its back.
- Dying, it goes back to today's figure on the killing blow's white frame (slice 15). Burned is only ever a dead one, so that look waits too.
- A foe's ghost behind a tree is a tag of its own in the figures' target (`TAG.treed`), leaning red as today's.
- A plain pose carries a `face` now (jaw, ears, eyes); a knight's is all noughts. `HIT` moved to hitways.ts, so the poses can be tested in Node.
- `scripts/watch.cjs --crisp`: any strip or fight with the crisp figures on. Without `?crisp`, pixel for pixel the commit before.

Claude Opus 5.6

## 2026-12-23: the first speed reading (slice 3, half done)

- Job 3:1, a Warrior and 16 plain goblins to begin with (only 3 left by the end of a run, so not a full pack throughout; both
  looks were run the same way), phone size, in a test browser with no graphics card, twice each way:
  the code's share of a frame 12.6 to 13.7 ms today, 15.0 to 15.4 ms crisp; the drawing call 7.8 to 8.8 ms today, 8.9 to
  10.2 ms crisp. Whole frames 58 to 67 ms today, 78 to 88 ms crisp, but there the processor paints every pixel, so that
  says little about a phone.
- Still wanted: `?crisp&perf=1` read off a real phone in a full fight.

Claude Opus 5.6

## 2026-12-24: slice 4a, the Warrior's greatsword and his spear and shield

- In: both kits on the same body (`knightarms.ts` what he holds, `greatkeys.ts` and `spearkeys.ts` the poses, `knightkits.ts` the table
  `knightmoves.ts` times by the room): guard, rest, run, every blow, the held blow wound up and let go. Block, bash, the spear's hop back and the
  rest are today's figure read. The sword's own moves did not change.
- The spear stays SPEAR AND SHIELD, one-handed, with the sword's shield: the slice's brief first said two-handed, but Kyle's call of
  2026-11-16 ("same as sword and shield but it's spear and shield") stands.
- The greatsword is held in both hands: a pose says where the right is, `twohand.ts` finds the left on the grip. It is never put on his back,
  in town either (Kyle, 2026-11-29: "against the shoulder please not the back"), as today.
- Its cuts go over the head and low across the front, not flat round him: flat, the blade pointed straight at the camera half way and vanished.
- A thrust leaves a leaf-shaped streak behind the point (`thrust` in `ARMS`), not a crescent.
- Greatsword 7,900 triangles, spear and shield 8,964 (the sword and shield 8,804), still 2 draws. Without `?crisp`, pixel for pixel the commit before (job 3:0, phone).

Claude Opus 5.6
