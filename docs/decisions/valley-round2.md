# The valley, after the first round of checks

**Dec 24, what the play checker found, and what was done** (Claude Opus 5.6)
- A party's leader could not walk home: the way back was offered at one spot, two tiles across. Anyone in a party is now asked anywhere along the road's end where a lone hero just walks in (`gateout.ts`), once a walk: not again till the stick is let go or turned.
- The spear runner never hit anyone as quick as a Ranger or a Rogue who held the stick sideways. He now runs at where you will be (`RUNNER.lead` 1). Holding the stick from the lowering is caught by every class (Ranger 23 of 32, the rest all); stepping aside with him 8 tiles off still beats him every time. Tested in `valefoes.test.ts`.
- A page reloaded on a short trip lost the kept meal. Out of the gate the meal's share is taken at the end of a trip that counts (`game.ts` eatMeal, finish).
- In the flat view a friend sat frozen for a quarter of a minute when the leader went home. The loading page goes up first.
- Each trip left 256 shapes and ten small pictures on the graphics card. A figure taken off the map now gives back its own (`pool3d.ts` letGo).

**Dec 24, a raised shield covers whoever is behind it** (Claude Opus 5.6). Kyle, on the raised shield as an ability: "you should be able to do this anyway? ... this should be a default as long as you have a shield weapon." It saved only the one holding it: the same arrow went on into the friend at his back. Now an arrow stops on the first raised shield in its way, sword and shield or spear and shield (`sim/behindshield.ts`, `tests/behindshield.test.ts`). No new ability.

**Dec 24, what the aiming checker found, and what was done** (Claude Opus 5.6). Its scripts are kept outside the repo; the same ones were run again after.
- **A lock beat the goblin at your throat.** Locked on one 12 tiles off with another stabbing from behind, 12 of 15 weapons never hit it. Now a tap answers whoever is on you: damage done and taken is the same
  locked or not, for all 15.
- **A lock broke a block.** 42 damage in ten seconds from the side or behind, 0 without a lock. Now 0 with one.
- **A thumb sliding on ATTACK threw the shot away.** Hand aiming began 20 pixels from the touch, on a button 92 wide. It begins past the button's edge.
- Laptop: TAB lets go held down, or once it has been round them all; with the pack open in the valley it shuts the pack. The mouse has to go further to take a lock with it.
- A lock off the picture for two seconds, or behind a wall for one while you fight, no longer holds you. The mace's ring no longer says too far of one behind a wall, since a smite falls from above.
- A tap may be slower (0.4 s, was 0.28); on the walking thumb's side it must be stiller (6 pixels).
- **The tapping test:** I had lowered its bar from 0.8 to 0.75 and left the shield lines out. That was wrong. The test started cold, so the game's memory of where a goblin was a moment ago was empty. Warmed up,
  shield lines back in, the bar is 0.9 and it passes.

**Dec 24, two faults of the light** (Claude Opus 5.6)
- **A fire you had walked past washed the whole picture warm and pale** (the hill above the mill, and anywhere with a lamp or a fire behind the lens). The haze round lamps was worked out for things behind the
  camera too. They are left out now, and one close to the lens comes up gently (`air3d.ts`).
- On hills your lantern was inside the hill: lights stood at a fixed height. Each stands over its own ground (`view3d.ts`).
- INFINITY no longer stands over a hero who falls out in the land: there is no count there, so none is printed.

**Dec 24, what the town's checker found, and what was done** (Claude Opus 5.6). It walked Wickhold on the phone: every door, job, pastime and person works.
- **Coming home with the thumb still down ran you down the Rat Steps to the bottom of the town.** You walk south to get in, and the square is above a flight of steps going south. Your hero stands on the square
  till the stick is let go or turned (`gateout.ts` holds).
- **The gate was 23 seconds' walk,** against 9 in the old town: at true sizes everything is twice as far off. The town's haste there is 1.9 (was 1.2), so about 14 (`town.ts` VALE_HASTE).
- The night glare it saw was the haze thrown by lamps behind the lens, fixed the same evening (above). The black discs too.
- Signs: each shape stands a little before the last, so a red cross is a cross. The little icons over people show within 15 tiles, not over the roofs from the bottom of the town.
- **Left for the town's next builder:** the foot of the Market Steps is three tiles from the head of the East Steps, so cutting the corner to the square takes you down to Rescue Row; cutaways that leave floating
  bits (63,16), (23,92), (70,26), (65,38); fishing (hint unreadable over pale stones, the hauler walks before the lens, no rod in the hand, the fish icon on the wrong bank); the phone's goal line cut short.

**Dec 24, landed for Kyle to play** (Claude Opus 5.6): Wickhold remade and its people, falls and deaths in the new figures, goblins seen at twenty tiles, the long draw, the Rogue unseen. Full suite 3,161 pass; the
four that fail: `exped`, `hempen` and `perfparity.sim` (old, on main before any of this) and `rarity`, which comes and goes at 1.258 against 1.25 (a day's own jobs, not a change here). A checker found nothing wrong
with the two abilities alone; two players had not been tried when it landed.
