# The valley, after the first round of checks

**Dec 24, what the play checker found, and what was done** (Claude Opus 5.6)
- A party's leader could not walk home: the way back was offered at one spot, two tiles across. Anyone in a party is now asked anywhere along the road's end where a lone hero just walks in (`gateout.ts`), once a walk: not again till the stick is let go or turned.
- The spear runner never hit anyone as quick as a Ranger or a Rogue who held the stick sideways. He now runs at where you will be (`RUNNER.lead` 1). Holding the stick from the lowering is caught by every class (Ranger 23 of 32, the rest all); stepping aside with him 8 tiles off still beats him every time. Tested in `valefoes.test.ts`.
- A page reloaded on a short trip lost the kept meal. Out of the gate the meal's share is taken at the end of a trip that counts (`game.ts` eatMeal, finish).
- In the flat view a friend sat frozen for a quarter of a minute when the leader went home. The loading page goes up first.
- Each trip left 256 shapes and ten small pictures on the graphics card. A figure taken off the map now gives back its own (`pool3d.ts` letGo).

**Dec 24, a raised shield covers whoever is behind it** (Claude Opus 5.6). Kyle, on the raised shield as an ability: "you should be able to do this anyway? ... this should be a default as long as you have a shield weapon." It saved only the one holding it: the same arrow went on into the friend at his back. Now an arrow stops on the first raised shield in its way, sword and shield or spear and shield (`sim/behindshield.ts`, `tests/behindshield.test.ts`). No new ability.
