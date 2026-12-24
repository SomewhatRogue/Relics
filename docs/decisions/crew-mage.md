# The Mage as a crisp figure (crew slice "mage"): decisions

## 2026-12-24: he is in, with the wand, the staff and the spellblade

- Who he is stays: the violet robe, the tall hat with its gold band, the long grey beard; the ember's short black one, the frost's white hair down his
  back. New: the hat's cone goes over to one side in two folds, sleeves that bell at the wrist, a short mantle and a hem edged in gold, a book on
  his belt. From behind on a phone that is the picture: a wide brim, a narrow back, a long robe, and the light at his right.
- **The robe is real cloth, closed all round** (`magerobe.ts`). No legs on him, only the toes of his boots (Kyle's standing call). It hangs over a soft cone and
  over his legs as they swing, and no strip of it may slip far round him, so it never tangles, however he falls. His legs are short and nearly
  straight under it: a bent knee showed through as a bulge. Tried and dropped: a robe open in front (all legs at a run), a cloak over it (it flew up as a ribbon).
- **He glides** (Kyle, 2026-11-30, "wizard should almost float"): steps half as long, hardly lifted, the hips level.
- The hat, the beard and the sleeves are one soft spring on how his head goes through the world (`magesway.ts`): back as he sets off, over and back as he stops.
- **The cast ends pointing where the spell goes, at the moment the room lets it go,** out at his right where the brim does not hide it. Each element keeps
  its own flick with the wand (Kyle, 2026-11-29). The staff's held spells are three: hauled back and thrown (fire), driven into the ground (frost),
  raised to the sky and brought down (storm). Its tap goes up over him, not level: level, it was a line across his hat from behind.
- **Where spells leave from** is still today's figure's `bladeTip`. `CrispMage.lead` puts that mark at the end of what is drawn, so `effects/` and
  `wandtrail3d.ts` need no change. They ask for it before the frame's pose, so they have last frame's place.
- The light at the end of it is the element his spells are in (today's jointed figure had it violet always), and it swells as a spell gathers.
- Blinking he is drawn in to a line and thrown out of it low, the robe open. Falling, his hat comes off and lies by him; getting up he puts it back.
- The spellblade's magic taking a blow for him (`wardAt`): the blade up across him for as long as the shell rings.
- About 5,100 to 5,400 triangles in 2 draws, and 2 in the shadow. The robe costs him about two and a half times a Ranger's time on the processor
  (0.35 ms a frame against 0.12, in node here); it was 21 strips by 11 and is 17 by 10 for that.
- Sheets: `scripts/heavy.sh node scripts/hero-sheet.cjs poses:wand` (staff, spellblade), `strip:<weapon>:<move>`, `trio`, `looks:wand`; his moments are in `scripts/heromage.cjs`.
- Not done: edges and badges on the cloth; being stunned, carried or thrown (today's figure read); measured on a phone.

Claude Opus 5.6
