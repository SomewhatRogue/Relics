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
