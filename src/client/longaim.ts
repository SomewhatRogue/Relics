/**
 * Turning the arrow while THE LONG DRAW's view is in (sim/longdraw.ts; the camera: three/longview3d.ts). Everywhere else the
 * thumb or the mouse points; here it nudges: a move turns the arrow as if it were a pole `arm` pixels long held by its far
 * end, so right is right whichever way it points, and it goes several times finer than a drag. A hand that has not moved
 * leaves the arrow to the foe marked (aiming.ts, which leads it as ever); one at rest on a foe stays with it as it walks.
 */
/** `dead`: pixels a thumb wanders before it is turning. `tight`: how near the arrow must be to a foe for the ring to be on it, a share of the mouse's; and whoever the ring is on, it is at (two and a half degrees). `still`: at rest this long (s). `after`: the last aim holds this long once the view is out, as the shot leaves (s). */
/** (`swing`: on the side where the glass runs out soon, ATTACK being near its edge, the pole is shorter: so much of a turn, radians, in what glass there is, never quicker than `least`.) */
export const FINE = { arm: 420, swing: 0.45, least: 130, dead: 6, tight: 0.2, still: 0.12, after: 0.35 };

export class FineAim {
  private a = 0;
  private last: [number, number] | null = null;
  private from = 0;
  private on = false;
  private mine = false;
  private gone = 0;
  private movedAt = -9;
  private until = -9;

  /** Once a frame. `at`: the thumb or the mouse on the screen; `held`: it was aiming already when the view went in. Null: the view is not in. `way`: which way the hand has the arrow, or null, not turning it. */
  turn(sighted: boolean, h: { fx: number; fy: number }, at: [number, number] | null, held: boolean, now: number, wide = Infinity): { way: [number, number] | null } | null {
    if (!sighted) {
      if (this.on) (this.on = false), (this.until = now + FINE.after);
      return now < this.until && this.mine ? { way: this.way() } : null;
    }
    if (!this.on) (this.on = true), (this.mine = held), (this.gone = 0), (this.last = at), (this.from = at?.[0] ?? 0), (this.a = Math.atan2(h.fy, h.fx)), (this.movedAt = -9);
    if (at && this.last) {
      const dx = at[0] - this.last[0], dy = at[1] - this.last[1], l = Math.hypot(dx, dy);
      // (Not turning it yet: it starts from wherever the mark has it.)
      if (!this.mine) (this.a = Math.atan2(h.fy, h.fx)), (this.gone += l), (this.mine = this.gone > FINE.dead);
      // (By which side of where the thumb came down it is on, so it comes back as it went.)
      const right = (at[0] + this.last[0]) / 2 > this.from, room = right ? wide - this.from : this.from, arm = Math.max(FINE.least, Math.min(FINE.arm, room / FINE.swing));
      if (this.mine && l) (this.a += (Math.cos(this.a) * dy - Math.sin(this.a) * dx) / arm), (this.movedAt = now);
    }
    this.last = at;
    return { way: this.mine ? this.way() : null };
  }

  /** Where the arrow was sent: with the hand at rest it goes on from there (so it follows the foe it is on). */
  rest(aim: [number, number], now: number): void {
    if (this.mine && now - this.movedAt > FINE.still) this.a = Math.atan2(aim[1], aim[0]);
  }
  private way(): [number, number] { return [Math.cos(this.a), Math.sin(this.a)]; }
}
