/**
 * The Haulier's teeth posed (docs/plans/bosses.md, the Haulier's "Teeth, 2026-12-09"; the rules sim/haulteeth.ts).
 * Times as the sim's (shared/haultune.ts HAULIER.teeth). Drawing only.
 *  - Before it has seen you: sat back on its heels on the ore, the pick across its knees, head down, breathing slow.
 *  - The entrance: up off its heels (`enter.rise`), the pick hauled up overhead with both hands, a shudder at the top,
 *    then driven into the floor at `enter.slam` (the room's `doorslam`: dust, the shake), and held there, head up.
 *  - Its fall: to its knees, leaning on the pick, swaying; the pick slips and it goes over on its face at `fall`
 *    (the room's `doorslam` again), and lies there till it is gone.
 */
import { HAULIER } from '../../shared/tuning';
import type { HaulFig } from './haulier3d';
import { HUNCH } from './haulier3d';
import { CARRY, STUCK, UP, clamp, ease, floorAt, grip, mix, pick, squat } from './hauliermoves3d';

const T = HAULIER.teeth, HALF = Math.PI / 2;

/** Sat on its heels, the pick across its knees, head down. */
export function sitPose(f: HaulFig, now: number): void {
  const br = Math.sin(now * 1.1);
  squat(f, 1.4);
  f.legs.forEach((L) => (L.rotation.x = -1.25));
  f.tor.rotation.x = HUNCH + 0.35 + br * 0.02;
  f.head.rotation.x = 0.35;
  pick(f, [-0.05, floorAt(f) + 0.62, 0.55, 0, HALF, 0]);
  grip(f, 0, 0.1);
}

/** The entrance, `s` s in: up, the pick overhead, driven down at `enter.slam`, held. */
export function enterPose(f: HaulFig, s: number, now: number): void {
  const E = T.enter, rise = ease(s / E.rise), lift = ease((s - E.rise * 0.6) / (E.slam - 0.2 - E.rise * 0.6)), drop = clamp((s - (E.slam - 0.2)) / 0.2), held = s >= E.slam;
  if (rise < 1) return squat(f, 1.4 * (1 - rise)), (f.tor.rotation.x = HUNCH + 0.35 * (1 - rise)), pick(f, mix([-0.05, floorAt(f) + 0.62, 0.55, 0, HALF, 0], CARRY, rise)), grip(f, 0, 0.1);
  if (drop <= 0) {
    // Hauled up overhead, chest out, a shudder at the top.
    const top = lift >= 1 ? Math.sin(now * 40) * 0.015 : 0;
    f.tor.rotation.x = HUNCH - 0.5 * lift, f.head.rotation.x -= 0.35 * lift, f.mid.position.x += top;
    pick(f, mix(CARRY, UP, lift));
    return grip(f, 0, lift > 0.25 ? 0.13 : null);
  }
  // Down into the floor, then held there, squatting, head up at you.
  const d = held ? 1 : ease(drop);
  squat(f, 0.7 * d);
  f.tor.rotation.x = HUNCH - 0.5 + 0.95 * d;
  f.head.rotation.x -= held ? 0.45 : 0;
  pick(f, mix(UP, STUCK, d), floorAt(f) * d);
  grip(f, 0, 0.13);
}

/** Its fall, `u` s after the killing blow: knees, the pick planted, swaying; over on its face at `fall`, and left lying there. */
export function fallPose(f: HaulFig, u: number, now: number): void {
  const kneel = ease(u / 0.35), over = ease((u - (T.fall - 0.3)) / 0.3), sway = Math.sin(now * 5) * 0.08 * (1 - over);
  squat(f, 0.9 * kneel);
  f.legs.forEach((L) => (L.rotation.x = -1.45 * kneel));
  f.mid.position.y -= 0.18 * kneel;
  f.mid.rotation.z = sway;
  f.mid.rotation.x = over * 1.35;
  f.mid.position.y -= 0.12 * over;
  f.tor.rotation.x = HUNCH + 0.3 * kneel;
  f.head.rotation.set(0.4 * kneel, 0, sway * 2);
  pick(f, mix([-0.05, floorAt(f) + 0.52, 0.45, HALF - 0.12, 0, 0], [-0.7, floorAt(f) + 0.04, 0.5, 0, 0.3, HALF], over));
  grip(f, 0, over < 0.5 ? 0.1 : null);
}
