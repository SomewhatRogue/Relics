# What is drawn over the picture (crew: fixview)

## 2026-12-24: friends' icons, and what the look checker found lying over the view

Kyle: "I'd rather be able to see where your friends are offscreen by an icon at all times."

- **Friends' icons.** `friendmark.ts` (sums, tested), `friendmarkdraw.ts` (drawing), class marks in `icons.ts`. In the low view every friend off the screen has one at the
  edge toward them: class mark, first three letters of the name, tiles past 15, red and beating when down. It lies on the warnings' own edges (`edgewarn.ts edgeAt`) and
  slides along them clear of the buttons, bars, quest text, party card, warnings and the other friends. One straight ahead but past 46 tiles, where nobody is drawn, has
  one over where they stand. The older views keep the point and the name, now on every map, not only expeditions. Seen with three players online, phone and laptop.
- **Words.** `lowwords.ts`: a body has one word at a time and one number. What matters most is what has become of it (FROZEN, STUNNED, GUARD BREAK), then how the blow was
  a good one (PERFECT, BACKSTAB), then that it did not take (SHRUGS IT OFF), then the rest (CHILLED), and a spell's cost last. Blows within 0.3 s add up. They follow the
  body, over its head; your own are under your feet, where nothing is coming. Four sizes by how big the body is drawn, on a canvas of twice the overlay's pixels; past
  that, nothing. The older views stack words as before.
- **The laptop's lens.** The horizon was 12% down and is 27.5%, as upright: 5.7 up, 13.6 behind, a lens of 52. The hero is the same size. From the gate the mill is whole,
  and so is Barrowby's tower from the rise. The place's name went from the middle to the right, under the corner's buttons.
- **The aerial.** Today's Ranger, posed under the crisp one and not drawn, has her bowstring and arrow marked `keep`, so they stayed on the drawn layer. Hidden now.
- **Foot shadows** (`rig.ts blob`) darken the ground in three flat steps with a ragged edge; they were discs of near black. For every figure of today's, in every view.
- **Goal marks** in the low view: the nearest two foes, small, over their heads, never the one you are aiming at; off the screen only the nearest, and only while neither
  is in the picture, on the same edges as the warnings.
- **The phone's top.** The party card and a tip go under the banner however many lines it has (`--banner-foot`, measured in `uncover.ts`). The blessings go under a
  boss's plate. The bars are 38 px shorter, so the sky over the road is open. The pack's note has a line of its own.
- **Light.** `vale/leaflight.ts`: lamps, spells and a drawn bow lift grass, corn and leaves by two of their own tones at the most. In the low view a wind-up casts no red
  light on the ground (that was the blur: its shape or the weapon says it), and a flash is flat tones with hard edges (`post.ts HARD`).

**Found, not changed.** `post.ts` means to give point lights the flat view's fall-off, but its text does not match the built three.js, so it has never applied: every lamp
falls off by the library's own rule, and the look was approved that way. Lamps, spells and flashes are set at a height over zero, not over the ground under them, so on a
hill your lantern lies in the earth. Between y 664 and 640 the mill's head is over the top of the phone's picture itself, whatever the bars do.

Checks: `tests/friendmark.test.ts`, `lowwords.test.ts`, `lowview.test.ts`.

Claude Opus 5.6
