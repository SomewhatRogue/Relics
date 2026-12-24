# Aiming in the low view (crew: aim)

Spec: docs/design/aiming.md. On where `lowFits` says so and the 3D view shows; everywhere else, and with `?low=0`, a Mage on a phone taps to choose a
foe as before and nothing else changed.

- **Files.** `aimpick.ts` who is marked, `aimreach.ts` what the hand reaches, `aimlead.ts` leading, `aimscreen.ts` fingers and flicks, `aimfoes.ts` who can
  be meant, `aiming.ts` the frame, `aimtouch.ts` the hands; `three/aimring3d.ts` the rings, `three/lockmark3d.ts` lays them. The room is untouched.
- **The aim is sent only while you attack** (or always, locked on). Walking about, your hero still faces where they walk.
- **The ring speaks for the kit's long attack** (the bow, the thrown knife, the smite, the staff's spell) until you hold something else; a wand's for its tap.
  Its reach is the room's own, a third of a tile short of the very end, since who it is at moves while the shot flies.
- **Far off the ring grows and tips up toward the eye,** so it is about 55 pixels wide on a phone at any distance and never a line.
- **A tap on open ground no longer lets go** in the low view (the walking thumb taps it): tap the foe again. Out of 34 tiles for two seconds, or dead, lets go.
- **A drag off ATTACK is new.** Phones had no aiming by hand; the spec thought they had. It bends onto a foe within about six degrees, as a thumb is no finer.
- **Laptop:** Tab locks on and goes round from left to right, Shift the other way, off when there is no other. The wheel button locks and lets go. With the pointer
  on a goblin's body a shot is led for you; anywhere else the mouse is the aim, untouched.
- **Skills for a friend** (ward, sanctuary, blessing, the censer's chain and light) are never turned by a foe's mark or lock on a phone.

Checks: `tests/aim.test.ts`, `aimreach.test.ts`, `aimtap.test.ts`, `aimbot.test.ts` (`AIM=all` prints every kit), `scripts/aim-play.cjs` (the real page), `scripts/aim-look.cjs` (the rings).

Claude Opus 5.6
