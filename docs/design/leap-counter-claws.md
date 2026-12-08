# The Warrior's leap and counter, the Rogue's claws

Kyle, 2026-12-07: "Can we think through abilities again specifically for the warrior? Don't love war cry etc. Also
I don't like the sickle chain rogue build, feels weird." Then, on the proposal: "Love it re leap and counter. Need
to be able to aim the leap. I like the claws slash and pounce." Written by Claude Opus 5.5 (General chat).

## Why

- **War Cry** (every goblin in earshot comes for you for 5 s) is an MMO tank's taunt. Solo, a party of one, it
  only pulls the room onto you; in a party nothing shows. It isn't a move, it's a change to who goblins target.
- **Shield Stamp** (a ring knockdown) sits on top of the greatsword's shockwave and the shield bash.
- **The chain sickle's** hold whirls the chain round a Rogue walking slowly: a stand-still area attack for the class
  that wins by speed and getting behind. Its chain is the spear's chain again (and the grappling hook's). The part
  that fits, pulled round behind a big goblin, sat behind the whirl.

The Warrior is about holding and hitting back hardest: his skills reward timing and weight, and each is worth
carrying alone. The Rogue gets behind.

## The Warrior's skills (one carried, as now)

1. **Shield Charge:** kept as it is.
2. **The leap** (in War Cry's place, its id `horn` kept so saves carry over). Up into the air and down on a spot you
   choose, up to 5 tiles off (at least 1.5): small goblins in a ring round where you land are knocked flat, big ones
   stagger, crates and barrels burst. Untouchable in the air. It lands only on ground you could walk to on your own
   level (a wall or a drop along the way, and it lands short, at the last good spot). Allies see the ring where
   you'll land the moment you go.
   - **Aimed** (Kyle): on a laptop, at the pointer (capped at 5). On a phone, press and drag from the skill button:
     a ring on the ground follows the drag (its way and its length, the button's edge being 5 tiles), let go to
     leap; drag back onto the button to call it off. A plain tap leaps at the goblin you face, else 4 tiles ahead.
     Sent as the press's own aim (the way the aimed dodge sends `rdx`, `rdy`), so the room decides where it lands.
   - Numbers to start (`shared/skillkit.ts`): cooldown 14 (times SKILL_WAIT), 0.5 s in the air, the ring 2.2
     across, 18 damage, small ones down 1.2 s, big ones staggered 0.5 s.
3. **The counter stance** (in the Stamp's place, its id `stamp` kept). The shield planted (the greatsword braced):
   for up to 1.2 s you can't move, and the first blow from the front half that would land, a striped unblockable
   one or an arrow too, is caught. No damage; the one who threw it (if near) staggers 1.2 s and is thrown back; you
   answer at once with a full-force blow of your own. Then the stance is over. Catch nothing and you're open a beat
   (0.4 s) after: the risk that makes it a read, not a panic button. Cooldown 12 (times SKILL_WAIT).
   - It leans on the block perks: HARD COUNTER adds to the answer.

The perks that name the War Cry (FAR REACH, LONG HOLD) are reworded for the charge and the leap. Old heroes who
knew the War Cry know the leap (shared/skillteach.ts LEGACY).

## The Rogue's claws (in the chain sickle's place, its id `rapier` kept)

- **Tap:** quick slashes, three to a combo, about the daggers' pace. Each lands a bleed on what it cuts, stacking
  to 5; each stack bleeds a little a second for 3 s, every cut starting the 3 s again. Weak head on, the Rogue's
  1.75 from behind like every Rogue kit. Most of its damage is the bleed, so it wants to stay on a goblin.
- **Hold: the pounce.** Charged (about the daggers' draw), let go: you spring onto the goblin you mean within 5 tiles
  (the pointer's on a laptop, the one faced on a phone) and land **behind it**, facing its back, with a slash. On
  the white flash a small one is knocked down and a big one staggers. Nothing to pounce at: a spring 3 tiles ahead.
- **Weakness:** little up front; a shield-bearer can't be bled through his board; the pounce lands you in the
  middle of them.
- The whirl, the throw on the chain and the wall snag all go (sim/sickle.ts, the sickle's half of sim/hook.ts).

## Slices

1. **The leap:** the room's rules (a new sim/leap.ts, the press's aim on the Intent), the phone's drag-aim on the
   skill button and the laptop's pointer, the landing ring for everyone, the jointed figures' jump. Tests.
2. **The counter stance:** caught in the room's hit (sim/combat.ts, beside the block), the answer blow, the planted
   pose; the perks' words. Tests.
3. **The claws:** the kit's numbers, bleed stacks, the pounce; its icon, the claws on the jointed Rogue, the trainer's
   and the pack's words. The sickle's code out. Tests hold it under the daggers from behind, as the sickle's did.
4. **Words** (one lore-keeper, one line-editor), then Kyle plays each.

A big topic: its own chat, taking the files above (the skill buttons in client/ as small hook edits).
