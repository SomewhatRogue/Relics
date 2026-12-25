/**
 * The low camera down the arrow, for THE LONG DRAW (sim/longdraw.ts; Kyle, 2026-12-24: "the view goes down the arrow"). It comes
 * in close behind her along the arrow and the lens narrows, so what is far off stands twice as big. The camera still never
 * turns (CLAUDE.md): it is put on the arrow's line and the picture is slid across to where that line runs, as it is slid up
 * for her feet, so nothing built to be seen from the south is seen from behind. Shot across or back toward the camera
 * there is no such view: it lifts instead, as it does when you turn back, and moves out along the arrow. Pure sums.
 */
import { easing, slide, type LowNumbers } from '../lowview';

/** `up`, `behind`, `fov`: the lens; `right`: how far to her right it stands; `sky`: how far down the screen the horizon lies; `far`: the spot along the arrow that comes to the middle (tiles). By the shape of the screen: upright, on its side, a laptop. */
const DOWN = {
  tall: { up: 3.7, behind: 7.4, fov: 36, right: 0.7, sky: 0.3, far: 34 },
  side: { up: 3.4, behind: 7, fov: 26, right: 0.95, sky: 0.36, far: 34 },
  wide: { up: 3.7, behind: 8.4, fov: 26, right: 1.05, sky: 0.31, far: 34 },
};
/** How squarely north the arrow must point (its cosine) for that view, none of it to all of it; `out`: otherwise, how far the lifted camera goes along it, down the picture and (for each unit of the screen's width to its height, `most` at the most) across, so she stays in it; `off`: how many times as far off it stands. `into`, `back`: how quickly it comes and goes. */
const WAY = { none: 0.35, all: 0.65, down: 8, across: 9.5, most: 11, off: 1.3, into: 4.2, back: 6 };

export interface Seen extends LowNumbers { /** From your hero: where the lens stands besides `behind`. */ x: number; z: number; /** The picture slid up and across. */ rise: number; across: number }
const RAD = Math.PI / 180, mix = (a: number, b: number, k: number) => a + (b - a) * k;

export class LongView {
  on = false;
  private k = 0;
  private f: [number, number] = [0, -1];

  /** Each frame, before the camera moves: whether her view is in, and which way the arrow points. */
  aim(on: boolean, fx: number, fy: number): void {
    if (on && this.k < 0.02) this.f = [fx, fy];
    (this.on = on), on && ((this.f[0] += (fx - this.f[0]) * 0.4), (this.f[1] += (fy - this.f[1]) * 0.4));
  }
  reset(): void { (this.on = false), (this.k = 0); }
  private get north(): number { return Math.max(0, Math.min(1, (-this.f[1] / (Math.hypot(...this.f) || 1) - WAY.none) / (WAY.all - WAY.none))); }

  /** How much the camera should lift: as it would, but for an arrow up the picture (not at all) or away from it (all the way). */
  lift(want: number): number { return this.on ? 1 - this.north : want; }

  /** The low camera's own numbers for this frame, `n`, as they are with the view in as far as it is. */
  see(n: LowNumbers, W: number, H: number, dt: number): Seen {
    this.k += ((this.on ? 1 : 0) - this.k) * easing(this.on ? WAY.into : WAY.back, dt);
    if (this.k < 0.002) return { ...n, x: 0, z: 0, rise: slide(n), across: 0 };
    const q = H > W ? DOWN.tall : W > H * 1.9 ? DOWN.side : DOWN.wide, l = Math.hypot(...this.f) || 1, fx = this.f[0] / l, fy = this.f[1] / l, k = this.k * this.k * (3 - 2 * this.k), up = k * this.north, off = k - up, back = 1 + off * (WAY.off - 1);
    const t = Math.tan((q.fov * RAD) / 2), b = q.behind / Math.max(0.5, -fy), ox = -fx * b - fy * q.right, oz = -fy * b + fx * q.right, X = fx * q.far - ox, Z = Math.max(4, oz - fy * q.far);
    return {
      up: mix(n.up * back, q.up, up), behind: mix(n.behind * back, oz, up), down: mix(n.down, 2, up), fov: mix(n.fov, q.fov, up), feet: n.feet,
      x: ox * up + fx * off * Math.min(WAY.most, WAY.across * (W / H)), z: fy * off * WAY.down, rise: mix(slide(n), 1 - 2 * q.sky - Math.tan(2 * RAD) / t, up), across: (up * X) / Z / (t * (W / H)),
    };
  }
}
