/**
 * The Haulier's blows posed (haulierpose3d.ts calls `haulMove`), each from its wind-up through the blow to the recover,
 * on the room's own clock (`a.t` against the blow's windup, active and recover; numbers shared/haultune.ts):
 *  - PICK (a red wedge ahead): the body wound round to its right, the pick drawn back level in both hands, then slung
 *    flat across the front, its head out at the wedge's reach.
 *  - OVERHEAD (a striped circle ahead): up on its toes, the pick straight up over its head; down into the middle of the
 *    circle and stuck there, bent over it, hitching to free it. WRENCH (phase 2, straight after): ripped out sideways.
 *  - LEAP (a striped circle where it lands): down on three points, then up and over with the pick high, and down on it.
 *  - HURL (a lane): the pick slung on its back, a squat to the cart, the cart up over its head, heaved ahead.
 *  - CRANK (sparks on every hero): hauling a chain down from the dark hand over hand. DRAG (phase 2, a ring round it):
 *    the long chain whirled out from a raised fist, the burning ball leading at the ring's edge.
 * The pick stands in the body's space (`pick`) and the hands close on its haft (`grip`); the long chain in the root's.
 */
import * as THREE from 'three';
import type { Enemy, EnemyAttack } from '../../sim/types';
import { HAULIER, type HaulMove } from '../../shared/haultune';
import { ARM, HAUL_SCALE, HUNCH, LINKS, type HaulFig } from './haulier3d';

export const clamp = (k: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, k));
export const ease = (k: number) => 1 - (1 - clamp(k)) ** 2;
const HALF = Math.PI / 2, V = new THREE.Vector3(), Q = new THREE.Quaternion(), DOWN = new THREE.Vector3(0, -1, 0), X = new THREE.Vector3(1, 0, 0);
const P0 = new THREE.Vector3(), Q0 = new THREE.Quaternion();
const SLUNG = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.2, -HALF, 0, 'YXZ'));

/** A place for the pick: its butt at (x, y, z) in the body's space, the haft pitched (0 level ahead, -HALF up), turned and rolled. */
export type Hold = readonly number[];
export const CARRY: Hold = [-0.3, 0.42, 0.5, -2.33, 0, 0];
export const BACK: Hold = [-0.05, 0.6, 0.45, -0.25, -2.0, 0], ACROSS: Hold = [-0.1, 0.5, 0.5, 0.15, 1.3, 0];
export const UP: Hold = [0, 1.12, 0.1, -1.85, 0, 0];
export const STUCK: Hold = [0, 0.38, 0.5, 0.85, 0, 0], RIP: Hold = [-0.15, 0.62, 0.45, -0.3, -1.9, 0];
export const mix = (a: Hold, b: Hold, k: number): Hold => a.map((v, i) => v + (b[i] - v) * k);
/** How far the body has sunk (a squat): the floor's height in the body's space. */
export const floorAt = (f: HaulFig) => (f.mid.userData.y as number) - f.mid.position.y;

export function pick(f: HaulFig, p: Hold, lift = 0): void {
  f.wpn.position.set(p[0], p[1] + lift, p[2]);
  f.wpn.rotation.set(p[3], p[4], p[5]);
}

/**
 * The pick slung across its back under the yoke (both hands free), `k` of the way from the shoulder (so it swings
 * there, never snaps). Call once the trunk is leaned.
 */
export function sling(f: HaulFig, k = 1): void {
  pick(f, CARRY);
  P0.copy(f.wpn.position), Q0.copy(f.wpn.quaternion);
  f.wpn.position.set(0.18, 0.1, -0.28).applyQuaternion(f.tor.quaternion).add(f.tor.position);
  f.wpn.quaternion.copy(f.tor.quaternion).multiply(SLUNG);
  if (k < 1) f.wpn.position.copy(P0.lerp(f.wpn.position, k)), f.wpn.quaternion.copy(Q0.slerp(f.wpn.quaternion, k));
}

/** Close the hands on the haft: the near hand `r` along it from the butt, the far hand `l` (null leaves that arm as posed). */
export function grip(f: HaulFig, r: number | null = 0, l: number | null = null): void {
  if (r !== null) reach(f, 0, V.set(0, 0, r).applyEuler(f.wpn.rotation).add(f.wpn.position));
  if (l !== null) reach(f, 1, V.set(0, 0, l).applyEuler(f.wpn.rotation).add(f.wpn.position));
}

/** Arm `i` (0 near, 1 far) bent so its fist comes to `p` (the body's space; `p` is used up): the shoulder aimed, the elbow folded. */
export function reach(f: HaulFig, i: number, p: THREE.Vector3): void {
  const A = i ? f.aL : f.aR, [a, b] = ARM;
  p.sub(f.tor.position).applyQuaternion(Q.copy(f.tor.quaternion).invert()).sub(A.position);
  const d = clamp(p.length(), 0.12, a + b - 0.005);
  const sh = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1)), el = Math.PI - Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1));
  A.quaternion.setFromUnitVectors(DOWN, p.normalize()).multiply(Q.setFromAxisAngle(X, sh));
  f.elbows[i].rotation.set(-el, 0, 0);
}

/** Squat by `k`: the hips down, the knees out wide. */
export function squat(f: HaulFig, k: number): void {
  f.mid.position.y -= 0.15 * k;
  f.legs[0].rotation.set(-0.25 * k, 0, 0.45 * k);
  f.legs[1].rotation.set(-0.25 * k, 0, -0.45 * k);
}

/** The long chain whirled: the ball leading `r` out at the waist, the links trailing back round and up to the raised fist. */
function whirl(f: HaulFig, lead: number, r: number): void {
  f.long.visible = f.ball.visible = true;
  f.ball.position.set(Math.cos(lead) * r, 0.36, Math.sin(lead) * r);
  f.links.forEach((l, i) => {
    const s = (i + 1) / LINKS, a = lead - s * 2.8, rad = r * (1 - s * s) + 0.1 * s;
    l.position.set(Math.cos(a) * rad - 0.25 * s, 0.36 + 0.95 * s * s, Math.sin(a) * rad);
    l.rotation.set(0, -(a + HALF), 0.6 * s);
  });
}

/** The long chain hung from the dark above, running down through its hands by `run`. */
function hang(f: HaulFig, run: number, sway: number): void {
  f.long.visible = true, f.ball.visible = false;
  f.links.forEach((l, i) => {
    const y = (((i * 0.125 - run) % 3) + 3) % 3;
    l.position.set(sway * y, 0.55 + y, 0.36);
    l.rotation.set(0, i % 2 ? HALF : 0, HALF);
  });
}

export function haulMove(f: HaulFig, e: Enemy, a: EnemyAttack, move: HaulMove, now: number): void {
  const w = a.windup, ac = a.active + 0.1, t = a.t, wk = clamp(t / w), h = clamp((t - w) / ac), r = clamp((t - w - ac) / Math.max(0.05, a.recover - 0.1));
  const winding = t < w, hit = !winding && t < w + ac, left = w + a.active + a.recover - t, k = ease(wk), s = ease(h), back = ease((r - 0.6) / 0.4);
  if (winding && w - t < 0.25) f.mid.position.x += Math.sin(now * 50) * 0.012;
  // (The pick goes to its back over the first fifth of a second and comes back over the last.)
  const slung = ease(Math.min(t, left) / 0.22);
  let glint = 0;
  switch (move) {
    case 'pick': {
      const turn = winding ? -0.8 * k : hit ? -0.8 + 1.5 * s : 0.7 * (1 - back);
      f.mid.rotation.y = turn;
      f.tor.rotation.x = HUNCH + (winding ? -0.3 * k : hit ? -0.3 + 0.65 * s : 0.35 * (1 - back));
      f.legs[0].rotation.x = -0.35 * turn, f.legs[1].rotation.x = 0.35 * turn;
      pick(f, winding ? mix(CARRY, BACK, k) : hit ? mix(BACK, ACROSS, s) : mix(ACROSS, CARRY, back));
      grip(f, winding ? 0.24 * k : hit ? 0.24 - 0.12 * s : 0.12 * (1 - back), (winding ? k > 0.3 : back < 0.5) ? 0 : null);
      glint = winding ? k : hit ? 1 : 0;
      break;
    }
    case 'overhead': {
      // (Phase 2 the wrench comes straight out of the stuck pick: only a long recover ends by hauling it free.)
      const up = ease(wk * 1.6), free = a.recover > 1 ? ease(1 - left / 0.3) : 0, hitch = !winding && !hit && left < 0.7 ? Math.sin(now * 28) : 0;
      if (winding) (f.tor.rotation.x = HUNCH - 0.45 * up), (f.head.rotation.x -= 0.3 * up), (f.mid.position.y += 0.04 * up), pick(f, mix(CARRY, UP, up));
      else {
        const d = hit ? s : 1 - free;
        squat(f, 0.7 * d + 0.08 * hitch);
        f.tor.rotation.x = HUNCH - 0.45 + 0.95 * d;
        pick(f, hit ? mix(UP, STUCK, s) : mix(STUCK, CARRY, free), floorAt(f) * d);
        f.wpn.rotation.x -= 0.12 * hitch;
        f.mid.position.x += 0.012 * hitch;
      }
      grip(f, 0, (winding ? up > 0.25 : free < 0.5) ? 0.13 : null);
      glint = winding ? wk : hit ? 1 : 0;
      break;
    }
    case 'wrench': {
      const turn = winding ? 0.45 * k : hit ? 0.45 - 1.5 * s : -1.05 * (1 - back), d = winding ? 1 : hit ? 1 - s : 0;
      f.mid.rotation.y = turn;
      squat(f, 0.7 * d);
      f.tor.rotation.x = HUNCH + (winding ? 0.5 : hit ? 0.5 - 0.6 * s : -0.1 * (1 - back));
      pick(f, winding ? STUCK : hit ? mix(STUCK, RIP, s) : mix(RIP, CARRY, back), floorAt(f) * d);
      if (winding) (f.wpn.rotation.x -= 0.12 * Math.sin(now * 30)), (f.mid.position.x += Math.sin(now * 40) * 0.015);
      grip(f, 0, winding || (hit && s < 0.6) ? 0.13 : null);
      glint = winding ? wk : hit ? 1 : 0;
      break;
    }
    case 'leap': {
      const air = Math.min(HAULIER.air, w * 0.6), from = w - air, j = clamp((t - from) / air);
      if (t < from) {
        // Down on three points: the far fist on the floor ahead, the pick still on the shoulder.
        const c = ease(t / from);
        squat(f, c);
        f.tor.rotation.x = HUNCH + 0.4 * c;
        f.head.rotation.x -= 0.35 * c;
        pick(f, CARRY, floorAt(f) * 0.5);
        grip(f);
        reach(f, 1, V.set(0.3, 0.42 + (floorAt(f) - 0.37) * c, 0.25 + 0.3 * c));
        glint = 0.6 * c;
      } else if (winding) {
        // In the air: carried over to where it lands (the room moves it as it comes down), its shadow under it on the floor.
        const m = ease(j), yaw = f.root.rotation.y, c = Math.cos(yaw), sn = Math.sin(yaw), dx = (a.cx - e.x) * m, dz = (a.cy - e.y) * m;
        const lx = (dx * c - dz * sn) / HAUL_SCALE, lz = (dx * sn + dz * c) / HAUL_SCALE;
        f.mid.position.set(lx, f.mid.position.y + Math.sin(Math.PI * j) * 0.65, lz);
        f.pool.position.set(lx, 0.012, lz);
        f.legs[0].rotation.x = -1.0, f.legs[1].rotation.x = -0.6;
        f.tor.rotation.x = HUNCH - 0.4 + 0.5 * j;
        pick(f, mix(CARRY, UP, ease(j * 2.5)));
        grip(f, 0, 0.13);
        glint = 1;
      } else {
        const d = hit ? 1 : 1 - ease(r * 1.4);
        squat(f, d);
        f.tor.rotation.x = HUNCH + 0.55 * d;
        pick(f, mix(CARRY, STUCK, d), floorAt(f) * d);
        grip(f, 0, d > 0.5 ? 0.13 : null);
        glint = hit ? 1 : 0;
      }
      break;
    }
    case 'hurl': {
      // A squat to the cart, the cart up over its head, held there shaking, heaved ahead.
      const grab = ease(wk / 0.3), up = ease((wk - 0.3) / 0.4), low = winding ? grab * (1 - up) : hit ? 0.4 * s : 0.4 * (1 - ease(r));
      const arm = winding ? -0.9 * grab - 2.0 * up : hit ? -2.9 + 1.7 * s : -1.2 + 0.8 * ease(r);
      squat(f, 0.9 * low);
      f.tor.rotation.x = HUNCH + (winding ? 0.45 * grab * (1 - up) - 0.45 * up : hit ? -0.45 + 1.0 * s : 0.55 * (1 - ease(r)));
      f.head.rotation.x -= winding ? 0.3 * up : 0;
      f.mid.position.z += hit ? 0.12 * s : !winding ? 0.12 * (1 - ease(r)) : 0;
      sling(f, slung);
      f.aR.rotation.set(arm, 0, -0.25), f.aL.rotation.set(arm, 0, 0.25);
      f.elbows.forEach((E) => (E.rotation.x = -0.35 * (winding ? 1 - up : hit ? 0 : ease(r))));
      break;
    }
    case 'crank': {
      // Hand over hand on the chain, leaning back into it, faster as the sparks come; then it lets go and the chain runs back up.
      const ph = 6 * Math.min(t, w) + (5 * Math.min(t, w) ** 2) / w, p = Math.sin(ph), on = winding ? 1 : 1 - ease(r * 2);
      squat(f, (0.35 + 0.25 * Math.abs(p)) * on);
      f.tor.rotation.x = HUNCH - (0.4 + 0.08 * Math.abs(p)) * on;
      f.head.rotation.x -= 0.35 * on;
      sling(f, slung);
      f.aR.rotation.set((-2.45 + 0.55 * p) * on - 0.3 * (1 - on), 0, -0.12), f.aL.rotation.set((-2.45 - 0.55 * p) * on - 0.3 * (1 - on), 0, 0.12);
      f.elbows[0].rotation.x = -0.5 + 0.4 * p * on, f.elbows[1].rotation.x = -0.5 - 0.4 * p * on;
      if (winding || r < 0.5) hang(f, winding ? ph * 0.07 : ph * 0.07 - (t - w) * 3, winding ? 0 : Math.sin(now * 14) * 0.03);
      break;
    }
    default: {
      // The drag: the near fist raised and circling, the chain out wider and faster, let fly at full reach, then winding down.
      const R = (a.radius || HAULIER.drag.radius!) / HAUL_SCALE, u = Math.min(t, w), v = clamp(t - w, 0, ac), q = Math.max(0, t - w - ac);
      const lead = 5 * u + (5.5 * u * u) / w + 18 * v + q * (18 - 7.5 * r), out = winding ? 0.25 + 0.75 * k : hit ? 1 : 1 - 0.8 * ease(r);
      squat(f, 0.45);
      f.tor.rotation.x = HUNCH - 0.2;
      f.mid.rotation.y = Math.sin(lead) * 0.25;
      f.mid.position.x += Math.cos(lead) * 0.03, f.mid.position.z += Math.sin(lead) * 0.03;
      sling(f, slung);
      f.aR.rotation.set(-2.75 + 0.2 * Math.cos(lead), 0, -0.2 + 0.2 * Math.sin(lead)), f.elbows[0].rotation.x = -0.3;
      f.aL.rotation.set(-0.5, 0, 0.55), f.elbows[1].rotation.x = -1.2;
      f.chain.visible = false;
      if (winding || hit || r < 0.9) whirl(f, lead, R * out);
    }
  }
  f.glint.visible = glint > 0.03 && Math.sin(now * 24) > -0.55;
  f.glint.scale.setScalar(0.8 + 0.5 * glint);
}
