/**
 * Hempen's teeth posed (docs/plans/bosses.md, Hempen's "Teeth"; the rules sim/hempteeth.ts, times shared/hangtune.ts
 * HEMPEN_BOSS.teeth). Drawing only; gobpose3d.ts calls it for the Hempen Man and skips the rest when it has posed him.
 *  - Before it has seen you: sat hunched on its heels, the hook hanging between its knees, head down.
 *  - The entrance: up off its heels (`enter.rise`), the hook hauled overhead, brought down into the ground at
 *    `enter.slam` (the room's `doorslam`), and held there, bent over it, head up at you.
 *  - The swing: crouched, one arm up the rope; then up in an arc through the air onto its circle, knees tucked;
 *    landing in a crouch.
 *  - Its fall: to its knees, swaying, then over on its face at `fall` (the `doorslam` again), and left lying.
 */
import { HEMPEN_BOSS } from '../../shared/tuning';
import type { Enemy } from '../../sim/types';
import type { FoeFig } from './goblins3d';

const T = HEMPEN_BOSS.teeth, HUNCH = 0.4;
const clamp = (k: number) => Math.min(1, Math.max(0, k));
const ease = (k: number) => 1 - (1 - clamp(k)) ** 2;

/** Squatting `k` (0 standing, 1 on its heels): the thighs forward, the body lowered. */
function squat(f: FoeFig, k: number): void {
  f.legs.forEach((L) => (L.rotation.x = -1.3 * k));
  f.mid.position.y -= 0.2 * k;
}

/** Posed here (true), or left to the goblin's own poses (false). */
export function poseHempen(f: FoeFig, e: Enemy, t: number, now: number): boolean {
  const b = e.boss, a = e.attack;
  if (!b) return false;
  if (e.act === 'dead') return !e.death && fall(f, e.actT, now), true;
  if (e.alert === false) {
    squat(f, 1);
    f.tor.rotation.x = HUNCH + 0.4 + Math.sin(now * 1.1) * 0.02;
    f.head.rotation.x = 0.4;
    f.aR.rotation.x = f.aL.rotation.x = -0.6;
    return true;
  }
  if ((b.enterUntil ?? -9) > t) return enter(f, T.enter.time - (b.enterUntil! - t), now), true;
  if (a && e.act === 'attack' && a.boss === 'swing') return swing(f, a.t, a.windup), true;
  return false;
}

function enter(f: FoeFig, s: number, now: number): void {
  const E = T.enter, rise = ease(s / E.rise), lift = ease((s - E.rise * 0.6) / (E.slam - 0.2 - E.rise * 0.6)), drop = clamp((s - (E.slam - 0.2)) / 0.2);
  squat(f, 1 - rise);
  if (drop <= 0) {
    // Up, the hook hauled overhead, chest out, a shudder at the top.
    f.tor.rotation.x = HUNCH - 0.5 * lift;
    f.head.rotation.x = -0.3 * lift;
    f.aR.rotation.x = -0.6 - 2.3 * lift;
    f.aL.rotation.x = -0.4 - 1.6 * lift;
    if (lift >= 1) f.mid.position.x = Math.sin(now * 40) * 0.015;
    return;
  }
  // Brought down into the ground, and held there bent over it, head up at you.
  const d = s >= E.slam ? 1 : ease(drop);
  squat(f, 0.5 * d);
  f.tor.rotation.x = HUNCH - 0.5 + 1.2 * d;
  f.head.rotation.x = -0.6 * d;
  f.aR.rotation.x = -2.9 + 2.0 * d;
  f.aL.rotation.x = -2.0 + 1.4 * d;
}

function swing(f: FoeFig, at: number, windup: number): void {
  const up = windup - T.air;
  if (at < up) {
    // Crouched to spring, the hook arm high up the rope.
    const k = ease(at / Math.min(0.4, up));
    squat(f, 0.6 * k);
    f.tor.rotation.x = HUNCH + 0.3 * k;
    f.aR.rotation.x = -3.0 * k;
    f.aL.rotation.x = -2.6 * k;
    return;
  }
  if (at < windup) {
    // In the air: an arc over, knees tucked, hanging off the rope.
    const k = (at - up) / T.air;
    f.root.position.y += Math.sin(Math.PI * k) * 1.5;
    f.legs.forEach((L) => (L.rotation.x = -1.1));
    f.tor.rotation.x = HUNCH - 0.2;
    f.aR.rotation.x = f.aL.rotation.x = -3.0;
    return;
  }
  // Down in a crouch where it landed.
  const k = 1 - clamp((at - windup) / 0.35);
  squat(f, 0.7 * k);
  f.tor.rotation.x = HUNCH + 0.5 * k;
  f.aR.rotation.x = -1.0 * k;
}

function fall(f: FoeFig, u: number, now: number): void {
  const kneel = ease(u / 0.35), over = ease((u - (T.fall - 0.3)) / 0.3), sway = Math.sin(now * 5) * 0.08 * (1 - over);
  f.mid.position.set(0, f.mid.position.y, 0);
  f.legs.forEach((L) => (L.rotation.x = -1.45 * kneel));
  f.mid.position.y -= 0.18 * kneel + 0.16 * over;
  f.mid.rotation.set(over * 1.4, 0, sway);
  f.tor.rotation.x = HUNCH + 0.3 * kneel;
  f.head.rotation.set(0.4 * kneel, 0, sway * 2);
  f.aR.rotation.x = f.aL.rotation.x = -0.3 * kneel - 1.8 * over;
}
