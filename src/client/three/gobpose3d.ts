/**
 * Route 1's goblins posed (on top of foepose3d.ts, which still does the dead and the flash). Struck, staggered and
 * thrown: gobhit3d.ts, gobhurt3d.ts. The knife and the cleave as threats, and the eyes: gobthreat3d.ts.
 *  - The small ones run hunched and quick, head thrust up, the knife held low and back; and every so often (a stretch
 *    of a few strides, a different stretch for each goblin, and always in a chase sprint's burst) they drop lower and
 *    scramble with the free hand clawing at the ground (Kyle, 2026-11-29: "2 foot and sometimes 1 hand hunch run").
 *  - The big ones lumber: a longer, heavier stride, the weapon swinging.
 *  - The spin (a heavy's or the butcher's whirl): wound back first, then arms flung out wide, the weapon at full
 *    stretch, leaning into the turn, the feet stepping round under it.
 *  - A rope thrown (the Hempen Man's noose): whirled overhead, flung down the lane, hauled back.
 *  - The slam: up on the toes, leaning back with the weapon raised in both hands over the head; brought down with the
 *    whole body into a deep squat, the weapon in the ground; held there a beat, then hauled up.
 * The feet are driven by distance walked, so they keep to the ground.
 */
import type { Enemy } from '../../sim/types';
import type { FoeFig } from './goblins3d';
import { poseFoe } from './foepose3d';
import { sprinting } from '../../sim/chase';
import { recoil } from './gobhit3d';
import { jolt } from './bossjolt3d';
import { hurt, thrown } from './gobhurt3d';
import { cleave, eyes, eyesOut, lunge, stab } from './gobthreat3d';
import { isHempen } from './hempen3d';
import { poseHempen } from './hempteeth3d';

const clamp = (k: number) => Math.min(1, Math.max(0, k));
const ease = (k: number) => 1 - (1 - clamp(k)) ** 2;
/** The goblins' resting hunch (gob3d.ts sets the ribcage at this). */
const HUNCH = 0.4;

export function poseGob(f: FoeFig, e: Enemy, t: number, now: number, walked: number): boolean {
  if (!poseFoe(f, e, t, now, walked)) return false;
  // (Dead: death3d.ts has it all, the top half or the head off and all.)
  if (e.act === 'dead') return eyesOut(f), isHempen(e) && poseHempen(f, e, t, now), true;
  f.tor.rotation.x = HUNCH;
  f.head.rotation.x = 0;
  // (No shiver at the end of a wind-up: a threat is held still, gobthreat3d.ts.)
  f.mid.position.x = 0;
  // The Hempen Man sat waiting, getting up, swinging across on its rope (hempteeth3d.ts).
  if (isHempen(e) && poseHempen(f, e, t, now)) return eyes(f, e, t, now), true;
  const turning = turn(f, e, now);
  eyes(f, e, t, now);
  // Thrown, or lying where it was slammed down; staggered: gobhurt3d.ts. A blow on top of either still snaps it (gobhit3d.ts).
  if (thrown(f, e, t, HUNCH)) return recoil(f, e, t, HUNCH, true), true;
  if (e.act === 'stunned') return hurt(f, e, now, HUNCH), recoil(f, e, t, HUNCH), true;
  if (e.act === 'pinned') return recoil(f, e, t, HUNCH, true), true;
  if (e.moving && e.act === 'chase') run(f, e, t, walked);
  else if (turning && e.act !== 'attack') shuffle(f);
  const a = e.attack;
  if (a && e.act === 'attack' && a.kind === 'slam') a.spin ? spin(f, a.t, a.windup, a.active, a.recover, now) : slam(f, a.t, a.windup, a.active, a.recover);
  if (a && e.act === 'attack' && a.kind === 'hook') rope(f, a.t, a.windup, a.active, now);
  // The knife, and the cleave: a threat snapped into and held, one clear arc (gobthreat3d.ts).
  if (a && e.act === 'attack' && (a.kind === 'cleave' || a.kind === 'swing')) cleave(f, a, HUNCH);
  if (a && e.act === 'attack' && a.kind === 'stab' && a.arc <= 40) lunge(f, a, HUNCH);
  if (a && e.act === 'attack' && ((a.kind === 'stab' && a.arc > 40) || a.kind === 'pounce' || a.kind === 'bite')) stab(f, a, HUNCH);
  // A boss or a champion jolts along the blow instead of a goblin's snap (bossjolt3d.ts); its cuts still show.
  if (e.boss || e.champ) recoil(f, e, t, HUNCH, true), jolt(f, e, t);
  else recoil(f, e, t, HUNCH);
  return true;
}

/**
 * A rope thrown (the Hempen Man's noose and haul): wound up whirling it overhead, the body turned back; flung out
 * along the lane with the whole arm, leaning after it; then hauled back hand over hand, leaning away.
 */
function rope(f: FoeFig, t: number, windup: number, active: number, now: number): void {
  const aR = f.aR, aL = f.aL;
  if (t < windup) {
    const k = ease(t / windup);
    aR.rotation.x = -2.9 * k;
    aR.rotation.z = -0.4 * k + Math.sin(now * 16) * 0.35 * k;
    aR.rotation.y = Math.cos(now * 16) * 0.35 * k;
    f.mid.rotation.y = 0.35 * k;
    f.tor.rotation.x -= 0.15 * k;
    aL.rotation.x = -0.6 * k;
    return;
  }
  const h = (t - windup) / Math.max(0.05, active);
  if (h < 1) {
    const k = ease(h);
    aR.rotation.x = -2.9 + 1.5 * k;
    f.mid.rotation.y = 0.35 - 0.6 * k;
    f.mid.rotation.x = 0.25 * k;
    f.legs[0].rotation.x = -0.4 * k;
    f.legs[1].rotation.x = 0.35 * k;
    return;
  }
  // Hauling it in: both hands on the line in front, leaning back, the hands working.
  const w = Math.sin(now * 12);
  aR.rotation.x = -1.2 + w * 0.3;
  aL.rotation.x = -1.2 - w * 0.3;
  f.mid.rotation.x = -0.25;
  f.legs[0].rotation.x = -0.35;
  f.legs[1].rotation.x = 0.3;
}

/**
 * Turning to follow you (Kyle, 2026-11-29: "they spin in place instead of pivoting and stepping around"): the body
 * turns toward where the goblin faces at a goblin's pace (a big one slower), not at once; turning on the spot, its
 * feet step it round (shuffle). A wind-up's facing is locked by the room, so a blow still lands where its warning was.
 * True while it's still turning.
 */
function turn(f: FoeFig, e: Enemy, now: number): boolean {
  const u = f.root.userData as { yaw?: number; yt?: number; turned?: number };
  const want = Math.atan2(e.fx, e.fy), dt = u.yt === undefined ? 0 : Math.min(0.1, now - u.yt);
  u.yt = now;
  if (u.yaw === undefined || e.act === 'attack' && (e.attack?.t ?? 1) > 0.05) return void (u.yaw = want), false;
  let d = want - u.yaw;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  const rate = (f.big ? 4 : 9) * dt, step = Math.max(-rate, Math.min(rate, d));
  u.yaw += step;
  u.turned = (u.turned ?? 0) + Math.abs(step);
  f.root.rotation.y = u.yaw;
  return Math.abs(d) > 0.08;
}

/** Stepping round on the spot while it turns: the feet lifting in turn, the hips bobbing. */
function shuffle(f: FoeFig): void {
  const k = ((f.root.userData as { turned?: number }).turned ?? 0) * 3.2, s = Math.sin(k);
  f.legs[0].rotation.x = 0.4 * s;
  f.legs[1].rotation.x = -0.4 * s;
  f.legs[0].rotation.z = 0.1 * Math.max(0, s);
  f.legs[1].rotation.z = -0.1 * Math.max(0, -s);
  f.mid.position.y += 0.03 * Math.abs(Math.cos(k));
}

function run(f: FoeFig, e: Enemy, t: number, walked: number): void {
  const big = f.big, p = walked * (big ? 2.7 : 4.3), s = Math.sin(p), lift = Math.abs(Math.cos(p));
  // A scramble: a few strides in every so many, a different few for each goblin; always in a sprint's burst.
  const scramble = !big && (((e.id * 7 + Math.floor(walked / 2.2)) % 3 === 0) || sprinting(e, t) === 'burst');
  const stride = big ? 0.6 : scramble ? 1.0 : 0.85;
  f.legs[0].rotation.x = stride * s;
  f.legs[1].rotation.x = -stride * s;
  f.mid.position.y += (big ? 0.035 : 0.05) * lift - (scramble ? 0.08 : 0.03);
  f.mid.rotation.x = big ? 0.12 : scramble ? 0.42 : 0.22;
  f.tor.rotation.x = HUNCH + (big ? 0.15 : scramble ? 0.55 : 0.35);
  // The head held up, looking where it goes, whatever the back does.
  f.head.rotation.x = -(f.mid.rotation.x + f.tor.rotation.x - HUNCH) * 0.8;
  if (big) {
    f.aR.rotation.x = -0.5 - 0.35 * s;
    f.aL.rotation.x = -0.2 + 0.35 * s;
    return;
  }
  // The knife held low and trailing; the free hand pumping, or clawing the ground on its stride in a scramble.
  f.aR.rotation.x = 0.55 + 0.25 * s;
  f.aR.rotation.z = -0.2;
  f.aL.rotation.x = scramble ? -0.75 - 0.45 * Math.sin(p + Math.PI) : -0.3 - 0.45 * s;
  f.aL.rotation.z = scramble ? 0.15 : 0.1;
}

function spin(f: FoeFig, at: number, windup: number, active: number, recover: number, now: number): void {
  // (Wound back in the first of the wind-up and held there: a pose to read, not a slow drift.)
  const wk = clamp(at / (windup * 0.4)), going = at >= windup, out = going ? 1 : ease(wk);
  // Wound back over the wind-up (turned away, the weapon drawn round behind), then flung out wide.
  f.mid.rotation.y = going ? 0 : 0.9 * ease(wk);
  f.tor.rotation.x = HUNCH * 0.4;
  f.aR.rotation.set(-0.25 * out, 0, -1.4 * out);
  f.aL.rotation.set(-0.2 * out, 0, 1.25 * out);
  f.mid.rotation.z = going ? 0.14 : 0;
  // Feet stepping round under the turn, wide.
  const step = going ? Math.sin(now * 16) * 0.35 : 0;
  f.legs[0].rotation.set(step, 0, 0.28 * out);
  f.legs[1].rotation.set(-step, 0, -0.28 * out);
  f.mid.position.y -= 0.06 * out;
  f.head.rotation.x = -0.2;
  void active, void recover;
}

function slam(f: FoeFig, at: number, windup: number, active: number, recover: number): void {
  const wk = clamp(at / windup), h = clamp((at - windup) / Math.max(0.05, active)), r = clamp((at - windup - active) / Math.max(0.05, recover));
  if (at < windup) {
    // Up on the toes, leaning back, the weapon raised over the head in both hands.
    // (Up there in the first of the wind-up and held, still: no shiver at the end.)
    const k = ease(wk / 0.4);
    f.mid.position.y += 0.06 * k;
    f.tor.rotation.x = HUNCH - 0.75 * k;
    f.head.rotation.x = 0.25 * k;
    f.aR.rotation.set(-2.9 * k, 0, 0.3 * k);
    f.aL.rotation.set(-2.9 * k, 0, -0.3 * k);
    return;
  }
  // Brought down with the whole body into a deep squat, the weapon into the ground; held a beat, then hauled up.
  const hitting = at < windup + active, down = r < 0.45 ? 1 : 1 - ease((r - 0.45) / 0.55), k = hitting ? ease(h) : down;
  f.tor.rotation.x = hitting ? HUNCH - 0.75 + 1.75 * k : HUNCH + down;
  f.aR.rotation.set(hitting ? -2.9 + 2.4 * k : -0.5, 0, 0.3);
  f.aL.rotation.set(hitting ? -2.9 + 2.4 * k : -0.5, 0, -0.3);
  f.mid.position.y -= 0.2 * k;
  f.legs[0].rotation.set(-0.45 * k, 0, 0.2 * k);
  f.legs[1].rotation.set(0.45 * k, 0, -0.2 * k);
  f.head.rotation.x = -0.6 * k;
}
