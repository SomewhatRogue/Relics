/**
 * The low view (docs/design/low-view.md, Kyle, 2026-12-24): on the big land outside and in town, the camera sits low behind your
 * hero with the horizon in frame, never turns, and lifts to look down when you turn back or something is behind you.
 * The numbers and the pure sums; the camera itself is three/lowcam3d.ts. Behind `?low` until Kyle has walked it.
 * Numbers from Come Bye's "The Long Drive" (a dog 0.9 tall), fitted to a hero 2.3 tall with thumbs on the screen.
 */
import type { GameMap } from '../shared/arena';

const q = typeof location === 'undefined' ? null : new URLSearchParams(location.search);
/** `?low` turns it on, kept for the tab; `?low=0` off again. */
export const LOW = ((): boolean => {
  if (!q) return false;
  try {
    const v = q.get('low');
    if (v !== null) sessionStorage.setItem('relic.low', v === '0' ? '0' : '1');
    return sessionStorage.getItem('relic.low') === '1';
  } catch {
    return q.has('low') && q.get('low') !== '0';
  }
})();

/** `?low=all`: every map, to see what each would need redrawn. */
const ALL = q?.get('low') === 'all';

/** Maps it suits: the big land outside, and town (its doors all face the camera, which never turns). Rooms, arenas and small jobs keep today's. */
export const lowFits = (m: Pick<GameMap, 'h' | 'wallH' | 'name' | 'vale'>): boolean => LOW && (ALL || !!m.vale || m.name === 'WICKHOLD' || (!m.wallH && m.h >= 90));

/** `up` above the ground, `behind` the hero (tiles), `down` degrees below level, `fov` upright, `feet` how far down the screen the hero stands. */
export interface LowNumbers { up: number; behind: number; down: number; fov: number; feet: number }
/**
 * A laptop, refitted like the upright phone (2026-12-24, crew-fixview.md): the horizon was 12% down and the mill's top off the picture
 * from the gate itself. Now 27.5% down, by a lens lower, closer and wider: your hero is as big as before, what stands on the skyline is whole.
 */
export const WIDE = { low: { up: 5.7, behind: 13.6, down: 2.5, fov: 52, feet: 0.7 }, high: { up: 14.8, behind: 10.4, down: 52, fov: 52, feet: 0.55 } };
/** A phone held sideways: short, so closer in, and your hero lower down (the thumbs are at the sides) so the horizon has sky over it. */
export const SIDE = { low: { up: 5, behind: 11, down: 8, fov: 46, feet: 0.74 }, high: { up: 15, behind: 10.5, down: 52, fov: 46, feet: 0.56 } };
/**
 * A phone held upright, where most of it is played (refitted 2026-12-24, crew-phone.md): the horizon 27.5% down, so a landmark on it
 * stands clear under the bars; the hero's feet just over the thumbs' buttons (phoneband.ts); a wider lens, closer in, so the hero
 * and a goblin at 20 tiles keep their size while the far land takes less height. Lifted, the hero goes up the screen: what is behind needs the room.
 */
export const TALL = { low: { up: 5.7, behind: 12.8, down: 2.5, fov: 64, feet: 0.625 }, high: { up: 17.5, behind: 11.8, down: 46, fov: 64, feet: 0.44 } };

/** The same feel at any frame rate. */
export const easing = (rate: number, dt: number): number => 1 - Math.exp(-rate * dt);
/** Lifts fast, settles slowly, so it answers at once and never pumps. */
export const nextLift = (lift: number, want: number, dt: number): number => lift + (want - lift) * easing(want > lift ? 2.6 : 1.5, dt);

/** In the town remade, a laptop's lens held flatter and nearer: its houses stand four times your height, and at WIDE's tilt every roof was off the top of the glass. */
export const WIDE_TOWN = { low: { up: 5.8, behind: 14, down: 5, fov: 46, feet: 0.74 }, high: WIDE.high };
/** What is being looked at (three/view3d.ts says so as a map comes on). */
export const LENS = { town: false };

export function lowMix(W: number, H: number, lift: number): LowNumbers {
  const s = H > W ? TALL : W > H * 1.9 ? SIDE : LENS.town ? WIDE_TOWN : WIDE, k = lift * lift * (3 - 2 * lift), m = (a: number, b: number) => a + (b - a) * k;
  return { up: m(s.low.up, s.high.up), behind: m(s.low.behind, s.high.behind), down: m(s.low.down, s.high.down), fov: s.low.fov, feet: m(s.low.feet, s.high.feet) };
}

/** How far the picture is slid up (in half screens) so the hero's feet sit at `feet`, not where the lens would put them. */
export function slide(n: LowNumbers): number {
  const rad = Math.PI / 180, a = Math.atan2(n.up, n.behind) - n.down * rad, at = -Math.tan(a) / Math.tan((n.fov * rad) / 2);
  return 1 - 2 * n.feet - at;
}

/** How much it should lift, 0 to 1: heading back toward the camera, or live foes at your back. */
export function wantLift(goingDown: number, me: { x: number; y: number }, foes: readonly { x: number; y: number; act: string }[]): number {
  if (goingDown > 0.33) return 1;
  let behind = 0;
  for (const f of foes) if (f.act !== 'dead' && f.act !== 'idle' && f.y > me.y + 1.5 && Math.hypot(f.x - me.x, f.y - me.y) < 11) behind++;
  return behind ? Math.min(1, 0.5 + behind * 0.15) : 0;
}

/** What can be marked: a place, or with an `id` somebody who moves. */
export interface Marked { x: number; y: number; id?: number }
/**
 * Marks shown in the low view. Places: what is near, and the one nearest beyond that. Foes the goal is about: only the nearest
 * two, and never the one you are aiming at (`aimed`), which has its ring; a dozen of them sat on faces and round the edges.
 */
export function lowMarks<T extends Marked>(marks: readonly T[], me: { x: number; y: number }, aimed: number | null = null, near = 24): T[] {
  const d = (m: T) => Math.hypot(m.x - me.x, m.y - me.y), by = (a: T, b: T) => d(a) - d(b), places = marks.filter((m) => m.id === undefined), far = places.filter((m) => d(m) >= near).sort(by);
  return [...places.filter((m) => d(m) < near), ...far.slice(0, 1), ...marks.filter((m) => m.id !== undefined).sort(by).slice(0, 2).filter((m) => m.id !== aimed)];
}
