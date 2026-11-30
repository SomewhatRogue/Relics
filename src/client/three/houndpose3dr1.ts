/**
 * Poses the jointed hound (hound3dr1.ts), choosing as the card does (client/hound.ts `choose`): the fight first (lying
 * across you, fled with its tail tucked, a lunge, a bite, a latch, a run in), then play with its Ranger (on its back
 * for a belly rub, sat, a play bow, nose down, a leap, a stick in its jaws, a wag), then its own pace and idles
 * (client/houndidle.ts: nose down working the ground, a hind foot at an ear, a shake nose to tail, lying with its
 * head on its paws and up now and then). Gaits: a trot (diagonal pairs) at a walking pace, a gallop (front pair then
 * back pair, the spine flexing) when fast; the phase follows the distance walked so the feet don't slide.
 * Signs: a hip or knee's rotation.x below zero reaches forward; the head's and tail's above zero go down.
 */
import type * as THREE from 'three';
import type { Hound } from '../../sim/types';
import type { Mood } from '../hound';
import type { OwnIdle } from '../houndidle';
import { rest, type Figure } from './rig';
import type { Build } from './hound3dr1';

interface Gait { ph: number; lastW: number; lastT: number; speed: number }
interface Parts { fore: THREE.Group; hind: THREE.Group; tail: THREE.Group; ears: THREE.Group[]; knees: THREE.Group[]; stick: THREE.Object3D; build: Build; gait?: Gait }
const GALLOP_AT = 4.6;

/** What it's doing besides the room's state: its Ranger's play (`mood`) and its own idle. */
export interface HoundDo { mood?: Mood; idle?: { id: OwnIdle; t: number } | null }

export function poseHoundR1(f: Figure, d: Hound, walked: number, now: number, o: HoundDo = {}): void {
  const u = f.root.userData as Parts, b = u.build, m = o.mood;
  const g = (u.gait ??= { ph: 0, lastW: walked, lastT: now, speed: 0 });
  const dw = walked - g.lastW, dt = now - g.lastT;
  g.lastW = walked, g.lastT = now;
  const ok = dt > 0 && dt < 0.5 && Math.abs(dw) < 4;
  g.speed += ((ok ? Math.abs(dw) / dt : 0) - g.speed) * 0.25;
  rest(f);
  u.fore.rotation.set(0, 0, 0), u.hind.rotation.set(b.arch ? -0.12 : 0, 0, 0);
  for (const k of u.knees) k.rotation.set(0, 0, 0);
  for (const e of u.ears) e.rotation.set(0, 0, 0);
  f.root.rotation.y = Math.atan2(d.fx, d.fy);
  u.stick.visible = !!m?.stick;
  // The tail: carried as the breed carries it, wagging (fast and up when it's happy, low when told no).
  const wagging = m?.wag === undefined ? 0.35 : m.wag ? 0.7 : 0;
  u.tail.rotation.set(b.tail.rest - (m?.happy || m?.wag ? 0.6 : 0) + (m?.wag === false ? 0.5 : 0), 0, Math.sin(now * (m?.wag ? 16 : 2.6)) * wagging);
  const L = f.legs, K = u.knees;
  if (d.down) return lie(f, u, now, false);
  if (m?.belly) return belly(f, u, now);
  if (d.state === 'fled') return (gait(f, u, g, d, walked, dw, ok, now, true), tuck(u));
  if (d.state === 'bite') {
    if (d.pin) {
      // Latched on: braced, pulling back, the head shaking.
      (L[0].rotation.x = L[1].rotation.x = -0.4), (L[2].rotation.x = L[3].rotation.x = 0.35), (f.mid.rotation.x = -0.12);
      (f.head.rotation.x = 0.5 + Math.sin(now * 30) * 0.12), (f.head.rotation.z = Math.sin(now * 22) * 0.25);
      return;
    }
    // The lunge, then the snap.
    (L[0].rotation.x = L[1].rotation.x = -1.0), (L[2].rotation.x = L[3].rotation.x = 0.7), (f.mid.rotation.x = 0.12), (f.mid.position.z = 0.12);
    f.head.rotation.x = d.t < 0.08 ? -0.2 : Math.sin(now * 25) * 0.3;
    return;
  }
  if (d.state === 'run') return gait(f, u, g, d, walked, dw, ok, now, false);
  if (m?.sit) return sit(f, u);
  if (m?.bow) {
    // The play bow: front down on its elbows, rear up, tail high and going.
    (f.mid.rotation.x = 0.35), (f.mid.position.y -= 0.06);
    (L[0].rotation.x = L[1].rotation.x = -1.1), (K[0].rotation.x = K[1].rotation.x = 1.2), (L[2].rotation.x = L[3].rotation.x = -0.35);
    (f.head.rotation.x = -0.4), (u.tail.rotation.x = -0.9);
    return;
  }
  if (m?.headDown) return sniff(f, u, now);
  if ((m?.lift ?? 0) >= 3) {
    // A leap: front legs tucked, back legs driving out behind, up off the ground.
    (f.mid.rotation.x = -0.35), (f.mid.position.y += 0.18);
    (L[0].rotation.x = L[1].rotation.x = -0.9), (K[0].rotation.x = K[1].rotation.x = 1.4), (L[2].rotation.x = L[3].rotation.x = 0.9);
    return;
  }
  if (m?.moving ?? d.moving) return gait(f, u, g, d, walked, dw, ok, now, false);
  g.ph = 0;
  const idle = m ? null : o.idle;
  if (idle?.id === 'sniff') return sniff(f, u, now);
  if (idle?.id === 'lie') return lie(f, u, now, idle.t > 0.6 && Math.floor(idle.t / 3) % 3 === 2);
  if (idle?.id === 'scratch') {
    // Sat, a hind foot going at the ear on one side, the head tipped into it.
    sit(f, u);
    if (idle.t > 0.25 && idle.t < 1.6) (L[2].rotation.x = -1.7 + Math.sin(now * 32) * 0.3), (K[2].rotation.x = 1.0), (f.head.rotation.z = 0.45);
    return;
  }
  if (idle?.id === 'shake') {
    // A shake from nose to tail, dying away.
    const k = Math.max(0, 1 - idle.t / 1.2), w = Math.sin(now * 42) * k;
    (u.fore.rotation.z = w * 0.3), (u.hind.rotation.z = -w * 0.3), (f.head.rotation.z = -w * 0.5);
    for (const e of u.ears) e.rotation.z = w * 0.8;
    return;
  }
  // Standing: the head turning a little, an ear flicking now and then.
  f.head.rotation.y = Math.sin(now * 0.7) * 0.35;
  f.head.rotation.x = Math.sin(now * 0.45) * 0.08;
  u.ears[0].rotation.x = Math.max(0, Math.sin(now * 1.3 + 1) - 0.8) * 1.5;
}

function gait(f: Figure, u: Parts, g: Gait, d: Hound, walked: number, dw: number, ok: boolean, now: number, fled: boolean): void {
  const [fl, fr, bl, br] = f.legs, [kfl, kfr, kbl, kbr] = u.knees;
  const gallop = fled || d.state === 'run' || g.speed > GALLOP_AT;
  if (ok) g.ph += (Math.abs(dw) * (gallop ? 1.5 : 2.3)) % 100;
  const p = g.ph, s = Math.sin(p), c = Math.cos(p);
  if (gallop) {
    // Front legs reach together, back legs drive together half a cycle on; the spine arches and stretches.
    const a = 0.95 / Math.max(0.8, u.build.leg), fs = Math.sin(p), bs = Math.sin(p - 1.9);
    fl.rotation.x = fr.rotation.x = fs * a;
    bl.rotation.x = br.rotation.x = bs * a;
    kfl.rotation.x = kfr.rotation.x = Math.max(0, -Math.cos(p)) * 1.2;
    kbl.rotation.x = kbr.rotation.x = Math.max(0, -Math.cos(p - 1.9)) * 1.0 + 0.2;
    const flex = Math.sin(p - 0.9);
    u.fore.rotation.x = -flex * 0.12, u.hind.rotation.x += flex * 0.16;
    f.mid.position.y = f.mid.userData.y + 0.05 + Math.max(0, Math.cos(p - 0.9)) * 0.08;
    f.mid.rotation.x = -0.05 - flex * 0.05;
    f.head.rotation.x = 0.1 + flex * 0.08;
    u.tail.rotation.x = Math.max(u.tail.rotation.x, 0.4);
    for (const e of u.ears) e.rotation.x = 0.7;
    return;
  }
  // A trot: front left with back right, front right with back left.
  const a = 0.6;
  fl.rotation.x = br.rotation.x = s * a;
  fr.rotation.x = bl.rotation.x = -s * a;
  kfl.rotation.x = kbr.rotation.x = Math.max(0, -c) * 0.9;
  kfr.rotation.x = kbl.rotation.x = Math.max(0, c) * 0.9;
  f.mid.position.y = f.mid.userData.y + Math.abs(c) * 0.025;
  u.tail.rotation.z = Math.sin(now * 5) * 0.12;
  f.head.rotation.x = -0.03 + Math.abs(c) * 0.04;
  for (const e of u.ears) e.rotation.x = 0.25;
}

/** Fled: the tail clamped under, the ears flat back, the head low. */
function tuck(u: Parts): void {
  u.tail.rotation.x = 1.5;
  for (const e of u.ears) e.rotation.x = 1.1;
}

/** Sat: the rump down, front legs straight, back legs folded under, the head level. */
function sit(f: Figure, u: Parts): void {
  const L = f.legs, K = u.knees, k = u.build.leg;
  (f.mid.rotation.x = -0.6), (f.mid.position.y -= 0.12 * k);
  (L[0].rotation.x = L[1].rotation.x = 0.6);
  (L[2].rotation.x = L[3].rotation.x = -0.9), (K[2].rotation.x = K[3].rotation.x = 1.9);
  f.head.rotation.x = 0.45;
  u.tail.rotation.x = Math.max(u.tail.rotation.x, 0.9);
}

/** Lying flat, belly down: front legs out ahead, back legs folded under, the head on its paws (or up). */
function lie(f: Figure, u: Parts, now: number, headUp: boolean): void {
  const L = f.legs, K = u.knees;
  f.mid.position.y = f.mid.userData.y - (0.27 * u.build.leg + 0.02);
  for (const l of [L[0], L[1]]) l.rotation.x = -1.35;
  for (const k of [K[0], K[1]]) k.rotation.x = 1.2;
  for (const l of [L[2], L[3]]) l.rotation.x = -1.3;
  for (const k of [K[2], K[3]]) k.rotation.x = 2.3;
  f.head.rotation.x = headUp ? -0.1 : 0.5;
  f.head.rotation.z = headUp ? Math.sin(now * 0.8) * 0.15 : 0.2;
  u.tail.rotation.x = 1.0;
  for (const e of u.ears) e.rotation.x = headUp ? 0.2 : 0.9;
}

/** Nose down working the ground, the head sweeping side to side, front a little lower. */
function sniff(f: Figure, u: Parts, now: number): void {
  (f.mid.rotation.x = 0.12), (f.head.rotation.x = 0.95), (f.head.rotation.y = Math.sin(now * 3) * 0.35);
  (f.legs[0].rotation.x = f.legs[1].rotation.x = -0.15);
  for (const e of u.ears) e.rotation.x = 0.4;
}

/** On its back for a belly rub: rolled over, the legs loose in the air, paddling, the head back. */
function belly(f: Figure, u: Parts, now: number): void {
  (f.mid.rotation.z = Math.PI * 0.9), (f.mid.position.y = 0.2 + 0.05 * u.build.leg);
  f.legs.forEach((l, i) => (l.rotation.x = -0.5 + Math.sin(now * 6 + i) * 0.25));
  u.knees.forEach((k) => (k.rotation.x = 1.2));
  (f.head.rotation.x = -0.4), (u.tail.rotation.z = Math.sin(now * 14) * 0.6);
}
