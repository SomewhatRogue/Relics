# The forge on the beat

Kyle, 2026-12-08: "I also want to remake the smithing game, have it be beat based but different parts of a single
sword or weapon." Written by Claude Fable 5.2 (General chat). Takes the place of the three strikes on the glow at
Halvard's anvil (shared/forgestrike.ts, client/anvilmode.ts, anvilview.ts); the rules of what an upgrade costs and
what the strikes can add (`temper`, shared/gear.ts TEMPER) stay as they are.

## What it is

You and Halvard make the weapon you are upgrading, part by part, in time. It is the old two-man way of a forge: the
smith taps with his hand hammer to show where and when (tink, tink, TINK), and the striker answers with the sledge on
the same beat. Halvard leads, you answer. One button: tap to strike. About 35 seconds.

- **The beat** is the forge's own: the bellows breathe on it, the fire pulses on it, Halvard's foot keeps it. It is
  heard (a low thump from the bellows, his hammer's ring) and seen (a row of beat marks across the top that fill as
  the bar goes by, the piece's glow swelling on each beat), so it plays with the sound off.
- **Call and answer:** each bar, Halvard taps a pattern on the piece (his taps ring and leave a small bright mark
  where they land); the next bar, you strike that pattern back. A strike is judged against its beat: clean, fair or
  cold, the same three marks and windows as today (0.08 s and 0.17 s), read from when the finger came down.
- **The weapon takes shape as you go.** It lies along the anvil, drawn big. Each part is a call and an answer or two,
  with its own kind of pattern, and the picture changes with every good blow:
  1. **Draw it out** (the blade's length, an axe's cheeks, a staff's ferrule): slow, even blows, one a beat; the
     bright spot walks down the bar and the bar lengthens under it.
  2. **Shape it** (the tang and shoulders, the axe's eye, a mace's flanges, a bow's nocks and arrowheads): a pattern
     with a rest in it. Strike on the rest and you've hit Halvard's tongs: cold, and he says so.
  3. **The edge** (or the spikes, the points, the setting's claws): quick light taps, two a beat, both sides; the
     bevel appears along the edge as they land.
  4. **The point** (the tip, the bit's corner, the head's crown): three heavy blows, each on a strong beat after a
     held breath of silence, the hardest to wait for.
  5. **The quench:** the piece goes back in the fire, comes out bright and fades; one tap as it passes the right
     colour, on the beat, and it goes in the trough in a cloud of steam. Too soon or too late and it's only fair.
- **Each kind of weapon has its own parts and its own picture**: blades (sword, greatsword, daggers, claws), hafted
  heads (axe, mace, spear), bows (heads, nocks and the grip's plate), staves and wands (ferrule, cage, setting). The
  parts' names are shown small as each begins.
- **Harder as the plus goes up:** +1 is slow and plain (about 84 beats a minute, patterns on the beat). Each plus is
  a little quicker and its patterns busier (off-beats from +3, a pattern two bars long at +5).
- **What it earns:** every blow counts toward the same `temper` as now, weighted by part (the point and the quench
  count double). The card at the end shows the weapon with each part marked clean, fair or cold. Getting up early or
  a refresh leaves you the plain plus, as now; the patterns come from the strike's seed (the hero and their count of
  strikes), so a refresh can't deal a new one.

## Rules of the build

- Pure rules in `src/shared/forgebeat.ts` (the bars, the patterns by weapon family and plus, the judging, temper),
  in fixed steps like the other pastimes, no Math.random; `tests/forgebeat.test.ts`.
- The sound is scheduled ahead on the audio clock (the game's own synth: client/instruments.ts, orchestra.ts) and the
  judging uses the same clock the sound was scheduled on, so what is heard is what is judged. A phone's audio lag is
  measured once (two taps to the beat before the first part: "tap with the bellows") and taken off.
- The picture the tile way, big (client/anvilview.ts's canvas): the anvil, the fire behind breathing on the beat,
  Halvard's hand hammer from the left, your sledge from the right, the weapon along the face taking shape.
- A Warrior's windows are a little wider (as the shift's `strong` is today).
- Words (the parts' names, Halvard's few lines) through the lore keeper and the line editor.

## Slices

1. The rules and tests; sword-family patterns; the new view with the blade taking shape; the beat heard and seen;
   wired in where the three strikes are now. Self-play: a bot that strikes on the beat with a set error clears it;
   a contact sheet of the view on a phone.
2. The other families' parts and pictures; the plus ladder; the lag check; the end card.
3. The shift at the forge (shared/forgeshift.ts, the pastime) moved onto the same beat: nails, hooks and hinges as
   short patterns, faster as the shift goes on.
