/**
 * The skills on the jointed figures (rigpose3d.ts asks here first): the Warrior's LEAP (sim/leap.ts) and COUNTER stance
 * (sim/counter.ts), the claws' pounce in the air (sim/claws.ts), and any other skill's wind-up (the act 'throw'). Each is
 * a whole-body Pose on the room's own clock; the room's state says which, and nothing here decides anything.
 *  - LEAP: a deep crouch with the arms swung back; up, legs long, the weapon thrown high; knees tucked over the top, the
 *    weapon cocked behind the head; legs reaching down; then the landing held a beat (LAND_HOLD): knees bent deep, the
 *    weapon driven down into the ground as the ring hits.
 *  - COUNTER: planted wide and low, the shield pushed out square (the greatsword braced across), the sword cocked back
 *    over the shoulder, ready; the catch is the answer's first instant (answerMove): the shield knocked back into him.
 *  - Pounce: low and long through the air, the claws reaching; the last third twisting round to land facing its back.
 */
import { COUNTER, WARRIOR_LEAP } from '../../shared/tuning';
import { CLAWS } from '../../shared/claws';
import type { Hero } from '../../sim/types';
import type { KnightFig } from './knight3d';
import { easeOut, mix, type Move, type MoveSet, type Pose } from './rigpose3d';
import { FLASH_FLAT } from './mats';
import { KV, KV_HIT } from './pixmat';
import type * as THREE from 'three';

/** How long the leap's landing is held after the room sets him down (s, drawing only), and the last part easing up. */
export const LAND_HOLD = 0.22;
const clamp = (k: number) => Math.min(1, Math.max(0, k));

/** The weapon arm and the off arm of a Warrior's kit set to one of the leap's beats (a shield stays upright by itself). */
const arm = (set: MoveSet, r: Partial<Pose>, l: Partial<Pose>): Partial<Pose> => (set.shield ? { ...r, ...l } : r);

function crouch(set: MoveSet): Pose {
  return { ...set.guard, ...arm(set, { rx: 0.55, ry: 0, rz: -0.25, rf: -0.5, hx: -0.3 }, { lx: 0.35, ly: -0.2, lf: -0.9 }), yaw: 0, hips: 0, lean: 0.42, crouch: 0.3, lunge: -0.06, legF: 0.2, legB: -0.24, wide: 0.1, turn: 0.2, liftF: 0, liftB: 0 };
}
function rise(set: MoveSet): Pose {
  return { ...set.guard, ...arm(set, { rx: -2.9, ry: 0.1, rz: -0.15, rf: -0.25, hx: -0.4 }, { lx: -1.1, ly: -0.3, lf: -0.6 }), yaw: -0.1, hips: 0, lean: -0.12, crouch: -0.02, lunge: 0, legF: 0.12, legB: -0.38, liftF: 0.18, liftB: 0.02, wide: 0.05, turn: 0 };
}
function apex(set: MoveSet): Pose {
  return { ...rise(set), ...arm(set, { rx: -3.0, ry: 0.15, rz: -0.1, rf: -0.6, hx: -0.5 }, { lx: -1.0, lf: -0.8 }), lean: 0.08, legF: 0.22, legB: -0.08, liftF: 0.42, liftB: 0.34 };
}
function fall(set: MoveSet): Pose {
  return { ...apex(set), ...arm(set, { rx: -2.5, rf: -0.6, hx: -0.6 }, { lx: -1.2, lf: -0.5 }), lean: 0.22, legF: 0.3, legB: -0.22, liftF: 0.1, liftB: 0.06 };
}
/** The landing: knees bent deep, the weapon driven straight down in front, the shield out to the side for balance. */
function land(set: MoveSet): Pose {
  return { ...set.guard, ...arm(set, { rx: -0.75, ry: 0.15, rz: 0.05, rf: 0, hx: 1.25 }, { lx: -0.7, ly: -0.6, lz: 0.35, lf: -0.6 }), yaw: 0, hips: 0, lean: 0.5, crouch: 0.34, lunge: 0.12, legF: 0.4, legB: -0.34, liftF: 0, liftB: 0, wide: 0.12, turn: 0.3 };
}

/** The COUNTER stance: wide, low, the shield out square at the goblin, the sword cocked back to answer. */
export function braced(set: MoveSet): Pose {
  const legs = { yaw: -0.05, hips: -0.1, lean: 0.16, crouch: 0.25, lunge: 0.05, legF: 0.4, legB: -0.38, liftF: 0, liftB: 0, wide: 0.14, turn: 0.75 };
  if (!set.shield) return { ...set.block, ...legs, ry: (set.block.ry ?? 0) + 0.15 };
  return { ...set.block, ...legs, lx: -1.5, ly: -0.05, lz: 0, lf: -0.1, rx: -1.7, ry: -0.25, rz: -0.45, rf: -1.7, hx: -1.0 };
}

/** The answer to a caught blow: the shield knocked back into him (the catch), then the kit's held blow, driven hard. */
export function answerMove(set: MoveSet): Move {
  const b = braced(set), h = set.heavy;
  const jolt: Pose = { ...b, lx: b.lx + 0.55, lf: -1.3, lean: -0.08, lunge: -0.12, crouch: 0.28, yaw: -0.3 };
  return { ...h, coil: jolt, strike: { ...h.strike, lean: h.strike.lean + 0.08, lunge: h.strike.lunge + 0.1 }, step: true };
}

/** Any other skill's wind-up (the act 'throw'): the weapon hand up and back, then thrown forward. */
function windup(set: MoveSet, k: number): Pose {
  const up: Pose = { ...set.guard, rx: -2.6, ry: 0, rz: -0.3, rf: -1.0, hx: -0.5, yaw: -0.4, lean: -0.05 };
  return mix(up, { ...up, rx: -1.2, rf: -0.1, yaw: 0.3, lean: 0.15, lunge: 0.08 }, easeOut(k));
}

/** The pounce: off low, stretched long through the air, the claws reaching, then wheeling round and drawn back to cut. */
function pounce(set: MoveSet, k: number): Pose {
  const fly: Pose = { ...set.guard, rx: -2.3, ry: 0.35, rz: 0, rf: -0.15, hx: 1.0, lx: -2.3, ly: -0.35, lz: 0, lf: -0.15, yaw: 0, hips: 0, lean: 0.85, crouch: 0.08, lunge: 0.12, legF: 0.3, legB: -0.55, liftF: 0.36, liftB: 0.04, wide: 0.06, turn: 0 };
  const off: Pose = { ...fly, lean: 0.6, crouch: 0.2, legF: 0.15, legB: -0.5, liftF: 0.1, liftB: 0, rx: -1.4, lx: -1.4 };
  const cock: Pose = { ...fly, rx: -2.8, ry: -0.7, rf: -1.0, lx: -2.8, ly: 0.7, lf: -1.0, lean: 0.35, crouch: 0.16, legF: 0.3, legB: -0.3, liftF: 0.12, liftB: 0.12 };
  return k < 0.25 ? mix(off, fly, k / 0.25) : k < 0.65 ? fly : mix(fly, cock, easeOut((k - 0.65) / 0.35));
}

const EIGHTH = Math.PI / 4;
type Marks = { leapt?: boolean; landAt?: number; stanceAt?: number; lit?: boolean };

/** This blow is the stance's answer (not just any held blow in a block's counter window): the stance was up as it began. */
export function isAnswer(f: KnightFig, hero: Hero, now: number): boolean {
  const at = (f.root.userData as Marks).stanceAt;
  return hero.act === 'attack' && hero.heavy && hero.counter && at !== undefined && now - at < hero.actT + 0.12;
}

/** The catch: the shield (or the braced blade) flashes white for its first instant, on its own shape. */
export function catchFlash(f: KnightFig, hero: Hero, now: number): void {
  const u = f.root.userData as Marks, on = isAnswer(f, hero, now) && hero.actT < 0.1;
  if (on === !!u.lit) return;
  u.lit = on;
  // (The shield if he carries one, else the blade braced across him.)
  const what = hero.weapon === 'greatsword' ? f.held : f.off;
  const mine = (m: THREE.Object3D) => { for (let o: THREE.Object3D | null = m; o; o = o.parent) if (o === what) return true; return false; };
  for (const [m, own] of f.parts) if (mine(m)) m.material = !on ? own : own === KV ? KV_HIT : FLASH_FLAT;
}

/**
 * The pose a skill puts the jointed figure in now, or null (then the rig poses it as usual). May lift the figure
 * (`root.position.y`) and turn it (the pounce's wheel). `hero` is the room's own, before the stance is drawn as a block.
 */
export function skillPose(f: KnightFig, hero: Hero, now: number, set: MoveSet): Pose | null {
  const u = f.root.userData as Marks;
  if (hero.stance) u.stanceAt = now;
  // The leap in the air: up, over and down on the room's clock; the landing noted for the hold after.
  if (hero.leap) {
    const k = clamp(hero.actT / WARRIOR_LEAP.air);
    u.leapt = true;
    f.root.position.y = hero.leap.air * WARRIOR_LEAP.height;
    return k < 0.3 ? mix(rise(set), apex(set), easeOut(k / 0.3)) : k < 0.6 ? apex(set) : mix(apex(set), fall(set), easeOut((k - 0.6) / 0.4));
  }
  if (u.leapt) (u.leapt = false), (u.landAt = now);
  if (u.landAt !== undefined && now - u.landAt < LAND_HOLD && (hero.act === 'idle' || hero.act === 'bash') && !hero.moving) {
    const t = (now - u.landAt) / LAND_HOLD;
    return t < 0.6 ? land(set) : mix(land(set), set.guard, easeOut((t - 0.6) / 0.4) * 0.5);
  }
  if (hero.act === 'throw' && hero.relic === 'horn' && !hero.signing) return mix(set.guard, crouch(set), easeOut(hero.actT / 0.08));
  // The COUNTER: settling into it over its wind-up, held, and sagging open after a miss.
  if (hero.act === 'throw' && hero.relic === 'stamp' && !hero.signing) return mix(set.guard, braced(set), easeOut(hero.actT / COUNTER.windup));
  if (hero.stance && hero.act === 'bash') {
    const b = braced(set);
    if (hero.actT < COUNTER.hold) return { ...b, lz: b.lz + Math.sin(now * 38) * 0.01 };
    return { ...mix(b, set.guard, 0.6), crouch: 0.08, lean: 0.02 };
  }
  if (hero.act === 'throw') return windup(set, hero.actT / 0.2);
  if (hero.act === 'roll' && hero.pounce) {
    const p = hero.pounce, k = clamp(hero.actT / CLAWS.pounce.air);
    f.root.position.y = Math.sin(Math.PI * k) * 0.32;
    // The last part of the flight wheels him round to face back the way he came: onto its back.
    if (k > 0.55) {
      const a0 = Math.atan2(hero.fx, hero.fy), back = Math.atan2(-(p.x1 - p.x0), -(p.y1 - p.y0));
      let d = back - a0;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      f.root.rotation.y = Math.round((a0 + d * easeOut((k - 0.55) / 0.35)) / EIGHTH) * EIGHTH;
    }
    return pounce(set, k);
  }
  return null;
}
