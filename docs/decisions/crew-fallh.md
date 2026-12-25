# Heroes who fall, the charge, the hound (crew slice "fallh"): decisions

## 2026-12-24: no old figure when a hero goes down, charges or hangs, and the hound is redrawn

A checker played the five on the phone and found where today's figure still showed. What was decided:

- **A fallen hero is the crisp figure** (`crisp/fallen.ts`, one set of timings for all five; each class brings its keys, `fallkeys.ts`). The room's word for it reached the crisp figure only once
  `route1Hero` stopped leaving out `down` and `hoisted` (`route1.ts` `ALWAYS`, set by `crispon.ts`; without `?crisp` the flat card is drawn as before).
- Knees, over on the right side by 0.42 s, what the left hand held let go on the ground (`letgo.ts`): the sword, greatsword or spear and the shield, the left dagger, the pipe, the bow. Up again by way of one knee, from
  however he lay. The killing blow slows the room for a moment, and the part of the fall it holds is the knees, so he sags there.
- **He lies across the picture,** within 17 degrees, whichever way he faced (`across`): end on, he was a lump. He turns back to his facing as he gets up.
- **While a friend can still lift him an arm goes straight up,** every 3.4 s, and he breathes. A friend's hand sits him up by the room's own `pickT`; the friend kneels to him, any class. Out, nothing moves. A Cleric's
  light draws one who is out up off the ground.
- **The grass and the corn are beaten flat round anyone down** (`vale/fell.ts`), further toward the camera. Drawing only. Up to four at once.
- The count, the ring and the raise's light were on the flat card. They are written over the picture now (`downmarks.ts`, shared with the flat view), the count above his raised hand.
- **The Warrior** (`knightwoes.ts`, `knighthurt.ts`): the charge is low behind the shield with the run's own legs, by the ground covered; the greatsword has no shield, so the flat of it is braced across him. A blow rocks him
  onto the right foot, the left off the ground, the shield out to his side. His shield is held off his fist by as much as the fist needs in each pose. A seat to his breeches, for the roll. The cloak is
  never carried faster than 5.5 of his units a second: on the charge it was a plank.
- **Any hero** (`borne.ts`): carrying a goblin overhead, slamming, hurling it, and hung by the ankle on a real rope, his weapons on the ground (the Warrior) or hung from his hands. Stunned: a pose each and small cut stars
  (`dizzy.ts`), not white boxes. The goblin overhead was a tile above his hands; it is lowered to them (`actors3d.ts`, one number).
- **The Rogue's image** (`crispimage.ts`) is himself stopped in the stride he left in, three flat pale tones, still, and gone in four steps, bitten away in lumps.
- **The hound** (`crisphounds.ts` and the `hound*` files): grey, lean and shaggy, and Maeve's other breeds, coats and whites from the same shape. Walk, trot and gallop by the ground covered; lunge, bite, the
  hold, the yelp and the bolt, sit, lie, belly, bow, sniff, scratch, shake, leap. About 3,100 triangles in one draw. When she falls it runs to stand past her from the camera, so it never hides her, and looks round with its teeth
  showing or noses at her. The room's hound is where it was.
- A hound's name is written over the picture (`HOUND_TAGS`): on a card the low camera ate rows of it.
- A friend's name stood across his chest (it was set for today's shorter figure): it is over his head.
- **Found on the way:** other players in town, their hounds, Maeve's and the farm's were still today's figures under `?crisp`. They go through the same crisp figures now (`people3d.ts`, `townhounds3d.ts`).
- Tests: `tests/crisp-fallen.test.ts`, `tests/crisp-hound.test.ts`. Sheets, no browser: `scripts/hero-soft.sh fallen lying lifting rite`, `hit:<kit> bash:<kit> held:<kit>`, `hound:poses|walk|trot|run|breeds`.

**Left:** thrown by a net or the Staithe a hero shows the stunned pose, not one of his own in the air. Crows round a hero were drawn on the flat card and do not show on a jointed one, before or after this (his net does: `effects/nets.ts`). Leaps, the stance, the
hook's pull and fishing still read today's figure's pose on the crisp body.

Claude Opus 5.6
