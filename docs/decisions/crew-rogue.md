# The Rogue as a crisp figure (crew slice "rogue"): decisions

## 2026-12-24: he is in, with the daggers, the claws and the blowpipe

- Who he is stays: a charcoal hood with nothing in it but two pale eyes, a plum wrap over the mouth, violet-black leather, bound shins, old gold. The
  cutpurse and night too; night wears its bone mask again. New, for the view from behind on a phone: the wrap's two torn ends stream down his back, the
  hood has a crease and a fallen point, and the cloak stops at the belt, so the bent legs under it show.
- **He is told by his outline:** hips a quarter lower than anyone's, elbows out, a blade at either side. Shins and forearms are the palest thing on him but steel.
- **A blade turns its broad side to the camera,** whichever way he faces, so it is always a blade and always lit (`crisprogue.ts` `eye`). The talons fan the same way.
- The claws are three hooked talons that slide out of a plated gauntlet when he draws. A rake leaves **three marks side by side**, always spaced and turned to the
  camera (`roguetrail.ts` `marks`); following the real points they fell on top of each other or thinned to wire.
- A cut that stays in front of him is hidden by him: every one goes from far out on one side to the other, or up over his head. The left rake is the right one turned about (`mirror`).
- The pounce: down like a cat with its hips working, stretched long, wheeled over (today's figure still turns him), both hands raked to the ground.
- The pipe is held a little across, his head tipped to it: straight on, from behind, it stood out of the top of his hood like a chimney. A dart is fed in after each puff.
- A thrown dagger is gone from his hand and the next one is there before the recovery ends. The first blow within 1.6 s of a Shadow Step is a stab in the back (drawing only:
  the room does not say which blow is one till it lands).
- **Dashes, gestures, hurts and blows start from what he last showed** (`RogueMoves.from`), not by crossing over: a dash is seen for two frames at each end, a crossing takes five.
- **The dash's afterimages** were of today's figure, which is not drawn under `?crisp`, so there were none. `dashfx3d.ts` now draws whatever `userData.ghost` offers
  (`rogueghost.ts`: his own body, sunk to smoke). Without it, as before.
- His Deep skill, the long cut, has its own poses as well: the stillness, the cut, the blade put away.
- 5,000 to 5,600 triangles in 2 draws (3 in a cut), and 2 in the shadow; about 0.1 to 0.15 ms a frame on the processor in node here, as the Ranger's (the knight 0.19, the Mage 0.45). Sheets: `poses:daggers` (`rapier` the claws, `poisoner`), `strip:<kit>:<move>`, `four`, `looks:<kit>`; his moments are in `scripts/herorogue.cjs`.
- Not done: edges and badges on the cloak; carrying a goblin, being carried or thrown (today's figure read); no sign on him while VANISH lasts (the pose does not know the room's time).
- Checked: the twelve sheets of the Warrior, Ranger and Mage are byte for byte what they were (the real browser, against the commit he began from); every one of his moves played
  at 60 frames a second has no frame that jumps out and back. The pipe blown and the daggers' chain were seen on the sheets, not in play on the page.

Claude Opus 5.6
