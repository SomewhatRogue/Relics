/**
 * The Haulier posed (haulier3d.ts builds it; its blows are hauliermoves3d.ts). Read live from the room: `e.boss` (its
 * move, phase, `bare`, downUntil, stagUntil, roarUntil), `e.attack` and `e.act`. Drawing only.
 *  - Standing: stooped, breathing, the pick on its near shoulder, the far arm hanging to its knees. Walking: a heavy
 *    plod by the distance walked, rolling side to side, the far arm swinging.
 *  - Dressed by its state: plate or bare (phase 2: the plates lying where it stood when it shed them, eyes red), the
 *    breastplate whole or split over a flickering gold crack, the stack's ember, the pick head's red glint in a wind-up.
 *  - A roar (phase 2 begins): chest out, head back, jaw open, the pick flung wide. Staggered or stunned: reeling under
 *    stars, the pick's head dragging. Knocked down by a cart: flat on its back with its legs kicking, then sat up
 *    dazed, then up on the pick. Before it has seen you, sat on the ore; its entrance; and dead, to its knees and over
 *    on its face (haulteeth3d.ts), the eyes out.
 */
import type { Enemy } from '../../sim/types';
import type { HaulMove } from '../../shared/haultune';
import { deathPose, revive } from './death3d';
import type { FoeFig } from './goblins3d';
import { HAUL_SCALE, HUNCH, type HaulFig } from './haulier3d';
import { CARRY, clamp, ease, floorAt, grip, haulMove, pick, squat } from './hauliermoves3d';
import { FLASH, ICE } from './mats';
import { HIT_FLASH, flash, rest } from './rig';
import { jolt } from './bossjolt3d';
import { enterPose, fallPose, sitPose } from './haulteeth3d';
import { HAULIER } from '../../shared/tuning';

const HALF = Math.PI / 2, HEAD = -0.2;

export function poseHaulier(fig: FoeFig, e: Enemy, t: number, now: number, walked: number): boolean {
  const f = fig as HaulFig, b = e.boss;
  if (!b) return false;
  const dead = e.act === 'dead', bare = !!b.bare;
  if (!dead) revive(f);
  // Back to standing: every joint this figure has is set from here each frame.
  rest(f);
  f.root.rotation.y = Math.atan2(e.fx, e.fy);
  f.tor.rotation.set(HUNCH, 0, 0), f.head.rotation.set(HEAD, 0, 0), f.jaw.rotation.set(0, 0, 0);
  f.elbows.forEach((E) => E.rotation.set(-0.3, 0, 0));
  f.head.visible = f.chain.visible = true;
  f.mouth.visible = f.long.visible = f.glint.visible = false;
  f.pool.position.set(0, 0.012, 0);
  dress(f, e, bare, b.phase === 2 || bare, dead, now);
  placeShed(f, e, bare);
  // Dead: to its knees and over on its face (haulteeth3d.ts), unless shattered or drowned (death3d.ts).
  if (dead) return e.death === 'shatter' || e.death === 'drown' ? deathPose(f, e, t) : e.actDur - e.actT > 0 && (fallPose(f, e.actT, now), true);
  const down = (b.downUntil ?? -9) - t, a = e.attack, reel = (b.stagUntil ?? -9) > t || e.act === 'stunned';
  if (down > 0) fallen(f, down, now);
  else if (reel) stagger(f, e.act === 'stunned' ? 4 : 9, now);
  else if (e.alert === false) sitPose(f, now);
  else if ((b.enterUntil ?? -9) > t) enterPose(f, HAULIER.teeth.enter.time - (b.enterUntil! - t), now);
  else if ((b.roarUntil ?? -9) > t) roar(f, now);
  else if (a && e.act === 'attack') carry(f, 0, 0), haulMove(f, e, a, b.move ?? (a.kind === 'slam' ? 'overhead' : 'pick') as HaulMove, now);
  else if (e.moving && e.act === 'chase') {
    const ph = walked * 2.4, s = Math.sin(ph), c = Math.abs(Math.cos(ph));
    f.legs[0].rotation.x = s * 0.6, f.legs[1].rotation.x = -s * 0.6;
    f.mid.position.y += c * 0.035, f.mid.rotation.z = s * 0.06;
    f.tor.rotation.x = HUNCH + 0.08;
    carry(f, c * 0.02, -s * 0.4);
  } else {
    const br = Math.sin(now * 1.6 + e.id);
    f.tor.rotation.x = HUNCH + br * 0.025, f.mid.position.y += br * 0.006;
    carry(f, br * 0.01, 0);
  }
  if (e.act === 'flinch') f.mid.rotation.x = -0.25;
  f.chain.rotation.z = Math.sin(now * 2.4 + e.id) * 0.12 + f.legs[0].rotation.x * 0.4;
  const frozen = e.frozenUntil > t;
  flash(f, frozen || t - e.hitAt < HIT_FLASH, frozen ? ICE : FLASH, true);
  jolt(f, e, t);
  return true;
}

/** The pick on the near shoulder, the far arm hanging long (swung by `swing`). */
function carry(f: HaulFig, bob: number, swing: number): void {
  pick(f, CARRY, bob);
  grip(f);
  f.aL.rotation.set(-f.tor.rotation.x - 0.3 + swing, 0, 0.06), f.elbows[1].rotation.x = -0.7;
}

/** Plate or bare, the breastplate whole or split (gold flickering through), the eyes of its phase, the stack's ember. */
function dress(f: HaulFig, e: Enemy, bare: boolean, mad: boolean, dead: boolean, now: number): void {
  f.plates.forEach((g) => (g.visible = !bare)), f.bare.forEach((g) => (g.visible = bare));
  f.whole.visible = !e.cracked, f.split.visible = !!e.cracked;
  f.crack.visible = Math.floor(now * 8) % 3 !== 0;
  f.eyes.visible = !mad && !dead, f.eyesMad.visible = mad && !dead;
  f.ember.scale.setScalar(Math.floor(now * 11 + e.id) % 3 ? 1 : 1.5);
}

/** The plates it shed, kept where it stood the first frame it was bare, lying flat on the floor whatever way it turns. */
function placeShed(f: HaulFig, e: Enemy, bare: boolean): void {
  if (bare && !f.shedAt) f.shedAt = [e.x, e.y];
  f.shed.visible = bare && !!f.shedAt;
  if (!f.shed.visible || !f.shedAt) return;
  const yaw = f.root.rotation.y, dx = f.shedAt[0] - e.x, dz = f.shedAt[1] - e.y, c = Math.cos(yaw), s = Math.sin(yaw);
  f.shed.position.set((dx * c - dz * s) / HAUL_SCALE, 0, (dx * s + dz * c) / HAUL_SCALE);
  f.shed.rotation.y = -yaw;
}

/** A roar: the chest out, the head thrown back, the jaw open on a dark mouth, the pick flung out wide, shaking. */
function roar(f: HaulFig, now: number): void {
  f.tor.rotation.x = HUNCH - 0.5;
  f.head.rotation.x = HEAD - 0.45;
  f.jaw.rotation.x = 0.5 + Math.sin(now * 40) * 0.05;
  f.mouth.visible = true;
  f.mid.position.x += Math.sin(now * 40) * 0.015;
  pick(f, [-0.62, 0.8, 0.2, -1.3, -0.7, 0]);
  grip(f);
  f.aL.rotation.set(-0.3, 0, 1.25), f.elbows[1].rotation.x = -0.5;
}

/** Reeling: stars, leaned back and swaying, the head rolling, the pick hanging from the near hand with its head on the floor. */
function stagger(f: HaulFig, rate: number, now: number): void {
  const s = Math.sin(now * rate);
  f.stars.visible = true, f.stars.rotation.y = now * 3;
  f.tor.rotation.x = HUNCH - 0.3;
  f.mid.rotation.z = s * 0.14;
  f.head.rotation.set(HEAD - 0.3, 0, s * 0.25);
  f.legs[0].rotation.x = s * 0.25, f.legs[1].rotation.x = -s * 0.25;
  f.eyes.visible &&= Math.floor(now * 10) % 2 === 0;
  pick(f, [-0.45, 0.42, 0.3, 1.25, -0.3, 0]);
  grip(f);
  f.aL.rotation.set(-0.5 + s * 0.3, 0, 0.4), f.elbows[1].rotation.x = -0.9;
}

/** Knocked down by a cart, `down` s still to go: on its back, legs kicking; sat up dazed; then up on one knee, leaning on the pick. */
function fallen(f: HaulFig, down: number, now: number): void {
  if (down > 0.6) {
    const kick = Math.sin(now * 11) * 0.2;
    f.mid.rotation.x = -HALF, f.mid.position.y = 0.24;
    f.legs[0].rotation.x = -1.1 + kick, f.legs[1].rotation.x = -0.9 - kick;
    f.aL.rotation.set(-0.4, 0, 1.2), f.aR.rotation.set(-0.4, 0, -1.2);
    f.head.rotation.x = HEAD + 0.3;
    f.stars.visible = true, f.stars.rotation.y = now * 3;
    return pick(f, [-0.75, 0.55, -0.16, -HALF, 0, 0]);
  }
  if (down > 0.4) {
    f.mid.position.y = 0.16;
    f.legs.forEach((L) => (L.rotation.x = -1.45));
    f.tor.rotation.x = 0.05;
    f.head.rotation.set(HEAD + 0.35, 0, Math.sin(now * 3) * 0.2);
    f.aL.rotation.set(0.6, 0, 0.3), f.aR.rotation.set(-0.5, 0, -0.2);
    return pick(f, [-0.6, floorAt(f) + 0.04, 0.2, 0, 0.3, HALF]);
  }
  squat(f, 0.8);
  f.tor.rotation.x = HUNCH + 0.3;
  pick(f, [-0.05, floorAt(f) + 0.52, 0.45, HALF - 0.12, 0, 0]);
  grip(f, 0, 0.1);
}

/**
 * Where the cart it is hurling rides (actors3d.ts places the cart's own model there): dragged from where it stood at
 * (px, py) to its hands as it squats to it, then up over its head with the arms (the same shares of the wind-up as
 * hauliermoves3d.ts `hurl`). [x, y, height], in tiles.
 */
export function cartHeld(foes: Enemy[], px: number, py: number): [number, number, number] | undefined {
  const e = foes.find((x) => x.boss?.who === 'haulier'), a = e?.attack;
  if (!e || !a) return undefined;
  const wk = clamp(a.t / a.windup), grab = ease(wk / 0.3), up = ease((wk - 0.3) / 0.4), ahead = 1.5 - 1.1 * up;
  const hx = e.x + e.fx * ahead, hy = e.y + e.fy * ahead;
  return [px + (hx - px) * grab, py + (hy - py) * grab, 3.1 * up];
}
