# Decisions: the general chat (playtest fixes, tuning, specs)

From 2026-11-11. Earlier decisions are in docs/DECISIONS.md (the archive). Newest at the bottom. Sign each
entry with the model name.

## 2026-11-11 (Claude Opus 5.5)

- Per-chat logs and docs/BOARD.md set up (Kyle: "a pub sub, like a bus"). This chat writes here only.
- Relics come only from great bosses' first kills, each hero once; every hero starts with the javelin;
  five uses each (docs/design/holy-and-hungry.md section 4).
- Trading spec with an item ledger against duplicates; hungry gear and relics can't be traded
  (docs/design/trading.md). Instance spec with Rakehead's bosses and pools (docs/design/instances.md).
- UI look picked: iron and ember, everywhere (Kyle: parchment "not on theme at all"). Style guide in
  docs/design/ui-look.md; waiting on the board for a UI chat. Art pass waits on the size pick. (Claude Opus 5.5)
- Body size picked: **1.5x** (Kyle: "PERFECT"). Props people stand by scale with them; the map, footprints and telegraphs don't. (Claude Opus 5.5)
- Art pass spec: bodies redrawn at 1.5x with whole pixels, props grow, buildings taller on the same footprint, telegraphs unchanged; bosses get shapes and moves (docs/design/art-pass.md). (Claude Opus 5.5)
- Camera stays as it is: 1.5x bodies at today's zoom (12 tiles across on a phone), no tilt (Kyle). (Claude Opus 5.5)
- The wood's block lesson: 3 blocks, not 5 (Healer 3, not 4) (Kyle: "just blocking 3 is absolutely fine"). A fresh hero gets no relics until the Stoker falls, checked in a fresh browser; Kyle's flood not reproduced yet. (Claude Opus 5.5)
- The wood's talk (Hew waking you, Orla on the road) and the first-blow calls are strips that stop nothing; a tap skips one; on a phone under the top bar. Only a lesson's own card, and the relic card, stop the world (Kyle: lines that stop you get in the way). (Claude Opus 5.5)
- Relic moments are cleared when you switch heroes: a brand-new Warrior was shown a LODESTONE in the wood, queued by the hero the game loaded behind the title. Root of the queueing itself not found (not reproduced in a clean browser). (Claude Opus 5.5)
- The wood teaches the Bitter: your first hit (Hew alive) stops the world on his card with one Bitter and the POTION button; drink it and he hands two more in passing. Only the Bitter drops or sells now: the Brandy is dormant, a saved one turns to Bitter, Gannet sells nothing (Kyle). Lines through the lore keeper and line editor; the bible notes Wickhold pays Hew in Bitter. (Claude Opus 5.5)
- Walking: Rangers just under Rogues (longbow 0.98, shortbow 1.04, crossbow 0.96); Mages slower (wand 0.79, staff 0.78, spellblade 0.8; 0.78 is as slow as a kit goes, the kegs are timed to it). The shortbow's dodge is SPRINT: each press runs you 1.55x for 1.6 s for 24 stamina, steered, no dodging through blows. Your own hound never puts up a PET prompt (it covered the view); USE still pets. From Kyle's friend's playtest. (Claude Opus 5.5)
- TRY THE <class> on a class's page (client/trial.ts): a scratch hero of that class in the Training Yard, never saved (store skips a trial save), with its starting skill, a javelin that never runs dry and three Bitters; a bar spawns goblins (3 at most) and a butcher (1 at most), CLEAR, DONE back to the class page. From Kyle's friend; Kyle set the caps. (Claude Opus 5.5)
- The trial starts in an empty yard with no relics, and empties the relic news on the way in. Any relic is announced at most once a session (game.ts unannounced), whatever keeps finding it new: Kyle's account still floods with them, root not found. (Claude Opus 5.5)
- The freed run for the way out on their own (2.8 a second, a goblin 3.1), round what's in the way: out in the open to where the party came in, and they count there; in a house to its door, to come out with the party. Goblins go for one nearer them than any hero (by 2 tiles), and their blows land on the freed; one within 1.6 tiles and the freed freeze, cowering, so a goblin on them gets them unless a hero steps in (Kyle: escorting was tedious). (Claude Opus 5.5)
- Nettle says nothing after each sale (the line got in the way of selling a pack's worth); the sale just goes through and his table refreshes. (Claude Opus 5.5)
- Town quests spec (docs/design/town-quests.md): first errands for a new hero (refill the relic, see your trainer) brought by a runner, quest marks only on people with something for you, the trainer's list by level and a quest when a new skill opens. Waiting on the board for its own chat. (Claude Opus 5.5)
- In the wood, any tap on the scene (or Enter) skips a line of the strip, not only a tap on the strip (Kyle: Orla's lines after the Stoker went too slowly). Town quests: the javelin reaches Wickhold partly broken and a Sister mends it (Kyle). (Claude Opus 5.5)
- Hero names are held on the server, one hero each (api/names.ts, api/_names.ts: relic:name:<NAME> SET NX; shared/names.ts; client/names.ts). The class page suggests a free name from a 72-name pool (shared/namepool.ts, the lore keeper's), NEW NAME rolls another free one, BEGIN claims it first (taken: 'Someone has that name. Try another.'), retiring gives it back, heroes made before take theirs on load where free; no server (the solo build) and any name goes (Kyle). Note for the Deep chat: d1697a6 made client/world.ts import sumpdraw.ts, which loads sprites.ts, so tests importing world.ts (raise, rats, recapboard, runux, wading) fail in Node with 'document is not defined'. (Claude Opus 5.5)
- A hero whose name another hero already holds (found on load) is flagged (Profile.rename) and asked for a new one when picked on the title: a free name suggested, NEW NAME, KEEP THIS NAME claims it (Kyle). (Claude Opus 5.5)
- Walking: Rogues and Rangers all 1.1; Warriors, Mages and Clerics all 0.8, every weapon (Kyle). Pickup ids now always run past any lying in the room (sim/pickups.ts pid), so a host who took over can't reuse one; the handover test compares rooms with sorted keys and without pickup ids (labels). (Claude Opus 5.5)
- The pack's KNACKS opens a knacks-only screen (treeui.ts): a waiting pick's two side by side with OR and TAKE on each (a look on a job), then the TAKEN list, RESET; no trainer tabs from the pack (Kyle). The trainer keeps its tabbed screen. (Claude Opus 5.5)
- The shortbow's SPRINT is gone (Kyle: "dumb"): it jumps again, further back than the longbow (3.4 tiles, RANGER_LONG_JUMP). The crossbow winds 20% longer (draw 0.6 to 0.72). (Claude Opus 5.5)
- One hero of each class, five at most (was three of anything): the class pick shows a class you have already as YOURS and can't be picked; NEW HERO goes once you have all five; heroes already made are never touched (Kyle). (Claude Opus 5.5)
- Economy spec (docs/design/economy.md, Kyle approved): copper, silver, gold at 100 to 1; less income, mostly from the job's pay; prices set by time against measured income; fewer, bigger stat ranks; existing heroes kept, their purse at the same buying power. Waiting on the board for its own chat. (Claude Opus 5.5)
- The streak, slice 1 (shared/streak.ts, sim/streak.ts): hits, kills, blocks and dodges add while they come (within 3 s); anything that gets through to your health ends it; a quiet spell halves it. Steps at 10 (+8% damage), 25 (+5% pace, +20% stamina refill), 50 (+8% crit, +8% damage), through statsOf; power only, no pay (Kyle). Counted from score.ts's counts, settled once a room step, on a job only. (Claude Opus 5.5)
- The streak, slices 2 and 3: STREAK n under the hero card's bars from 3 up, coloured by step, a flare at each step, struck red for a moment when broken (streakhud.ts, streak.css); a ring at a step and a crack at a break, your own only. The job's best streak is a recap row (BEST STREAK) and a call (LONGEST STREAK), and goes on BEST IN WICKHOLD (LONGEST STREAK ON A JOB: each hero once at their best, top ten; api/_world.ts keeps a whole number under 10,000). (Claude Opus 5.5)
- Relics spec (docs/design/relics.md, Kyle approved): relics from church quests and great bosses' first kills only, one of each, no rolls; carry one, chosen in town, no swap on a job; the fanfare; existing heroes keep only the javelin (re-earn). Takes over holy-and-hungry section 4, built first. Waiting on the board. (Claude Opus 5.5)
- Relics spec: relic quests are rare, one at a time, offered only now and then (a level milestone or a long stretch of days); a reliquary at the church shows every relic you have and the ones still to win (dark), and is where you choose which to carry; the Keeping Room gets the same shelf for corrupt heroes (Kyle). (Claude Opus 5.5)

## 2026-11-16: the staff and the spear reworked (Kyle: "spear is pretty lame ... ditto mage staff")

- **Focus staff**: the wand's spells, much harder, rooted (Kyle: "you can't attack and move but all attacks
  are MUCH more impactful and powerful"). Tap: a heavy shot (22, bursts 0.9, knock 4, 0.76 s); hold: the
  wand's fireball, cold blast and sky strike, 1.35x across (shared/spellbook.ts STAFF_SIZE), 24 to 56. No
  castWalk, chargeSpeed 0. Taps do about 1.8x the wand's a second; in the clear bot it clears rooms about
  37% faster than the wand (the bot never pays for standing still). The old fire wall, nova and rings are
  unrouted (sim/firewall.ts, staffrings.ts kept for a ward later); firewall.test.ts gone.
- **Spear and shield**: the sword's guard (170, cost 1). Three thrusts at 2.3; the third PRECISE (goes past
  a shield board). Hold: thrown on its chain (sim/spearchain.ts, via sim/hook.ts): a goblin of weight 1 or
  less is reeled in and knocked down, anything heavier pulls you to it; range 6, 8 on the flash
  (shared/warrior.ts SPEAR_CHAIN). The lunge through three is gone.
- Follow-up: the hand is drawn empty while the spear is out (Hero.chainOut, both views), and the spear and
  shield now shows the sword's shield (it never had one drawn). No thrusts while the spear is out, shield
  only (Kyle: "risk reward").

Claude Opus 5.5

## 2026-11-16: the wand trimmed (Kyle: "too strong ... more timing based to hit a perfect")

- Its flash is 0.12 s (Weapon.flashWindow; other kits keep RELEASE.perfect 0.25). Let go on it, a hold costs
  half its magic (WAND.flashCost). Hold damage 10 to 18 (was 24), under the staff's 24 to 56.
- The storm stream tops out at 2.25x (was 2.5), and fully built you walk at 0.6 of your pace while it's on
  (STREAM.topWalk, in sim/walkspeed.ts so the client predicts it too).

Claude Opus 5.5

## 2026-11-16: the staff again (Kyle: "left click is just a quick swing that knocks back")

- Tap: a sweep again (12, range 2, arc 160, knock 9), the element on it as before (TAPS.staff back to
  0.65/1.05/1.05). Still rooted. Hold fire: the wand's fireball 1.35x. Hold storm: CHAIN_BOLT (sim/
  staffholds.ts), the aimed goblin then 4 jumps (7 on the flash) up to 4 tiles each, 1.6x the hold falling
  0.85 a jump, small ones stunned. Hold frost: ICE_DOME, r 2.6 (3.2) for 4 s (5.5) round where you cast:
  goblins at its edge or inside frozen and set outside, none come in, and no goblin blow from outside lands
  on anyone inside (combat.ts hitHero, shelteredFrom). Kept on Hero.dome; drawn in spellground.ts.

Claude Opus 5.5

## 2026-11-16: the blink trap; the shadow to the Rogue (Kyle)

- The Mage's trainer lesson at level 5 is TRAP ON THE BLINK (was IMAGE ON THE BLINK): a blink leaves a
  trap of the Mage's element (sim/blinktrap.ts, zone kind 'trap', BLINK_TRAP in shared/ladder.ts): r 0.6,
  springs on the first goblin, 30 and the element to all within 1.6 (fire burns, frost freezes, storm
  stuns small ones 1 s); 12 s, two at most, one per 4 s. LONG TRAP (was LONG IMAGE) adds 6 s.
- The image goes to the Rogue: SHADOW ON THE DASH, the same lesson; any Rogue dash leaves the decoy.

Claude Opus 5.5

## 2026-11-16: the Ranger's jump shoots, no snare (Kyle: "a quick shot WHILE it jumps back - not a trap")

- The lesson is SHOT ON THE JUMP (sim/ladderranger.ts jumpShot, JUMP_SHOT in shared/ladder.ts): 0.06 s into
  the jump an arrow at half draw, at the nearest goblin in reach, once per 2.5 s. The jump no longer lays a
  snare (room.ts; laySnare kept, unused). Ids kept, words changed: QUICK SHOT (r_snare, sooner), HARD SHOT
  (r_hold, +25%), TWIN SHOT (r_three, +1 arrow), ladder TWO SHOTS (twinsnare, +1 arrow), technique
  PIERCING JUMP (trapper, the jump shot pierces). JUMP SHOT (a tap mid-jump) is unchanged.
- feel/recapboard tests keep the shot out with snareReady 99 (they're about the dodge); the snare answer to
  the shield-bearer is gone (the net and the hound stay).

Claude Opus 5.5

## 2026-11-16: today's lines through the lore keeper and line editor; a look at the new pieces

- Renamed: the Ranger's lesson LEAP SHOT (fires by itself; the ladder's JUMP SHOT is the tap mid-jump), knack
  chain LEAP SHOT, EXTRA ARROW (was TWIN SHOT), rung TWO ARROWS, technique PIERCING SHOT. Lines shortened
  (drills.ts, perks.ts, ladder.ts, techniques.ts, kitlines.ts).
- Screenshots (phone, flat and 2.5D): the dome read as a pool of light on the floor, so it has arcs over the
  top now; the storm trap was faint, brighter now; the spear and shield shows its shield. No page errors.
- For the bible (lore keeper): the Mage's trap replaces the image (not beside it); the Ranger's leap shot
  replaces the snare on the jump; the staff's tap is a sweep and its storm hold chain lightning.
- Board: the new town layout in the normal look added to Waiting (Kyle likes the layout, not the street look).

Claude Opus 5.5

## 2026-11-16: the testers' fresh start (Kyle: "reset all characters and classes and the best of board and the status")

- Saves: client/save.ts FRESH = 2. A save read from this browser or from a recovery code (`fromStored`, in load()
  and recovery.ts) from before it keeps only ASHE the Mage (Kyle's level 9, for testing), with that save's town;
  with nobody kept, the town starts over too. store() stamps every save kept since. `fromJson` (the fill-ins,
  and the tests of them) is untouched. The one-hero v1 save is no longer carried over.
- Server: the world, Best in Wickhold, the counts and the Roll under `rl:e2:` (api/_world.ts), names under
  `relic:name2:` (api/_names.ts). The old keys are left in Redis, unread, so nothing is deleted. Every hero's
  name is claimed again as a save loads (main.ts), so Ashe has his back.
- Not reset: the trade ledger and owed runs (keyed by item and hero; the old heroes' simply go unused), saves
  under recovery codes on the server (reset as they're read). To do it again: raise FRESH and the two prefixes.

Claude Opus 5.5

## 2026-11-16: the new town's playtest bugs (Kyle: stuck at the Coopers, friends half-drawn, side doors)

- **Stuck coming out of a house:** game.ts `leave()` and `doorOf()` put you at the door spot + 0.5 down, right
  only for a door you push up into. Rescue Row's home:1, 3, 5 and 7 (the Coopers is home:1) face S in the new
  town, so you came out 0.37 tiles inside the house. Now `doorOut(b, 0.5)`, facing away from the door.
  tests/layout.test.ts: every door's way out is open ground (small edit in the Town layout chat's test file).
- **Friends half-drawn, floating:** other players in town (`others`) were drawn at the ground's height on the
  raised levels, the level's face over their legs. Lifted by `levelAt` in the flat view (scene.ts), cards3d.ts
  and chars3d.ts; hounds in the flat view too.
- **Where the door is:** client/doorsteps.ts, every door's step in both views: a warm patch and a double chevron
  pointing the way in, brighter and bobbing within 5 tiles. In 2.5D it's on the overlay, so a door hidden behind
  the next building shows its mark over that roof.
- **For the Town layout chat:** side-door buildings (the barracks `hall`, the counting house `bank`, the
  infirmary) still draw their door on the front between the pillars while the way in is the side; the forge's
  door sits behind the roof of the building in front. Worth a door drawn on the side face, and a wider gap.

Claude Opus 5.5

## 2026-11-16: firebolt and fireball (Kyle: "smaller and quicker for the wand, bigger and slower aoe for the staff")

- shared/spellbook.ts: FIREBOLT (the wand's fire hold) bursts 0.8 (1.2 on the flash) and flies 1.4x the hold's
  speed; FIREBALL (the staff's) bursts 2.4 (3.2) and flies 0.6x. STAFF_SIZE gone. The wand fills in 0.5 s (was
  0.6). Card: the wand's hold is "Heavy firebolt, small burst". Wand tests read its draw, not fixed times.

Claude Opus 5.5
- Follow-up (Kyle: "a lot smaller than the staff's"): a held spell's ball is drawn sized by its burst
  (`ballSize`, shared/spellbook.ts) in both views (spelldraw.ts, three/shots3d.ts): the staff's fireball full,
  the wand's firebolt 0.4 of it (0.5 on the flash).

## 2026-11-16: slow is slow; RECALL for BLINK THROUGH (Kyle: "the wizard is wayyyy too fast"; "shouldn't be any perks or skills around move speed")

- Pace: the slow three walk the same in their own armour now (the Mage's leathers didn't slow it, plate does a
  Warrior): Mage weapons 0.7, Cleric 0.74 (mail 0.95), Warrior 0.8 (plate 0.88): all about 3.1. tests/pace.test.ts.
- No knack for speed: QUICK FEET is LIGHT FEET (dodge 10% cheaper) for the Ranger and Rogue, SECOND WIND
  (stamina 15% faster) for the Warrior (he blocks, no dodge). Ids kept. SPEED on gear capped at 10% (was 25%).
  The bone bell's quickening stays (a relic). Keg and pouncer tests count armour now, at 65% of the fuse.
- RECALL (rung id `blinkthrough`, Kyle's pick): for 3 s after a blink, a dodge press snaps you back where it
  began, at once, for nothing, once (sim/laddermage.ts, RECALL in shared/ladder.ts). BLINK THROUGH is gone.

Claude Opus 5.5
- Correction (Kyle: "Rogues and rangers and clerics etc can get speed perks just not mages"): QUICK FEET back
  for the Warrior, Ranger and Rogue, SPEED gear back to 25%. A Mage alone is held: gear, the trainer's SPEED
  rank and the streak together at most 10% faster (MAGE_PACE in shared/mage.ts, sim/gearstats.ts statsOf).
- Gear (Kyle: "never have things that help magic recharge or ability also be on something that increases
  speed"): shared/mods.ts rollMods: SPEED never on a piece with SKILL RECHARGE, STAMINA RECOVERY (a Mage's
  magic), SPELL power or CHEAPER SPELLS (NOT_WITH_SPEED), for every class; the draw order kept, so pieces the
  rule doesn't touch roll as before; a piece that lost a pick shares its whole worth among what it got.
- Storm held swapped (Kyle: "staff charge to be lightning bolt and big damage, charged lightning wand can be
  chain lightning but less damage but more range than its little shock"): the staff calls the strike down
  (sim/skystrike.ts, its 24 to 56 hold), the wand throws CHAIN_BOLT: range 9 (the stream's 5), 3 jumps (5 on
  the flash), 0.9 of the hold falling 0.85 a jump. Cards and the storm, worldfx and spellbook tests follow.

## 2026-11-19: the wand's stream costs; no SPEED at the Mage's trainer (Kyle)

- The storm stream drains STREAM.drain (4) magic a second while it's up and holds magic regen (staminaAt kept
  at now, so the usual wait starts when it's down); run dry, it stops (sim/stream.ts stepStreams).
- The trainer offers a Mage no SPEED rank (shared/trainrows.ts), and a rank a Mage bought before does nothing
  (sim/gearstats.ts); the price isn't refunded.

Claude Opus 5.5

## 2026-11-19: hungry pieces get hungrier (spec only)

- docs/design/holy-and-hungry.md section 2b: hungry gear rolls far above the rest, but each piece's own bite
  grows with jobs worn, 5% to 50%, then it gains a second; its count stays in the piece. Not built.

Claude Opus 5.5
- Section 5b: holy pieces grow with clean jobs worn, from PRE-WAR's strength to a cap under a fresh hungry
  piece (above PRE-WAR and the uniques); corruption pauses it, never takes it back. Spec only.
- Section 5b, the crossroads (Kyle loved it): a holy piece at its cap ripens; on next return to town you must
  choose: give it up (big penance, a fresh holy piece, stay clean) or fall (it turns hungry at about 1.2x a
  fresh hungry piece, bites start, you're corrupt). Spec only.

## 2026-11-20: guards look the way they walk (Kyle: "STILL walking looking left but walking right")

- The side-on townsfolk (npcside.ts): headwear sat flat on the crown, so under it the back of the head was bare
  skin, more of it than the face, and read as the face. Headwear now comes down over the nape (a helm's neck
  guard, a hood) in its own colour: guards, the ranger and rogue hoods, the soldier's cap. Both views use it.
  Checked: Watchman Hob on his patrol, close up.

Claude Opus 5.5

## 2026-11-23: the Rogue pass, and the chain sickle in the rapier's place (Kyle, talking through the Rogue)

- VANISH: you move 1.3x while vanished, and the first blow out of it is an ambush (2.2x and the 1.2 s stun,
  HARD AMBUSH counts). Its smoke at your feet is `soft`: goblins in it are blind but never swing blind.
- KNIFE FAN, a shotgun: 7 knives, a 0.3 rad cone, 4.5 tiles; 10 within 1.5 tiles falling to 4 at the end
  (Bolt.fall). Point blank a big goblin takes several.
- SMOKE: a goblin in smoke now sees no one, even close: it stumbles (1.4 tiles/s, turning every 0.7 s), drops
  anything aimed, and a big one (weight 2 up) swings a blind cleave where it faces every 3 s. No damage bonus
  for attacking out of it (there never was; what Kyle saw was backstabs).
- KNIFEWORK stacks: one a backstab, up to 5, each past the first ticks 0.6 of a skewer's more.
- QUICK RETURN replaces SLIP AWAY (id 'slip' kept): a backstab kill takes 3 s off the skill's wait.
- Dash rung 2: SHADOW SMOKE replaces DASH THROUGH (id 'underlegs' kept): the dash's shadow (it gives one even
  without the lesson) bursts into smoke 1.8 tiles round for 3 s as it fades. Shake Off unchanged.
- SHARP RETURN replaces QUIET FEET (id 'g_quiet' kept): the first blow after Vanish or from smoke +20%,
  stacking with the ambush.
- The chain sickle (docs/design/chain-sickle.md) in the rapier's place, its id 'rapier' kept: cuts close (two
  or three a swing, 0.85x head on, 1.75x behind); held, the chain spins (3 to 6 every 0.3 s within 2.8 tiles,
  a 2 s bleed, walk 0.55, caught by a wall within 1.2); let go it flies on the hook (6 tiles, 8 on the flash);
  fully spun it snags a wall (you're pulled there), a big goblin (you're pulled behind it) or a small one
  (yanked). On the flash what it snags bleeds 3 s. Drawn: the spin in client/sicklespin.ts; the flying sickle
  as the hook's claw (one condition in relicsdraw.ts, the Art chat's file). The sickle in the hand is still
  the rapier's drawing (heldkits.ts, the Art chat's): asked on the board.
- Writing: the skill, technique, rung and knack lines through the lore keeper and line editor. The sickle's
  card labels reuse approved words.
- tests/perfparity.sim.golden.json recorded again: the rules changed on purpose.

Claude Opus 5.5

## 2026-11-23: the chain sickle's look (Kyle: "change all of it, like a rope dart chain thing")

- Drawn in my own client/sickledraw.ts: a short dark haft, a hooked steel blade off its head (bright back, dark
  inner edge, an unlit glint), a chain from the butt hanging in a loop to a little weight at rest, trailing behind
  a cut; spinning or thrown, only the chain runs out of the fist. In flight, the hook's line ends in the sickle.
- The spin (client/sicklespin.ts): the chain out to the blade, a fading arc behind it, a faint ring on the floor.
- One-line hooks in the Art chat's files, with Kyle's say-so: heldkits.ts (draw call, a spinning charge pose, the
  charge glow 8 long), relicsdraw.ts (the sickle head in flight), cloaklife.ts (a coil of chain at the hip for the
  scabbard), itemicons.ts (the icon), weaponmarks.ts (marks along the blade), three/kits3d.ts (the box figure).
  Sound: its hits slash, not pierce (weaponsfx.ts); each spin cut a swing, the chain caught a wall-hit
  (soundscape.ts); sparks for both (fxladder.ts). The board's ask to the Art chat is withdrawn.
- Checked on the phone in 2.5D: at rest and spinning.

Claude Opus 5.5

## 2026-11-23: the chain sickle tuned down (Kyle: "way too good... better in a one v one than daggers from behind")

- Taps 8, 8, 12 to 6, 6, 9, a little slower; head on 0.85x to 0.75x. Per second on one goblin:
  head on about 12 (daggers about 19), behind about 29 (daggers about 78). (Behind stays 1.75x: every Rogue kit's
  floor, tests/rogue-back.test.ts.)
- Spin every 0.3 s to 0.5 s, 3 to 6 down to 2 to 4, the bleed only once the spin is full, full at 1.5 s (was 1.1);
  walk 0.5 while spinning. Drawn turning slower too. Throw 10/24 to 8/18.
- tests/sickle.test.ts guards it under the daggers from behind and head on.

Claude Opus 5.5

- Then (Kyle: "dagger straight on was pretty weak, it can be equivalent... closer to 10 per rotate... about the same
  kill speed on the AoE, a lot worse single target"): taps 7, 7, 10 at 1x head on (about 19 a second, the daggers'
  head on), behind about 33; the full spin's cut 7, so a turn is about 10 with the bleed. Four goblins in the spin
  die about as fast as one behind the daggers. The guard test says so. Claude Opus 5.5

## 2026-11-23: the Ranger talk, first changes (Kyle)

- Every class skill waits 1.5x as long (shared/magic.ts SKILL_WAIT, on the 15 trainer skills only; found relics and
  the class's own button keep theirs): "pretty big hits", and so the recharge drill, knacks and QUICK RETURN matter.
  Vanish 27 s, Knife Fan 18, Smoke 24, Net 30, Volley 27, Shield Charge 15, and so on.
- The bows reordered: shortbow least (draw 0.4 to 0.5, 22 to 13, recover 0.22 to 0.28: about 15 a second), crossbow a
  lot more (60 to 66 a bolt: about 30), longbow a little more again (55 to 75 full: about 34). tests/bows.test.ts.
- Sic (Send the Hound) to go; its replacement still to pick.
- A paper table of every weapon's damage a second (scratch script, not kept) showed the Warrior's and Cleric's taps
  (29 to 34 a second, over an arc) well above the Rogue's head on (19, one goblin) and the Mage's wand (15): for the
  class-by-class talk.

Claude Opus 5.5
- Then (Kyle): the greatsword slower and heavier a hit (32 and 44 a sweep, was 26 and 36, longer wind-ups and
  recoveries: about the same a second, about 32), its overhead 45 to 90; its block kept but REALLY dear (guardCost
  1.3 to 3). Sword 12, 12, 22 to 11, 11, 19 and spear 11, 11, 20 to 10, 10, 18: about 30 a second each, still the most.
- HEARTSEEKER in Send the Hound's place (id 'sic' kept; sim/heartseeker.ts, sim/sic.ts gone): aim 0.8 s standing
  still, then one arrow of 120 out to 14 tiles through a shield; 20 s base (30 with SKILL_WAIT).
- Jump Shot folded into the LEAP SHOT lesson (the lesson gives the mid-jump tap shot). The jump rungs now: HARD
  LANDING (5), TWO ARROWS (10), FULL DRAW (15, the leap shot fully drawn, in Jump Shot's old id). Full Draw is my
  stand-in for the freed slot; Kyle may swap it.
- Writing through the lore keeper and line editor. The story bible (docs/lore/story-bible.md) still lists Send the Hound and the snare on the jump for Maeve: flagged to Kyle, not mine to edit. Claude Opus 5.5

## 2026-11-23: pictures and effects for the reworks (Kyle: "make sure we have animations and graphics for all of it")

- HEARTSEEKER: its own icon (a heavy arrow through a red heart; the hound picture kept for the hound knacks as
  'hound'); the bow drawn through the aim (one line in held.ts, the Art chat's); a gold sighting line out to the
  arrow's reach, white when ready (client/skillmarks.ts, both views); a snap and flash on the loose, and its sound.
- Goblins lost in a smoke bomb's smoke wear a turning swirl overhead (skillmarks.ts); not in a vanish's.
- QUICK RETURN: says so in gold with a ring, a chime (it said GONE, Slip Away's).
- Upgrade tiles: Quick Return an hourglass, Shadow Smoke the smoke pot, Sharp Return the vanish picture.
- Checked on the phone in 2.5D. Claude Opus 5.5
- Then (Kyle, the "get up to speed" felt odd): not yet full, the spin's first cut that lands stops it (one cut, then
  start again), so you spin up at a distance and walk in. The whirl now turns round the chain hand (weapon side, arm
  height), not the body's middle; the floor ring of its reach stays on the Rogue. Claude Opus 5.5
- An early spin stopped says TOO SLOW over the Rogue, with a clank and a drop of links ('chainstop'). Claude Opus 5.5
- The sickle's point now leads: in the spin it hooks forward round the turn, and on a cut it points the way the swing goes (the swings alternate with the combo). Claude Opus 5.5
- The spin no longer shoves (no stagger); the throw goes out only fully spun (short of it, TOO SLOW and nothing, in sim/hero.ts's release); the spin-up time is the weapon's draw, so QUICK DRAW and draw gear speed it. Claude Opus 5.5
- The spin's start shows one blade: no trail till it's moving, and no second chain drawn from the fist; it winds up smoothly from slow (1.5 a second) to fast (9), summed over the spin so it never jumps (client/sicklespin.ts spinAngle, also the hand's pose). Claude Opus 5.5

## 2026-11-23: bosses scarier (Kyle: "bosses, even mission bosses, much scarier: faster, more health, bigger, more destructive, destroying trees")

- shared/fury.ts FURY, sim/fury.ts. A named boss (a hunt's, a story's, a camp's: a butcher with a name, not a boss of
  the kit) in its fury: 1.6x health, hits 1.25x, wind-ups 0.85x and rests 0.8x (through Enemy.edge, as the Deep's
  edge goes), walks 1.3x, 1.25x as broad, drawn 1.3x as big (client/foes.ts, one branch). Its landed blows and its
  charge smash props under them (80 a blow) and fell any fellable tree they reach (sim/felling.ts fell, as a
  Warrior's heavy does: the trunk goes over, lands on whatever's under, lies there, burns).
- A boss of the kit (the Doorkeepers, Hempen, the Haulier, the Listener, the Leechman) 1.4x health (sim/room.ts
  fromFoe). Their own moves untouched: those live in their files.
- (Named "fury" because shared/tuning.ts already has DREAD, the corruption dread: I first wrote sim/dread.ts over it
  and put it back.)
- tests/fury.test.ts; parity recorded again. Checked the size on the phone in 2.5D. Claude Opus 5.5
- Then (Kyle: the sickle "still too OP... slash damage high, backstabs great; it should be a pseudo-AoE and a
  displacement weapon"): taps 5, 5, 7 (about 13 a second head on), backstab 1.2x (about 16 from behind; the one Rogue
  kit under the old 1.75 floor, tests/rogue-back.test.ts says so). The spin and the pull unchanged: those are its job.
- (Hempen was briefly in a fury: he is made as a named butcher. Fixed the same night: the noosed one gets the kit bosses' 1.4x, as he is one; a solo staff Mage at danger 4 could no longer clear him.) Earlier note: tests/hempen.test.ts updated. Claude Opus 5.5

## 2026-11-23: a chain throw landed twice (Kyle: "my charged sickle blade does like 100 at range", on touched gear)

- Not the touched piece: a full chain throw (the sickle's and the spear's) hit once through its hook AND again as a
  melee blow down its whole reach (the heavy swing's range, 6), so a full throw did 36, not 18, and perfects, crits
  and traits doubled with it. sim/hero.ts now skips the melee pass for a swing with `chain`. tests/sickle.test.ts
  guards it. Measured: a low-level touched sickle's damage line is the same +9% as forged; its pull is three
  modifiers, a trait and a cost. Touched pieces don't sour on their own today; they grow the Want a job at a time,
  and become VOWED in the Holy and hungry chat's slice 6. Claude Opus 5.5
- The spin's reach grows as it builds: 1.1 tiles as it starts, out to 2.8 at full (SICKLE_SPIN.r0, sim/sickle.ts spinReach), what it cuts and what's drawn alike. Claude Opus 5.5

## 2026-11-23: slice 8's bible lines (the Holy and hungry chat's ask), and two quests passed to it

- docs/lore/story-bible.md: TOUCHED and TURNING are SIEGE and MARSHAL on screen, clean steel with one small cost, no
  Want; "hungry gear" means the red alone; Tobin buys siege and marshal; Nettle a third under him; the vestry keeps
  to maces, flails and robes. Through the lore keeper. This is General's yes to slice 8 (Gear and Economy still to say).
- Kyle, 2026-11-23: the first hungry piece home brings two quests, the church (Odric: the Want and giving it up) and
  the under church (Dorcas: growing the Want), and the Want bar from then on. Handed to the Holy and hungry chat as a
  paste (the board). Claude Opus 5.5

## 2026-11-23: bosses bigger again, and big ones and shield goblins grow at high levels (Kyle)

- A named boss in its fury drawn 1.7x (was 1.3) and 1.45x as broad (was 1.25): "room for bosses to be EVEN BIGGER".
- shared/fury.ts HIGH_GROWTH, sim/fury.ts growOn (at spawn, sim/room.ts fromFoe after levelOn): from level 5, each
  level more a BIG ONE or a shield goblin is 5% bigger (body and drawing, Enemy.scale) up to 1.3x (the old boss size)
  and 4% quicker (Enemy.stride, sim/enemies.ts) up to 1.25x. Drawn through client/pacedraw.ts and strawman.ts (one
  line each, the Art chat's). tests/fury.test.ts. Checked the boss's size on the phone (the yard draws straw men, so
  the grown goblins weren't seen there). Claude Opus 5.5

## 2026-11-23: boss builds up to 3x; shield goblins; more on the field with level and party (Kyle)

- Builds (shared/fury.ts BUILDS, BUILD_OF, buildOf): brute (1.8x drawn, quick), hulk (3x, slow, hardest hitting),
  fat (2.4x, wide, the most health), quick (1.25x, 1.75x pace, high health, short wind-ups). Each board boss has its
  own (MAWL fat, SKARN quick, OLD KNUCKLES and GUTCHAIN hulk, OLD SPOON brute, MOTHER RUST fat); any other name by
  a hash. Drawn through Enemy.scale (client/pacedraw.ts, as the BIG ONE); blows reach as far as its size
  (Enemy.reach, half its growth, sim/enemies.ts begin). The 2.5D figure cell 96x96 to 128x144, feet at 112
  (client/three/figs3d.ts, the Graphics chat's: one line) so a 3x boss isn't cut off. Seen on the phone in a hunt.
- Shield goblins: the board covers the whole front (cone 0.34 to 0); they grow at high levels but don't speed up;
  commoner (encounters.ts 'wall' 2 to 3, 'hexer' 1 to 1.5, backline.ts picks 2 to 3). Layout pins re-pinned (with
  the old weights the hashes are unchanged).
- More on the field: a party's budget 1, 1.3, 1.6, 1.9 (was up to 1.45) and on-screen threat 10, 13, 16, 19 (was
  up to 16), meaty 1, 2, 3, 3; and by level (shared/threat.ts LEVEL_CROWD): from level 3 each level adds 8% more small
  ones a pack (up to 60%) and 1 more on-screen threat (up to 6). Claude Opus 5.5

## 2026-11-24: the first meeting with your trainer, two beats and a quest

Kyle: "When you get a quest to talk to the trainer when you first get into town they should say stuff then give you
another quest that's on the job board and say you need to do work and build up reputation."
- The first meeting is two beats now (client/firstmeet.ts, mine): what they'll teach you in time (each line trimmed),
  GO ON, then nobody here knows you yet, work the board in the square, there's a job up for you (`ERRANDW.firstWork`).
  Under it, gold, "NEW QUEST: Do your first job off the board" (q1, which talkedTo already took), the old level 3
  note, and a NEW QUEST toast. The town knowing your name is the idea; nobody says "reputation".
- Small edits in the Town quests chat's files (idle): `client/errandwords.ts` (firstVisit trimmed, firstWork,
  fresh) and one line in `client/townui.ts` (the first meeting calls firstMeeting). tests/firstmeet.test.ts.
- Lines through the lore keeper and the line editor. Left out: the line editor's biting lodge dog (new lore). Claude Opus 5.5

## 2026-11-24: the runner goes round the millpond

Kyle: "The orphan from the Drowned Rat runs over the pond." The runner's way (client/runnerpath.ts, Town quests'
file, a small edit) only went round buildings; deep water now counts too, so Tam goes round the millpond. Only the
Rogue's runner crossed it. tests/runnerpond.test.ts checks every class's way from its hall to the hero. Claude Opus 5.5

## 2026-11-24: the longbow's draw, eased and tiring

Kyle: "Longbow even not fully pulled back is doing like 60 to 75 at level 1... It should pull back to a maximum
damage then start decreasing after a few seconds held." The draw went straight from 24 to 75, so 1.2 s of 1.7 already
hit 60. Now (shared/weapons.ts `ease`, `tire`; sim/hero.ts `tiredBy`): a part draw's share is squared (half a draw
37, nine tenths 65, the flash 75); held past the flash it stays full for 2 s, then shakes (client/held.ts, Art's,
three lines) and falls over 2 s to 60% (54). 75 kept: by the second it's already the slowest of the hard hitters
(greatsword 90 in 0.9 s, staff 56 with a burst in 0.9 s, mace 70 with a stun in 1.2 s), paid for by range 15 and
pierce, and a flash release is a sure crit (112). tests/bows.test.ts; tests/rangerkit.test.ts bound moved. Claude Opus 5.5

## 2026-11-24: more ironhides

Kyle, after the longbow talk: "Should be more shielded enemies where you have to break the armor." The ironhide is that
goblin (shared/raiders.ts IRONHIDE: a fifth of any blow till a charged hit, a perfect or a crit knocks its plates
askew for 3 s). It led about 1 room in 19; now about 1 in 9 (shared/encounters.ts: iron 1.5 to 3.5, ironback 1 to
2). Layout pins and the parity golden re-recorded for it. Claude Opus 5.5
- Fix the same day: the full run found a room half a point over its budget (a Quick elite brute, then an ironhide).
  Each band kept back a small one only for itself and those to come, not those before it, which fill() pays for last
  (shared/encounter.ts): now every band's. Pins re-pinned again. (I pushed the first commit with those two tests
  red; this one mends it.)

## 2026-11-24: armor that breaks, slice 1 (the rules)

Kyle: armor that "can break, or crits just go through... I like bleed going through too", then picks: plates off for
good; through: crits, bleed, poison, lightning, "crossbow punches through plate too", "holy ignores it". Spec:
docs/design/armor.md. Slice 1: shared/plate.ts (half its health in plate; a fifth of an ordinary blow to health, the
whole blow off the plate; a heavy blow lands in full and strips double; lightning lands in full and strips double; a
rod, column or cart strips 40%; at none, off for good). sim/ironhide.ts rewritten (crackWatch gone); sim/damage.ts and
sim/combat.ts pass crits, THROUGH_SRC (bleed, poison, bolt, smite) and storm. Tests: ironhide, elites (Plated),
haulier and worldfx moved to plate stripped; parity re-recorded. Board note to Deep, Art and Graphics. Claude Opus 5.5
- Slice 2, who wears it (shared/plate.ts PLATE_WEAR, plateByLevel; sim/run.ts, sim/room.ts fromFoe,
  shared/eliteroll.ts, sim/ironhide.ts): from level 3 some brutes and butchers plated (15%, +5% a level, at most 50%),
  each a small one fewer in its pack; Plated leads 40% of rolled elites; plated goblins 1.25x health; fury bosses wear
  30% of their health in plate. tests/plate.test.ts; layout 3 pin and parity re-recorded. Only job rooms (run.ts)
  plate by level; ambushes and instances don't yet. Claude Opus 5.5
- Slice 3, drawn (no art chat took it): `plateShare` (sim/ironhide.ts, reads and never fills); a grey plate ring
  outside the red in client/foes.ts (Art's, three lines), a grey bar over the red in client/three/overlay3d.ts
  (Graphics', eight lines). Off for good keeps ARMOR BROKEN. Not screenshot-checked: a two-colour ring. Claude Opus 5.5
- Plate by level in the open land and the territories too (sim/expedroom.ts, sim/landroom.ts, one line each).
  Ambushes have no brutes; instances are hand-tuned and tougher already, left as they are. Claude Opus 5.5

## 2026-11-24: bosses 30% smaller, but the hulk

Kyle: "We made them a ton bigger, let's make them like thirty percent smaller unless the gimmick of one is that he's
huge." shared/fury.ts BUILDS: brute 1.8 to 1.26, fat 2.4 to 1.68, quick 1.25 to 0.88 (size and body together; reach
follows); the hulk (Old Knuckles, Gutchain) kept at 3. Health, harm and pace unchanged. Parity re-recorded. Claude Opus 5.5

## 2026-11-25: town haste, and no empty stall

Kyle: "Let's give everyone a 20 percent movement speed buff in town and an icon that just says town buff haste.
Walking in town shouldn't be a chore. Also remove the empty vendor stall."
- shared/town.ts TOWN_HASTE = 1.2 on the town map (`GameMap.haste`, shared/arena.ts mapHaste), multiplied into
  sim/walkspeed.ts, so the room and your own screen agree. A TOWN HASTE word in the HUD's buff row in town
  (client/index.html, main.ts, hud.css), its tooltip "Town buff: haste. You walk 20% faster in town."
- The trader's stall is only put up once the market's open (shared/town.ts); before that, no EMPTY stall. The
  MARKET ROW spot there stays. Claude Opus 5.5

## 2026-11-25: the church fills relics at the altar; no "checked twice"

Kyle (after a wider dialogue pass, which he didn't want and which was dropped unpushed: "nvm, I liked it before"):
the church "referring to something about being around the back and being less holy and pious", and the trainer on the
training errand "saying they checked it twice to make sure the relic lights don't go down during training".
- Isolde fills a relic at the altar, kneeling and praying over it (relicwords.ts churchIntro, recharged;
  errandwords.ts Wat, Oswin, Maeve's note, freeDone). Never "blesses" (the lore keeper: that's Sanctuary's word).
  story-bible.md's relic line updated.
- The five first-gift lines just send you to the yard with the weapon and the javelin; none says it won't dim there.
- Lore keeper and line editor; Whisper's line kept as Kyle had it but the dim clause. Claude Opus 5.5

## 2026-11-25: lag on a mission: the 2.5D figure atlas back to its size

Kyle: "the game felt sort of laggy on a mission." The sim isn't slower (scripts/perf/simprof.ts: 0.34 ms a tick in a
job room, 1.7 in a swarm, level 1 or 6, the same as before 11-23). But on 11-23 I'd grown every 2.5D figure cell from
96x96 to 128x144 for the 3x bosses (client/three/figs3d.ts), and the whole atlas goes up to the GPU every frame
anything moves: twice the pixels for every goblin and hero. Now cells are 96x96 again, and only a figure drawn bigger
than normal (`e.scale` > 1.02: a fury boss, a grown goblin; cards3d.ts `wide`) goes in a second atlas of 128x144 cells,
four across, sent up only on frames one's drawn. scripts/perf/browser.cjs (software GPU, so only the comparison
counts): the 2.5D fight 209 to 181 ms a frame. Graphics' files, small logged edits. Claude Opus 5.5

## 2026-11-25: the hound runs up and down the screen

Kyle: "dog doesn't have an up and down run." It only had a side view, flipped. client/houndfacing.ts (new): seen from
the front coming at you (chest, front legs swinging, hind legs darker between, the breed's face: eyes, muzzle, nose,
its ears, a beard, a ruff, a blaze) and from behind going away (rump, hind legs parted by shadow, the tail carried the
breed's way and wagging, the back of the head with its ears), in walk, trot and run, the same four frames and bob.
hound.ts picks it when a moving hound faces more up or down than across (|fy| > 1.2 |fx|); from behind it skips the
face marks. Poses on the move carry `gait` and `frame` (houndbody.ts); houndart.ts takes `fy` for the look sheet.
tests/houndfacing.test.ts. Looked at as a sheet, every breed and frame. Claude Opus 5.5
- (Also: the dev server throws "Cannot access 'OY' before initialization" from client/hangs.ts importing world.ts,
  a cycle; the built game is fine. Not mine to change; noted for whoever owns hangs.ts.)

## 2026-11-25: goblins in profile (slice 1: the small ones)

Kyle: "lets do number 2 for all gobbos" (goblins had only front and back, so going across they walked sideways on).
client/gobsideparts.ts (pixels and the turn) and gobside.ts (sprites): the small goblin side on, east and mirrored,
in the same 17 by 20 canvas and SCRAPPER_CUT, far leg left and darker, near leg right, so the side stride (steps 21
to 24) walks it; the head forward with a long nose, the ear swept back, one eye, teeth and a fang; the near arm
reaching forward to where the kits are held. The pale hunters too, ears up. foes.ts scrapper(): side on when |fx|
leads |fy| by 0.12 (back at -0.12, sideview.ts's margins), BIG ONEs and Rakehead's four grown to match. Every small
goblin kind shares it (lunger, shield, archer, hexer, drummer, netter, thief, blind...): looked at in a job, both
ways. sprites.ts exports GOB, PALE, GobCols (one-word edits, Art's file). tests/gobside.test.ts. Next: butchers.
Claude Opus 5.5
- Slice 2, the butchers (client/butcherside.ts): side on in the same 27 by 33 canvas and BUTCHER_CUT, every build
  (heavy, hunched, lean), tone, trophy (skull at the hip, ears or teeth at the throat, the helm), the Stoker's soot
  and the Hempen Man's hood and rope; the near arm forward to the cleaver's hand, the far leg behind. foes.ts butcher()
  takes it with the same turn and the side stride. butcherparts.ts exports its colours (Art's file, one-word edits).
  The ironhide wears its plates over the small body, so it's side on already; the keeping room's goblin walks in
  profile too (keepgob.ts, one line). The Deep's upright goblins and the Night Watch's are their own views, left.
  Looked at in a job, named and plain, both ways. Claude Opus 5.5

## 2026-11-25: stuck on the Staithe's jetty

Kyle: "did a mission with a log I had to push, liked the story, but I got stuck on the island or something." The
Staithe's log, shoved (sim/staithebits.ts shoveLog), put every hero on it back on the bank but the one who shoved:
GRAB from a step out on the log (the reach is 1.3 tiles) sank it under you, and the push out of the water could land you
on the jetty, deep water all round. Now every hero on the log or the jetty, the shover too, lands on the bank just off
its end. tests/staithe.test.ts (fails on the old rule). A small logged edit in the Staithe's file. Claude Opus 5.5
- Then Kyle: "I'd like the log with a quest marker." A gold quest mark on the log while it's still to be dealt with: over
  its carriers as they lay it, then at its bank end once it's across (where you GRAB to shove), gone once it's in the
  river or never laid. sim/expedgoal.ts logTargets, called from sim/targets.ts on a job's way and from expedTargets on
  the open land; TargetKind 'log' (client/questmarks.ts LIFT 16). tests/staithe.test.ts. Claude Opus 5.5

## 2026-11-25: town names drawn twice in 2.5D

Kyle: "in town things are labelled twice." The tile redraw stands stalls and the two boards up as the flat view's own
pictures (three/houses3d.ts, propcards.ts blockCut), and the flat picture paints the label on (blocks.ts). tags3d.ts
wrote the same word over them again: JOBS, WORKS, PAWN and the other stalls twice. Now tags3d skips a block drawn as
one of those cards (REDRAW on, isCardBlock, standing and unburnt); burnt or old-look ones keep the tag. Looked at in
town on a phone: once each. Graphics' file, a small logged edit. Claude Opus 5.5

## 2026-11-26: one mark at a way out

Kyle: "between pages on a map when you can go to the next page there's 2 different arrow types, one on the ground and
one pointing away from it (looks backwards); I think we just need one." In 2.5D an open way out had the lit mat with its
arrow out (exitmat3d.ts, the same as the flat view's) and, in the gap behind it, three glowing chevrons from before the
mat (three/shots3d.ts makeExit, 11-03), angled back into the room. The chevrons are gone; shut, the stakes stay. Looked
at on the north fields' far end on a phone. Graphics' file, a small logged edit. Claude Opus 5.5

## 2026-11-26: the four-phone lag, the job handed to the slowest phone

Kyle: "a mission with two androids and another iphone, SUPER laggy". The relay's logs: the leader hosted at
setting out, then 15 s in its page went quiet or out of sight and handed the job on to the friend first in line,
which was first **by id**: the phone with a 68 to 89 ms trip (the others 12 to 22, and the trip as a page times it
grows when its frames are slow, so it was likely also the busiest phone). It ran the four-hero room for the rest.
Now the friends say their link to the host in the job (`{ q }`, at hostpick.ts `sayAgain`'s pace), the host ranks
its line by it (shared/hostpick.ts `rankLine`, unheard friends last, ties by id) and sends the line with its saves
and its goodbye, and a friend waiting on a quiet host takes its turn from that line. Small edits in client/coop.ts
(the Performance sweep's, the handover part only). Also: /api/names failed on every call on the server
(`Cannot find module .../namepool`): shared/names.ts now imports `./namepool.js`. Claude Opus 5.5.

## 2026-11-27: a far friend "lagging and rebounding like crazy"; the Ranger in the dark; WIDE by default

Kyle hosted (20 to 35 ms to the relay) an east-coast friend on a phone (about 125 ms, and jumpy). Two faults on
the friend's page, both from patches coming late and bunched:
- **The stutter:** the jitter buffer (client/playout.ts) waited at most 0.1 s; his late patches kept passing it and
  were drawn on arrival after a stand-still. MAX_DELAY is 0.25 now; a steady link still waits next to nothing.
- **The rebounding:** his own hero's catch-up edge (client/ownhero.ts) came from when patches were applied, so a late
  one moved it and the hero ran on and was pulled back. The edge is kept to the leader's clock now (`ackOff`: my
  newest used input less the leader's time on that patch). tests/ownjitter.test.ts walks him under 0.2 s of jitter:
  pulled back once on the old code, never on the new.
- scripts/online-server.ts takes `JITTER_MS` for the online scripts. LAGCOMP.cap kept at 0.35.

A friend: "too dark for the Ranger, can't see what they're shooting". A drawn bow or crossbow throws a pale light
out along the aim, further as the draw fills (client/rangersight.ts, both views), and a Ranger's lantern on a dark
map reaches half as far again. Kyle: WIDE camera the default (client/camwide.ts); a page that chose CLOSE keeps it.
Claude Opus 5.5.

## 2026-11-27: dark maps a little lighter

Kyle: "maps are a little dark, maybe we increase light on dark maps by a bit: dusk and night and caves". Every map
at dusk, at night, underground or indoors has its ambient lifted by a fifth (then, Kyle: "brighter again", by 45%; then "a tad lighter", by 60%) before either view lights it
(client/darklift.ts `liftedAmbient`, read by scene.ts and three/lights3d.ts); the moonlit floor under the tile redraw
still applies over it. Daylight and dawn unchanged. Claude Opus 5.5.

## 2026-11-27: lost in the wood

Kyle: since the trees came in "things are crowded and people got lost, especially when following the guard to the
town". A gold quest mark (and the edge point when out of sight) now sits over whoever you follow in the wood: Hew on
the way to each lesson and the hut, Orla once she leads you west, the road out when there's no one (sim/woodmarks.ts,
one line in main.ts; the straight-line pointer through the trees is off while Orla leads). Orla stops and turns to
you when you fall six tiles behind, and goes on when you're near (sim/woodguard.ts, shared/orla.ts `wait`). Claude Opus 5.5.

## 2026-11-27: connection reports in the logs

Kyle, after the east-coast lag: "do 2 and 3". Item 2: every page in a job sends the relay a line a minute
(client/netreport.ts over RelaySocket.report; api/_relay.ts logs `ev: 'net'`, numbers only, never relayed). A friend's:
`rt` (its trip to the relay), `trip` (its input to the leader and back), `n` patches, `gaps` over 150 ms, `stalls` over
300 ms, `worst` gap, `wait` (the jitter buffer's longest), `snaps` (its hero snapped back), `fr` (frame time). A
leader's: `rt`, `fr`, `friends`. Small edits in client/coop.ts, relay.ts, ownhero.ts (a counter). Claude Opus 5.5.

Item 3, the same day: a friend's relic or skill shows at once on their own screen. A press the room would let go
by its last word (ready, taught, not dark, not held back by a hungry piece; not GRASP or a sign) starts the throw's
windup here, stood still and turned to the aim; a thrown relic's word (`throw`, `hookfire`) is shown at its windup
and not again when the leader's comes; refused, it's taken back as a dodge is (client/ownhero.ts `startThrow`;
tests/ownthrow.test.ts). The skills' own effects (zones, bolts) still come from the leader's room. Claude Opus 5.5.

## 2026-11-27: a counter hits harder

Kyle: after a block, an attack in the counter window "should do a decent chunk more damage, almost like a charged
hit". GUARD.counterMult 1.5 to 2 (shared/tuning.ts; 2.25 stalled the Hempen bot at day 4, tests/hempen.test.ts); the window stays 1.6 s. Claude Opus 5.5.

## 2026-11-27: plate doesn't slow a Warrior or Cleric

Kyle: "plate etc doesn't slow down warrior and cleric, only the other two, as a debuff basically". shared/gear.ts
`ARMOR_BORN` (Warrior, Healer): their walk ignores the armour's weight (`gearStats` takes the wearer's class;
sim/gearstats.ts and client/card.ts pass it). Ranger, Rogue and Mage still pay it. The frame's dodge length and cost
stay for everyone. Claude Opus 5.5.

## 2026-11-27: foe patterns, slice 1 (docs/design/foe-patterns.md)

Kyle: "more interesting attack patterns ... a bit harder", and the slam's hop "just looks dumb". Picked everything
offered but the guard-breaker. Slice 1:
- The slam (client/foepose.ts): planted, up tall with the cleaver overhead, leaning back and shaking, then a step
  in and the smash. No lift. Rules and telegraph unchanged.
- Strings of blows (sim/foechain.ts, shared/foepatterns.ts CHAINS): a plain scrapper's stab 30% of the time runs on
  into a stab and a longer lunge; a heavy's swing 35% into another; a butcher's cleave 30% into the slam. Each its
  own telegraph, the blows between on a short recovery, the last winding up 1.35x. Not the wood's drilled goblins,
  bosses of the kit or a fury. Broken by a stun or a net.
- The held swing: a heavy's or butcher's cleave 40% of the time fills its red early and holds full 0.2 to 0.6 s
  (`EnemyAttack.hold`; both views' telegraph fill reads it).
Small edits in sim/enemies.ts (three calls), sim/types.ts (`hold`, `strung`), client/foes.ts and three/teleg3d.ts
(the fill). Claude Opus 5.5.

Slice 2, flanking (sim/flank.ts, shared/foepatterns.ts FLANK_PACK): round one hero, plain scrappers and looters within
5 tiles share the work. The one nearest the hero's front keeps them busy (and keeps that a while: `Enemy.busy`);
the rest walk round along an arc, a little wider than their reach, to the hero's back and then sides, and strike
from there. One already in reach and off the hero's front strikes from where it stands. One call in sim/enemies.ts.
tests/warrior.test.ts's shockwave test now drills its two goblins so they stand. Claude Opus 5.5.

Slice 3 (sim/foethrow.ts, shared/foepatterns.ts): a plain scrapper out of reach throws a stone (a short red line, 5
damage) or, rarely, a fire pot that lands where you stand as a small slick on a 1.3 s fuse and goes up by itself
(sim/oil.ts `fuse`); a heavy drags its cleaver at you along a 6-tile line 10 degrees wide (crushing); a heavy or
butcher in reach whirls 18% of the time: a ring round it, three hits, turning as it goes, then 1.6 s dizzy; when an
archer shoots, half the time every ready archer within 7 tiles looses at the same hero with it. Hooks in sim/enemies.ts
(three lines). The fight tests' butcher fixture now waits for a plain blow; the winch test keeps the road's goblins off
it; the parity golden re-recorded (outcomes change by design). Claude Opus 5.5.

Tuned after the full suite: only a goblin within a second of its next blow goes round, only round a hero standing to
fight (one running is chase.ts's), and the pack is 3.5 tiles; no stone or pot at a hero running away; a burning slick
spares a hero with `safeT`, as every blow does. Fixtures in recapboard, magic, practice and the rest wait for a plain
blow or hold their goblins' blows off. Claude Opus 5.5.

## 2026-11-27: after Old Knuckles ("still kinda dark, counter didn't do a lot, they still just jumped")

- Dark: under the tile redraw an open-sky night's ambient is floored at MOONLIT, and the lift came before the floor,
  so most nights came out no lighter. The lift now goes on top (three/lights3d.ts; darklift.ts takes the base).
- The counter: a fury boss wears plate, and a counter met it as a tap does (a fifth). A counter now lands in full on
  plate and strips it double, as a charged blow does (sim/combat.ts). The multiplier stays 2: at 2.5 and up the
  Hempen bot stalls on what's left of the pack (tests/hempen.test.ts).
- The slam: the lean back was drawn up the screen, and at a hulk's three times it read as a jump. Back along the
  ground only now, the stretch less than half (client/foepose.ts).
- Stones and pots: one goblin throws at most every 7 s, from 4 tiles out, so a scrapper still comes in.
Claude Opus 5.5.

## 2026-11-27: the new attacks in motion

Kyle: "Are new attacks etc animated? I want it smooth and dynamic." They weren't, past the old poses. Now
(client/foemoves.ts, drawn into fx.ts so both views show it; poses in client/foepose.ts `newMove`, the butcher's arm
in client/foes.ts): a stone streaks from the hand as the throw lands; a pot arcs over to where you stood, its fuse
sparking, then fizzes on its slick faster till it goes up; a throw winds the arm back high and whips it through; the
drag crouches low and leaning in, sparks off the cleaver, then a scrape of sparks and dust runs down the line; the
whirl goes low with the weapon out (the butcher's cleaver held to the side with a trail), dust drawn round its feet
on the wind-up and a ring and burst at each hit; a held swing shakes at the top and scuffs its feet. Claude Opus 5.5.

## 2026-11-27: a full charge held steady

Kyle: "charging and then holding a fully charged attack as warrior makes your hands jitter". Two old shivers on a
held blade (client/heropose.ts, the arm raised a pixel at 30 a second; client/held.ts, the blade's angle at 40) are
gone: at full it's steady, the flash says it's full. A longbow tiring still shakes (that one means something). The
world's jitter walking (trees, water's edge) asked of Kyle first: whether LIVING WORLD off stops it. Claude Opus 5.5.

## 2026-11-27: a friend's Android (no 2.5D; couldn't walk by a building or a stair)

- Walking: by a door or a stair the prompt ("ENTER", "GO UP") sits over the stick's corner (bottom 300 px, the
  middle), and took any touch begun on it as a use. On a narrow Android a thumb going to walk landed on it. Now a
  thumb on the prompt starts the stick (client/input.ts `beginStick`; its move and end listen on the window, by the
  touch's id), and a quick tap there still uses it (main.ts `onTap` checks the prompt's box).
- 2.5D: nothing to read of why. A failed 2.5D now sends the error, the browser and its WebGL to the relay's logs
  (three/views.ts, relay.ts `reportAny`, api/_relay.ts takes short text for `why`, `ua`, `gl`). Next time the
  friend plays, it's in the logs as `ev: 'net', as: '3dfail'`. Claude Opus 5.5.
- Kyle, after: the friend was just walking, and a thumb put down over a stair brought no stick. The stick's zone was
  only the bottom left 55% by 55%; it's the left 58% from a quarter of the way down now (client/cluster.css). The
  top's frame, tracker and party list and the right's buttons sit above it (z-index 2 and up).

## 2026-11-27: chests the tile way

Kyle: "chests don't look cool enough in 2.5D". They were box models; now one code-drawn chest in both views
(client/chestart.ts; scene.ts and three/cards3d.ts draw it, three/actors3d.ts no longer builds the box): domed lid,
banded, riveted, a lock plate (a stone in it from forged up), trims by tier (iron; gold for touched and turning; black
iron veined red for hungry), a glint along the lid; chained, heavy links and a padlock; opening, it shakes and the lid
lifts on a seam of the tier's light; open, the lid stands back, coins glint in the mouth and a shaft of light rises
with motes. The 2.5D light over an open chest is softer and higher (three/roomlights.ts), so it lights the ground and
not the chest's front all one colour. Claude Opus 5.5.

## 2026-11-27: the water's edge flickering; pines come down

- Kyle: "some of the flicker was moss being there then not, where it was terrain on water". The water's shader laid its
  pixels 16 a tile, but under the tile redraw a tile is 20 by 12 render pixels: each water cell was 1.25 by 0.75 of a
  pixel, and as the camera stepped they landed on different pixels, so the bank's dark band and foam came and went.
  Its grid is 20 by 12 now (three/water3d.ts, and the glints in three/wind3d.ts). The old look keeps 16.
- Pines can be felled by a Warrior's or Cleric's heavy now, as trees are (sim/felling.ts; big ones still stand).
  Their trunk on the ground draws as a tree's.
- Pines "block the path sometimes": asked Kyle which map; they're placed by the same code as the trees.
Claude Opus 5.5.
- Kyle: "check if any other grids were wrong". Every 2.5D shader's pixel grid searched: the water's was the only one
  laid at 16 a tile. But two dithers read the screen's pixels: the light's banded edges (three/post.ts, every lit
  material) and the cloud shadows' (three/wind3d.ts). The screen's pattern stays put while the world steps past under
  it, so a torch's pool or a cloud's edge crawled over trees and ground as you walked. Both now add the camera's place
  in whole render pixels (post.ts `PXOFF`, set by three/camera3d.ts each frame), so the dither keeps to the world.

## 2026-11-27: the camera's steps; a throw that counts; goblins in the water

Kyle: "get rid of close and add a new wide view that zooms out more. I also want the warrior to be able to grab things
just a hair further away. Should also be able to throw it and it does more damage against a wall or another unit. Also
... throw a goblin into the water, it splashes in, struggles and dies or is eaten by a fish".
- Camera (client/camwide.ts): WIDE (the default) and WIDER, a step further out; CLOSE gone, a page that chose it is WIDE.
- GRAB.reach 1.3 to 1.5.
- Thrown (shared/tuning.ts THROWN; sim/grab.ts marks it `flung` 0.9 s): into a wall 24 and stunned 1.2 s (a knock's
  6); into another body 1.8 times a knock's, up to 42.
- Into deep water (sim/drown.ts): it goes in past the edge, struggles 1.8 s sinking and goes under, or 35% of the time
  a pike takes it at 0.9 s; a kill to the thrower, no body (death 'drown'). shared/arena.ts `collide` lets a drowning
  one stay in. Drawn sinking and thrashing, the water over its lower half (client/foes.ts, three/chars3d.ts), spray and
  rings (client/foemoves.ts, fx.ts `splash`), a splat for its sound. tests/drown.test.ts.
Claude Opus 5.5.

## 2026-11-27: a trainer's word is only a word

Kyle: "you keep having options with the trainer open up even though the quest it's giving you is always go to a job
board ... should just be text and not open up the skill menu". client/townui.ts: every talk that's a line from them
(the first meeting, the word after the yard, the north fields' word and its return, back from a job, a hero quest
handed over) shows the words and a CLOSE, no TRAINING button; a quest handed over no longer opens the training screen
under its line. Talking to them again with nothing new to say opens training as before. Claude Opus 5.5.

## 2026-11-27: Lowfurrow's drain gate ("the bridge is broken ... all gobbos are dead")

Played through in the sim and in the built game as a Cleric: with every goblin of the Stooks dead, standing at the gate
opens it and the way north across the gap walks. So the friend's gate was most likely still waiting on one of its
guards somewhere unseen (or on a party member standing elsewhere). Now every goblin a stretch's gate waits on carries
a gold mark (sim/targets.ts `keep`; client/questmarks.ts), and the edge point leads to it when it's off screen.
tests/keepmarks.test.ts. Claude Opus 5.5.

## 2026-11-28: the paper doll, slice 1 (rules, the doll's squares, their pictures)

Kyle, with Riteborn's pack: more pieces, worn where they go, and seen on you. Plan in docs/design/paper-doll.md.
- Four new slots, kept on a hero and a profile as `worn` (shared/worn.ts): HEAD (HOODED CLOAK, MAIL COIF, HELM),
  HANDS (GLOVES, MAIL MITTS, GAUNTLETS), FEET (BOOTS, SHOD BOOTS, SABATONS), NECK (AMULET). Their own pools
  (mods.ts), a share of a body's points (budget.ts SHARE: head .5, hands and feet .4, neck .6) and the cost by
  that share. Only the BODY sets the weight. Treasure now weapon .45, armor .12, legs .09, ring .10, head .08,
  hands .06, feet .06, neck .04.
- Worn, taken off (GEAR.unwear 13), counted in gearStats and the fight's cache, fed by hunger, grown by vows,
  kept in the save and sent to friends (coop KIT), traded (cleanItem), tidied on load.
- The pack's doll: head over the hero with the neck beside it, hand and body each side, hands and rings at the
  waist, legs and feet below. Pictures for all ten in client/wornicons.ts.
- Edits in Gear's and UI's files, small and logged here (the board row lists them).
Next: the Riteborn-style card, then the look on the hero. Claude Opus 5.5.

## 2026-11-28: the paper doll, slices 2 and 3 (the card, the look)

- Names from the lore keeper: HOOD (not HOODED CLOAK), MAIL MITTENS, PENDANT (not AMULET, an amulet is a charm);
  the hands' square says GLOVES (HANDS beside HAND misreads); the card's header IF YOU WEAR THIS INSTEAD.
- The card, Riteborn's way (client/card.ts, icard.css): the name big in its tier's colour, the tier and kind under
  it, dotted rules, modifiers in blue, the numbers that change with green up and red down arrows, its own line last.
  In the pack the compare sits inside the piece's card, what's worn there folded under WORN NOW (the old two
  columns and the NOW / WITH IT table are gone). Shops, loot and chests share the new compare.
- On the hero (client/wornlook.ts, through armourlook.ts so a tier tints them): hood, coif or helm; gloves,
  mittens or gauntlets; boots, shod boots or sabatons. Both views; sent in town (gh, gg, gf). SHOW / HIDE on the
  head piece's card (GEAR.bare 14, `bareHead`, kept in the save). Claude Opus 5.5.
- Seen on the phone: the doll, the card and the boots and gloves read well; the head pieces only recolour inside
  each class's own head outline, so over a wizard's hat or a ranger's hood they show faintly. Drawn headgear (its
  own pixels over the head) is the next step. Claude Opus 5.5.

## 2026-11-28: the card, plainer (Kyle)

- Gone: "Modifiers only. Your body piece sets your weight." (confusing, and it says nothing the card doesn't),
  and the pack's "In town: sell it to Tobin... or store it in the vault".
- A modifier the wearer can't use: "class specific perk: ROGUE, RANGER, MAGE" (the classes it's for), not "no use
  to you".
- DODGE RECHARGE is now DODGE COST, "dodging costs less stamina": a dodge's wait was 1 to 1.4 s and stamina was the
  real limit, so the old modifier barely did anything. It now lowers the dodge's stamina cost (gear.ts dodgeCost);
  the wait is the weapon's own. The card's DODGE EVERY row is DODGE COST, in stamina. Claude Opus 5.5.

## 2026-11-28: gear names, rarity on the square

- Kyle loved Riteborn's item names. Gear from FORGED up is named from its modifiers (shared/itemnames.ts; words
  from the lore keeper): FORGED "STOUT HELM", PRE-WAR "HELM OF THE ANVIL", the two best "STOUT GAUNTLETS OF THE
  ROAD"; an element takes the first word's place. Plain and fine keep plain names; hungry and uniques their own.
  Words never claim power, and stay off lamp, ward, luck, spare, wind, bell, shard, crown.
- The pack's squares: forged and up get corner brackets in the tier's colour, pre-war and up a glow behind the
  picture that grows with the tier, hungry's breathing (cells.css, the q-<tier> class).
- The icon redraw at 24 by 24 is with a builder (sonnet): its own files, landing after. Claude Opus 5.5.

## 2026-11-28: armour burdens each class its own way (Kyle)

- shared/burden.ts: Warrior and Cleric are never slowed by any weight. Rogue and Ranger as before (mail 5% slower,
  plate 12% slower with a shorter, dearer dodge). The Mage: leathers free; mail 7% slower walking, 8% slower
  attacks, casts and charging, a shorter dodge; plate 20% slower walking, 25% slower attacks, casts and charging,
  a much shorter and dearer dodge. Kyle said "slightly by leather, not at all by light": the game's light IS
  leathers, so the Mage's "slightly" went on mail.
- Applied in gearStats after the caps (quick and draw lowered). The card's armour rows come from the table, so a
  Warrior's plate no longer claims "12% slower" (it said so wrongly since the 27th).
- A design pass on what modifiers are worth and their ranges is with a researcher (docs/design/modifier-ranges.md
  to come). Claude Opus 5.5.

## 2026-11-28: QUICK JUMP and QUICK BLINK work again

My DODGE COST change this morning stopped QUICK JUMP and QUICK BLINK from shortening the dodge's wait (they rode on
gear's dodge number). Now sim/knacks.ts dodgeWait: the kit's wait less the knack's share, in the room and the
client's own guess. The knack probe in tests/knackfx.test.ts reads the wait itself. Found by the modifier-ranges
researcher (docs/design/modifier-ranges.md, landed with this). Claude Opus 5.5.

## 2026-11-28: modifiers that matter, and one ceiling (docs/design/modifier-ranges.md, Kyle: "get started")

1. One ceiling with drills, knacks and the streak counted (sim/gearstats.ts CEILING): QUICKNESS 0.3, CHARGE SPEED
   0.5, CRIT 0.4, STAMINA RECOVERY 0.8, SKILL RECHARGE 0.5, KNOCKBACK 0.6, HEALING 0.8, REACH 0.3; walking at most
   35% over the kit's pace. Gear caps (mods.ts CAPS): REACH 0.3, SWEEP 0.4, FINISHER 0.5, BACKSTAB 0.6, and at last
   KNOCKBACK 0.6, HEALING 0.8, HEALTH +150; TOUGHNESS 0.4 with the armour's lifts counted.
2. Re-priced so a roll is felt: QUICKNESS per 0.65 (a FORGED weapon 12%, not 8%), CRIT 1.2, CHEAPER SPELLS 0.8,
   HEALING 0.6. New rolls only; worn pieces keep their numbers.
3. QUICK JUMP and QUICK BLINK: fixed earlier today (sim/knacks.ts dodgeWait).
4. A full charge never under 0.38 s from gear and knacks (CHARGE.floor), so a stacked wand can't perfect every
   hold; a kit already quicker keeps its own. The rapier and mace now roll CHARGE SPEED (HELD_KITS).
5. Trimmed: no SPEED for a Mage (held at +10% anyway), no CRIT on hands or neck, no DAMAGE or QUICKNESS on mail
   mittens. BLOCK's line is now "blocking costs less stamina" (a block never cost health).
6. EARLY RECOVERY (`rest`, names from the lore keeper; never "wind" on screen): stamina, magic or faith starts
   coming back sooner, up to 40% sooner. Rolls on light and medium legs, light hoods, pendants; never beside
   SPEED. Gear words RESTED / OF THE BELLOWS. ENDURANCE (max stamina) and the rest of section 3 wait. Claude Opus 5.5.

## 2026-11-28: three more modifiers (modifier-ranges.md section 3; names from the lore keeper)

- MAX STAMINA (`endure`, +40 at most; "a bigger stamina bar", MAX MAGIC and MAX FAITH for those two): sim/gearstats
  staminaMax everywhere the bar fills to full; the HUD bar and pips show a share of it. Medium and heavy bodies,
  pendants (kept off legs: it isn't staying-up, and legs are measured by it, threat.ts LEGS_THREAT).
- PERFECT WINDOW (`hold`, +0.1 s at most): sim/knacks.ts releaseWindow. Held kits' weapons and light gloves.
- STUN LENGTH (`stagger`, +40% at most): sim/stuns.ts stun() lengthens a stun or stagger the hero deals (never a
  pin); the room hands it its heroes each step (useStunners). Sword, spear, mace, flail and the breakers.
- Gear words: HARDY / OF THE YOKE, STEADY / OF THE PLUMB LINE, JARRING / OF THE MALLET. Claude Opus 5.5.

## 2026-11-28: an aura on the better pieces, SIGHT RADIUS and EVASION (Kyle)

- The pack's squares (cells.css): pre-war and uniques a steady halo behind the piece and a rim on it; the two best
  a halo that swells with a slow shimmer turning round it; hungry a red throb. Behind the picture, under the
  numbers; still for reduced motion.
- SIGHT RADIUS (`sight`, up to +60%; "you see further in the dark"; WATCHFUL / OF THE TORCH): the hero's own
  lantern wider in both views (client/rangersight.ts lampReach). Drawing only. Every head, pendants.
- EVASION (`evade`, up to 15%; "a chance a blow misses you"; ELUSIVE / OF THE EEL): a blow that would land
  misses, never a striped one; MISSED over the hero (never called a dodge). Drawn from the hero, the goblin and
  the tick (combat.ts evades), so the room always agrees. Light bodies, light hoods, boots. Claude Opus 5.5.
- (Same day) The seeded-fight parity hashes re-recorded: the new modifiers change what seeded bots' gear rolls
  (checked: with the new pools taken out, every hash matched). The shop test's armour lists now name MAX STAMINA
  and EVASION. I pushed 88af6a64 before reading the suite's two failures; this fixes them. Claude Opus 5.5.

## 2026-11-28: the pack's icons smooth and high-res (Kyle: "not high res", "not clean and smooth")

The 24 by 24 pixel icons (a builder, sonnet) gave way to smooth vector icons (the same builder's second pass,
client/iconvec*.ts): drawn on a 64 box at 128 px, gradients lit from the upper left, a dark outline, a lit rim and
a glint; tiers in their colours and metalwork, seeded variety, named uniques as their base shape in their own
colours with a gold star. The pack only: the world stays pixel art. cells.css draws them smoothed. Checked on a
phone; full suite green. Claude Opus 5.5.
- (Later) The sword and the spear are SWORD AND SHIELD and SPEAR AND SHIELD: their icons now show a heater shield
  behind the weapon, planks in the weapon's wood and a rim in its fittings (iconvecweapons.ts shieldBehind).
  Claude Opus 5.5.

## 2026-11-28: the smooth icons everywhere (Kyle: "make everything use the new icons")

- Loot on the floor in 2.5D is the pack's icon: three/lootcards.ts puts each drop and dropped potion as an <img>
  over the view at full screen resolution (the 3D canvas is drawn small and scaled up, which would crush them),
  stood at its spot, bobbing, glowing in its tier's colour from forged up; loot3d.ts keeps only the tier's ring of
  dots under it. Unlit, so loot reads in the dark. The flat view (the weak-phone fallback) keeps its pixel loot.
- Found on the way: the HUD's attack, relic and potion buttons drew the new big icons at full size (a zoomed blade
  filling the button) since the icon change. btnart.ts now fits a big icon to the size the old 12 px one had,
  smoothed down. Shops, the roll card, the item pop-up and the weapons list shrink the icons smoothly
  (icard.css), not with pixel art's hard edges. Claude Opus 5.5.

## 2026-11-28: a felled tree crashes through and is gone (Kyle: "a warrior can literally CRASH their way and cut a new path")

sim/felling.ts: a felled trunk now hurts what's under it and within FELL.crown (1.1) of where its crown comes down,
then lies a moment (FELL.linger, 0.9 s), never in the way, splinters (the collapse event, its sound) and is gone; the
stump stays. It used to lie there for good as cover that burned (Kyle's 2026-11-19 call, now replaced). Fury bosses'
felled trees go the same way. tests/felling.test.ts follows. Claude Opus 5.5.
- (2026-11-29) A felled tree's stump is walked over (Kyle: "when I chop trees I can't go over the stumps"): the
  round gets `low` (shared/arena.ts), which collide and the goblins' path grid pass over; a friend's screen marks
  it the same (client/felled.ts). Map-made stumps still stand. Claude Opus 5.5.
- (2026-11-29) The walk-over stumps tripped the Hempen clear test (a sword Warrior alone, day 4): the boss still
  fell sooner (49 s), but the test bot then got stuck at a bank behind which a straggler and a netter stood, and
  never struggled out of a net. tests/bossbot.ts now finds its way as goblins do (sim/pathing.ts wayTo) and mashes
  out of nets as a player does. Every boss clear wins again. Claude Opus 5.5.

## 2026-11-29: what a mission costs Redis, with everyone attacking

Kyle: the month's meter (50,364 of 2M) is mostly the town, "which doesn't have attack inputs", so what would
missions cost on the $5 cap? scripts/budget-online.cjs has two new scenarios, four players in a job all walking,
aiming and hammering attack about four times a second: `party4mash` (split over the two instances, the worst
case) 54,000 to 55,000 commands an hour, nearly all PUBLISH (the outbox's tenth of a second holds it there
whatever the presses); `party4same` (all on one instance) about 1,200 an hour, the host's liveness SETs and
little else. At $0.20 per 100K that's about 11 cents an hour split and a quarter of a cent together. (In both
runs a walking bot or two ended alone in its copy of the room, most likely through a door off the street: the
counts are the relay's, which doesn't change with who is where.) Claude Fable 5.2.

## 2026-11-29: a game server, the plan (docs/design/game-server.md)

Kyle: playing with friends without crashing is the most important thing; lag when you are not the leader is the
main complaint. The spec: one small always-on server holding the relay and a headless leader for each party (the
same Game and CoopHost, no screen, no hero), so every press is one trip and no phone runs the fight; today's
hosting stays as the fall-back at every step. Railway or Render, since Claude can work both through a connector
and both can be held to a fixed sum. Slices: reports that last, the relay on the server, the headless leader
local, setting out asks the server, a week of Kyle's party. Waiting on Kyle: which host, and his yes to "online
play talks to `/api/*` and the game server". To be built in its own chat. Claude Fable 5.2.

## 2026-12-06: the tutorial wood's bottom trees show only their tops

Kyle: "Tutorial still has too many tight trees too high on the bottom so it blocks a lot of the view... just show the
tops of trees, shouldn't block the playable sightlines when possible." A full tree's picture reaches about seven
tiles up the screen, so the wood's trees south of each clearing hid its lower half. Now:
- `Round.top` (shared/arena.ts, paint only): drawn in 2.5D as just the top 26 pixels of its picture (about two tiles),
  standing 0.4 tile nearer the camera (three/propcards.ts `topCut`); it no longer counts as hiding a body
  (three/behindtree.ts). The room still collides with it as before.
- shared/woodedge.ts marks every tall edge tree that has walkable ground straight north of it within seven tiles;
  the backs and sides of the clearings keep their full trees.
- Three loose trees low in the clearings (field, path, stream) taken out of shared/wood.ts.
Checked on a phone in 2.5D (scripts/woodlook.cjs): the field and the path read clear to their bottom edges, the
wood closing the screen as a row of treetops. The flat view is unchanged (its trees are small). Claude Opus 5.5.

## 2026-12-07: the town's folk at their work in 2.5D

Kyle: "a pass on villagers around town and what they're doing and why. Like the guy at the well just looks weird
now." What was wrong: the jointed townsfolk (three/villager3d.ts, the default 2.5D look) took only the box figures'
few poses (work3d.ts: the gravedigger, the whetstone, the well, a guard's spear). The flat view's tools for the
trades (folkwork.ts: hammer, bucket, axe, handcart, hoop) were never drawn in 2.5D, and anyone stopped at a stop of
their round was turned to "look about" a new way every few seconds, so the smith stood by his anvil empty-handed
facing anywhere. Goodwife Mab turned away from the well while the box figures' bucket, hung off her side, went up
and down in the air beside her with her arms flapping.

Now (three/trade3d.ts, hooked into poseVillager; folkwork.ts's stop helpers exported): each trade faces what it
works at and works it. The smith hammers hot iron at the anvil and holds it into the forge in tongs; the washerwoman
dips her bucket at the pond, scrubs at the tub, pegs a sheet on the line, carrying the bucket and the basket
between; the woodcutter's axe goes up slow and down at the block, logs carried to the pile; the carter pushes his
handcart and heaves a sack on at each end; potboy and sweeper sweep; the hauler carries a plank, the digger shovels;
the child bowls a hoop; Rowan plays his lute to the square. Mab faces the well (`fx`, shared/siege.ts) hauling the
rope hand over hand, the bucket rising out of the well over the shaft, set on the lip, let go. The burned-out Tulls
hold their hands out to the brazier (`work: 'warm'`, shared/arena.ts, each turned to it). Seen on a phone in 2.5D:
Mab, the smith, Rowan and the Tulls; the rest from the code. Claude Opus 5.5.

## 2026-12-07: spec for the Warrior's leap and counter and the Rogue's claws

Kyle didn't love War Cry, and the chain sickle felt weird. Agreed with him: War Cry becomes an aimed leap (laptop
pointer; on a phone dragged from the skill button), the Shield Stamp a counter stance, the chain sickle becomes
claws (slashes that stack bleed; held, a pounce that lands you behind the goblin). docs/design/leap-counter-claws.md,
on the board's waiting list for its own chat. Claude Opus 5.5.

## 2026-12-07: the leap is in (slice 1 of leap-counter-claws.md)

Built by a Sonnet builder, 621a163f. War Cry is gone (its HORN, rally() and the goblins' targeting of the crier);
the `horn` skill is now the LEAP: sim/leap.ts and leapspot.ts (aimed by the press's `sax`, `say`, else spotFor;
1.5 to 5 tiles, marched so a wall or a drop stops it short), untouchable in the air, landing on sim/stamp.ts's
`slam()` now shared with the Stamp; numbers WARRIOR_LEAP in shared/skillkit.ts. On a phone, dragged from the skill
button (client/leapaim.ts), a ring at the dragged spot; every player sees the landing ring (from `h.leap`). The jump
in both views (three/leappose3d.ts). sim/hornblow.ts and hornstate.ts stay: they are the Hornblower goblin's call.
The perf parity golden re-recorded (the hero lost `rallyUntil`). Words still placeholders. Claude Opus 5.5.

## 2026-12-07: the claws are in (slice 3 of leap-counter-claws.md)

Built by a Sonnet builder, a1537cd1 (golden re-recorded on the merged leap and claws, cf0b1dc6). The chain sickle is
gone (sim/sickle.ts, shared/sickle.ts, its half of hook.ts, its draw files and test). `rapier` is now CLAWS: three
quick slashes, each landing a bleed stack (up to 5, 3 s, restarted by each cut) through a `bleedPer` on the goblin in
sim/venom.ts's bleed; 1.75 from behind, 0.8 head on, a shield-bearer's board stops cut and bleed from the front. Held
to the full draw, the pounce (sim/claws.ts): 0.3 s in the air, untouchable, landing behind the goblin meant within 5
tiles facing its back, a cut from behind; on the white flash a small one down, a big one staggered; nothing meant, a
spring 3 ahead. Numbers in shared/claws.ts; tests/claws.test.ts (about half the daggers from behind, bleed and all).
Look: claws on both fists in 2.5D (kits3d.ts, rogue3d.ts), a coil and a pounce pose, client/clawsdraw.ts, a new icon.
tests/rarity.test.ts sat at its limit (1.2535 against 1.25) in one full run; it passes alone. Claude Opus 5.5.

## 2026-12-07: the counter is in (slice 2), and the three abilities' words

Counter stance built by a Sonnet builder, 6286227e: `stamp` is now COUNTER (sim/counter.ts; hitHero calls counterCatch
before the block). Braced for up to 1.2 s, the first blow from the front half, striped or an arrow, is stopped; a melee
goblin is staggered 1.2 s and shoved, and the hero answers with a full held blow counted as a counter (HARD COUNTER
adds); catch nothing and you're stuck 0.4 s more. Bosses take the answer but aren't staggered. Drawn as the block in
the flat view, a planted pose in 2.5D (three/counterpose3d.ts), a flash and COUNTER over the hero on the catch; no sound
of its own yet. Words through one lore-keeper and one line-editor call: the Leap's and the Counter's panel lines, the
claws' kit lines (the perfect line cut to "Flattens small, staggers big" to keep the five-word rule), the perks (LONG
HOLD is now LONG STUN: HOLD is the press-and-hold word), the knack chain CHARGE OR LEAP; the story bible's skill
records and a line on the claws (steel strapped over the hand, never a sign of the Want). Claude Opus 5.5.
(Full suite on the merged three: 2562 passed, 1 failed: tests/rarity.test.ts's level lean read just over its 1.25
limit, as in the claws builder's full run; it passes alone, twice. Its bot plays seeded jobs, so the gap between a
full run and a lone run is not understood; left for whoever owns the gear levels. Claude Opus 5.5.)

## 2026-12-08: free moves in town, and the Ranger's jump perks (Kyle)

- In town (the map with haste) the bar (stamina, MAGIC, FAITH) stays full, so dashes, blinks, jumps and rolls are
  unlimited there; only each dodge's own short cooldown stays. The Warrior, who has no dodge, gets his charge and leap
  back in 0.6 s in town (`TOWN_MOVES` in shared/skillkit.ts); his counter keeps its wait. Rule: `barFree()` in
  shared/arena.ts, read in sim/hero.ts. Test: tests/townfree.test.ts.
- QUICK JUMP (jump recharges 20% faster) is now LONG JUMP, jump 20% further; the next step, LONG JUMP, is now FAR JUMP,
  another 20% further (+40% with both; cut to 15% each, +30%, to keep a tree under a third, tests/knackfx.test.ts). Kyle: "jumping sooner makes no sense". Old picks keep their ids, so saves carry over.

Claude Opus 5.5

## 2026-12-09: reeds you can walk through (Kyle: stuck on "tall grass" in the swamp)

On Sallow Carr reeds are round things, and every round blocked a body, so 17 to 225 clumps of what looks like tall
grass a map (and its cut's banks) stopped heroes and goblins; on the Fen the reeds were already soft. Now a shared
rule (shared/arena.ts `passable`): reeds, smoke and moths never stop anyone; bushes, stumps, trees, posts and the rest
still do. Read the same way by walking (collide), goblins' paths (sim/pathgrid.ts) and the reach grid (shared/reach.ts).

Claude Opus 5.5

## 2026-12-09: Kyle's rule for what blocks

"Most things should be walkable unless we're trying to force a funnel or a path. Or have things be breakable is okay
too." So: small things a player expects to walk through (scrub, flowers, stumps, small stones, sacks, pots) never stop a
body; what blocks is what shapes a path (woods, walls, fences, hurdles, buildings, big rocks) or can be broken, and it
must look like a blocker at phone size. A builder is auditing every map against this.

Claude Opus 5.5

## 2026-12-09: walkable by default, d8aa7ee8

shared/walkthrough.ts feeds `passable`: always walked are reeds, smoke, moths, crows, dogs, grates; walked unless kept
as a wall are bushes, stumps, stones, peat, sacks, pots, chopblocks, and rocks and hay under 0.45 radius. `markWalls`
keeps a small thing standing when it closes a gap (neighbours on roughly opposite sides, each within 0.7 tiles: another
standing thing, a solid block, deep water, a brazier, the map's edge), worked out from the map alone so every screen
agrees; walking, goblins' paths and the reach grid all read it. Across 148 maps: 1,615 bushes, 282 small rocks, 229
stumps, 134 hay, 88 stones, 88 sacks and 44 pots freed; 13,624 bushes kept as hedges, scrub filling wood edges, and
scrub out to the map's edge. Reach compared on all 148 maps: nothing opens past an edge, gate, locked area or water, and
nothing is lost (tests/walkthrough.test.ts). Still blocking: trees, big rocks, buildings, fences, hurdles, gates, posts,
wells, statues, carts; barrels and crates (street pieces, not smashable). Open: a bush line too tight to pass between
still stops you; if that still feels like being stuck, those lines need to look more like hedges.

Claude Opus 5.5

## 2026-12-23: how light falls on figures (branch `figures-in-the-light`, not on main)

- Kyle asked what the graphics could look like now. A sample, for him to see before it lands: light on the jointed figures
  only (`three/pixmat.ts` BANDS, and the edge highlight in `three/post.ts`). No figure's own colours changed.
- Figures were brightened three times over (room light to 1.67, the lit side 1.32, the edge 1.3), so coats and faces
  clipped. Now light past a figure's own paint counts for less, the key swings toward the nearest fires, and shadows go cool.
- Not measured: the cost on a phone (the shader reads the point lights once more a pixel, on figures only).
- `scripts/verify.cjs` shows the FLAT view unless the query has `look=3d`. Judge the look with it on.

Claude Opus 5.6
