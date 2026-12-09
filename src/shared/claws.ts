/**
 * The Rogue's claws' numbers (docs/design/leap-counter-claws.md), in the chain sickle's place (id `rapier`).
 * BLEED: every cut that lands adds a stack to what it cuts, up to `most`; each stack takes `perTick` a tick
 * (a tick is shared/venom.ts SKEWER.every), and every cut starts the `time` s again (sim/claws.ts, ticked by sim/venom.ts).
 * POUNCE: held to the full draw and let go, the Rogue springs onto the goblin meant within `range` tiles (the pointer's
 * on a laptop, the one faced on a phone), `air` s untouchable, and lands behind it, `gap` tiles clear of its body, facing
 * its back. On the white flash a small goblin is knocked down `down` s and a big one staggers `stagger` s. With nothing
 * to pounce at it springs `blank` tiles ahead. `pick`: how near the pointer a goblin must be to be the one meant.
 * RUPTURE: a pounce that lands on a goblin with all `most` stacks bursts them: one hit worth the bleed they had left
 * to do plus `bonus`, a `stagger` s stagger, and the stacks gone. HAMSTRING: a goblin with claw stacks turns and walks
 * `per` slower a stack (at most `most`); a boss not at all (its own steps, and it should never be kited).
 */
export const CLAWS = {
  bleed: { most: 5, time: 3, perTick: 1.5 },
  pounce: { range: 5, air: 0.3, gap: 0.15, blank: 3, pick: 2.5, down: 1.1, stagger: 0.6 },
  rupture: { bonus: 60, stagger: 0.8 },
  hamstring: { per: 0.04, most: 0.2 },
};
