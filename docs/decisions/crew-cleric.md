# The Cleric as a crisp figure (crew slice "cleric"): decisions

## 2026-12-24: he is in, with the mace, the sword and censer, and the flail

- Who he is stays: a mail coif, a pale tabard with the Lantern on it, a brown belt, mail and boots; the friar (tonsure, cowl down, brown habit) and
  the red cap and tabard. New: a gold band on the coif, wide cloth sleeves over the mail, a stole. From behind on a phone he is a pale back with a
  gold Lantern on a dark round between two bands. **The short grey cloak is gone:** it hid all of that.
- First tried, dropped: a saffron stole twice as wide (a circus tent), a gold Lantern straight on the pale cloth (lost), smooth mail (plastic). Mail is
  now rows that stand out over one another (`clericmail.ts`), and no pattern.
- **The vestment's skirts are real cloth before and behind, open at the sides** (`clericskirt.ts`), to the shin, so his boots and his stance show: he is not a second Mage.
- **The chain is a real chain** (`clericchain.ts`): points that never stretch, a weight at the end, kept out of his body and off the floor. It hangs, lags and wraps by itself.
  A blow only throws the end of it outward (`sh` in a pose: which way, how hard), so the ball comes round behind the hand and goes on past. Its streak is drawn from where it
  has really been (`clericstreak.ts`), as nobody can pose it again.
- **The light is held up over him, never as a shield in front** (Kyle, 2026-11-05: "a ward round you"): the censer high, or his bare palm with the flail. The room does not say
  when a blow lands on it, so a sudden drop in his faith while he guards is taken for one, and drives him down.
- The held light is a hard star, not a glow and not a disc. The mace has one between its flanges that grows as the smite is called.
- SANCTUARY: what he fights with driven into the ground at his right, where it shows from behind. CHAIN: the censer (or the flail) thrown ahead and hauled back. LIGHT: folded over the
  coals, then the censer high and open.
- **RAISE**: knelt, turned to the friend, the light let down over them and growing. `kneel.ts` says where they lie now (`dx`, `dy`), not only which side.
- **Where light leaves from** is today's figure's `bladeTip`, put at the mace's head, the sword's point or the ball; for a skill, the guard or a raise, at the censer or his palm.
  Nothing reads it for the Cleric yet (effects/ asks only for the Mage's).
- Put by: the mace head down at his right hip, the sword in a scabbard at his left (today it goes on his back: it would cross the Lantern), the flail's haft through his belt with the ball let hang.
  The censer stays in his left hand.
- A dye goes on the vestment and its hem; on a dark one the stole turns to linen, or it is lost.
- 7,200 to 7,800 triangles in 2 draws, and 2 in the shadow (the knight 8,800, the Ranger 5,900). About 0.4 ms a frame in node here, where the Ranger is 0.17 and the Mage 0.5.
- Sheets: `poses:mace` (censer, flail), `strip:<weapon>:<move>`, `four`, `looks:mace`; his moments are in `scripts/herocleric.cjs`. A beat with `raises: [dx, dy]` lays a friend there.
- Not done: edges, badges and worn gear on the vestment; being stunned, carried or thrown, and a found relic's throw (today's figure read); picking up a friend who is only bleeding has no pose,
  as today; measured on a phone.

Claude Opus 5.6
