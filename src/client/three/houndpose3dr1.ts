/**
 * Poses the route 1 hound (hound3dr1.ts): lying flat when down or fled, a trot (diagonal pairs) at a walking pace, a
 * gallop (front pair then back pair, the spine flexing) when fast, else standing with a slow wag. The gait phase
 * advances with the distance walked, so the feet do not slide; the speed is read from that distance over time.
 */
import type * as THREE from 'three';
import type { Hound } from '../../sim/types';
import { rest, type Figure } from './rig';

interface Gait { ph: number; lastW: number; lastT: number; speed: number }
const GALLOP_AT = 4.6;

export function poseHoundR1(f: Figure, d: Hound, walked: number, now: number): void {
  const u = f.root.userData as { fore: THREE.Group; hind: THREE.Group; tail: THREE.Group; ears: THREE.Group[]; knees: THREE.Group[]; gait?: Gait };
  const g = (u.gait ??= { ph: 0, lastW: walked, lastT: now, speed: 0 });
  const dw = walked - g.lastW, dt = now - g.lastT;
  g.lastW = walked, g.lastT = now;
  const ok = dt > 0 && dt < 0.5 && Math.abs(dw) < 4;
  g.speed += ((ok ? Math.abs(dw) / dt : 0) - g.speed) * 0.25;
  rest(f);
  u.fore.rotation.set(0, 0, 0), u.hind.rotation.set(0, 0, 0), u.fore.position.y = 0.5, u.hind.position.y = 0.5;
  for (const k of u.knees) k.rotation.set(0, 0, 0);
  u.tail.rotation.set(0, 0, 0);
  for (const e of u.ears) e.rotation.set(0, 0, 0);
  f.root.rotation.y = Math.atan2(d.fx, d.fy);
  const [fl, fr, bl, br] = f.legs, [kfl, kfr, kbl, kbr] = u.knees;
  if (d.down || d.state === 'fled') {
    // Lying flat, belly down: front legs forward, back legs folded under, head low, tail limp, ears down.
    f.mid.position.y = f.mid.userData.y - 0.27;
    for (const L of [fl, fr]) L.rotation.x = -1.35;
    for (const k of [kfl, kfr]) k.rotation.x = 1.2;
    for (const L of [bl, br]) L.rotation.x = -1.3;
    for (const k of [kbl, kbr]) k.rotation.x = 2.3;
    f.head.rotation.x = 0.5, f.head.rotation.z = 0.2;
    u.tail.rotation.x = 1.0;
    for (const e of u.ears) e.rotation.x = 1.0;
    return;
  }
  const bite = d.state === 'bite';
  if (d.moving || bite) {
    const gallop = d.state === 'run' || g.speed > GALLOP_AT;
    if (ok) g.ph += (Math.abs(dw) * (gallop ? 1.5 : 2.3)) % 100;
    const p = g.ph, s = Math.sin(p), c = Math.cos(p);
    if (gallop) {
      // Front legs reach together, back legs drive together half a cycle on; the spine arches and stretches.
      const a = 0.95, fs = Math.sin(p), bs = Math.sin(p - 1.9);
      fl.rotation.x = fr.rotation.x = fs * a;
      bl.rotation.x = br.rotation.x = bs * a;
      kfl.rotation.x = kfr.rotation.x = Math.max(0, -Math.cos(p)) * 1.2;
      kbl.rotation.x = kbr.rotation.x = Math.max(0, -Math.cos(p - 1.9)) * 1.0 + 0.2;
      const flex = Math.sin(p - 0.9);
      u.fore.rotation.x = -flex * 0.12, u.hind.rotation.x = flex * 0.16;
      f.mid.position.y = f.mid.userData.y + 0.05 + Math.max(0, Math.cos(p - 0.9)) * 0.08;
      f.mid.rotation.x = -0.05 - flex * 0.05;
      f.head.rotation.x = 0.1 + flex * 0.08;
      u.tail.rotation.x = 0.55;
      for (const e of u.ears) e.rotation.x = 0.7;
    } else {
      // A trot: front left with back right, front right with back left.
      const a = 0.6;
      fl.rotation.x = br.rotation.x = s * a;
      fr.rotation.x = bl.rotation.x = -s * a;
      kfl.rotation.x = kbr.rotation.x = Math.max(0, -c) * 0.9;
      kfr.rotation.x = kbl.rotation.x = Math.max(0, c) * 0.9;
      f.mid.position.y = f.mid.userData.y + Math.abs(c) * 0.025;
      u.tail.rotation.x = 0.25, u.tail.rotation.z = Math.sin(now * 5) * 0.12;
      f.head.rotation.x = -0.03 + Math.abs(c) * 0.04;
      for (const e of u.ears) e.rotation.x = 0.25;
    }
    if (bite) f.head.rotation.x = Math.sin(now * 25) * 0.3, f.mid.rotation.x = 0.2;
    return;
  }
  // Idle: standing, the tail wagging slowly, the head turning a little, an ear flicking now and then.
  g.ph = 0;
  u.tail.rotation.x = -0.25;
  u.tail.rotation.z = Math.sin(now * 2.6) * 0.45;
  f.head.rotation.y = Math.sin(now * 0.7) * 0.35;
  f.head.rotation.x = Math.sin(now * 0.45) * 0.08;
  u.ears[0].rotation.x = Math.max(0, Math.sin(now * 1.3 + 1) - 0.8) * 1.5;
}
