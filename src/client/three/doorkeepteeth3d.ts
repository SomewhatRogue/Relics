/**
 * The Doorkeepers' teeth posed (sim/doorteeth.ts; docs/plans/bosses.md, "Teeth, 2026-12-08"), called by
 * doorkeeppose3d.ts and doorkeepmoves3d.ts:
 *  - SAT DOWN before the fight: on its haunches by the stores, head hung, its door lying on the floor beside it;
 *  - the ENTRANCE: up off the floor, the door hauled overhead, brought down edge first on the threshing floor
 *    (the room's `doorslam` is that moment), then held planted, head thrown back;
 *  - the second half's ROAR: the door beaten with a fist; the one left ALONE: its partner's door hauled up off the
 *    floor, the two spread wide and clapped together as the roar ends;
 *  - the VICE: the door hauled overhead and banged down twice, then tipped forward and run in behind; the HEAVE: a grain sack swung up
 *    overhead from behind the door, thrown, and the sack flying to its circle.
 * Times as the sim's (shared/bosstune.ts DOORKEEPERS.enter, sackSpeed; BOSS.roar).
 */
import type { Enemy, EnemyAttack } from '../../sim/types';
import { BOSS, DOORKEEPERS as D } from '../../shared/tuning';
import type { KeeperFig } from './doorkeep3d';
import { clamp, ease, put } from './doorkeepmoves3d';

/** Down on the haunches by `k` (1: sat): knees up in front, the back rounded, the head hung. */
function sit(f: KeeperFig, k: number, now: number): void {
  f.mid.position.y -= 0.25 * k;
  f.legs[0].rotation.set(-1.25 * k, 0, 0.3 * k);
  f.legs[1].rotation.set(-1.25 * k, 0, -0.3 * k);
  f.tor.rotation.x = f.hunch + 0.4 * k + Math.sin(now * 1.3) * 0.02 * k;
  f.head.rotation.x = 0.45 * k;
}

/** The door lying on the floor beside it (the figure's own flat door). */
function lying(f: KeeperFig, side = 1): void {
  f.floor.visible = true;
  f.floor.position.set(0.8 * side, 0.05, 0.1);
  f.floor.rotation.set(-Math.PI / 2, 0.3 * side, 0);
}

/** Before the fight: sat down with what was stored, the door on the floor. */
export function sitPose(f: KeeperFig, now: number): void {
  sit(f, 1, now);
  lying(f);
  f.aL.rotation.set(-0.9, 0, 0.35);
  f.aR.rotation.set(-0.9, 0, -0.35);
}

/** The entrance, `s` seconds in: getting up, the door overhead, the door brought down, held. */
export function enterPose(f: KeeperFig, s: number, now: number): void {
  const E = D.enter, up = ease(s / E.rise), lift = ease((s - E.rise * 0.6) / (E.slam - 0.18 - E.rise * 0.6)), drop = clamp((s - (E.slam - 0.18)) / 0.18), held = s >= E.slam;
  sit(f, 1 - up, now);
  if (up < 0.6) return lying(f), f.aL.rotation.set(-0.9 + 0.5 * up, 0, 0.9), void f.aR.rotation.set(-0.9, 0, -0.35);
  // Overhead by `lift`, then down edge first by `drop`.
  const high = lift * (1 - ease(drop)), y = 0.45 + 0.85 * high - 0.08 * ease(drop), z = 0.36 + 0.12 * ease(drop);
  put(f, 0, 0, y, z, 0, -0.5 * high);
  f.aL.rotation.set(-0.85 - 2.0 * high, 0, 0.28);
  f.aR.rotation.set(-0.85 - 2.0 * high, 0, -0.28);
  f.tor.rotation.x = f.hunch - 0.45 * high + 0.3 * ease(drop);
  f.mid.position.y += 0.05 * high;
  if (!held) return;
  // Planted: knees bent, the head thrown back, the whole frame shaking as it lands.
  const after = s - E.slam;
  f.mid.position.y -= 0.08;
  f.legs[0].rotation.set(-0.3, 0, 0.2);
  f.legs[1].rotation.set(0.3, 0, -0.2);
  f.head.rotation.x = 0.5;
  f.tor.rotation.x = f.hunch - 0.25;
  if (after < 0.35) f.mid.position.x += Math.sin(now * 55) * 0.02 * (1 - after / 0.35);
}

/** A roar (`k` 0 to 1 through BOSS.roar): the second half's (the door beaten), or the one left alone's (both doors taken up and clapped). */
export function roarPose(f: KeeperFig, e: Enemy, t: number, now: number): void {
  const b = e.boss!, k = clamp(1 - (b.roarUntil - t) / BOSS.roar);
  f.head.rotation.x = 0.5;
  f.tor.rotation.x = f.hunch - 0.45;
  f.mid.position.x += Math.sin(now * 40) * 0.015;
  f.floor.visible = false;
  if (b.phase !== 2) {
    // The door square in front in the left hand, the right fist hammering it.
    const beat = Math.abs(Math.sin(now * 11));
    put(f, 0, 0.12, 0.45, 0.42 + 0.03 * beat, 0.15);
    f.aL.rotation.set(-0.9, 0, 0.3);
    f.aR.rotation.set(-1.9 + 1.2 * beat, 0, -0.2);
    return;
  }
  // Its partner's door hauled up off the floor, the two spread wide, then clapped shut in front.
  const haul = ease(k / 0.4), wide = k < 0.85 ? ease((k - 0.4) / 0.3) : 1 - ease((k - 0.85) / 0.08), out = 0.25 + 0.6 * wide;
  put(f, 0, out, 0.45 + 0.25 * wide, 0.3, 0.2 + 1.1 * wide);
  put(f, 1, -out, 0.1 + (0.35 + 0.25 * wide) * haul, 0.3, -0.2 - 1.1 * wide, (1 - haul) * -1.4);
  f.aL.rotation.set(-1.0 - 0.9 * wide, 0, 0.3 + 0.9 * wide);
  f.aR.rotation.set(-1.0 * haul - 0.9 * wide, 0, -0.3 - 0.9 * wide);
  if (k < 0.4) (f.tor.rotation.x = f.hunch + 0.5 * (1 - haul)), (f.head.rotation.x = 0.1);
}

/** The VICE and the HEAVE (true if `a` was one of them). */
export function teethMove(f: KeeperFig, a: EnemyAttack, now: number, two: boolean): boolean {
  const w = a.windup, wk = clamp(a.t / w), winding = a.t < w, hit = !winding && a.t < w + a.active;
  f.sack.visible = false;
  if (a.boss === 'vice') {
    // The door hauled overhead and banged down on the floor, twice (seen from any side); then tipped forward and run in behind, legs driving.
    const beat = winding ? Math.abs(Math.sin(Math.PI * 2 * Math.min(1, wk / 0.85))) : 0, low = winding ? 1 - beat : 1;
    f.mid.position.y -= 0.14 * low;
    f.tor.rotation.x = f.hunch + 0.45 * low - 0.35 * beat;
    f.head.rotation.x = -0.4 * low + 0.3 * beat;
    f.aL.rotation.set(-1.05 - 1.8 * beat, 0, 0.25);
    f.aR.rotation.set(-1.05 - 1.8 * beat, 0, -0.25);
    put(f, 0, 0, 0.4 + 0.85 * beat, 0.48 - 0.1 * beat + (hit ? 0.16 : 0), 0, 0.2 * low - 0.4 * beat);
    if (two) put(f, 1, 0.05, 0.45, 0.4, 0, 0.2);
    f.legs[0].rotation.set(winding ? -0.45 * low : Math.sin(now * 22) * 0.9, 0, 0.2);
    f.legs[1].rotation.set(winding ? 0.4 * low : -Math.sin(now * 22) * 0.9, 0, -0.2);
    if (winding && beat < 0.15 && wk > 0.2) f.mid.position.x += Math.sin(now * 60) * 0.015;
    return true;
  }
  if (a.boss !== 'heave') return false;
  // The door at its left side; a sack swung up from behind it and held overhead, the back arched; then thrown.
  const far = Math.hypot(a.cx - a.ox, a.cy - a.oy), air = Math.max(0.2, far / D.sackSpeed), fly = clamp((a.t - (w - air)) / air), thrown = fly > 0, back = thrown ? 1 - ease(fly * 3) : ease(wk * 1.4);
  put(f, 0, 0.55, 0.45, 0.14, 1.15);
  f.tor.rotation.x = f.hunch - 0.5 * back + (thrown ? 0.45 * ease(fly * 2) : 0);
  f.head.rotation.x = 0.25 * back;
  f.aL.rotation.set(-0.5, 0, 0.7);
  f.aR.rotation.set(thrown ? -1.2 - 0.6 * (1 - fly) : -2.9 * ease(wk * 1.4), 0, -0.15);
  if (!winding) return true;
  // The sack: in the fist overhead, then down its arc to the middle of its circle.
  const reach = far / f.root.scale.x;
  f.sack.visible = true;
  if (!thrown) f.sack.position.set(-0.24, 0.5 + 0.85 * ease(wk * 1.4), 0.05 - 0.2 * back);
  else f.sack.position.set(-0.24 * (1 - fly), 1.3 * (1 - fly) + 0.06 + Math.sin(Math.PI * fly) * 0.35, 0.1 + (reach - 0.1) * fly);
  f.sack.rotation.set(now * (thrown ? 9 : 0), 0, 0.3);
  return true;
}
