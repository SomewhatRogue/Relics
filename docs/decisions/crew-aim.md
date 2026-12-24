# Aiming in the low view (crew: aim)

Spec: docs/design/aiming.md. On where `lowFits` says so and the 3D view shows; everywhere else, and with `?low=0`, a Mage on a phone taps to choose a
foe as before and nothing else changed.

- **Files.** `aimpick.ts` who is marked, `aimreach.ts` what the hand reaches, `aimlead.ts` leading, `aimscreen.ts` fingers and flicks, `aimfoes.ts` who can
  be meant, `aiming.ts` the frame, `aimtouch.ts` the hands; `three/aimring3d.ts` the rings, `three/lockmark3d.ts` lays them. The room is untouched.
- **The aim is sent only while you attack** (or always, locked on). Walking about, your hero still faces where they walk.
- **The ring speaks for the kit's long attack** (the bow, the thrown knife, the smite, the staff's spell) until you hold something else; a wand's for its tap.
  Its reach is the room's own, a third of a tile short of the very end, since who it is at moves while the shot flies.
- **Far off the ring grows and tips up toward the eye,** so it is about 55 pixels wide on a phone at any distance and never a line.
- **The mark is always there while a goblin shows.** With nobody ahead of you it takes the best placed behind, so running from one you can still turn on it with a
  press; one stabbing you in the back takes it from one further off. A wall between you and a foe: it is not marked, and one you locked on to reads too far.
- **A tap on open ground no longer lets go** in the low view (the walking thumb taps it): tap the foe again. Out of 34 tiles for two seconds, or dead, lets go.
- **A drag off ATTACK is new.** Phones had no aiming by hand; the spec thought they had. It bends onto a foe within about six degrees, as a thumb is no finer.
- **Laptop:** Tab locks on and goes round from left to right, Shift the other way, off when there is no other. The wheel button locks and lets go. With the pointer
  on a goblin's body a shot is led for you; anywhere else the mouse is the aim, untouched.
- **Skills for a friend** (ward, sanctuary, blessing, the censer's chain and light) are never turned by a foe's mark or lock on a phone.

**Measured** (a bot with one thumb on the stick and one on ATTACK, three seeds of the valley, 68 to 374 shots a kit): every
kit strikes who a player would expect 93 to 100 times in 100. Past 8 tiles: shortbow 100, wand 95, crossbow 91, longbow 79, staff's fireball 75. The last two
(16 to 19 shots each) look like the cost of leading by a third of a second at most: at 16 tiles an arrow is half a second in the air, a fireball over a second.
Loosed **while walking**, a longbow strikes 18 in 100 past 8 tiles, (11 shots); the likely cause is the room's own sway (`AIM_DRIFT`, set when a bow reached 15), up to a tile wide at 20: worth a look.
Taps at 20 tiles, 8 pixels of thumb either way: 100 alone, 95 in its pack, 93 walking, 86 flat out. The ring changes foe 0.02 to 0.27 times a second.

Checks: `tests/aim.test.ts`, `aimreach.test.ts`, `aimtap.test.ts`, `aimbot.test.ts` (`AIM=all` prints every kit), `scripts/aim-play.cjs` (the real page), `scripts/aim-look.cjs` (the rings).

Claude Opus 5.6
