# Bosses you beat by skill, and rooms that breathe (design only)

† = new name, needs lore-keeper (then line-editor). Attack labels are design words, never on screen.

Kyle (2026-11-05): "Bosses you have to be skillful against. Not just butchers." And "fun splatting a lot of small guys ... tactical and work together on bigger boys ... without feeling overwhelmed by mobs."

## 0. After parry

Warrior and Cleric **block**. Rogue, Ranger and Mage **dodge**.

| Floor | Blockers | Dodgers |
|---|---|---|
| Red | hold block, facing it | dash, jump or blink through |
| Striped edge | walk out | walk or dodge out |
| Gold | ours only | ours only |

- **The white flash means "now".** A dodge through it is LAST SECOND (the stagger that exists). A block works for the whole wind-up.
- **Punish windows are the boss's own recovery,** fixed per attack, so anyone can use them.
- **BRACED†:** a held block of a boss's big red rebounds it for 0.8 s. It's untimed: a blocker's skill is facing, stamina and where they stand.
- **Fallout:**
  - The gaffer's hook and Hempen's noose SNAP on a block.
  - The ironhide's guard breaks on a charged blow, a perfect, storm, or BRACED.
  - The drill PARRY THE HEAVY becomes HOLD THE HEAVY.

## 1. Rules

**Patterns.** Each boss has 4 or 5 named attacks in a set rotation per phase, with one seeded swap. Each attack gives three tells, in order: a pose (0.2 s), a sound, then the floor telegraph. Its recover is the punish window, 0.7 to 2.5 s, and the longest comes after its biggest blow. There are two or three phases by health. Each phase change is a 2 s roar with nothing landing, and pips on the boss plate.

**POISE.** Bosses ignore ordinary stuns. Charged blows, perfects, ambushes, backstabs and BRACED fill a POISE bar. When it's full the boss is STAGGERED† for 2.5 s: the party's shared payoff. Relics stay sure: their stuns land in full and fill half the bar.

**The arena.** It fits an upright phone, boss and telegraphs both. It has 2 or 3 features that matter: cover that stops a charge (the boss is stunned 2 to 2.5 s), something to set alight, and something for an element or a relic. The doors shut behind you and open at the kill.

**Roles.** The boss faces whoever hurt it most in the last 4 s. A taunt, or a block held within 2.5 tiles of its face, keeps it.

| Role | Who | Job |
|---|---|---|
| Holder | Warrior, Cleric | its face, the reds, BRACED |
| Flank | Rogue, a Ranger's blade | punish from behind, fill POISE |
| Range | Ranger, Mage | weak points, interrupts, elements |

**One clock a hero.** Only one boss wind-up is aimed at a hero at a time, and adds within 3 tiles of that hero hold their blows while it winds up.

**Scaling** (health is the existing `PARTY.boss`, +0.4 a player):

| Party | Health | POISE | Added |
|---|---|---|---|
| 1 | 1x | 1x | nothing |
| 2 | 1.4x | 1.3x | a split attack on a second hero, 0.6 s later |
| 3 | 1.8x | 1.6x | adds each phase, from the budget (§3) |
| 4 | 2.2x | 1.9x | one more attack in the rotation |

Wind-ups never get shorter with a bigger party.

**Fair under lag** (the leader's browser runs the room):
- Red wind-ups are at least 0.9 s. Striped ones are at least 1.1 s, and a hero at the centre can walk out in 60% of it.
- Aim locks at 70% of the wind-up.
- A guard or dodge pressed up to 0.15 s late, by the guest's press tick, still counts.
- Nothing hits without a telegraph. Thrown things fly visibly, at most 12 tiles a second. Nothing comes from off screen or from behind.

**On a phone:**
- Lanes are at least 0.6 tiles wide.
- At most 2 boss telegraphs show at once.
- Weak points are real objects (a strap, a horn, a cart) and crack the way the ironhide's guard does.

**The payoff:** a new `awardRelic` source, `boss`. Every drop is rolled per hero on their own seed, from the chained chest that opens at the kill (exists).

| Boss | Sure, each hero | Relic |
|---|---|---|
| Not a butcher | one Forged or better (Pre-war 15%), plus 80 to 120 gold | 15%, found in its hoard, left by a hero who didn't come back |
| Named butcher | one Forged or better (Pre-war 20%, Touched 4%, Turning 1.5%, its own hungry piece 5%), and a censer crumb | sure on a hero's first kill, then 20% |
| Zone climax | as a named butcher | the zone's sure relic (exists) |

## 2. Six bosses

### The Doorkeepers† (Latch† and Hasp†): the shield pair

Barrowfields, the great barn at Lowfurrow Fields; a hunt from late in chapter 1. Two big shield goblins carrying the barn's own doors, 320 health each. There's no butcher in them, so no hungry gear drops.

*Arena:* the threshing floor. Two hay stacks stop a charge and burn in 6 s. There's a lamp-oil barrel.

| Attack | Floor | Answer | Punish |
|---|---|---|---|
| Door Wall (Latch) | none: its front takes nothing | get behind it | its back, while Hasp is away |
| Door Sweep (Hasp) | red 120°, 1.1 s | block, dodge | 1.0 s |
| Door Charge (Hasp) | striped lane 8, 1.3 s | walk out | 2.5 s if it hits a stack or wall |
| Locked Doors (both) | striped shove 3 wide, 1.4 s | split them first | 1.5 s |

- **Together:** they swap jobs every 20 s. Within 2.5 tiles of each other they lock doors. More than 7 tiles apart for 4 s, the far one walks back to its partner with its back open for 3 s.
- **Phase 2:** the survivor carries both doors and does a Door Spin (a striped ring of 2.4, 1.5 s, then dizzy 2 s). (More since: "Teeth, 2026-12-08" below.)
- **The skill check:** prise them apart, and read which one is the mover.
- **Roles:** the holder keeps Hasp at one end, dodgers bait its charge into a stack, and range cuts Latch's straps (DOOR DOWN† for 4 s).
- **Loot:** shields and plate.

#### Teeth, 2026-12-08

Kyle: "bosses being scarier... big bosses can be a lot more nuanced, including the ones from the job board." Built and
judged with self-play (docs/selfplay.md), not by hand. Numbers `shared/bosstune.ts` DOORKEEPERS; rules
`sim/doorteeth.ts`; poses `client/three/doorkeepteeth3d.ts`. Written by Claude Fable 5.2.

**What self-play found first.** The pair could not answer range (a bow circling at four or five tiles took nothing: the
wall never reached it, the mover's blows were all short) and a dodger never had to answer two things running. For
blockers the fight was chip: fifty jabs a fight, a third of all the health lost. Three faults were the bot's, not the
boss's, and are mended in `sim/bot/brain.ts`: it walked back under a charge while it was being run, it never read the
quake's circles, and it stood still dead in the middle of a circle thrown onto its own spot.

**The fight now, in four beats** (three pips on the plate):

| Beat | When | What is new |
|---|---|---|
| The entrance | they see or hear you | They are sat down with the stores, doors on the floor. Up in 0.9 s, the door hauled overhead, brought down on the threshing floor at 1.7 s (the shake, the boom, the plate comes up), 2.4 s in all. Nothing lands either way. |
| The first half | to 60% of the pair together, or either under 45% | As before, with fewer jabs (one blow in four; the wall's 2.6 s apart) and two one-twos: a sweep or a vault with a bash next has its own recover cut to 0.3 s. A held block of the first rebounds it, so there is no second. |
| The second half | a roar, 2 s, each beating its door | The wall HERDS: it works round to the far side of its hero from the mover. The VICE: both leave off their blows (up to 2.5 s) to take their hero between them, each bangs its door down twice, then a striped lane from either side, 1.15 s, met in the middle; whoever is between is caught once (26); both stand stunned 2 s after, doors aside. A lock ends in a spin (the mover whirls as the shove ends; its partner stands open inside the ring). |
| One left | its partner falls | As before (ENRAGED, a quarter of its health back, both doors), and now it stoops for its partner's door and claps the two together as the roar ends. Who is left changes the fight: LATCH holds its ground (the quake and the spin, a third of its big blows), HASP comes after you (the charge and the vault). |

**Range answered, in every beat.** The wall HEAVES a grain sack onto the spot the hero furthest off stands on (over
3.6 tiles; a striped circle of 1.25, 1.15 s, 16; the sack flies at 12 tiles a second; 2.6 s apart). The mover, with
its hero over 4.2 tiles off for a second, drops what was next and vaults (twice), then charges. One clock a hero
still holds: the heave and the mover's blow never wind up at the same hero together.

**Kept:** health, POISE, BRACED, the straps, the hay, the scaling by party, every old wind-up. New floors obey the
old rule (striped at least 1.1 s, walked out of from the middle in 60% of it). No new words on screen.

**Changed on purpose** (two of Kyle's earlier calls, loosened): "a jab between every big one" is now one blow in four
or five, and the one left alone no longer spins for more than half its big blows (LATCH a third, HASP under a fifth).
Jab 8 to 7, bash 16 to 14, the lock 7 s apart to 9.

**Self-play, six seeds a class (three different fights), a starter hero at level 1.** "Before" is the old fight with
the mended bot, so the two columns differ only by the boss.

| Bot | Before: cleared, secs, downs, taken | After: cleared, secs, downs, taken | Hurt most by (after) |
|---|---|---|---|
| Warrior, sword and bash | 5/6, 143, 2.0, 320 | 3/6, 125, 2.3, 312 | charge 72, lock 62, bash 55, jab 51 |
| Warrior, sword and the leap | (not run) | 6/6, 123, 1.3, 232 | bash 51, jab 50, charge 38 |
| Cleric, mace | 5/6, 87, 1.3, 286 | 5/6, 99, 1.3, 298 | jab 77, sweep 62, bash 51, vice 27 |
| Mage, wand | 5/6, 99, 2.2, 352 | 6/6, 96, 1.0, 229 | jab 62, sweep 57, bash 48 |
| Rogue, daggers | 6/6, 104, 0, 40 | 6/6, 95, 0, 17 | lock 15 |
| Ranger, longbow | 6/6, 38, 0, 5 | 6/6, 43, 0, 22 | vault 8, charge 6 |
| Ranger, shortbow | 6/6, 52, 0, 7 | 6/6, 57, 0, 13 | quake 8, bash 5 |
| Two Warriors | 4/6, 88, 2.7, 369 | 1/6, 110, 3.5, 390 | each other 99, charge 71, lock 45 |
| Four Warriors | 3/6, 90, 6.5, 752 | 1/6, 101, 7.7, 795 | each other 443, charge 66, vice 43, heave 41 |

Every move shows in every fight of a melee class but the vault (half of them) and, alone, the quake; a bow sees the
heave five to seven times a fight.

**What the numbers say plainly.** Blockers and the Mage are hurt in both halves and go down once or twice. The two
dodging bots are still barely touched: they dodge on the frame, every time, and every tell is honest, so nothing new
lands on them; the longbow's bot also lets go on the flash every shot (a sure crit that blinds, which a boss takes as
a stun) and ends the fight in 43 s. That is the bot and the longbow, not the pair, and is left for Kyle. A party of
Warrior bots clears less than it did: half of what they lose is each other's swords, but the charge and the vice do
find a crowd.

**Next for this pair:** a boss that shrugs off a second blinding inside a few seconds; the hay set alight by the
quake (a changed floor for the last beat); a thrown door for HASP alone; a look at the charge's last 0.4 s for
blockers pinned on a post or a wall.

**Third pass, 2026-12-09 (Claude Opus 5.5): the pair working together; short of its aim.** Measured at level 3 in
level gear (`--gear=level`), 6 seeds. In the second half the wall heaves at its hero however near (not only past 3.6),
every 1.6 s not 2.6, and a heave and the mover's blow may now wind up at one hero together (the one clock lifted
between the two of them; every floor is still its own fair telegraph). One shot DOWN through its straps sends its
partner after the shooter at once (the mover vaults with no wait, the wall heaves). Numbers `DOORKEEPERS.pair`.

| Bot | Before (level gear): cleared, downs, taken | After (level gear) | After (starter gear) |
|---|---|---|---|
| Warrior, sword and bash | 6/6, 0.8, 214 | 6/6, 1.2, 230 | 4/6, 2.3, 313 |
| Warrior, the leap | 6/6, 0.7, 188 | 5/6, 0.8, 217 | 5/6, 1.8, 297 |
| Cleric | 6/6, 0.3, 181 | 6/6, 0.8, 277 | 6/6, 2.0, 332 |
| Mage | 6/6, 1.0, 215 | 6/6, 0.5, 169 | 4/6, 2.3, 326 |
| Rogue | 6/6, 0, 22 | 6/6, 0, 10 | 6/6, 0, 32 |
| Ranger, longbow | 6/6, 0, 34 | 6/6, 0, 14 | 6/6, 0, 37 |
| Ranger, shortbow | 6/6, 0, 14 | 6/6, 0, 10 | 6/6, 0, 8 |

Plainly: blockers take more and go down now and then; the dodgers are not touched. The Rogue's and bows' bots step out
of every telegraph on the frame, and the bows end it in 37 to 49 s, so a frightening pair for them needs something
that leaves no single clean step: tried here and not kept, its straps 4 and DOWN 2.5 s (no change). Next: two sacks
at once (the spot and one behind, as the Haulier's sparks now do), or the hay lit by the quake to shrink the floor.

**Fourth pass, 2026-12-09 (Claude Opus 5.5): two sacks; judged with the bot at a person's speed.** Measured at level 3,
level gear, 6 seeds, `--player=good` / `average` (wins, taken). Now: every heave lobs TWO sacks (`DOORKEEPERS.sack`,
`sim/sackshape.ts`): the spot, and 2.1 tiles beyond it 0.4 s later, behind it from the wall in the first half, on the
side away from the mover in the second (step out sideways; backing off or out of the mover's blow walks under the
second). Both striped 1.15 s or more; from the middle, out in well under 60% of it. In the first half too, a hero kept
3.6 tiles off the mover (was 4.2, after 0.7 s not 1.0) meets the mover's vault and the sacks together (`pair.farToo`).
Up from a DOWN a keeper shrugs off shots at its straps for 8 s (`pair.downShrug`), so a bow's fight runs long enough to
meet them (longbow 31 s to 43). The jab 7 to 6 (blockers' chip). No new words.

| Bot | Before (good / average) | After (good / average) | After, starter gear, average |
|---|---|---|---|
| Warrior, bash | 4 377 / 4 363 | 3 348 (a first run 4 327) / 4 415 | 0 358 |
| Warrior, leap | 4 328 / 5 340 | 6 325 (5 339) / 4 345 | 0 370 |
| Rogue | 6 4 / 6 40 | 6 17 / 6 41 | 6 58 |
| Cleric | 6 187 / 6 203 | 6 192 / 6 235 | 6 289 |
| Mage | 6 252 / 5 292 | 6 262 / 6 246 | 1 369 |
| Longbow | 6 14 / 6 21 | 6 39 / 6 53 | 6 116 |
| Shortbow | 6 5 / 6 16 | 6 13 / 6 84 | 6 82 |

Plainly: short of the aim for dodgers. The bows take two to five times more and the sacks are now what hits them, but
a good Rogue or shortbow still takes 13 to 17. A starter Warrior or Mage played at an average person's speed loses
nearly every fight (jabs, bashes, the lock); the old table had no such row, so whether this pass made that worse is
unmeasured. Next: a third sack to one side (an L, read for its open side), the hay lit by the quake, and the
starter-gear blockers. The second sack is drawn only as its circle and its landing; no sack is seen flying to it.
Strip: the heave's two circles on a phone, `teeth4/heave-two-sacks-hero-1.png` (scratchpad).

### The Haulier†: the non-butcher heavy

Copperdeep, the Open Cut at Rakehead, chapter 2. The biggest of the ironhides, in plate from the smelt mill, hauling ore for Coldscar. 700 health; the plate takes a fifth until broken.

*Arena:* a rail of ore carts, the headframe (a rod), a sluice pool.

| Attack | Floor | Answer | Punish |
|---|---|---|---|
| Pick Swing | big red 100°, 1.0 s | block (BRACED), dodge | 0.9 s |
| Overhead | striped circle 1.8, 1.4 s | walk out | 2.2 s, the pick stuck |
| Cart Shove | striped lane down the rail, 1.2 s | walk out | 1.0 s |
| Chain Drag (phase 2) | striped ring 2.6, 1.5 s | walk out | 1.5 s |

- **Breaking the plates:** a charged blow, a perfect, storm while it's under the headframe or in the pool, or a cart sent down at it (GRAB at the top), which knocks it down for 2 s.
- **Phase 2** at 50%: the plates are off, it moves 15% faster, and two small ones come out of the adit every 15 s.
- **The skill check:** the holder's stamina, and leading it under the headframe.
- **Roles:** the holder in front; dodgers bait the Overhead; the Mage brings storm at the rod.
- **Loot:** maces and plate.

(The table above is the first plan. The fight since has the HURL, the LEAP, the CRANK, the WRENCH and the tracks:
`shared/haultune.ts`.)

#### Teeth, 2026-12-09

Kyle: "bosses being scarier... big bosses can be a lot more nuanced, including the ones from the job board." Built and
judged with self-play, not by hand, the Doorkeepers' way. Numbers `shared/haultune.ts` HAULIER.teeth; rules
`sim/haulteeth.ts`; poses `client/three/haulteeth3d.ts`; the bot's eyes for this arena `sim/bot/haulsee.ts`. Written
by Claude Opus 5.5.

**What self-play found first.** The opposite of soft for anyone in reach, and nothing at all for a bow. A starter
Warrior, Cleric, Mage or Rogue lost five fights in six; both bows won every fight and took next to nothing (the
longbow 37 health a fight, 2 in one run), the leap almost never fired (once a fight at most), and the Haulier spent
a bow's fight walking after it, passing each blow over after 5 s. Much of the melee loss was the bot's, mended in
`sim/bot/haulsee.ts`: it never saw a track's striped lane, a rolling cart, the crank's spark circles or the burning
floor after, and it walked out of the overhead's circle "straight out" from its middle, which is into the Haulier's own
body while the circle turns with you (BOSS.aimLock); a player backs straight off, and so does the bot now.

**The fight now, in beats:**

| Beat | When | What is new |
|---|---|---|
| The entrance | it sees or hears you | Sat back on its heels on the ore, the pick across its knees. Up in 0.9 s, the pick hauled overhead, a shudder, driven into the floor at 1.7 s (the dust, the shake, the boom), 2.4 s in all. Nothing lands either way. |
| The first half | to half health | The ONE-TWO: a pick on a hero who has gone off to its side (rolled sideways out of the wedge) is followed at once by the WRENCH (the pick's recover cut to 0.35 s; the wrench's 150 degrees catch the sideways roll). Rolling back is out of both; blocking it square, no second. |
| Range answered | any time | No blow begun for 1.2 s and its hero 3 tiles or more off: it drops what was next and goes for them, the LEAP, then a HURL (a cart within 6), then the CRANK, in turn. |
| The second half | a roar at half | As before (plate off, quicker, the adit's small ones, the drag), and now THE RAILS: the next track is picked leaning to its hero, not to itself, every 4.5 s. Stand on the rails and be run down; bait it onto one and it's floored. A HURL is followed by the LEAP at its hero wherever they went (2.2 tiles or more). |
| The fall | dead | To its knees on the pick, swaying, then over on its face at 1.1 s (the shake again), and left lying. |

**Kept:** health, the plate, the party's scaling, the rotation, every old wind-up and floor. Every striped floor is
1.1 s or more (the track's lane was 1.0 s, now 1.2; the lamps still warn 1.6 s). No new words on screen; the shake and
boom are the Doorkeepers' `doorslam`.

**Changed on purpose,** to pay for the new teeth with melee already losing: the overhead 30 to 26, a cart 24 to 20,
the tracks every 6 s to 7.5 in the first half (4 to 4.5 in the second).

**Self-play, six seeds a class, a starter hero at level 1.** "Before" is the old fight with the mended bot.

| Bot | Before: cleared, secs, downs, taken | After: cleared, secs, downs, taken | Hurt most by (after) |
|---|---|---|---|
| Warrior, sword and bash | 1/6, 91, 2.7, 376 | 2/6, 116, 2.7, 397 | overhead 208, hurl 49, fire 32 |
| Warrior, sword and the leap | 1/6, 85, 2.8, 377 | 1/6, 108, 2.8, 397 | overhead 114, cart 84, fire 68 |
| Cleric, mace | 2/6, 96, 2.7, 464 | 1/6, 95, 2.8, 458 | pick 134, overhead 106, crank 65 |
| Mage, wand | 1/6, 108, 2.7, 374 | 1/6, 94, 2.8, 380 | pick 191, crank 47, leap 37 |
| Rogue, daggers | 3/6, 170, 1.7, 287 | 3/6, 174, 1.5, 272 | cart 76, crank 59, hurl 41 |
| Ranger, longbow | 6/6, 49, 0.2, 37 | 6/6, 36, 0, 20 | cart 9, fire 6 |
| Ranger, shortbow | 6/6, 64, 0, 32 | 6/6, 76, 0.2, 81 | overhead 53 |

(With the old bot, before any mending: Warrior 1/6, Cleric 3/6, Mage 0/6, Rogue 1/6, both bows 6/6.)

**What the numbers say plainly: this pass did not reach its aim.** The fight has its new beats and is no harder on
anyone in reach, but a starter melee hero still loses most fights (to the overhead above all, then carts and fire),
and the bows are still barely touched: in the fights the range answer leaps once or twice at most, because a bow's
bot kills it in under 40 s, staggering it with every full draw, and the Haulier is stunned or confused through much
of what is left. The tests show the rule fires as written (`tests/haulteeth.test.ts`); what it needs is a fight long
enough to fire in. Left for the next pass: a level 1 melee bot against an overhead it backs off from (a slip in the
bot or the overhead's turn, unsettled), and a Haulier that shrugs off a bow's second stagger inside a few seconds.

**Next for the Haulier:** watcher strips of the entrance, the one-two and the fall on a phone (not taken in this
pass); the two above; a cart it rides down the rails itself in the second half.

**Second pass, 2026-12-09 (Claude Opus 5.5): still short of the aim for melee, the bows no longer free.**
- *Why melee ate the overhead: the bot, not the boss.* The circle is fair: 1.2 s showing after the 0.2 s pose, and
  it stays where it was thrown (only the boss turns), so a hero hugging it has about 2.1 tiles to walk sideways, half
  the time. The bot lost it three ways: it backed straight off the boss, which from where it stands runs through the
  circle's middle first; it walked out to the very edge, swung, and the lunge carried it back in; and against a wall it
  pushed on till it landed. Mended in `sim/bot/haulsee.ts` (round the body sideways) and `sim/bot/clear.ts` (a step
  clear till it lands, no swing just outside one or while a boss near it rises, round a wall). Overhead hits on a
  Warrior went from every one to one or two a fight.
- *The shrug:* for 10 s after a stagger ends, or after its front is shot DOWN, its POISE fills nothing and a shot cuts
  no strap ("SHRUGS IT OFF", `HAULIER.teeth.shrug`, `sim/poise.ts`). Self-play showed the front shot DOWN (the
  Doorkeepers' straps, which every boss but Hempen has) was the bigger hole: a bow kept it on its back about a third
  of the fight. Blinding neither staggers it nor clears the shrug.
- *Eased:* the overhead 26 to 22, the crank's sparks 16 to 12 and burning 4 s to 3, the tracks every 9 s (5 in phase
  2); the range answer now waits 0.8 s, not 1.2.

| Bot (6 seeds) | First pass: cleared, downs, taken | Second pass: cleared, downs, taken |
|---|---|---|
| Warrior, sword and bash | 2/6, 2.7, 397 | 2/6, 2.3, 359 |
| Warrior, sword and the leap | 1/6, 2.8, 397 | 3/6, 1.7, 293 |
| Cleric, mace | 1/6, 2.8, 458 | 2/6, 2.7, 430 |
| Mage, wand | 1/6, 2.8, 380 | 0/6, 3.0, 390 |
| Rogue, daggers | 3/6, 1.5, 272 | 3/6, 1.0, 212 |
| Ranger, longbow | 6/6, 0, 20 | 6/6, 0.3, 86 |
| Ranger, shortbow | 6/6, 0.2, 81 | 6/6, 0.5, 115 |

Plainly: melee still wins half or less. What is left is not the overhead: the Cleric and the Mage lose most to the red
pick (170 to 190 a fight: the Mage's dodges and the Cleric's blocks of a quick red wedge at level 1), the Warrior to
everything a little (sparks, fire, carts, the hurl), and the fights run over two minutes. Next: read the pick against
a Mage and a Cleric the way the overhead was read here; then, if the bot is right, a melee-only easing (the pick's
wedge or the boss's health) rather than cutting what the bows now meet. Strips (phone): the entrance reads only as
standing up at this size, the one-two's wrench reads, and the fall was not caught (the watcher stops at the kill).

**Third pass, 2026-12-09 (Claude Opus 5.5): bows sweat.** What a bow was doing: its front shots are stopped by the
Haulier's front (the Doorkeepers' door rule) and cut its straps, and two full draws brought it DOWN for the Doorkeepers'
4 s, in which a bow put two crits into a fallen boss (about 220 each): three falls were the whole fight, 41 to 47 s,
the bot standing two or three tiles off and stepping out of each lone answer to range. Now (`HAULIER.teeth`): its
straps take 5 cuts (three full shots), DOWN is 1.6 s, and it gets up into THE CHASE: a far blow chains, the hurl into
the leap (either phase), the leap into the wrench at whoever rolled out of its circle (any side), and the range answer
waits 0.5 s, not 0.8; kept far off, the crank drops a fourth spark circle behind its hero (out diagonally, not
straight back). Level 8, level gear, 6 seeds:

| Bot | Before: cleared, downs, taken | After |
|---|---|---|
| Warrior, sword and bash | 5/6, 1.5, 366 | 4/6, 1.2, 293 (a second run 4/6, 1.7, 376) |
| Warrior, the leap | 6/6, 0.8, 281 | 5/6, 1.2, 349 |
| Cleric | 6/6, 0.7, 375 | 5/6, 1.0, 348 |
| Mage | 5/6, 1.0, 256 | 3/6, 2.3, 436 (a second run 3/6, 2.2, 398) |
| Rogue | 6/6, 0.3, 148 | 6/6, 0.5, 170 |
| Ranger, longbow | 6/6, 0, 38 | 5/6, 0.5, 110 |
| Ranger, shortbow | 6/6, 0, 59 | 6/6, 0.2, 100 |

Plainly: bows now take real damage and go down sometimes. The Mage lost ground (the red pick 160 to 190 a fight, up
from 75): its wand's shots meet the same straps and shorter fall, and it stands in front longer; look at it before
easing anything (a wand could keep the old straps). Strips of the chase not taken in this pass.

**Fourth pass, 2026-12-09 (Claude Opus 5.5): eased in reach, judged at a person's speed.** What killed the Warrior and
the Mage (level 8, level gear, good): the red pick (126 to 189 a fight), then the overhead for the Warrior (about 100)
and the leap and wrench for the Mage (leap up to 220 in a lost fight); in phase 2 the rails' carts (the unnamed
"charge" in the tally, 60 to 110: the track leans to its hero, and a hero pinned at the boss can't leave the lane).
Bows meet none of these much. Eased: the pick 22 to 15 and its wind-up 0.85 to 1.0; the wrench 18 to 15; the overhead
22 to 17, its circle 1.8 to 1.7; the leap's wind-up 0.95 to 1.1 (it was under the game's own 1.1 s striped floor); a
cart 20 to 15; the tracks in phase 2 every 5 s to 6. The far answers (the chase, the crank, the shrug) untouched.

| Bot (6 seeds) | Before (good / average) | After (good / average) |
|---|---|---|
| Warrior, bash | 2 515 / 1 564 | 4 438 / 2 475 |
| Warrior, leap | 2 548 / 1 552 | 3 459 / 3 514 |
| Rogue | 6 137 / 5 277 | 6 90 / 6 188 (average: the overhead still 20) |
| Cleric | 4 491 / 5 375 | 6 215 / 5 353 (average: the overhead still 20) |
| Mage | 3 465 / 1 484 | 3 431 / 1 464 |
| Longbow | 6 40 / 6 168 | 6 59 / 6 181 |
| Shortbow | 6 128 / 6 111 | 6 44 / 6 113 (average: the overhead still 20) |

Plainly: the Warrior is up a win or two, still under the aim at an average person's speed; the Mage did not move. It
takes as many pick hits at 15 as at 22 (about five a fight, over half of the picks thrown at it): the wand bot holds
its cast in reach of a red wedge, which is the bot's play or the Mage's kit, not the pick's size. Next: read the Mage
bot against a red wedge mid-cast before easing more. The bows still win every fight and take 44 to 181.

### Antlers†: the mobile skirmisher

Greyhollow, the Old Park, chapter 2 or 3. A lean named butcher in an antlered skull, quick rather than big. 520 health.

*Arena:* a glade with three hunting stands and oaks.

| Attack | Floor | Answer | Punish |
|---|---|---|---|
| Thrown Spear (from a stand) | red lane, 1.0 s, three in a row | block, jump, blink | when it climbs down |
| Horn | horn raised 1.5 s | any hit breaks it; else 3 wolves come | 1.2 s if broken |
| Antler Rush | striped lane 9, 1.2 s | walk out | 2.0 s if it hits a tree or stand |
| Gore | red wedge, 0.8 s | block, dodge | 0.7 s |

- **Phase 1:** it runs from stand to stand. A GRAB at a stand's foot topples it and throws Antlers down, stunned 1.5 s.
- **Phase 2:** the stands are down and it fights on the ground with whatever wolves are left, 15% faster.
- **The skill check:** switching targets, and breaking the horn.
- **Roles:** range duels it; the holder walks in front of the spears to shield a friend; the Rogue topples stands.
- **Loot:** bows and spears.

### Turnkey†: the arena boss (portcullis, braziers)

Copperdeep, Coldscar's keep top, chapter 3 (the atlas's climax). A named butcher wearing the castle's key-ring. 650 health.

*Arena:* the unlit beacon cresset (a pillar), two braziers, the stair-head portcullis and its winch, and the ladders the Garrison climbs.

| Attack | Floor | Answer | Punish |
|---|---|---|---|
| Ring Spin | striped ring 2.2, 1.4 s | walk out | 1.5 s dizzy |
| Ring Lash | red lane 4, 0.9 s | block, dodge | 0.7 s |
| Turn the Key | a chain rattle, then a striped lane under the arch, 1.5 s | walk out | splits the roof for 12 s |
| Locked In (phase 2) | the Garrison up the ladders every 12 s | GRAB a ladder down | |

- **The split:** a GRAB of 1.5 s at the winch lifts the portcullis early. It never strands a hero alone with Turnkey in a party of two or more.
- **Phase 3** at 25%: a knock into a brazier sets Turnkey alight.
- **The skill check:** fighting while split, and using the knockbacks.
- **Roles:** the holder stays on its side, and someone quick goes for the winch.
- **Loot:** the Coldscar pool (exists).

### Hempen, brought into the format

Greyhollow, Hangman's Wood (built). Called "it". 600 health.

*Arena:* its ground. Four trunks stop the noose and the charge. Two snarers.

| Attack | Floor | Answer | Punish |
|---|---|---|---|
| Noose (exists) | thin red lane, every 8 s, on whoever's furthest from a friend | block (SNAPPED), dodge | 0.8 s |
| Haul | red, 1.2 s, at a hoisted hero | CUT FREE, or stand in front and block | 1.0 s |
| Cleave, Slam | the butcher's | block / walk out | 0.9 / 1.1 s |
| Rope Rain (phase 2) | striped circles under the branches, 1.2 s | walk out | 1.5 s when it drops |

- **The skill check:** staying together.
- **Roles:** the holder stands between Hempen and whoever is furthest from the party.
- **Loot:** the grappling hook (exists).

#### Teeth, 2026-12-09

Kyle: "bosses being scarier... a lot more nuanced." Built and judged with self-play at the level it is met (5, level
gear), not by hand. Numbers `shared/hangtune.ts` HEMPEN_BOSS.teeth and .swing; rules `sim/hempteeth.ts`; poses
`client/three/hempteeth3d.ts`. Written by Claude Opus 5.5.

**What self-play found first.** Soft for everyone. Every class cleared 6 of 6; the bows took 5 to 16 a fight and
killed it in 20 to 28 s; a Warrior with the leap took 45. Nothing answered range (the noose stops at 6 tiles and
only every 8 s), no blow led into another, and phase 2 only added the rain to the rotation. A starter Rogue crashed
the room: a pack rush took a goblin `begin` had declined (`sim/packrush.ts`, guarded). The look: Hempen's sacking
and rope were far paler than the goblins' house tones and bleached to a cream ghost in daylight; the wood's line
for its ground ("There's rope on every branch...") was said over the hero, across the fight.

**The fight now, in beats:**

| Beat | When | What is new |
|---|---|---|
| The entrance | it sees or hears you | Sat hunched on its heels, the hook between its knees. Up in 0.9 s, the hook hauled overhead, driven into the ground at 1.7 s (the shake, the boom), 2.4 s in all. Nothing lands either way. |
| The first half | to half health | The ONE-TWO: a cleave's recover cut to 0.4 s, then a hero who backed out of its reach is NOOSED at once (off the 8 s clock), one still in front SLAMMED. Getting round behind it is out of both; a held block rebounds the cleave, so no second. |
| Range answered | any time | A hero 4 tiles or more off, on its ground, with no blow begun for 0.6 s: THE SWING. Up a rope into the branches and across onto where they stood (a striped circle of 1.3, 1.25 s, 26; in the air its last 0.45 s), then straight into a CLEAVE at whoever stayed close. |
| The second half | a roar at half | IN THE BRANCHES: its first blow after the roar is the swing, then it swings every 5.5 s wherever its hero is; the noose every 5 s, not 8; and alone, each cleave, slam or noose brings a rope down on its hero's own spot 0.6 s in, so blocking where you stand is not enough (a party already had this on a second hero). |
| The fall | dead | To its knees, swaying, then over on its face at 1.1 s (the shake again), and left lying. |

**Kept:** the noose, the haul and CUT FREE, the trunks that stop a rope, the rain, the rotation, POISE, the party's
scaling. Every striped floor is 1.1 s or more and walked out of from the middle in well under 60% of it (the swing's
1.3 at 4.4 tiles a second is 0.3 s). Hempen now shrugs off a second stagger for 10 s, as the Haulier does (`sim/poise.ts`).

**Changed on purpose:** health 600 to 760, the cleave 30 to 34, a rope from the branches 16 to 20.

**Self-play, six seeds a class, level 5, level gear.** "Before" is the old fight (the bot unchanged).

| Bot | Before: cleared, secs, downs, taken | After: cleared, secs, downs, taken |
|---|---|---|
| Warrior, sword and bash | 6/6, 73, 0.3, 139 | 6/6, 106, 1.2, 236 |
| Warrior, sword and the leap | 6/6, 50, 0, 45 | 6/6, 105, 0.7, 168 |
| Cleric, mace | 6/6, 50, 0, 123 | 6/6, 99, 0.7, 245 |
| Mage, wand | 6/6, 77, 0.3, 126 | 6/6, 119, 0.8, 196 |
| Rogue, daggers | 6/6, 73, 1.3, 213 | 4/6, 104, 1.8, 312 |
| Ranger, longbow | 6/6, 20, 0, 16 | 6/6, 26, 0, 8 |
| Ranger, shortbow | 6/6, 28, 0, 5 | 6/6, 61, 0.3, 90 |

(Starter gear at level 5, before: Warrior 6/6 1.3 downs, the leap 6/6, Cleric 6/6, Mage 5/6 1.8 downs, both bows 6/6
and untouched; the Rogue crashed, above.) Melee is hurt most by the one-two's slam and the cleave, then the haul and
the drop from the noose.

**What the numbers say plainly: closer, not there.** Everyone in reach now takes real damage and goes down about
once a fight, and the Rogue loses a third; but the Warriors, the Cleric and the Mage still clear every fight (the aim
was four or five of six). The shortbow is no longer free (90 a fight, the swing's cleave). The longbow is still barely
touched: its bot kills it in 26 s on full draws let go on the flash, and walks out of every swing; the swing fires two
to four times a fight but nothing lands. That is the bot and the longbow, as with the Doorkeepers and the Haulier.

**Next for Hempen:** one more notch for the Warriors, the Cleric and the Mage (the swing's cleave, or the rope under
the hero from the start, not only in phase 2) without the Rogue going under half; a watcher strip of the fall (the
watcher stops at the kill); a rope drawn up into the branches while it swings.

### The Mourner†: the water boss

Greyhollow, the Corpse Road's last coffin stone (atlas). A named butcher in a funeral veil. 650 health.

*Arena:* knee-deep water (0.85 pace), five coffin stones (dry footing, and pillars), the sluice above.

| Attack | Floor | Answer | Punish |
|---|---|---|---|
| Veil Sweep | red 150°, 1.1 s | block, dodge | 0.9 s |
| Go Under | ripples, then a striped circle, 1.4 s | walk out | 1.5 s tangled in its veil |
| Wake | striped lane 3 wide along the water | stand on a stone | |
| Drag (phase 2) | red wedge, 0.9 s | block, dodge; if caught, a friend's GRAB | 1.0 s |

- **The water rises** at 66% and 33%, and the stones become islands.
- **Elements:** storm hits everyone in the water, friends too, so strike when the party is on the stones. Frost makes ice paths, and a surfaced Mourner is FROZEN for 3 s.
- **The skill check:** reading the ripples, and the element play.
- **Roles:** the holder on a stone; the Mage times the storm.
- **Loot:** cloth and rings.

*Next:* the Gnawer at Barrowby's bell (pulling the rope makes it reel; Kyle's call), Slag, the Prior.

### The Listener (the Deep, floor 10): built from docs/design/deep-layer-bosses.md section 1

#### Teeth, 2026-12-09

Kyle: "bosses being scarier... a lot more nuanced." Built and judged with self-play at the level it is met (9, level
gear), not by hand. Numbers `shared/listentune.ts` LISTENER.teeth; rules `sim/listenteeth.ts`; poses
`client/listenpose.ts` (the 2.5D figure reads the same pose). Written by Claude Opus 5.5.

**What self-play found first.** The bot never saw the RISE: `client/selfplay.ts` left out any goblin `carried`, and
the Listener is carried under the floor all through the rise's striped circle, so every melee bot stood in it (a
Warrior lost 236 a fight to it, half its fights). Mended there (a boss under the floor with a blow showing counts).
With the bot mended, melee was about right, the Mage cleared every fight, and the Rogue and both bows were barely
touched (the longbow killed it in 34 s): nothing it did reached a hero kept far off, and nothing followed a dodge.

**The fight now, in beats:**

| Beat | When | What is new |
|---|---|---|
| The entrance | it hears you | Up off the floor in 0.9 s, both fists overhead, beaten down on the floor at 1.7 s (the shake, the boom), 2.4 s in all. Nothing lands either way. |
| The POUNCE | a hero 4.5 tiles or more off, loud, with no blow begun at them for 0.5 s (not oftener than 3.5 s) | A leap across the cave onto the loudest hero's spot: a striped circle of 1.4, 1.3 s, 26; in the air its last 0.45 s. Then straight into the SWEEP (0.45 s on). A hero who leapt clear of the landing is heard: a ROCK instead. |
| The chain | any sweep | A hero who got out of the sweep (a roll is a sound) has a rock thrown at them at once, the sweep's recover cut to 0.4. A hero who blocked it and stayed keeps the old long opening. |
| The second half | the roar at half (the torches out, as before) | THE HUSH, 1.5 s after the roar and every 8 s: it goes still, head down by the floor and cocked over, ears forward, for 1.3 s. Anyone still loud at the end (attacking, rolling, running at full stick, hurt) is POUNCED on at once, from anywhere in the cave. If everyone has gone quiet, it has lost them and walks on. |
| The fall | dead | On its knees clutching its ears, then over at 1.1 s (the shake again). |

**Kept:** the noise rules, the drop and rise, the columns, the shield goblins, the dark, BLINDED doing nothing.
Every new striped floor is 1.1 s or more (the pounce 1.13 s at its quickest) and walked out of from the middle in
well under 60% of it (1.8 tiles at the slowest kit's pace). No new words on screen.

**Changed on purpose:** the sweep's wind-up 0.5 to 0.65 and 20 to 18 (blockers took most of the new chain on it).

**Self-play, six seeds a class, level 9, level gear.** "Before" is the old fight with the mended bot.

| Bot | good, before: cleared, downs, taken | good, after | average, before | average, after |
|---|---|---|---|---|
| Warrior, sword and bash | 5/6, 1.7, 414 | 5/6, 2.2, 487 | 2/6, 2.5, 501 | 4/6, 2.3, 518 |
| Warrior, the leap | 4/6, 1.3, 356 | 6/6, 1.5, 379 | 4/6, 2.0, 509 | 2/6, 2.5, 518 |
| Cleric, mace | 5/6, 1.2, 390 | 5/6, 1.3, 383 | 6/6, 1.3, 451 | 6/6, 1.3, 449 |
| Mage, wand | 6/6, 0.8, 228 | 6/6, 1.2, 247 | 5/6, 1.0, 231 | 3/6, 1.5, 288 |
| Rogue, daggers | 6/6, 0, 59 | 6/6, 0, 51 | 6/6, 0.3, 126 | 6/6, 0.2, 95 |
| Ranger, longbow | 6/6, 0, 8 | 6/6, 0, 44 | 6/6, 0, 32 | 6/6, 0, 56 |
| Ranger, shortbow | 6/6, 0, 7 | 6/6, 0, 2 | 6/6, 0, 31 | 6/6, 0, 10 |

(Measured with the pounce at 1.25 s; it is 1.3 now, for the floor rule in phase 2.) Melee is hurt most by the sweep
after a pounce, the pounce and the charge; the Mage by the sweep, the charge and the rock.

**What the numbers say plainly: melee there, the dodgers and bows not.** The Warriors, the Cleric and the Mage take
real damage and go down once or twice a fight; at `average` the Warrior with the leap (2/6) and the Mage (3/6) are
short of half. The Rogue's and the bows' bots step out of every pounce on the frame and the longbow still ends it in
35 s, so the hush and the far pounce fire (two to six a fight) and land on nothing; the same wall the Doorkeepers,
the Haulier and Hempen met. The bot does not know to go quiet in a hush, so it is always pounced: a player who does
is spared it.

**Next for the Listener:** a pounce that lands with a ring of falling grit past its circle (no single clean step for a
dodger), the hush heard through the floor by the holes, a 2.5D close-up of the fall (the 3D figure still drops as a
goblin does), phone strips of the entrance, the pounce and the hush (not made in this pass).

### The Leechman (the Deep, floor 15): built from docs/design/deep-layer-bosses.md section 2

#### Teeth, 2026-12-09

Judged with self-play at the level it is met (10, level gear, `good` and `average`), not by hand. Numbers
`shared/leechtune.ts` LEECHMAN.teeth; rules `sim/leechteeth.ts`; poses `client/leechpose.ts` (`sink`, which the 2.5D
figure and the flat card both read). Written by Claude Opus 5.5.

**What self-play found first.** The PEAT lane was unfair: striped and unblockable, but it turned with its hero for 70%
of its wind-up (the boss rule `trackAim`), so even a bot with perfect eyes (`--player=machine`) ate it 3 to 5 times a
fight, and it was most of what melee lost (83 to 138 a fight). Now it is heaved where its hero stood as the lane shows
(sim/bosskit.ts, as the Doorkeepers' heave). Past that, nothing touched a hero kept far off: the longbow killed it in
17 s for 2 damage, the Rogue and the shortbow took nothing, the Mage 75. No move followed a dodge.

**The fight now, in beats:**

| Beat | When | What is new |
|---|---|---|
| The entrance | it sees you | It comes up out of the pool over 1 s, both arms high, and slaps them down on the water at 1.6 s (the shake, a splash); 2.3 s in all, nothing lands either way. |
| THE DIVE | a hero 5 tiles or more off for 0.4 s (not oftener than 4 s) | Head first into the water where it stands (0.35 s), gone under (nothing can touch it), and up beneath that hero's spot: a striped circle of 1.2, 1.5 s, 24. It lands in a ring of mud 2.2 tiles out (slows a hero, nothing to it), and goes straight into the WADE. |
| The chain | any WADE | A hero who got clear of the wade (rolled or stepped out past its reach) has THE LINE thrown at once (its rest cut to 0.35 s): hauled back into the punish. A hero who blocked it and stayed keeps the old opening. |
| The second half | the roar at half (the water rises, the logs, as before) | It keeps to the water: a DIVE every 5 s at the furthest hero, near or far (from 2.5 tiles), so the party can't spread out and shoot. Drained by the windlass, it can't dive (or throw the line): turning the windlass is now how you pin it. |
| The fall | dead | It sinks into the pool, and the water slaps shut over it 1 s on (the shake again). |

**Kept:** the line, the leeches, the peat bank's mud, the wading, the windlass, the logs, the small ones from the reeds.
The dive's circle is walked out of from its middle in 0.88 s at the slowest kit's pace even in mud (60% of 1.5 s is 0.9);
it is never quickened in phase 2. No new words on screen.

**Changed on purpose:** health 650 to 720 (the peat lane now fair, melee cleared it too easily).

**Self-play, six seeds a class, level 10, level gear.** "Before" is the old fight; the bot needed no mending (it sees
every move, the dive's circle included, as a floor; it is the peat lane that was wrong).

| Bot | good, before: cleared, downs, taken | good, after | average, before | average, after |
|---|---|---|---|---|
| Warrior, sword and bash | 5/6, 1.2, 238 | 5/6, 1.7, 273 | 2/6, 2.7, 400 | 3/6, 2.3, 354 |
| Warrior, the leap | 6/6, 1.8, 306 | 6/6, 1.7, 223 | 3/6, 2.3, 393 | 3/6, 2.2, 295 |
| Cleric, mace | 5/6, 1.5, 353 | 5/6, 1.0, 230 | 5/6, 1.8, 400 | 6/6, 1.5, 338 |
| Mage, wand | 6/6, 0.3, 75 | 6/6, 0.3, 86 | 6/6, 0.3, 60 | 6/6, 0.3, 102 |
| Rogue, daggers | 6/6, 0, 14 | 6/6, 0, 26 | 6/6, 0, 27 | 6/6, 0, 19 |
| Ranger, longbow | 6/6, 0, 2 (17 s) | 6/6, 0, 0 (24 s) | 6/6, 0, 0 (21 s) | 6/6, 0, 0 (26 s) |
| Ranger, shortbow | 6/6, 0, 0 (31 s) | 6/6, 0, 14 (35 s) | 6/6, 0, 9 (31 s) | 6/6, 0, 6 (35 s) |

Melee is now hurt most by the wade, the punish (the chain's end) and the peat bank, in about equal parts.

**What the numbers say plainly: melee there, the dodgers and bows not.** The Warriors and the Cleric win 5 or 6 of 6 at
`good` and half or more at `average`, going down once or twice a fight. The Mage, the Rogue and both bows step out of
every dive on the frame and roll the wade and the line, so they are barely touched: the wall every boss so far has met.
The dive does cost the longbow its quick kill (17 s to 24 s: it is under the water and can't be shot a third of the time
it is far off). The bot never turns the windlass, so phase 2's answer to the dive is untested by it.

**Next for the Leechman:** something a dodger can't step out of alone (leeches in the dive's mud ring, or a second dive
at a hero who got clear); the bot taught to turn the windlass; phone strips of the entrance (the contact sheet was too far
off to judge the rise), the fall, and a close look at whether the dive's striped circle shows on the hero's spot while it
is under (the dive strip shows it crossing under the water and rising beneath the ranger: scratchpad leechteeth/strips).

## 3. Pacing: splat, then think

**Threat points** (a `THREAT` table by role):

| Tier | Roles | Points |
|---|---|---|
| Chaff | small goblin, wolf, blind hunter | 1 (0.5 in a swarm) |
| Special | archer, hexer, drummer, netter, thief, chalker, snarer, oiler, torch, sapper | 2 (banner 3) |
| Meaty | brute, ironhide, shield, the six below | 4 (logs 5) |
| Heavy | butcher | 8 |
| Elite | base x1.5, +1 an affix | |

**A room's budget** (rooms 1, 2, 3, 4 and on): 14, 20, 26, 30. It's multiplied by:
- the party: 1, 1.4, 1.75, 2.1;
- difficulty: easy 0.8, normal 1, hard 1.2, deep 1.35.

**Caps on screen** (awake within 10 tiles of any hero):

| Party | Threat | Meaty at once | Heavy at once |
|---|---|---|---|
| 1 | 12 | 1 (2 from room 3) | 1 |
| 2 | 16 | 2 | 1 |
| 3 | 20 | 2 | 1 |
| 4 | 24 | 3 | 1 |

**Beats**, laid from the way in:
1. **Splat:** a swarm.
2. **Tactic:** one meaty unit, one backer and some chaff.
3. **Closer** (from room 2): an elite or a heavy.

**Breathing room:**
- A pack that wakes over the cap **holds**: it jeers and bangs at its spot, and comes when the threat on screen drops under 60% of the cap, or after 12 s.
- Coming within 3 tiles of a held pack, or hitting it, frees it at once.
- Holds and the beacon: a wave comes when the threat on screen is under 40% of the cap, or after 12 s. Every third wave is followed by 6 s of quiet, with the horn silent.

**Where the budget goes:**

| | Chaff | Specials | Meaty, heavy |
|---|---|---|---|
| Easy | 70% | 15% | 15% |
| Normal | 60% | 15% | 25% |
| Hard, deep | 50% | 20% | 30% |
| Party of 3 or 4 | +5% | same | up to the cap |

### Elites (existing goblins, 1 to 3 affixes)

The chance is 25% for a meaty goblin from room 2 (10% till 2026-12-08, and still on a Deep floor), plus 5% a point of ruin. At most two elites a room on a medium or long job and on a deep job, one on a short one (one a room till 2026-12-08). Each affix shows on the body. A medium or long job with no boss ends on a champion (shared/champions.ts; docs/design/teeth.md slice 3).

| Affix† | You see | It does | Counter |
|---|---|---|---|
| Plated | grey plates | the ironhide rule | charged blow, perfect, storm |
| Quick | dust at its heels | 1.25x pace, 0.85x wind-ups (never under the floors) | keep a guard up |
| Oil-soaked | a dark sheen | bursts (striped, 1.0 s) if set alight | burn it inside its own pack |
| Hornblower | a horn at its belt | calls 3 chaff at half health | burst it down, or interrupt the horn |
| Gorging | blood to the chin | eats a body in 2 s to heal 30% | burn the dead |
| Smouldering | embers | a striped ring 1.2 s after it dies | walk out after the kill |

### Six new meaty units

| Unit† | Health | Its one thing | Floor | Answer |
|---|---|---|---|---|
| Doorman | 120 | a barn door: its front takes nothing | red bash, 1.0 s | flank it |
| Swingle | 100 | spins a flail, then reels 1.5 s | striped ring, 1.3 s | walk out, then punish |
| Forker | 90 | pitchfork reach, pushes you off | red lane 3, 0.9 s | get inside 1.2 tiles |
| Kegman | 70 | an oil keg on its back | striped burst 1.0 s after it dies | shoot the keg inside its pack |
| Pouncer | 80 | leaps from 5 tiles | striped circle 1.2 s, then red | walk out; 1.0 s stuck on landing |
| Gorger | 110 | eats your kills: +20% size, health and damage, up to 3 times | a body pulled in for 1.5 s | burn the bodies, or kill it first |

The Gorger makes splatting chaff a choice.

### What changes in the composer

- **`shared/encounters.ts`:**
  - `THREAT` and `TIER` by role.
  - Templates gain `beat` ('splat', 'tactic' or 'closer') and an `elite` chance.
  - Six new templates.
  - In `ENCOUNTER`, `specials` becomes `budget`, plus `party`, `difficulty`, `onScreen`, `meaty` and `share`.
- **`shared/encounter.ts composeRoom`:**
  - `left` counts threat, not specials.
  - Bands get beats in order from the way in.
  - `fits` filters by beat, the meaty cap and the threat left.
  - `lay` fills chaff to the beat's share.
  - Elites roll on their own stream.
- **`sim/packs.ts scalePacks`:** extra chaff comes from the party's budget, not a flat 0.5. The centrepiece's +35% stays. `more` joins only under the meaty cap.
- **New `sim/pacing.ts`:** the threat on screen each tick, and a `held` field on goblins over the cap, sent as a patch.
- **`sim/expedwave.ts`:** waves are sized by threat, with the 40% rule and the quiet.
- **Measuring:**
  - `scripts/encounters/measure.ts` adds threat on screen (mean, p90, max) and seconds over the cap, before and after.
  - The tests cover the caps, the beats, and a held pack freed by a hit.
  - The layout-3 and expedition pins move: re-pin after checking that only goblins changed.

## 4. Rollout, smallest high-value first

1. **The pacing budget**, plus the parry fallout. Measure before and after.
2. **The boss kit, and the Doorkeepers:**
   - POISE and BRACED;
   - the boss plate and its pips;
   - one clock a hero, and the 0.15 s grace;
   - the `boss` relic source and the sure chest;
   - the barn, as a hunt.
3. **Elites:** Plated, Quick and Gorging, then the rest.
4. **Meaty units:** the Doorman, Swingle and Forker, then the Kegman, Pouncer and Gorger, each through `debut.ts`.
5. **Hempen into the format** (cheap: the zone exists). Built 2026-11-06: DECISIONS "Hempen in the boss format".
6. **The Haulier**, with the Open Cut.
7. **Turnkey**, with Coldscar's Inner Ward.
8. **Antlers** with the Old Park, then **the Mourner** with the Corpse Road.

*For Kyle:* BRACED; the 0.15 s grace; a sure relic on a hero's first kill of a named butcher; the Gnawer's bell; every † name.

## Kyle's notes on pacing (2026-11-05, after reading this)

- Mini-bosses work too: tougher goblins that take a few good hits, between the chaff and a full boss.
- Scale a bigger party mostly with more health and harder hits on the goblins, not more goblins. Mobs to
  splat are still fun sometimes, so keep some swarm beats.
- Kiting is too easy right now. Answer it in the pacing slice: goblins that close gaps (lunges, leaps,
  thrown nets, a sprint after the first few seconds of a chase), flankers that cut you off, archers and
  throwers that punish running in the open, and packs that spread to surround rather than file after you.

