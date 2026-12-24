/**
 * Who the game marks when you have chosen nobody (docs/design/aiming.md, rule 1): the foe best placed by how near it is to
 * the way you face or push the stick, then how far off it is, then whether it is hurting someone now. Sticky: a new one
 * takes the mark only by being plainly better. Pure sums over a short list; nothing here knows the screen or the room.
 */
export interface Cand {
  id: number;
  /** From your hero, tiles, and how round its body is. */
  dx: number; dy: number; r: number;
  /** In a blow now; roused (awake and after somebody). */
  blow: boolean; roused: boolean;
  /** In the picture. What is not can be marked only close by. */
  seen: boolean;
  /** Something nobody means first (a straw man, a nest): this much worse. */
  odd: number;
}
export interface Want {
  /** Which way you mean: the stick pushed, the mouse, else the way your hero faces. */
  way: [number, number];
  /** While you fight: the way your hero faces too, so backing off from a foe while shooting it does not lose it. */
  facing?: [number, number];
  /** How far off anyone is marked, and how far the hand reaches (to a foe's edge). */
  look: number; reach: number;
  /** The widest off your way it may be (radians), where the way is a pointer's and not a thumb's. */
  widest?: number;
}

/** The scales, each a share of one: `turn` radians off is as bad as the whole `look` away; `short`: out of reach; `blow`, `roused`: better by; `face`: within `near` of you, better by (less if behind you, where it counts as only `back` radians round); `behind`: over its shoulder (more than a third of the way round), this much worse again, so one there is marked only when nobody is ahead; `aside`: how much worse the way you face counts than the way you push. */
export const PICK = { turn: 0.8, far: 0.9, short: 0.35, blow: 0.2, roused: 0.1, face: 0.5, near: 2.2, back: 1.2, behind: 0.8, close: 4, aside: 0.5, keep: 0.3, held: 0.6, pushed: 0.45, wait: 0.25, gone: 0.6 };

const off = (c: Cand, w: [number, number], d: number): number => {
  const l = Math.hypot(w[0], w[1]);
  return l < 0.01 || d < 0.01 ? 0 : Math.acos(Math.max(-1, Math.min(1, (c.dx * w[0] + c.dy * w[1]) / (l * d))));
};

/** How badly placed one is: less is better, Infinity not at all. `mine`: it has the mark now, and you are not pushing at another. */
export function cost(c: Cand, w: Want, mine = false): number {
  const d = Math.hypot(c.dx, c.dy);
  if (d - c.r > w.look || (!c.seen && d > PICK.close + 1)) return Infinity;
  let a = off(c, w.way, d);
  if (w.facing) a = Math.min(a, off(c, w.facing, d) + (mine ? PICK.aside * 0.3 : PICK.aside));
  if (w.widest !== undefined && a > w.widest + Math.atan2(c.r, d)) return Infinity;
  // (Close by, a step to the side is a wide turn, so how far round it is counts for less there; and one with its knife in your back is not left there for the one you were shooting at.)
  const near = Math.max(0.2, Math.min(1, d / 8)), at = d - c.r < PICK.near, before = a < 1.75;
  if (at) a = Math.min(a, PICK.back);
  return (a / PICK.turn) * near + (d / w.look) * PICK.far + (d - c.r > w.reach ? PICK.short : 0) + c.odd + (a > 2.1 && d > PICK.close ? PICK.behind : 0)
    - (c.blow ? PICK.blow : 0) - (c.roused ? PICK.roused : 0) - (at ? (before ? PICK.face : PICK.face * 0.7) : 0);
}

/** The mark itself: who has it, and when it may move. */
export class SoftMark {
  id: number | null = null;
  /** Times it has gone from one standing foe to another (for the tests: it must not flicker). */
  moves = 0;
  private since = -9;
  private last = -9;

  /** Once a frame. `held`: an attack is being drawn (it holds on harder: who you drew on is who you loose at). `clear`: nothing stands between (asked of few). */
  step(list: readonly Cand[], w: Want, now: number, held: boolean, clear: (c: Cand) => boolean): number | null {
    if (now < this.since) (this.since = this.last = -9);
    // (The thumb pushed at somebody else within reach: the one you face has no more claim than they do.)
    const other = !!w.facing && list.some((c) => { const d = Math.hypot(c.dx, c.dy); return c.id !== this.id && c.seen && d - c.r <= w.reach + 1 && off(c, w.way, d) < PICK.pushed; });
    const all = list.map((c) => ({ c, n: cost(c, w, c.id === this.id && !other) })).filter((q) => q.n < Infinity).sort((a, b) => a.n - b.n);
    const mine = all.find((q) => q.c.id === this.id);
    if (mine && clear(mine.c)) this.last = now;
    // (Behind a tree for a step, or just past the edge of what is looked at: kept a moment.)
    const kept = mine && now - this.last <= PICK.gone ? mine : undefined;
    if (kept && now - this.since < PICK.wait) return this.id;
    const best = all.slice(0, 6).find((q) => (q === kept ? true : clear(q.c)));
    if (kept && (!best || best === kept || best.n > kept.n - (held ? PICK.held : PICK.keep))) return this.id;
    const next = best?.c.id ?? null;
    if (next !== this.id) {
      if (kept && next !== null) this.moves++;
      (this.id = next), (this.since = this.last = now);
    }
    return next;
  }
}
