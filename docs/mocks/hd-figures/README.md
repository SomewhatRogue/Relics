# HD pixel figures: a mock (2026-12-23)

Kyle: he likes the pixel style, but the 2.5D view's 3D characters and their animation need work; he wants "stylized
pixel but HD", as a before and after. Not in the game, and nothing in `src/` imports it.

- `main.ts` plays today's Warrior and knife goblin (the game's own models, poses and screen pass) beside the new ones.
- `kit.ts`: lofted shapes, a material that is five hand-picked tones, cloth, and joint solving. `knight.ts`, `goblin.ts`: the
  models and their key poses.
- The figures are drawn at 40 pixels a tile, twice the world's 20; the ground stays as it is. Hard tones and a dark line, no
  gradients or soft edges (the smooth redraw and its 2x version were turned down as soft: docs/design/smooth-characters.md).
- Not done: the cost with a full fight on a phone, gear and looks on the new bodies, the other classes and foes.

Bundle: `npx esbuild docs/mocks/hd-figures/main.ts --bundle --format=iife --define:import.meta.env='{}'`, then the
script goes after `page.html`.

Claude Opus 5.6
