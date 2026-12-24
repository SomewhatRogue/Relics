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
