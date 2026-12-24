# The Ranger as a crisp figure (crew slice "ranger"): decisions

## 2026-12-24: she is in, with all three bows

- Who she is stays: the green hood, the auburn fringe, brown leather, goose feathers. New: a long plait down her back, a mantle cut in points and a
  split cloak, because from behind on a phone those, the feathers and the bow are all there is. The trapper (second look) keeps his black beard and
  fur edge, and has no plait. The three looks and the tailor's dyes show (`rangerpaint.ts`); edges, badges and worn gear do not yet, as the Warrior's.
- **The bow is really shot.** A pose says where the bow hand is, which way it shoots and how far the string is drawn; the right hand is found at the
  nock, and the limbs bend by the string's own length, which never changes (`bowflex.ts`). The string is a line one pixel wide with no dark edge.
- The longbow comes up as it is drawn: half drawn it is still at her breast, full it is at the jaw, tipped right so it stands clear of her hood, her feet
  apart and her weight down. From behind, that is what tells half from full. An arrow is fetched over the shoulder first when none is on the string;
  the draw's own time does not change, only how it is spent.
- The short bow is tipped right over and drawn to the chin. The crossbow kicks up over her head when it goes, then stands on its stirrup and is wound with
  both hands; walking, one hand winds it at her hip.
- At ease and after a shot she has the bow and no sword. The short sword is in its sheath and out only for a cut and a moment after (today's figure stood
  with it always drawn). Run for a while and the bow goes on her back, by today's own rule.
- While she draws or looses she faces exactly where the room has her, not the nearest of sixteen ways.
- 5,500 to 6,100 triangles in 3 draws (body, cloth, string), and 2 in the shadow; the knight is 8,800 in 2 and 2.
- `scripts/heavy.sh node scripts/hero-sheet.cjs poses:longbow` makes a contact sheet of every key pose in seconds with no build; `strip:<bow>:<move>`,
  `pair`, `looks` too. It runs the game's own posing, so it works for any hero (the Warrior: `poses:sword`).
- Not done: the hound; the net throw, being stunned, held or thrown (today's figure read); edges and badges on the cloak.

Claude Opus 5.6
