# Jointed figures (route 1): decisions

The 2.5D view's figures as jointed low-poly bodies, drawn through a pixel material so they read as pixels. Signed
Claude Opus 5.5.

## 2026-11-29: on by default

- **Kyle: "make this the new 2.5D option."** `ROUTE1` (`three/route1.ts`) is on unless `?route1=0`, which shows the
  old figure cards. `?route1` with no value (or `VITE_ROUTE1=1`) adds the test aids: the error box, the fps counter
  and the kit button. The flat view is untouched.
- **Who is jointed:** all five classes in all fifteen kits (`route1figs.ts`), townsfolk, other players in town and on
  a job, every goblin sort (scrappers, the meaty sorts, ironhide, named goblins, the butcher) and spiders. Still
  cards: bosses, dummies, survivors and the hound (`hound*3dr1.ts` built, not yet wired).
- **Faceted, not round** (Kyle: "too round" means bodies and heads): six-sided limbs, twenty-faced lumps, six by two
  domes (`roundparts.ts`).
- **How they move** (`rigpose3d.ts`, `knightrun3d.ts`): poses blend through inertia; legs reach the ground by IK; a
  jog and a sprint built on running form (heel tuck, knee drive, landing under the hips, lean from the ankles); a
  sprint is relative to the kit's own top pace, so slow kits stow too. Weapons are put away after a quarter second of
  sprinting, with a draw and a put-away, and stay away till the next attack or block. The greatsword cuts in
  longsword arcs from the Meyer square, kept slow. Goblins turn at a capped rate and step round instead of spinning;
  the small ones run hunched, sometimes a hand down.

## 2026-11-29: the fight changes, for everyone (Kyle: "Land them all")

- **Sprint slide** (`sim/slide.ts`, `SLIDE` in tuning.ts): an attack out of a sprint slides further in, then pauses.
- **Sword and shield:** holding the heavy holds the block (`holdGuard`); letting go thrusts the shield.
- **Slower Cleric swords and a heavier sword:** the sword's combo is 0.18/0.16/0.28 wind-up at 14/14/24; the censer's
  0.17/0.16/0.3; the greatsword's active windows longer (weapons.ts, kits.ts).
- **The wand put away is quicker** (`stowHaste` 1.15 after `SLIDE.after` of sprinting, `sim/walkspeed.ts`).
- **The goblin sprint stab** (`RUNSTAB`, threat.ts): a running goblin closing from 1.8 stabs.
- **Small goblins flash** before they hit instead of showing a cone (`tell3d.ts`); big ones keep their floor
  warnings, restyled, with a mark left where a blow landed (`teleg3d.ts`).
- Tests changed to the new numbers, each with a note: `cleric.test.ts` (the freed survivor starts ahead of the
  longer wind-up), `drills.test.ts` (a crit within its damage spread), `mow.test.ts` (behind is measured from where
  the swing began), `potions.test.ts` (settle before the walk), `storm.test.ts` (0.85: the free walk gets the wand's
  haste). The perfparity golden re-recorded for the changed rules (`RECORD_PARITY=1`).

## 2026-11-29: the three looks and the hero cards

- **Each class's three looks on the jointed figures** (`three/looks3d.ts`): the first is the figure as built; the
  other two swap its colours after the flat looks (the sellsword and blackiron; the trapper and the hill warden; the
  cutpurse and night; the ember and frost; the friar and the red tabard). The swap is made as the figure is fused
  (`bake3d.ts` `withSwap`), so it costs nothing in play. Your hero, other players and the heroes round the fire wear it.
- **The profile cards and the look buttons** draw the jointed figure (`three/portrait3d.ts`): standing at ease in the
  class's first kit, from the game's camera angle, 27 by 44 as the flat cards were (so their CSS still scales by
  whole numbers), outlined dark. One small edit in the Hero select chat's `ringcard.ts` (`face`); the flat card
  stands in with `?route1=0` or no WebGL.
- Open: the looks are colours only (the sellsword keeps a helm); the knight's raised blade is clipped at the card's top.

## 2026-11-29: the hound jointed

- A jointed hero's hound is jointed too (`three/houndr1.ts`): in the coat its Ranger chose with Maeve (the card
  palettes, `houndcoats.ts`, taken down to 0.62 so the pixel shading's lit side doesn't wash a pale coat white), where
  it plays when it's playing (`idlehound.ts` `houndAt`, the card's own spot), at its level; a fifth smaller with the
  heroes. Your hero's in `actors3d.ts`, other players' in `people3d.ts`. Its card in Art's `cards3d.ts` keeps only the
  name over it. Breeds differ by colour only; no sit pose yet (a sitting hound stands).

## 2026-11-29: the practice dummies and the straw men

- **The dummies jointed** (`three/dummy3dr1.ts`): a post on crossed planks, a bound sack, a crossbar with straw, a
  sack head; the swinging one with a red band, painted eyes and its padded arm. Posed by `foepose3d.ts` as the box
  dummy was, rocked and squashed for a moment under a blow as the card was. In `route1Foe` (`DUMMIES`).
- **The yard's straw men** (`three/straw3d.ts`): in the practice yard the jointed goblin is made straw and sacking,
  eyes painted, not glowing (they had come out as real goblins once scrappers were jointed). They still die as goblins
  do, not into a heap of straw (the card's `drawStrawHeap`): open.
- **The unit frame's face** (top left) is the jointed figure's head and shoulders too (`portrait3d.ts` `bust3d`, framed
  on the figure's own head, 21 by 18 as before): one small edit in `client/unitframe.ts` (`paintFace`).

## 2026-11-29: the Hempen Man jointed; hoisted heroes back to the card

- **The Hempen Man** (`three/hempen3d.ts`, called from `gob3d.ts`): the butcher's frame made lean and smaller (1.65,
  not the named butcher's 2.52), a sacking hood that is his head (no goblin face under it to poke through), rough eye
  holes with the eyes burning, rope across him and a coil at his side, two nooses at the belt, a sacking apron, a
  gaffer's hook. Torn open in his second phase (the figure is rebuilt when he crosses `HEMPEN_BOSS.phase2`). His noose
  and haul (`hook`) are thrown in `gobpose3d.ts` `rope`: whirled overhead, flung down the lane, hauled back. The lane
  is the telegraph's, the hauled hero `drawHauled`'s, both untouched.
- **A hero hoisted by the ankle** (Hangman's Wood) is drawn by the card again (`route1Hero`), which hangs them on the
  rope; the jointed figure has no hoisted pose.
- Still cards: the Doorkeepers (their barn doors have many states: held square, carried, swung out, lying, two in
  phase 2, the vault) and the Deep's own bosses (the Haulier, the Listener, the Leechman; their chat's drawing files).

## 2026-11-29: the hounds fixed (Kyle: "Fix the hounds")

- **Four breeds, built as the card's** (`hound3dr1.ts`, after `houndshapes.ts`): the wolfhound big and rough (beard,
  brows, mane, rose ears, a long low hooked tail), the lurcher lean with an arched loin, a long narrow head and a whip
  tail, the hill hound low and solid with drop ears, a sabre tail and tan points, the collie smallest with a white
  ruff, feathering, semi-pricked ears and a full brush. Brindle stripes and merle patches; a blaze and socks. Built in
  their own colours (the colour swap for the hound is gone).
- **Every pose the card has** (`houndpose3dr1.ts`, choosing in the card's order): lying across you, fled with the tail
  clamped, the lunge, the bite, the latch; belly up, sat, the play bow, nose down, the leap, a stick in its jaws, the
  wag (fast and high, or low when told no); its own idles left be (sniff, scratch, shake, lie with the head up now and
  then), from `houndidle.ts` as the card's.
- A test sheet behind `?route1`: `await window.__houndSheet()` (`houndsheet.ts`), every breed in every pose.
- **Townsfolk a size down** (Kyle, 2026-11-29: "villagers in town are too tall now"): 1.06 (children 0.66), a touch
  under the shortest hero, since the heroes were made a fifth smaller and the townsfolk weren't (`villager3d.ts`).

## 2026-11-29: the freed jointed (Kyle: "survivors look weird now")

- **Survivors on the townsfolk's body** (`three/survivor3d.ts`, `villager3d.ts`): a working look each by id, facing
  the way they walk; both hands up in thanks when freed, hands bound when led on a rope, a flash when hurt, over and
  flat where they fell, gone part way through the walk home. Their timings are room times (`t`), not the drawing
  clock. The card still says their thanks and shows the sparks and the cutting-loose ring (Art's `captives.ts`
  `drawSurvivor`, a `body` flag: small edit). A false prisoner, the netted, the eaten and the ashed stay cards.

## 2026-11-29: the looks' own shapes (Kyle: "lets fix heroe looks")

- **Heads by look** (`three/heads3d.ts` `bareHead`, a look passed through `makeR1` to each figure): the sellsword
  bare-headed with cropped black hair and a beard, blackiron with long pale hair and a scar; the trapper's hood with a
  fur edge and a black beard; night in a bone mask; the ember's beard short and black, frost beardless with long
  white hair; the friar tonsured with his cowl down, the third Cleric in a red cap over cropped hair (cowl and cap are
  the tabard's cloth, so the colour swap turns them). The colour swaps (`looks3d.ts`) stay for the bodies.
- The hero cards show a little more height (`SPAN` 3.4), so the knight's raised blade is no longer clipped.

## 2026-11-29: armour on the jointed figures (docs/design/gear-looks-3d.md, Kyle: "ditto armor pieces")

- Slice 1 in (`three/armour3d.ts`): body, legs, head, hands, feet by weight and a ring's glint, every class, read as
  the flat figures read them (`gearlook.ts`), tinted by tier through `weaponlook.ts` `tintNum`, turning and hungry
  plate veined and glowing. A worn head piece replaces the look's own head. Your hero and other players are dressed
  when made; the pool key carries `wornKey`. Named pieces show as their weight and tier (slice 2: their own shapes).
- Test sheet behind `?route1`: `await window.__armourSheet()` (`armoursheet.ts`).
- **A longer, more solid run** (Kyle, 2026-11-29: "the legs or hands move too fast ... the ground covered doesn't
  match, should be more solid"): every run's stride (`knightrun3d.ts` `STRIDE`) 1.38 times longer, so about a third
  fewer steps for the same ground, a shorter share of each step on the ground (0.82) so the reach stays inside the leg,
  more lift and float (1.15, 1.25). The arms pump on the same, slower cycle. Kits keep their differences.

## 2026-11-29: every dog jointed (Kyle: "the dog in the dog selection screen ... still pixels ... update the new styles everywhere")

- **Maeve's panel** (`houndpreview.ts`, the Art chat's: a small edit) shows the jointed hound as picked, side on from
  the game's camera, going through the preview's loop (`three/houndview3d.ts`, one shared small renderer; the flat hound
  where there's no WebGL or `?route1=0`).
- **Maeve's own hound by the lodge's fire, her runner with a new Ranger's note, and Tollan's farm dog** are jointed
  (`three/townhounds3d.ts`, in `people3d.ts`), in the same places and moods; their cards are gone in 2.5D (`cards3d.ts`).
- **The pack's paper doll** shows your hero jointed and dressed in what they wear (`portrait3d.ts` `figure3d`, a small
  edit in UI's `pack.ts`); **the statue in the square** (`statuedraw.ts`) and **the Roll's statues** (`rollui.ts`) are
  turned to stone from the jointed figure the same way they were from the flat one (small edits, Art's files).
- Still flat, on purpose for now: the fishing, archery and night-watch views (painted scenes of their own), and the
  tailor's cloth preview (the jointed figures don't wear the chosen cloth yet: next).

## 2026-11-29: the tailor's dye on the jointed figures

- The dye (`clothlife.ts` `DYE`) rides the colour swap over the look's (`looks3d.ts` `dressedSwap`): the Warrior's
  cape (given its own two colours, a step off DARK and CRIM_D, so his tabard, plume and shield keep their crimson),
  the Ranger's and the Rogue's hood and cloak, the Mage's robe and hat, the Healer's tabard. Your hero, other players
  and the pack's doll wear it; the tailor's two pictures (Graphics sweep's `clothui.ts`, small edit) are the jointed
  figure from the front and from behind. Edges, cuts and badges are not on the jointed figures yet.
- **The greatsword rests on the shoulder** (Kyle, 2026-11-29: "carried at rest against the shoulder please not the
  back"): standing, walking and running, the hand at the chest and the flat on the right shoulder, point up and back
  (`knightpose3d.ts` `SHOULDER`, fitted by hand position and blade line); never slung on the back. Its cuts still wind
  up from Vom Tag.

## 2026-11-29: pace by push, footfalls, weapons away later, seen through trees

- **Pace by stick push** (Kyle's pick; `sim/walkspeed.ts` `pushed`, `PACE`): under STEALTH.slow the creep as before
  (stealth unchanged); past it a walk at 0.6 of full pace rising to full at 0.92 of a push, so a thumb at the rim and
  every key still run flat out. The jointed figures walk below two thirds of their kit's full pace (`knightrun3d.ts`).
  Seeded-fight hashes re-recorded (`RECORD_PARITY=1`). Full suite green.
- **Footfalls** (`client/stepfx.ts`, called from `three/view3d.ts` in 2.5D): a puff each step by what's underfoot
  (stone dust, earth, grass, mud, straw, boards, a splash in the shallows) and by pace (none walking on stone, a little
  at a jog, more at a sprint, a spray as a slide starts). Steps by ground covered.
- **Weapons put away later** (Kyle: "you put it away too soon"): after 2 s at a sprint or 5 s standing at ease
  (`STOW` in tuning.ts; `rigpose3d.ts`). The wand's haste waits for the same 2 s (`walkspeed.ts`).
- **Seen through trees** (`three/xray3d.ts`): jointed heroes on a layer of their own, always drawn as the cards were, a
  dithered silhouette where anything nearer covers them; foes behind a tree likewise, in red (`behindtree.ts`). The
  lights shine on the two new layers (`lights3d.ts`, the performance sweep's: one line). In `view3d.ts` after the
  cards' own pass.

## 2026-11-30: townsfolk standing still, guards' spears, the light once a figure

- Kyle: "weird colors and shadows on characters who are just standing around in town ... it makes them look busy". Two causes. Standing townsfolk swivelled the whole time on a slow wave (work3d.ts, from the box figures), so the pixel shading's bands crawled over their coats; now they hold a heading and turn now and then, quickly (`villager3d.ts` `lookAbout`). And the room's light was stepped face by face, so a torch to one side lit some faces a step over their neighbours; now the lights see one normal straight up for every figure and the face's own normal picks only the three fixed shades (`pixmat.ts` `LIGHT_ONCE`, all jointed figures). Torches and the moon still brighten and warm a figure by where it stands.
- "Guards walking around aren't holding their weapons correctly": the spear hung off the body for the box figures while the jointed arm swung away from it. Now it's in the right hand, upright, the arm held a little forward and steady as he walks (`villager3d.ts` `guardSpear`).
- Claude Opus 5.5

## 2026-11-30: villagers' faces; the title's saved heroes close up

- "Villagers don't really seem to have faces": their eyes were under a pixel across at the size they're seen. Now bigger eyes, a brow over them in the hair's colour, a nose, a mouth (`villager3d.ts`). At a laptop's zoom a head is about five pixels, so it's a few dark pixels; it reads better on the phone.
- "On the main character select screen, when you pick a character you already made, the more zoomed in face view": the title's saved heroes show the jointed hero's head and shoulders (`portrait3d.ts` bust3d, four pixels a pixel) in place of the whole figure (`ringcard.ts` `bust`, `title.ts`, one rule in `style.css`). The new-name card keeps the whole figure.
- Claude Opus 5.5

## 2026-11-30: the Mage's run and wand, weapons away in town, the wand's streak, ghosts behind trees

- "Wizard running looks weird, seeing some feet under is okay but it's coming out from the robe": a robe's legs swing a little under half as far (`MoveSet.reach`, rigpose3d.ts; the Mage's 0.45 in magepose3d.ts), so only the boots peep out at the hem.
- "Not certain wizard etc are putting their things away while in town": in town (`PEACE`, rigpose3d.ts, set by view3d.ts on WICKHOLD) weapons go away as soon as you're at ease, walking or standing, two seconds after your last swing; out on a job, after a while still or at a sprint as before.
- "The wizard still holds the wand upside down": the guard's shoulder, elbow and wrist added to -1.1 (forward and down, the glowing tip at the ground). Now about -2 (forward and a little up); jogging and sprinting the same way. The casts and the raised charge already pointed right.
- "More interesting swish effects for the wand for each element": a streak behind the wand's tip while a spell is cast or held (`wandtrail3d.ts`), glowing, in one-pixel lines and two-pixel dots. Fire yellow to red with embers rising; frost white to pale blue with ice flakes drifting down; storm white to violet, forking anew each frame, sparks snapping off. Not seen in play here: clicks in town don't cast.
- "Characters behind trees and enemies are the weird faded out, I want them to be ghosts of themselves, not the black and white": the see-through pass draws each hidden figure in its own vertex colours, lightened and half seen through, a hero's a little cold, a foe's a little red (`xray3d.ts` `ghost`), in place of a flat dithered silhouette. The post pass's glow alpha is left alone. Not seen behind a tree here.
- Claude Opus 5.5

## 2026-11-30: the Rogue's dash a blur; the Mage glides; slower classes pump less

- "Rogue dash looks like he's skating ... I want it a blur forwards quickly": he held one pose sliding 4.3 tiles in 0.22 s. Now low and driving, arms swept back, the back leg pushing off (`heropose3d.ts`), and streaks of motion along the path just covered at head, shoulder, hip and knee height, hanging a fifth of a second after he stops and fading (`dashfx3d.ts`).
- "Wizard running hands look dumb, ditto slower classes, they don't need to PUMP so much. Wizard should almost float": the Mage glides, barely a lift or bob, the hips level (`GAIT`), the legs only stirring under the robe (`REACH` 0.3); at full pace the wand held out ahead and the other hand low, with it away both hands low and loose (`FLOAT`), pumps 0.1 or less (were 0.55). The Warrior and the Cleric with weapons away pump 0.3 (`STOWPUMP`; it fell back to 0.7, and in town weapons are always away now); the Cleric's own sprint pump 0.3 (was 0.45).
- Not seen in play here. Claude Opus 5.5

## 2026-11-30: the Warrior firm on his feet

- "I want warrior to move at that speed but his movements to read as heavier and slower basically but still dynamic, just firm": the same speed in fewer, longer steps (run cycle 3.1, was 2.6; his own jog 2.4 over the common 2.0, `MoveSet.jog` / `RunStyle.jog` new), each foot on the ground the same share so the reach stays inside the leg, the feet kept lower (lift 0.2, jog 0.15), the hips sinking harder on each landing (bob 0.11, drop 0.09), the weight rolling foot to foot (`Gait.sway` new, 0.13; 0.07 for everyone else as before), and the arms driving less (pump 0.16 / 0.1, weapons away 0.18). The greatsword sinks and rolls a little more again.
- Not seen in play here. Claude Opus 5.5

## 2026-11-30: the Rogue's dash a vanish and a reappearing

- "I want the rogue dash to look more like a vanish / reappear, ghosting in between; don't have them look like they're ice skating": the streaks are gone. A puff of smoke where he goes, the figure itself gone from 12% to 86% of the dash, three smoky afterimages of him strung along the way (the figure itself drawn again at those points in a smoke-dark see-through, `dashfx3d.ts` `drawAfterimages`, after the see-through pass in view3d.ts), and a puff where he comes back; the afterimages fade over 0.3 s. Timed by his own dodge (actT / actDur). The low driving pose stays for the moment he goes and the moment he's back.
- Not seen in play here (a dash doesn't fire in town). Claude Opus 5.5

## 2026-12-01: the fire ring's front pines gone; styled portraits

- "Character picker for new character, remove some of the lower trees, the cleric is in a tree": no pines in front of the ring (below it on screen, within 12.5 tiles either side of the fire); their tops stood up over the heroes (`shared/ringmap.ts` `ringPines`, both views).
- "I want the character portraits to look stylized and much cooler, not just zoomed in versions of them": `client/heroportrait.ts` paints a 48 pixel portrait round a bigger head-and-shoulders shot (`portrait3d.ts` bustBig, 40 square, turned 0.38): a glow of the class's colour behind the head in stepped rings dithered at their edges (Bayer 4 by 4), the class's sign faint in it (shield, arrow, crescent, sun, star), a one-pixel rim of the class's light on the figure's top and right edges as if lit from behind, the corners sunk in stepped shadow, and an iron frame lit from the upper left with rivets and a line of the class's colour. In 2D on purpose: the figures' lighting is taken once a figure now, so a 3D rim light would only tint the whole figure. On the title's saved heroes, 96 pixels. The in-game unit frame keeps the small bust for now.
- Claude Opus 5.5

## 2026-12-01: other players flew up off the screen in town (fixed)

- Kyle, online in town: "we can't see each other, I can see their names but not their feet ... they fly up on the screen". Other players (people3d.ts) were posed with poseR1 only, then the ground's height added to their current height; nothing stood them back on the ground each frame (your own hero gets poseHero first, which does: rig.ts `rest`), so on any raised ground they rose a step a frame. Since jointed figures went on by default (7df69b2, 2026-11-29). Now posed as your own hero is, poseHero then poseR1. Claude Opus 5.5

## 2026-12-01: a way out of the tutorial

- "Add a button in the tutorial where you can leave the tutorial": SKIP TUTORIAL, top right under the corner's buttons and over Hew's cards (which cover the screen), only in the wood (`lesson.ts`, `lessoncard.css`). The first press asks ("SKIP IT? TAP AGAIN" / "CLICK AGAIN", for 3.5 s), the second goes to town with what the wood would have given (`game.skipWood`, as a second hero's choice does: the javelin and the rest). Short labels in plain words, not sent through the writing checks. Claude Opus 5.5

## 2026-12-01: a party moves on together when near the way, not all in it

- "It's a pain in a group to move into the next screen, everyone has to be touching the wall; it should be in a range around any exit or entrance": the way on (`game.ts` `together`, the room's exit and the roads at a fork) and an instance stretch's gate (`sim/stretches.ts`) now go when someone has walked into the way and everyone else up is within 3.5 tiles of it (`shared/gather.ts` `gathered`, `GATHER`); the "waiting at the gate" count (checknotes.ts) counts those near. Houses' doors stay each player's own. tests/gather.test.ts; the full suite passed but for tests/rarity.test.ts, which passes alone with and without this change (a flaky one under load).
- Claude Opus 5.5

## 2026-12-01: on a phone, the Ranger's jump aimed, their own arrows seen, a Mage's chosen foe

- "Ranger: when you click on dodge you should be able to drag a direction and jump in that direction (not just backwards)": for a dodge that can be aimed (a backstep: the Ranger's jumps), the dodge button goes on the release: a tap jumps back as ever, a drag of more than 18 px jumps the way dragged, still facing the threat, an arrow on the button showing which way meanwhile (`input.ts` `aimRoll`, `aimable` from main.ts). The way goes in the intent (`Intent.rdx`, `rdy`, optional; sent with the rest) and the room takes it (`sim/hero.ts` `rollDir`). Other dodges go on the press as before. Keyboard: Space clears the aim. tests/aimdodge.test.ts.
- "Ranger wants to be able to SEE their OWN arrow flying out (too dark / fast)": a hero's arrow or bolt is drawn to be followed: a pale glowing shaft a size up, a bright white point, a gold fletch, and a streak of light behind fading back in two lengths (`shots3d.ts` `makeBolt(b, ours)`, actors3d.ts tells it by the owner). Goblins' stay dark shafts.
- "Wizard: you should be able to click on an enemy to highlight / select it and then your spells aim towards that one": a Mage on a phone taps a foe (anywhere on the game's canvas, or the stick's area) to choose it; a breathing gold ring under it (`three/lockmark3d.ts`); while it stands and is within 16 tiles the aim goes to it (`input.ts` `lockAim`, `targetlock.ts`), so every spell flies at it and the hero faces it. Tap it again or open ground to let go; it lets go when it dies, gets far, or the job ends. Your own screen only: the aim is what's sent.
- Not seen on a phone here. Claude Opus 5.5

## 2026-12-03: ten more goblin sorts jointed

- Kyle: "some enemies still aren't the new 3D sort of thing". Still on flat cards in 2.5D were 11 goblin sorts, the wolf, and every boss but the Hempen Man (the Doorkeepers, the Deep's). Ten of the goblins now jointed, their gear after their cards (`three/gobkits2_3d.ts`, hooks in gob3d.ts; a Sonnet builder, reviewed): the roofer (hood with side flaps, a slate), the keeper (whip with an iron tip, a chain), the blind (blindfold, no eye glow), the chalker (tally board on the back, chalk in the fist), the gaffer (a pole with a curled hook, a rope coil), the skimmer (oil pot, a lit taper), the snarer (rope over the shoulder, stake and mallet), and the wood's three: soaked (sodden cloth, a sheen, drips, a puddle), aproned (a bark apron), kilnhot (embers on chest, back and face, coals at the feet). The log carriers (two goblins under one trunk) stay on their card for now.
- Still cards: the log carriers, the wolf (for the hounds' rig), the Doorkeepers and the Deep's bosses. Not seen in play here.
- Claude Opus 5.5

## 2026-12-03: friends go out the North Gate together (townui.ts, the town quests chat's, a small edit)

- "I couldn't bring friends with me out the gate the other time I tried, but they weren't level 3 yet, so maybe that's part of it": not the level. The gate's GO OUT quit your party and went alone; a party had to be gathered again from scratch. Now, in a party of two or more, its leader gets GO OUT TOGETHER, which turns the party's job to the north fields and sets out with everyone (`retarget` and `setOutNow`, as the Deep's grate does); a member sees that the party goes out when its leader does. Alone, GO OUT and GATHER A PARTY as before. The level 3 rule asks only whoever is at the gate, so a leader can take lower friends out. The two new short lines didn't go through the writing checks.
- Claude Opus 5.5

## 2026-12-03: the wolf and the log carriers jointed

- The wolf (`three/wolf3d.ts`) on the hounds' rig (`hound3dr1.ts` split into `makeHoundR1` and an exported `buildHound(..., dress)`, hounds unchanged): longer legs, a long snout, a narrow deep chest, a thick low tail and a ruff; grey with a dark saddle and pale belly, amber eyes. A trot circling, the gallop running in or scattering, and its pounce: a sinking, quivering crouch, the stretched-out dart, a braced landing.
- The log carriers (`three/logcarry3d.ts`): two jointed goblins two apart under one barked trunk, rope at the grips, iron-shod front; walking in step, the log lowered and leaning in for the charge, pounding along, the log back up after; dead, they topple as one.
- Both via a Sonnet builder, reviewed; `route1.ts` BEASTS, hooks in actors3d.ts. Not seen in play here. Next: the five bosses (the Doorkeepers, the Haulier, the Listener, the Leechman).
- Claude Opus 5.5

## 2026-12-03: the Doorkeepers and the Haulier jointed

- The Doorkeepers (Latch and Hasp: `three/doorkeep3d.ts`, `doorkeeppose3d.ts`, `doorkeepmoves3d.ts`): the butcher's frame grown to 2.1 by 1.15, green hide, a heavy gut, a pale apron, a fanged skull with ember eyes, each with its barn door (Latch's barred with a ring, Hasp's with a hasp plate and gold lock); burning red eyes and heat off the shoulders in phase two. The wall holds its door square, the mover carries it edge on; every blow (jab, sweep, bash, charge, lock, spin, vault, quake) posed from wind-up to recovery; the door down and dead laid on the floor. The vault arcs up in place (the leap's flight across isn't drawn yet). Seen in the barn (`?hero=WARRIOR&barn=arena`): both jointed with their doors, no errors. tests/keeperpose.test.ts runs both through two minutes of fight, phase two and death.
- The Haulier (`three/haulier3d.ts`, `haulierpose3d.ts`, `haulgear3d.ts`): short legs, a deep chest, riveted rusty plate, a smelter's cap with a smouldering stack, lime eyes, tusks, an ore pick, a belt chain; bare and scarred in phase two with its shed plates on the floor. Posed from the flat view's own `haulPose`, so every move's timing matches it; the drag's whirled ball-and-chain drawn. Run through 90 s of a floor-five fight in a test, no errors (not kept). The crank's chain, the hurled cart and the dig's dust aren't drawn.
- Both via Sonnet builders, reviewed and wired here (`route1.ts` JOINTED_BOSSES, actors3d.ts). Next: the Listener and the Leechman.
- Claude Opus 5.5

## 2026-12-03: the Listener and the Leechman jointed: every enemy is now

- The Listener (`three/listener3d.ts`, `listenerpose3d.ts`): hunched, a pale belly under a back hump, arms to the knees with bone claws, short bowed legs, a rag at the waist and across the chest, a root nose, a jaw on its own pivot, white pupil-less eyes that spark on flare, torn-sail ears on their own pivots; the rock between its hands when it carries one. Posed from the flat view's `listenPose`, so rock, drop, rise, sweep and charge match it; the drop sinks it into a growing hole. The sweep's streak and the dust puffs are the flat view's and aren't drawn.
- The Leechman (`three/leechman3d.ts`, `leechmanpose3d.ts`, `leechgear3d.ts`, `leechfx3d.ts`): a hunched fen goblin in black leather waders, straps, a gold buckle, long arms with bracers and bone claws, a long jaw, lime eyes, a coil of line and a hook at the hip, leeches hanging off him (more on his back in phase two). Posed from the flat view's `leechPose`: the line whirled, cast and hauled, leeches plucked and flung, the peat slab heaved, the wade-in blow, flounder and climb-out; the cord, hook, slab and flung leeches drawn, a foam ring where he wades.
- tests/deepbosspose.test.ts runs the Haulier, the Listener and the Leechman each through two minutes of their floor's fight, phase two and death; no errors. Both via Sonnet builders, wired here. Not seen on screen here; their arm angles were worked out from the cards and may want a flip.
- Every enemy kind is now jointed in 2.5D but the rare deaths that keep their own cards (eaten, ashed, burst).
- Claude Opus 5.5

## 2026-12-03: the angle locked to LOW, MOTION locked on

Kyle: "lets lock screen into the 'low' angle and get rid of the option. Keep wide and wider as choices though. Also lets lock in Motion."
- `tilelook.ts`: the angle is LOW unless the address says otherwise (`?pitch=high` for comparing); the ANGLE button and `relic.angle` are gone (the saved key is cleared). Node's tests keep HIGH.
- MOTION: the button is out of `index.html` and `ironui.ts` always clears `data-still` and the saved `relic.motion` (small edits in the UI chat's files, its row done and open for tweaks); `tests/ironui.test.ts` removed with `motionWanted`.
- CAMERA: WIDE / WIDER stays.
Signed: Claude Opus 5.5.

## 2026-12-06: calmer arms on the run, a bent-arm jog, WALK IN TOWN

Kyle: "I like the mage but the rogue's arms pump too much ... make a run and a sprint better looking and again allow an easier walk around town if people want."
- The cause: in town every kit's weapons are away, and the stowed run fell back to a sprinter's arms pumping 0.7 radians unless the kit said otherwise (the Mage, Warrior and Cleric did; the Rogue and Ranger didn't). Now 0.36 (`rigpose3d.ts` STOWED_PUMP), and the sprinter's swing centred further back so a forward hand stops at the chest.
- The Rogue's own armed runs: pump 0.75 / 0.7 down to 0.4 / 0.38, the same centring.
- With the weapons away, the jog carries bent arms at the waist (JOGGER) instead of straight hanging ones; kits with their own stowed arms (the Mage's float) are untouched.
- Walking, an arm swings at most 0.22 from the shoulder whatever the kit's run pumps (`knightrun3d.ts` WALK_SWING).
- WALK IN TOWN (`client/townwalk.ts`, the options box, remembered): in Wickhold a full push is eased to just past the creep's edge, so the room's own pace rule gives a walk (about 63% of full) and friends see it walk. Client only, no sim change.
- `scripts/anim-sheet.cjs`: PEACE=1 shows the town run (a `__peace` hook in view3d.ts), and walk and run rows added.
Signed: Claude Opus 5.5.

## 2026-12-06: goblins die as 3D figures, by how they were killed

Kyle: "I do like enemies being chopped in half or executed etc, should have that for all enemies."
- The cause: `route1.ts` sent any foe that died a named death (in two, beheaded, cut open...) back to its flat card, so the 2.5D view showed the flat drawings.
- Now a goblin (every gob3d kind and variant, straw ones too) stays jointed: `three/death3d.ts` plays the death the room rolled. In two: the top half comes off and goes over backward, the legs stand a beat and fold. Beheaded: the figure's own head arcs off and rolls, the body kneels and falls on its face (the flat head gib is skipped in 3D, `overlay3d.ts`). Cut open: a red slash, a reel, over backward. Run through or burned: knees, then face down. Every death drops the weapon with a clatter.
- The body turns to face the killing blow (`client/deathways.ts` keeps each death event's direction a few seconds, matched by place); without one, it falls away from where it faced. Parts come off onto the root and go back on `revive` (the training room).
- Bosses, wolves, spiders and log carriers keep their flat death drawings for now.
- Checked: four deaths staged in a paused wood, frame by frame; a respawn stands up whole. Full suite passes.
Signed: Claude Opus 5.5.

## 2026-12-06: the splatter in 3D, and the death words now and then

Kyle: "Splattered still seems more pixelated ... Maybe also don't always show the splattered or cut down words."
- Burst (a mace, a flail, a big overkill): `death3d.ts` now takes the goblin itself apart, the weapons, both arms, the head, the trunk and each leg flying their own way and skidding where they land; the gore's flat flesh and bone bits are marked `chunk` and skipped in 3D (`overlay3d.ts`), the blood kept.
- The words over a death (`gore.ts`): BEHEADED and CUT IN TWO half the time; CUT DOWN, SPLATTERED, BURNED and SLAIN a quarter. Cosmetic chance.
Signed: Claude Opus 5.5.

## 2026-12-06: wolves, spiders and the log carriers die in 3D; cut down is a lost limb

Kyle: "continue to others"; then: dead goblins in the tutorial "look like they're standing up with a red line ... should be actually separated, like missing limbs or cut in half".
- `death3d.ts` now covers every enemy that runs through `poseFoe`: wolves roll onto the side (a cut in two throws the front half out sideways), spiders flip onto their backs with the legs curling, the log carriers topple sideways with their log (a cut takes the front one). Bursts take every part, a wolf's back half too. `route1.ts` keeps them jointed in death; wolf3d, spiderpose3dr1 and logcarry3d step aside once dead.
- Cut down (`opened`) no longer draws a red slash: the sword arm flies off with the weapon still in the fist (a wolf's foreleg, a spider's front pair) and the body goes down on its face.
- The tutorial's corpses laid out with the map (actDur 1e9, their clock never runs) were frozen at the first instant of their death, standing with the slash: they now show as their death ends.
- Bosses and the nest still use the flat death drawings.
Signed: Claude Opus 5.5.

## 2026-12-06: the bosses die in 3D too

- Bosses killed by a blow get the same cut roll as goblins; they were drawn as flat cards. Now the Doorkeepers, the Haulier, the Listener, the Leechman and the Hempen Man play `death3d.ts`: cut in two, the head off, an arm off, burst, or face down. The Haulier, Listener and Leechman step aside once dead (keeping their own dark eyes and the Leechman's leeches shrinking off); the Doorkeepers call it from their own dead pose, their old side-lying pose kept for a death with no blow.
- Checked: the Doorkeepers staged cut in two and beheaded in their barn; the Deep bosses' pose tests run each through a fight to its death. Full suite passes.
- Only the spider nest still draws a flat death.
Signed: Claude Opus 5.5.

## 2026-12-06: some goblins take a moment to die

Kyle: "Having some goblins do death animations like clutch at an arm or drag themselves a little ways could be good too."
- `three/dying3d.ts`, picked by the goblin's id (so a party sees the same): cut down, a quarter drop to their knees clutching the stump with the other hand, rocking, and go over at 1.5 s; another quarter go down on their face and drag themselves on their arms, three pulls, about half a tile. Run through: a quarter crawl. Cut in two: a quarter drag the top half, face down, back toward the legs. Goblins only (no bosses, no wolves or spiders).
- Drawing only: the room's corpse stays where it fell.
Signed: Claude Opus 5.5.

## 2026-12-06: the dodge button was off the screen on phones (fixed)

Kyle: "Did we remove the rogue's dash? Where is it."
- My Ranger drag-to-aim change (2026-12-01, `input.ts` aimRoll) set the dodge button's inline position to `relative` to anchor its arrow, overriding the absolute placement in `cluster.css`: every class's dodge button on a touch screen sat off the top-left of the screen since then. The keyboard's SPACE still worked. The line is gone; the button is already positioned, so the arrow anchors to it. Checked: the button back at the bottom right of the stick, a tap dashes.
Signed: Claude Opus 5.5.

## 2026-12-06: the pack's piece card under the bag on phones too

Kyle: "I want to show item stats higher in the inventory, there's a big blank space right under items."
- `pack.css`: the layout with the piece's card beside the doll and under the bag (the pastimes chat's, 2026-11-30) was for screens 700 wide and up; on a phone the card sat at the very bottom, cut off by the panel's edge. Now the same layout everywhere; on a phone the numbers' columns are narrower (34 px) to fit the column. Checked on a phone-sized screen: the card under the bag, STATS showing at the foot. Not checked with a piece selected.
Signed: Claude Opus 5.5.

## 2026-12-07: the pack laid out for a phone

Kyle: "Maybe we rethink the entire layout of this area to better fit it on mobile? I just hate clicking on it and having to scroll down, it's tedious."
- The scroll came from the touch pack's height cap (the screen less 330 px, to keep the controls clear mid-fight), about 510 px on a phone.
- `pack.css` (under 700 wide): the relics row fills the column under the bag; the piece's card is pinned to the bottom of the pack (sticky), showing the moment a piece is tapped, with its own close (`pack.ts` `data-unpick`); in town (nothing can hit you) the pack runs the screen's height. On a job the cap stays, the card still pinned in view.
- Checked on a phone-sized screen in town: open, then the armour tapped: the whole pack and its card in view, no scrolling.
Signed: Claude Opus 5.5.

## 2026-12-07: the training yard's rack, jointed

Kyle: "I noticed the old sprites still in the training yard area." Then: go through what's left systematically.
- `people3d.ts` `yard`: the straw men waiting on the rack as the straw goblin the practice fights use (straw3d.ts), stood at its front or hung from the bar (HUNG3) and swaying; the two of the watch as the town's guards (villager3d.ts), a rope from each to the bar's near end. Their flat cards (`cards3d.ts`) only without route 1.
Signed: Claude Opus 5.5.
- The Mage's blink image (2026-12-07): in route 1 it was the old flat sprite (`cards3d.ts`). Now `people3d.ts` stands the hero's own jointed figure where they blinked from, idle, in the violet dithered GHOST, flickering and thinning in its last half second, as the box view's did. Checked: staged on a paused job, the ghost beside the Mage.
- The Ranger's aimed hop (2026-12-07; Kyle: "it still positions you like you're jumping backwards even if you're jumping forwards ... maybe we make it into a roll"): `heropose3d.ts`, when the hop's way (rollDx/rollDy) isn't mostly backward from where they face, the figure turns to it and tuck-rolls (the Warrior's roll); straight back stays the jump. Checked: staged forward on a paused job.
- The prologue wood's scenes past the trees (2026-12-07; Kyle: "some of the off screen goblins are still old school pixels"): their goblins were flat cards. Each is an enemy record already (`vigkit.ts` gob/put; `VigFig.foe` now carries it), so `three/vig3d.ts` plays them with the real goblin figure and poses (feeding, stabbing, struck, dead); `cards3d.ts` hands them over (`VIG_FOES`) instead of a card in route 1. The ox, the fire and the bodies stay as drawn. Checked: the ox squabble, the eater bent over it and the other stabbing.
- A goblin carried overhead (2026-12-07): the hero dropped to its flat sprite while carrying (`route1Hero` excluded 'carry') and the goblin was a flat card (`drawHeld`). Now the hero stays jointed, and `actors3d.ts` `held` lays the goblin across their raised arms, face up, kicking; in the slam it lifts, then goes over and down in front. The card keeps only its status marks. Checked: staged carry and slam on a paused job.
- Captives (2026-12-07): `three/captives3d.ts`, jointed. Someone in a cage: a villager crouched in it, an arm out through the bars waving (their call stays on the card, `drawCaged` without its arm). The hauled dead: a soldier or villager laid on their back (the whole figure: its legs hang from hips of their own), head toward the goblin, arms trailing; Hangman's Wood's sack a sack. Hew: in an iron cage of bars on a chain, at the winch's height, swaying, an arm out now and then. Their flat cards only without route 1. Checked: a staged cage's captive and a hauled body; Hew's gibbet not seen.

## 2026-12-07: every dodge was frozen at its first instant in 2.5D (fixed)

Kyle: "rogue dash in town looks like he's ice skating still."
- The room never sets `actDur` for a dodge (sim/hero.ts: it lasts the kit's `dodge.time`), and both `heropose3d.ts` and `dashfx3d.ts` read the dodge's progress as actT / actDur, so 0: the Rogue never vanished mid-dash (he slid, the afterimages behind him), and the Warrior's roll, the Ranger's hop (and its new roll) and the Mage's blink squash all stood at their first frame. My staged checks had set an actDur by hand, which hid it. Both now use `dodge.time` for a dodge. Checked: a paused dash with actDur 0, the figure gone after the first eighth.
Signed: Claude Opus 5.5.
- The special deaths (2026-12-07): `three/remains3d.ts` draws what's left in 3D, eaten (a dark stain with bones), burned to ash (a grey heap, embers winking out), a spider nest gone (a bigger heap); their cards draw nothing in route 1. A goblin pinned by a javelin stays jointed (`route1Foe` keeps all but a carried corpse): `foepose3d.ts` hangs it limp up off the ground against the wall, head dropped. Checked: the four staged on a paused job.
- The town's animals (2026-12-07): `three/townbeasts3d.ts`, small blocky 3D figures in place of their cards (`townbeasts.ts` Beast `is` says what each is doing): hens and the cock (pecking, wings going when scattered), the duck and ducklings (low in the water swimming), the cat on its crates (tail flicking, head turning to you), pigeons (wings beating as they clatter up). Sized to the flat ones. Doorstep clutter, laundry, signs, the statue and the tally board stay tile-way cards (the art rule for props); moths, bats, leaves and the like stay as their few pixels. Checked: the hens and the cock by the chapel. Full suite passes.

## 2026-12-07: the way down to the Drowned Rat opened; the lodge's targets either side of its door

Kyle: "redo some of the targets in front of the hunters lodge as well as repositioning some trees and barrels so it's easier to go down from the town and into the drowned rat bar."
- The way down is the Rat Steps, the gap between the Rat and the millpond, then along the Rat's front to its door. That gap held three trees, two bushes and the hen coop (you walked it as a ghost behind them), and the Rat's barrels and crate stood in the lane's turn to its door. Now: one tree left there (at the steps), the bushes out, the tree by the Rat's east wall out (`layoutmove.ts` OVERRIDES, ground.ts's [22.6, 30.4]), the coop in the yard behind the Rat, the barrels and crate by the works stall (`layoutplan.ts` PARK, `layoutmove.ts`).
- The lodge's targets: two, either side of its door (44.3 and 49.3), not three with one in front of it.
- Checked: in town, the hero in the gap in full view; the lodge front. Town and pond tests pass.
Signed: Claude Opus 5.5.

## 2026-12-07: guards' spears in their fists; the Warrior's town run calmer

- Kyle: "some guards are walking around town with their weapons not in their hands". The spear's foot was hung 0.8 down the arm from the hand, and the arm reaches forward, so the upright haft stood about 0.35 out in front of the fist (measured in Node: hand to haft). Now the foot hangs straight down the haft from the grip (`villager3d.ts` guardSpear, `GRIP`), and the spear counters the arm's own angle exactly, so it stays upright through the fist.
- Kyle: the Warrior "still sort of bounces around town ... I want it cleaner". His heavy gait (bob 0.11, drop 0.09, sway 0.13, made for the fight's firm landings) ran in town too. In town (`PEACE.on`) every running gait is capped (`knightrun3d.ts` TOWN_CALM: bob 0.03, drop 0.035, sway 0.05, lift 0.22), so the heavy kits glide and the light ones barely change. Out on a job he lands as hard as before.

Claude Opus 5.5
