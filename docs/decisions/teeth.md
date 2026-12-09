# Teeth: decisions

## 2026-12-08: the pass set out, slices 0 and 1 begun

Kyle will not playtest by hand: "not playtesting unless we have a way to test it ourselves", and asked for better
maps with fewer hiding trees, more interesting enemies, scarier and more nuanced bosses (the board's too), a more
interesting land outside the gate, quest lines that say what's next, a gate that looks like one, and what became of
raids. Found: elites are one meaty goblin in ten, one a room; mini-bosses only in the Open Cut and Lowfurrow's mini
quests; five bosses built of the eight planned, one hunt on the board. The plan is docs/design/teeth.md. Builders
(his word: spend the Fable credit): the self-play tools on Fable, the North Gate on Sonnet. Claude Fable 5.2.

## 2026-12-08: slice 1 in, the North Gate is a gatehouse (317337bb, a Sonnet builder)

Two battlemented towers either side of a three-tile round arch, a wall-walk over it, arrow slits, the Last Lantern's
banner on each tower, the portcullis raised with its feet showing, two iron-bound doors open inward, the cobbles
running back out of sight, a torch each side. One painter for both views (client/gatepaint.ts, gatestone.ts,
gatepass.ts; shared/gatehouse.ts; three/gatehouse3d.ts as screen-mapped quads, no boxes); `GameMap.gate` set in
town.ts and layouttown.ts. The spot, the prompt, GO OUT and collision as they were. Seen by the main chat on a phone
in 2.5D by day and night: it reads as a gate. Open: the Mage Tower's stepped roof (an old boxy asset) stands in front
of the gate's east tower, so only the west one shows whole; the doors never shut (GATE_OPEN is 1, nobody is kept in
today). Slice 2 (trees on every map) begun, Sonnet. Claude Fable 5.2.

## 2026-12-08: more asked, queued

Kyle: the enchanter (Old Merren) inside the Mage's tower as the wizard on the left, a pass on all his lines ("says
weird stuff about the church": the chapel line under his panel); panels that show two closes or a close and a back;
errands to a trainer who then says nothing; the smithing game remade on the beat, part by part of one weapon
(docs/design/forge-on-the-beat.md); an early errand to the smith. Added to teeth.md as 7 to 11. The lore keeper has
Merren's lines. For Pastimes redone: the anvil's three strikes (forgestrike.ts, anvilmode.ts, anvilview.ts) are to be
replaced; the shift follows later. Claude Fable 5.2.

## 2026-12-08: slice 2 in (trees on every map, 4bfcc039, a Sonnet builder), and Old Merren moved into the tower

**Trees.** One rule (shared/treetops.ts, pure): a pine, tree or dead tree is drawn as only its top when ground a hero
can reach lies north of it within its picture's reach; a tree with reachable ground close south of it is in the play
space and stays whole unless a door, the way out, a station, a shrine, a well, a person or a scene is behind it; a
map's last rows always become tops. Run once a map on the client (three/treetops.ts `markTops`, a flood of reachable
ground from shared/reach.ts), so the sim's data and the goldens are untouched. It marks 8 to 56 trees on Sallow Carr,
the High Wood, Lowfurrow, Tollan, the Hangman's Wood and the farm room. Not right yet: Sallow Carr's second map (a
canopy over ground you walk among: the rule keeps those whole) and the North Fields (169 trees, none marked, all
counted as inside the play space). Shots in the scratchpad (trees/).

**Old Merren** (main chat): out of the street (town.ts, layoutmove.ts, layouttown.ts) and into THE TOWER on the left
(townhalls.ts; in the big room he takes the place of the mute wizard who stood there, bighalls.ts), drawn in a tower
robe; his errand points at the tower's door. Every line through the lore keeper and the line editor: he "puts fire on
it" and it "wears off", nothing of the street, the wheel or the tallow, and the chapel line is off his panel (banked
in the bible for Old Wenna). The bible has "Old Merren in the tower". Claude Fable 5.2.

## 2026-12-08: slice 0 in, self-play (dac73790, a Fable builder); what it saw first

`npx tsx scripts/selfplay.ts <scenario>` (numbers, about 4 s a fight) and `node scripts/watch.cjs <scenario>` (the real
page on a phone in 2.5D: contact sheets, close strips, `--pose=` for one move); docs/selfplay.md; the bot's brain is
src/sim/bot/ (tests/bossbot.ts re-exports it). The bot uses the leap, the counter and the claws. Limits in the doc:
starter gear at any level, a party shares one kit, its holds are always perfect; compare runs with each other.

Seen by it, and by the main chat in the sheets:
- **Bosses are in three looks,** which is Kyle's "both 3d and 2d versions": the Doorkeepers jointed pixel figures, the
  Haulier built of boxes (a green cube), the Listener and the Leechman faceted. No boss is drawn twice.
- **The Haulier's overhead** throws a flat shape about five tiles across, white then orange-red, over boss and hero
  for half a second. A bug to find.
- **Hempen** is pale and see-through, its intro line lying over the fight in big letters.
- **Leap and counter** start with two frames of a different front-facing figure, sword gone; the leap has no landing
  pose and STUNNED and LEAP 19 pile on each other; the counter stance looks like standing idle.
- **Claws:** the pounce's landing cut shows no swing under a pile of words; plain slashes are a small arm poke.
- On a phone a small room (the Great Barn) is a small box in a black screen.

Also in tonight: each trainer has a word for every other class that walks in (client/elsewherewords.ts: twenty lines
and five tails from the lore keeper, through the line editor: advice from their own craft and a jab; where your own
trainer is, only until you've met them). Running: errands that land and the forge errand (Sonnet), the Doorkeepers
with teeth (Fable). Builders no longer run the whole suite each; the main chat runs it for all. Claude Fable 5.2.

## 2026-12-08: item 8 in, errands that land and the forge errand (c9e4d215, a Sonnet builder)

**A trainer who says nothing:** tests/errandtalk.test.ts walks every errand that sends a hero to their trainer, for
all five classes, with the real Game. 37 cases failed on main: a new skill's errand (levels 3, 5, 7) opened the plain
training screen and cleared silently; skill news with a quest in one visit spoke only the quest; the Rogue's Deep
skill news was silent; a job reported at level 3 or more got no word; a Field Barn report with a quest handed in was
unnamed; a Cleric's cold-censer line swallowed the rest. Now the trainer says the line first (client/trainertalk.ts,
townui.ts) and a TRAINING button follows when there is skill news.

**The forge errand** (`forge`: shared/forgeerrand.ts, client/forgeerrandwords.ts): given once, by a note from the
runner, after the first job is done and the trainer has heard of it (a +1 on a plain weapon is 75c and 2 steel; the
first job and the early errands pay about 105c; steel comes from melting gear); done when Halvard's panel opens; never
given, and dropped, once the weapon in hand is +1. Mages too (a plus works on a wand or a staff).

Its placeholder lines (the trainers' job and skill words, the forge errand's) are with the lore keeper. Running: one
way out of every panel (Sonnet), the Doorkeepers (Fable). Claude Fable 5.2.

## 2026-12-08: item 9 in, one way out of every panel (426d802f, a Sonnet builder)

scripts/panel-audit.cjs opened 133 panel states on a phone: 51 broke the rule, 47 of them a sub-screen with both BACK
and CLOSE (the Reliquary, Odric's shelf, Titles, the shift, the Public Works screens and the Statue, the arm
wrestlers), Dorcas with a BACK and a CLOSE that did the same, the shield screen with DONE, BACK and CLOSE. The rule,
at the top of client/panels.ts and enforced once in `Panel.show` (client/panelout.ts `oneWayOut`): a top-level panel
has one CLOSE; a sub-screen one BACK and no CLOSE; a question its two answers and no third; the leave control is the
last button, and Escape presses it. After: 0 of 133. Labels: the shield's and the hound's DONE are SAVE (they save);
the pastimes' and the job-done card's own leaving words are CLOSE (they only shut the card). Not reached by the audit:
the pack (its corner X), the death card, the Deep's gate, options, hero select, trade, the compare view; the party
queue's LEAVE and NEVER MIND are left (not a Panel). The words for the trainers' job and skill news and the forge
errand are in, through the lore keeper and the line editor. Running: the Doorkeepers (Fable), the Haulier in the
jointed look and its flash (Fable). Claude Fable 5.2.

## 2026-12-08: slice 4, the Doorkeepers with teeth (5852eaaf, a Fable builder)

Judged by self-play. **The safe habit found:** range (a bow circling at 4 to 5 tiles took nothing), and for blockers
the fight was chip (50 jabs a fight). **Now:** an entrance (the pair sit by the stores with the doors on the floor,
get up, bring a door down at 1.7 s: shake, boom, the plate); a first half with fewer jabs and a sweep or vault that
chains into a bash (a held block of the first cancels the second); a second half at 60 percent of the pair (a 2 s
roar): the wall herds to the hero's far side, the pair close the VICE (a striped lane from each side, both stunned
2 s after), a lock ends in a spin; against range the wall HEAVES a grain sack onto the furthest hero's spot and the
mover vaults at, then charges, anyone over 4.2 tiles off; the survivor takes up its partner's door (LATCH alone holds
ground, HASP alone chases). No new word on screen. Design in docs/plans/bosses.md, "Teeth, 2026-12-08"; two of Kyle's
older calls loosened there on purpose (a jab between every big blow is now one in four or five; the survivor spins
less), and jab 8 to 7, bash 16 to 14, locks 9 s apart.

**Numbers** (cleared of 6, seconds, downs, damage taken; old fight with the mended bot, then new): Warrior sword
5/6 143 s 2.0 320, then 3/6 125 s 2.3 312; Warrior with the leap 6/6 123 s 1.3 232; Cleric 5/6 87 s, then 5/6 99 s;
Mage 5/6 2.2 downs, then 6/6 1.0; Rogue 6/6 0 downs 40 taken, then 17; longbow 6/6 38 s 5 taken, then 43 s 22; two
Warriors 4/6, then 1/6; four Warriors 3/6, then 1/6 (half their damage is each other's swords: a bot fault).
**Where it misses:** the Rogue and the Ranger bots dodge on the frame and are barely touched; the longbow blinds on
every perfect shot, which a boss takes as a stun, and ends it in 43 s; a starter-gear Warrior clears less than before.
The bot's brain was mended for all bosses (it walked back under a charge, never read the quake's circles, stood in a
thrown circle). Seen in the sheets by the main chat: the entrance and the vice read. Next for this boss: a second
blinding inside a few seconds shrugged off; the charge's end for a blocker pinned on a post; a pose for the roars.
Running: the Haulier's look (Fable), champions and elites in jobs (Fable). Claude Fable 5.2.

## 2026-12-08: the Haulier in the Doorkeepers' look, its flash found (364b2187, a Fable builder)

**The flash** was the pick head's red glint: a part sized by its own scale, which the pose overwrote with 0.6 to 2,
making a ball about twelve tiles across (white on a hit) in every pick, overhead, leap and wrench wind-up. Fixed.
Two more faults found and fixed: the Haulier's pick and wrench drew no red wedge in 2.5D (three/tell3d.ts took it for
a small goblin); ore carts had no model in 2.5D at all, so track carts and the hurled cart were invisible (a plain box
cart in props3d.ts for now, not yet a tile-way card).

**The figure** (haulier3d.ts, haulgear3d.ts, haulierpose3d.ts, hauliermoves3d.ts): a stooped ironhide on the
Doorkeepers' parts and palette: a humped back under a wooden yoke with hook chains, crossed straps, a tow chain, long
arms, a tusked skull with lime eyes under a smelter's cap, a big ore pick; the second phase sheds the plate (horns,
red eyes). Every move posed. Seen by the main chat in the strips: it reads as the same game as the Doorkeepers, the
wedge and the circle show, the giant shape is gone. Left: its back goes bright lime under the lamps when bent; the
wrench's rip, the roar, stagger and death not judged; the pick snaps to its back at the start of three moves.
**Next of the same:** the Listener needs only a palette pull to the olive family; the Leechman's bright saturated green
reads as another game (palette and a darker read). Also seen: a hit turns a whole figure into a solid white blob for
several frames, which is part of Kyle's "squishy": in the goblin slice. Running: champions and elites in jobs (Fable),
goblins with an edge (Fable). Queued: blind as confusion with the Doorkeepers' second pass. Claude Fable 5.2.

## 2026-12-08: goblins with an edge (item 13) landed, 8cafadb9

Started on Fable, finished on Opus after Fable's limit. Harder heads, darker clothes, bone points and claws, weapons
with a pale edge; wind-ups snap and hold, then one arc; a hit is one white frame on the body's own shape (no more
solid blob), a snap back along the blow, cuts that stay, sparks and blood thrown the blow's way; deaths drop. The
killing blow's white was timed on the death clock that hitstop freezes, so it lasted three frames; now room time.
Looked at the before and after strips myself (scrapper tap): the blob is gone and the goblin reads darker and meaner.
Left: a goblin cut in two crawls and can read as standing from this camera; damage numbers clear a frame late.
Watcher stage: `node scripts/watch.cjs --pose=gob-tap --foe=scrapper` (also idle, walk, windup, heavy, stagger,
knock, die, dieheavy).

Claude Opus 5.5

## 2026-12-08: champions and more elites in jobs (slice 3) landed, eb6f7268

Started on Fable, finished on Opus. Elites about one meaty goblin in four from room 2, up to two a room on medium and
long; every room from the second asks for one of the six meaty sorts, so no two chaff-only rooms run. A champion in the
last room of every medium and long board job with no boss: WINNOW (flail ring, then staggers), LONG LOPE (leaps where
you stood, then stuck), OLD TINES (long jab down a line), COOPER (a keg goes up at each third of its health and as it
dies). Two butchers' health alone, scaled by PARTY.boss; call and entrance, plate, better chest, a recap row.
Self-play (8 seeds, level 1): chaff-only rooms 3 in 15 to 0; elites a job 0.13 to 0.5; champions met 40, cleared 36;
job time up within about a quarter (medium Mage +19%). Words through lore-keeper and line-editor: TALLOW became COOPER
(tallow is an off-screen word, and too near the Tally Man). Open: OLD TINES' lane may not draw in 2.5D (with the blind
builder). Bible note from the lore keeper: champions are not butchers, never "hunt" or "named" on screen, no sliver.

Claude Opus 5.5

## 2026-12-08: the leap, counter and claws drawn properly, c22606ad

The rig never posed a skill's wind-up, the leap in the air or the pounce in flight, so the old box figure leaked
through (the "wrong first frames"). New src/client/three/skillrig3d.ts: the leap crouches, rises, tucks and lands
hard (held 0.22 s); the counter is a wide low planted stance, shield square, and the catch flashes and jolts it; the
claws rake in three wide cuts with a trail 2.8 times the blade's width; the pounce coils, flies low, turns in the air
and lands raking the goblin's back. Drawing only. Looked at the leap and claws strips myself: both read at phone size.
Left: the counter's answer is the shield bash at the room's own 0.8 s, which reads slow; old box pose files
(leappose3d.ts, counterpose3d.ts) still run first and are overwritten.

Claude Opus 5.5

## 2026-12-08: blind is confusion (item 14) and the Doorkeepers' second pass (item 12), 3165a8b5

Blind no longer stuns (sim/confuse.ts, BLIND in shared/ranger.ts). A blinded goblin or boss goes for the nearest hero
or goblin within 4 tiles, its aim thrown off by a seeded angle (55 degrees a goblin, 35 a boss), its steps veering;
the red floor shows exactly where the blow lands, and it hurts goblins too (a horn cut short, a Kegman's keg dropped).
A boss turns on its partner only when it is nearer, within 2.5 tiles, for half damage; the Listener untouched.
Sources: the longbow's perfect arrow, and LANTERN LIGHT (1.5 s blind for small goblins, was a 1 s stun).
Rule against chaining: a new blind lands only after the last ran out plus a rest, 4 s a goblin, 10 s a boss.
Doorkeepers: the charge into a hero pinned on a wall or post lands at 60% and stops (sim/pinned.ts); the bot's dodge
has a seeded human error (0.08 s spread, src/sim/bot/slip.ts). OLD TINES' lane now draws in 2.5D (champions were
counted as small stabbers). A crash in the Doorkeepers' quake when an attack ended part way, fixed.
Doorkeepers, 6 seeds: Warrior 3/6 to 5/6 cleared; Healer 5 to 6; Mage 6 (slower, 96 to 111 s); Rogue and Ranger still
never go down; the longbow 43 to 35 s (its speed is the bow's damage, not the blinds: open).
Left: roar poses; a close strip of a blinded pack.

Claude Opus 5.5

## 2026-12-08: the forge on the beat, slice 1 (item 10), e79b6ead

An upgrade at Halvard's anvil is now a call and answer on the beat in place of the three strikes: a count-in, then
DRAW IT OUT, SHAPE IT, THE EDGE, THE POINT, THE QUENCH, the blade drawn by code taking shape part by part; about 39 s
at +1, 84 a minute, 6 quicker a plus. Heard (bellows, his taps, on the audio clock less the speaker lag) and seen (a
row of marks over the arch, the glow swelling on the beat). Rules src/shared/forgebeat.ts, forgeparts.ts; the old
temper formula is now temperFor(q, seed), so a perfect run gives what three clean strikes did; price and plus unchanged.
Bots (100 seeds): within 0.05 s quality 1.0; within 0.12 s 0.83; always 0.1 s late 0.5; random 0.12; mashing 0.28.
Looked at the phone sheet myself: reads well. Words through lore-keeper and line-editor: the hint is now
"HALVARD TAPS A RHYTHM. TAP IT BACK ON THE BEAT". Next slices: the other weapon families and armour, the plus ladder
(busier patterns), the phone lag check, the end card by part.

Claude Opus 5.5

## 2026-12-08: the claws' Rupture and Hamstring, c487c33d

Kyle asked whether plain bleed was the right default for the claws; my pick, Rupture with Hamstring, went in. A pounce
landing on a goblin with all 5 claw stacks bursts them: the bleed they had left plus 60 (at most 108), a 0.8 s stagger,
stacks cleared, RUPTURE over it in red. A goblin with claw stacks turns and walks 4% slower a stack (20% at 5); bosses
not at all. The bot now pounces on full stacks (not on bosses). job:medium, 6 seeds: claws 208 s against the daggers'
205 s (were well behind on damage); Doorkeepers unchanged at 62 s, 6 of 6. Words through the lore keeper: the card
reads "Pounce on 5 bleeds: rupture". Looked at the strip: the burst reads; the words over a goblin pile up (RUPTURE,
BACKSTAB and others in one spot), and a "1,000" shows on the strip's held goblin (likely the pose stage's, not the game).

Claude Opus 5.5

## 2026-12-08: the land outside the gate, finds (slice 5a), 72e3e6fa

Three finds on the North Fields, laid last on their own seeded Rng (shared/finds.ts; the room's record sim/finds.ts,
sent to the party; any player settles one for all): a cart on its side with three looters (kill them and the carter
sets down a chest and tells you where another find lies); goblins asleep by a fire (keep clear past half sight and
they sleep; open their hoard for a chest and they wake); an old watchtower (stand at its stair and it names the
nearest shelter, and the land's map shows the shelters and the finds). New each trip (the day seed). Self-play land:
nothing broken, downs 0.5 to 0. Words through lore-keeper and line-editor (the carter swears "Burn me" and calls
goblins the hungry; "stash" became "hoard"). Lore notes for the bible: the carter is a townsman or camp trader, never
bringing goods in; the camps are separate from dens and never explained; the watchtower is old, blank, never "the tower".
Left: finds on the Fen and the High Wood; the flat view's tower is a slab; the carter stays crouched; no board rumour.

Claude Opus 5.5

## 2026-12-08: a thread to follow (item 6), 7a5f3447

One line in the goal line's folded spot, in town and on the land: the single next thing worth doing in capitals and why
under it, picked by a pure rule (src/shared/thread.ts) from the hero's own progress in a fixed order (report a quest,
hand in a bounty, the first chain, the trainer's word, town errands, the north fields, the quest in hand, bounties,
the council vote, the first descent, Barrowby's Bell, the dens that open the grate, the board toward the next level).
tests/thread.test.ts walks a fresh hero of every class along it, every step reachable. The audit
(scratchpad/thread/audit.md) found dead ends after the first job, the forge, Merren, q3 to q5, bounties and chapter 1's
vote; two "next"s at once at levels 3 and 5; the Deep pointed at while the grate was shut. Words through the lore
keeper: gold never coin, recharge never fill. The line got a dark backing; it sat bare over the town's art.
Left: nothing records beating the Doorkeepers' hunt, so the thread skips it; no thread before the runner comes; the
trainers still hand over several things in one visit; the TOWN HASTE badge sits under the line.

Claude Opus 5.5

## 2026-12-08: the Listener and the Leechman in the house look, the ore cart drawn, 137db39b

The Listener's skin, cloth and ears pulled to the Doorkeepers' olive and dark browns (shape, rock and white eyes kept);
the Leechman's lime is now a dark mossy olive that still reads on black water. The ore cart is drawn the tile way
(src/client/tileorecart.ts, a side and an end view; three/cartcard3d.ts stands it up, a thrown cart tumbles), every cart
including the one the Haulier throws. The Haulier's hump no longer goes lime under the lamps; its pick swings to its
back over 0.22 s instead of snapping. Looked at the hurl strip: the cart reads as a mine cart. Seen there too: a hit on
the Haulier still turns its whole body into a white blob for a frame, as goblins did before their pass.
Left: the flat view's Listener and Leechman keep their old colours; hauliermoves3d.ts is 215 lines.

Claude Opus 5.5

## 2026-12-08: trees that hide nobody, the maps left over (item 1), 965c67b4

Why two maps were missed: the drawing's ground flood (shared/reach.ts walkedFn) took duckboards for solid, so Sallow
Carr 2 and the Fen had no walkable ground under their trees; on the North Fields every tree has ground both sides, and
the old rule kept such trees whole. Now walkedFn walks boards and nets as movement does, and a tree among the play space
draws only its top when open ground (walkable, 1.75 tiles from any trunk: a road, boards, a clearing) lies straight
behind it; trees deep in a stand and the forest walls stay whole. The finds and sleepers count as things to see.
Tops now: Sallow Carr 2 98 of 567 (was 53); North Fields 111 of 164 (was 0); Fen 122 of 213 (0); High Wood 266 of 426
(28). Looked at Sallow Carr 2's camp and the North Fields' wood before and after: the camp now shows; the road reads.
Watch: High Wood's sparse Struck Oaks now reads more like a meadow. Possible room bug for whoever owns reach.ts: the
room's own walkable grid (grid(), outOfBounds, reachable) still takes boards for solid.

Claude Opus 5.5

## 2026-12-08: bosses flash like goblins; the Mage Tower's roof, ebf146ef

All-white on a body the Haulier's size still read as a pale blob, so bosses and champions (e.boss, e.champ, the
Doorkeepers, the Haulier) push their own colours about 62% toward white for one frame, outline kept, straps and pick
still showing (pixmat.ts, rig.ts flash(..., big)), with a small jolt along the blow (bossjolt3d.ts) in place of a
goblin's snap. Looked at the Haulier's hurl strip: the hit frames now show the body's detail. The Mage Tower's stack
of boxes is a four-sided slate spire drawn the tile way (towerroof3d.ts), 4.5 tiles, kept below the gate's east tower
on screen by geometry; the builder's gate shot forced the camera and hid the gate under the HUD, so it is unconfirmed
on screen. Left: the Doorkeepers' door flashes as a pale patch; houses3d.ts is 252 lines.

Claude Opus 5.5

## 2026-12-08: the forge on the beat, slice 2, a282f3ad

Each family has five parts judged alike and its own picture drawn by code (headart, bowart, staffart, armourart;
forgeparts.ts familyOf): blades; hafted heads (DRAW THE HEAD, PUNCH THE SOCKET, THE FLANGES, THE TOP); bows (BEAT THE
PLATE, THE NOCKS, THE HEADS, THE BARBS); staves, wands and censers (DRAW THE FERRULE, BEND THE BASKET, THE PRONGS, FIT
THE COLLAR); armour, any worn piece (BEAT IT FLAT, DISH IT, THE RIVETS, ROLL THE RIM); each ends in THE QUENCH. The plus
ladder (forgeladder.ts): on the beat at +1 and +2, off-beats from +3, two-bar patterns at +5; 15 to 30 blows, 32 to 40 s.
Bots, 100 seeds a plus: within 0.12 s holds 0.82 to 0.84 at every plus; random 0.10 to 0.15. A lag check once a device
(TAP TO THE BELLOWS, two taps, capped 0.25 s, skippable, localStorage relic.forgelag). An end card marks each part
CLEAN, NEAR ENOUGH or TOO COLD before the upgrade card. Words through the lore keeper: THE CROWN (a banned word), SET THE
STONE (a staff holds no stone; its picture's stone is now a steel collar), PUNCH THE EYE, the CLAWS and the CAGE renamed.
Left: rings use the armour plate's parts; a skipped lag check can't be redone; the forge's top bar cuts off HAND IT BACK
under long item names. Lore note: Halvard makes steel fittings for wands, staves and censers, no stone, no charge.

Claude Opus 5.5

## 2026-12-09: finds on the Fen and the High Wood; boards in the room's grid, c6e2ed81

The suspected bug was real: shared/reach.ts grid() and inSolid took duckboards, nets and reeds for solid, and deep
water under a laid log for uncrossable. Only sim/dread.ts and sim/travel.ts ringSpot read them, and the dread is off,
so it barely showed; with the dread back, a hero on Sallow Carr 2's boards would have been "out of bounds". Now they
use movement's own solid() and cross a laid log as collide does (tests/reachboards.test.ts). Finds on the Fen (camp on
the bog edge, a cart by the Staithe track that may stand in the shallows, a tower south of the chapel) and the High Wood
(a cart by the lanes, a camp in the Struck Oaks or Old Trees, a tower past the lanes), off banks, boards and the way in.
Self-play land on each: nothing broken. Left: the looters are the North Fields' farm-tool goblins on every land.

Claude Opus 5.5

## 2026-12-09: polish: words over a goblin, the forge's bar, the Doorkeepers on the thread, 1c3ab02c

Quick words landing on one body within 0.25 s stack upward with a gap (client/saystack.ts): the payoff word nearest
(RUPTURE, SKEWERED, PERFECT, BACKSTAB, AMBUSH, COUNTER, GUARD BREAK, LAST SECOND, CRIT), numbers added into one above,
minor calls on top in the small capitals. The "1,000" on the rupture strip was real: a 22 and a 100 drawn on one spot;
they now merge to 122. The forge's top bar cuts a long piece's name with dots and always shows HAND IT BACK. Winning the
board's Doorkeepers hunt is recorded (Profile.hunts, old saves load); the thread shows it after the bell and the vote,
before the Deep: "HUNT THE DOORKEEPERS FROM THE BOARD", "They sit in the great barn at Lowfurrow Fields" (lore keeper).

Claude Opus 5.5

## 2026-12-09: full suite after tonight's builders

2,700-odd tests; 23 red, all but one expected: the parity checks. The finds added a synced collection (`finds` in
client/snap.ts COLLS), so the reference copy of the old encoder (tests/perfref/snap.ts) gets the same entry; and the
seeded-fight hashes were re-recorded (RECORD_PARITY=1) for the rules changed on purpose tonight (blind as confusion,
Rupture and Hamstring, the champions, the boards in the room's grid). Open, for whoever owns gear levels: tests/rarity.test.ts
now fails alone too, 1.30 against 1.25 (a level-10 party finds the rare three that much more often than a level-1 one;
was 1.25 at the edge before). Likely the champions' better chests and the extra elites; not loosened here.

Claude Opus 5.5

## 2026-12-09: the Haulier's teeth, first pass, aac7b4d0 (missed its target)

New: an entrance (sat on the ore, up and the pick into the floor), a one-two (roll sideways out of the pick and the
wrench follows), an answer to range (3 tiles off and no blow for 1.2 s: leap, then hurl a cart, then crank, in turn),
a second phase (tracks laid near its hero; a hurl then a leap), a death (knees, then face down). Paid for with the
overhead 30 to 26, the cart 24 to 20, tracks less often; the track's lane striped 1.2 s. The bot learned to see lanes,
carts, sparks and fire, and that the overhead's circle is left straight back (sim/bot/haulsee.ts).
Self-play, wins of 6: melee 1 to 3 (Warrior 2, Cleric 1, Mage 1, Rogue 3), down nearly three times; both bows 6 of 6
nearly untouched (they stagger it 1.5 to 8 times a fight). So it is still a wall for melee and nothing for bows.
Next pass: it shrugs off a second stagger within a few seconds; find why melee still eats the overhead after backing off;
strips of the new poses (none looked at yet).

Claude Opus 5.5

## 2026-12-09: the Haulier, second pass, 5fdb2a62 (half met)

Melee eating the overhead was the bot's fault: the striped circle is fair (1.2 s, 2.1 tiles to walk sideways) and does
not turn with you; the bot backed through its middle, lunged back in from its edge, or pushed into a wall. Mended in
sim/bot/haulsee.ts and sim/bot/clear.ts. Bows: for 10 s after a stagger, or after a front shot knocks it DOWN through its
straps (sim/doorwall.ts, the rule most bosses share), its POISE fills nothing ("SHRUGS IT OFF"). Eased: overhead 22,
sparks 12, burning 3 s, tracks 9 s and 5 s, the range answer after 0.8 s.
Wins of 6: Warrior 2 (with the leap 3), Cleric 2, Mage 0, Rogue 3, bows 6 but now taking 86 to 115. Melee's loss is now
the red pick (Cleric and Mage lose 170 to 190 to it) and a little of everything for the Warrior.
Caution on reading this: the bot fights in starter gear at any level, and the Haulier is a Deep boss met with upgraded
gear. Before tuning it further, the bot should carry gear fit for the level it fights at.

Claude Opus 5.5

## 2026-12-09: the self-play bot wears gear fit for its level, cbc113bf

`--gear=starter|level|good` (src/sim/bot/gearbot.ts; `level` the default above level 1): every slot rolled as loot
rolls it, raised to the hero's item level, given the forge's usual plus, seeded. docs/selfplay.md has the assumptions
and a table of the level each boss is met at (Doorkeepers 3, Hempen 5, champions 5, the Haulier 8, the Listener 9,
the Leechman 10). Measured, nothing retuned: the Haulier at level 8 in level gear is won 5 or 6 of 6 by every melee
class (downs 0.3 to 1.5), and both bows win nearly untouched (38 to 59 taken). The Doorkeepers at level 3: every class
6 of 6, level gear cutting damage taken by a fifth to a half. So the bosses' remaining softness is the bows, and the
Doorkeepers at their own level are not yet scary. Hempen, the Listener, the Leechman and the champions not re-run.

Claude Opus 5.5

## 2026-12-09: bows against the Haulier, the Doorkeepers at level 3, d30e0d8f (part met)

What bows did to the Haulier: each blocked shot cut a strap, two full draws knocked it DOWN 4 s, two crits of about
220 landed in it; three falls were the fight. Now 5 cuts to knock it down and DOWN 1.6 s; it gets up into a chase (hurl,
leap, then the wrench at whoever rolled out); its range answer after 0.5 s; the crank drops a fourth spark circle behind
a far hero. Doorkeepers: the second half's wall heaves at any range every 1.6 s and may wind up with the mover's blow on
one hero; shoot one DOWN and its partner comes for the shooter.
Level 8, level gear, Haulier wins of 6: longbow 6 to 5 (taken 38 to 110), shortbow 6 (59 to 100), Rogue 6, Cleric 5,
Warrior 4, the leap 5, Mage 5 to 3 (the red pick: 75 to 160-190 a fight; not yet explained). Doorkeepers at level 3,
level gear: every class still 6 of 6; Rogue and bows still take 10 to 14. Starter gear at level 3: Warrior and Mage 4,
the rest 5 or 6. The dodging bots step out of every lone telegraph on the frame, so a bot's Rogue or bow may never be
touched by any fair single move; next ideas: two sacks at once (the spot and one behind), hay lit by the quake.

Claude Opus 5.5

## 2026-12-09: Hempen's teeth, 93f3f368 (harder; misses the target)

Found: at level 5 every class won 6 of 6; bows took 5 to 16 and killed it in 20 to 28 s; nothing answered range; no
move led to another; phase 2 only added the rain; a starter Rogue run crashed the room in sim/packrush.ts (guarded now).
Now: an entrance (up from its heels, the hook into the ground); a one-two (after a cleave, back off and you're noosed,
stay in front and you're slammed; behind it avoids both); a swing on a rope onto a far hero's spot (striped 1.25 s);
phase 2 opens with a swing and keeps swinging and noosing; a death (knees, then face). It shrugs off a second stagger
for 10 s. Health 600 to 760. Look: its cream sacking and rope bleached in daylight, so it read as a ghost; now dark, a
hooded figure with red eyes; its intro line moved to the notes box, off the fight.
Level 5, level gear: still 6 of 6 for all but the Rogue (4), but everyone now goes down sometimes and takes 2 to 18
times more; the longbow still untouched (8). Same wall as the other bosses: the bots see every telegraph on its first
frame and step out, so no fair lone move touches a careful bot. Next: give the bot a human's reaction time.

Claude Opus 5.5

## 2026-12-09: the forge's shift on the beat (forge slice 3), 9048cc84

The paid shift at the forge now runs on the upgrade game's beat, sound and judging (forgebeat exports judge and sweep;
BeatSound takes any clock; the lag offset measured at the anvil is used). Same four pieces: a nail (2 to 4 blows), a pot
hook and a hinge (3 to 6), a blade blank (6 to 10, two bars), each drawn taking shape (client/shiftart.ts); Halvard taps
a bar, you answer the next; 88 to 124 beats a minute over the 75 s, off-beats from the middle third. Pay rules unchanged
(50 points a copper, cap 20c, 240 s rest). Bots: on the beat 20c, within 0.12 s 19.8c, random 1.2c, mashing 4.6c (was 0).
No new words. Open: mashing now earns a little; the town board's best shift scores came from the old game (top 1763
against about 1217 now), so new ones can't reach them; the shift doesn't run its own lag check.

Claude Opus 5.5

## 2026-12-09: the self-play bot reacts like a person, 39b3729e

`--player=good|average|new|machine` (src/sim/bot/react.ts, numbers in PLAYERS): every new floor, circle, rope, rail,
cart path, fire and wind-up pose is noticed only after a seeded delay (good 0.22 s mean, average 0.30, new 0.42; later
while mid-swing), with misreads (good 4%, average 10%, new 22%) on top of slip.ts's timing. `machine` keeps the old
first-frame eyes. Measured, no boss changed (level gear, 6 seeds; wins of 6 and damage taken, good / average):

| Class | Doorkeepers L3 | Hempen L5 | Haulier L8 |
| --- | --- | --- | --- |
| Warrior | 4 377 / 4 363 | 6 267 / 5 328 | 2 515 / 1 564 |
| Warrior, leap | 4 328 / 5 340 | 6 171 / 6 299 | 2 548 / 1 552 |
| Rogue | 6 4 / 6 40 | 6 161 / 6 123 | 6 137 / 5 277 |
| Cleric | 6 187 / 6 203 | 6 223 / 6 233 | 4 491 / 5 375 |
| Mage | 6 252 / 5 292 | 5 186 / 6 237 | 3 465 / 1 484 |
| Longbow | 6 14 / 6 21 | 6 8 / 6 30 | 6 40 / 6 168 |
| Shortbow | 6 5 / 6 16 | 6 34 / 6 25 | 6 128 / 6 111 |

Read: Hempen is now about right. The Haulier is too hard for the Warrior and the Mage at a person's speed. The
Doorkeepers are right for blockers but still leave a Rogue or a bow untouched even at a person's speed, so that is the
boss's design, not the bot. A `new` player loses in level gear (the leap Warrior 1 of 6 at the Doorkeepers, 0 at the
Haulier). Every boss from here is judged at `--player=good` and `average`.

Claude Opus 5.5

## 2026-12-09: the Listener's teeth, fcd13ff8 (melee near target; dodgers and bows not)

Found: the self-play bot never saw the Listener's rise (client/selfplay.ts skipped foes `carried`, and it is carried
under the floor while it rises), so melee bots stood in it every time; mended. Now: an entrance (rears, beats the floor);
a pounce onto the loudest hero's spot (striped 1.3 s), drawn by anyone 4.5 tiles off, straight into the sweep or a rock;
roll out of a sweep and a rock follows; phase 2's hush every 8 s (it goes still 1.3 s and pounces on anyone still loud;
all quiet and it has lost you); a fall clutching its ears. Sweep wind-up 0.65 s, damage 18.
Level 9, level gear, good: Warrior 5, leap 6, Cleric 5, Mage 6, Rogue 6 (51 taken), bows 6 (2 to 44). Average: leap 2,
Mage 3 (under half). The bot doesn't know to go quiet in a hush. No strips looked at; the 2.5D fall still drops like a
goblin. The Leechman not started.

Claude Opus 5.5

## 2026-12-09: the Haulier and the Doorkeepers against a person's speed, c6acdf42 (short of target)

Haulier (what killed melee at level 8: the red pick, 126 to 189 a fight, then the overhead, the leap and wrench, the
phase-2 carts): pick 15 with a 1.0 s wind-up, wrench 15, overhead 17 (circle 1.7), carts 15, tracks every 6 s, the leap's
wind-up 1.1 s (it was under the 1.1 s rule). Doorkeepers: every heave throws two sacks (the second 2.1 tiles beyond, 0.4 s
later, a sideways way out); the vault and sacks together on a far hero from 3.6 tiles; after a front shot DOWN a keeper
shrugs off strap shots 8 s; jab 6.
Good / average, wins of 6: Haulier Warrior 4/2, leap 3/3, Rogue 6/6, Cleric 6/5, Mage 3/1 (the wand bot holds its cast in
the red wedge: a bot fault to read next), bows 6/6 (44 to 181 taken). Doorkeepers Warrior 3/4, leap 6/4, Cleric 6/6, Mage
6/6, Rogue 6 (17 taken), bows 6 (13 to 84). Starter gear at an average player's speed: the Doorkeepers beat the Warrior
6 of 6 and the Mage 5 of 6, which is harsh for the first boss if a player meets it ungeared; Kyle's call.

Claude Opus 5.5

## 2026-12-09: the Leechman's teeth, dea1680e (melee on target; dodgers and bows not)

Found: its striped peat lane kept turning toward its hero for 70% of its wind-up (the shared trackAim rule in
sim/bosskit.ts), so even a perfect bot ate it 3 to 5 times a fight, most of what melee lost; nothing reached a far hero
(the longbow won in 17 s taking 2). Now: the lane aimed once; an entrance out of the pool; THE DIVE, drawn by a hero 5
tiles off (under the water, untouchable, up under that hero: striped 1.5 s, 24, a ring of mud, then the wade); clear the
wade and the line is thrown; phase 2 dives at the furthest hero every 5 s unless the windlass has drained the pool; it
sinks to die. Health 720. Level 10, good: Warrior 5, leap 6, Cleric 5, Mage 6, Rogue 6 (26 taken), bows 6 (0 to 14).
Average: Warrior and leap 3 of 6. Left: the bot can't turn the windlass; the dive's circle not confirmed on screen; a
green lump stays above the water while it is under.

Claude Opus 5.5

## 2026-12-09: full suite after the boss passes

2,768 tests, 3 red, all mended. Hempen's swing carried `range: 13` (how far off it will swing from), which every generic
reach check read as the blow's reach, so the roster's fairness test found it hitting a Warrior 13 tiles off; the blow's
range is now its circle (1.3) and how far it swings from is its own number (`teeth.far.reach`). The relic test now waits
out Hempen's entrance before the killing blow. The reaction test sums three seeds, since one seed swings with every retune.
The rarity lean passed this run.

Claude Opus 5.5
