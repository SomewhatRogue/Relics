/**
 * The Doorkeepers' blows posed (doorkeeppose3d.ts calls `keeperMove`): each from the tell and wind-up (the pose before
 * the floor shows is the first `a.tell` s of the wind-up), through the blow, to the recover. The doors are not on the
 * arms: they are set in the figure's own space each frame (`put`), the arms reaching round them. Times as the sim's
 * (shared/bosstune.ts DOORKEEPERS): `at` seconds into the blow, `w` wind-up, `h` active, `r` recover.
 */
import type { KeeperFig } from './doorkeep3d';
import type { EnemyAttack } from '../../sim/types';
import { teethMove } from './doorkeepteeth3d';

export const clamp = (k: number) => Math.min(1, Math.max(0, k));
export const ease = (k: number) => 1 - (1 - clamp(k)) ** 2;

/** Set door `i` at (x, y, z) in the figure's space, turned `ry` (face to the side), `rx` (face down), `rz`. */
export function put(f: KeeperFig, i: number, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0): void {
  const d = f.doors[i];
  d.visible = true;
  d.rotation.order = 'YXZ';
  d.position.set(x, y + (f.mid.position.y - f.mid.userData.y), z);
  d.rotation.set(rx, ry, rz);
}

/** The door at angle `th` round the keeper (0 square in front) at reach `R`; a second door tucked behind it. */
function orbit(f: KeeperFig, two: boolean, th: number, R: number, y: number, rx = 0): void {
  put(f, 0, Math.sin(th) * R, y, Math.cos(th) * R, th, rx);
  if (two) put(f, 1, Math.sin(th - 0.3) * (R - 0.14), y + 0.03, Math.cos(th - 0.3) * (R - 0.14), th - 0.3, rx);
}

/** Arms forward round a door held in front (the wall's guard). */
export function guard(f: KeeperFig, k = 1): void {
  f.aL.rotation.set(-0.85 * k, 0, 0.25);
  f.aR.rotation.set(-0.85 * k, 0, -0.25);
}

/** Squat by `k` (knees out, the body down). */
function squat(f: KeeperFig, k: number): void {
  f.mid.position.y -= 0.2 * k;
  f.legs[0].rotation.set(-0.45 * k, 0, 0.25 * k);
  f.legs[1].rotation.set(0.45 * k, 0, -0.25 * k);
}

export function keeperMove(f: KeeperFig, a: EnemyAttack, now: number, two: boolean): void {
  const w = a.windup, wk = clamp(a.t / w), tell = clamp(a.t / Math.max(0.05, a.tell ?? 0.2)), h = clamp((a.t - w) / Math.max(0.05, a.active)), r = clamp((a.t - w - a.active) / Math.max(0.05, a.recover));
  const winding = a.t < w, hit = !winding && a.t < w + a.active, shake = winding && wk > 0.8 ? Math.sin(now * 50) * 0.012 : 0;
  f.mid.position.x += shake;
  // The VICE and the HEAVE are posed with the rest of the teeth (doorkeepteeth3d.ts).
  if (teethMove(f, a, now, two)) return;
  switch (a.boss) {
    case 'jab': {
      // The door stays square; the fist drawn back low, then driven round the door's edge, the body behind it.
      guard(f);
      orbit(f, two, 0, 0.4, 0.45);
      f.aR.rotation.set(winding ? 0.9 * ease(wk) : -1.55 + 1.4 * r, 0, -0.35);
      f.tor.rotation.x = f.hunch + (winding ? -0.2 * tell : 0.4 * (1 - r));
      f.mid.position.z += winding ? -0.05 * wk : 0.2 * (1 - r);
      break;
    }
    case 'sweep':
    case 'bash': {
      // The sweep: the door hauled back round the body (wound), then slung across the front. The bash: straight back the other way.
      const bash = a.boss === 'bash', from = bash ? -1.2 : 1.1, to = bash ? 0.9 : -1.2;
      const th = winding ? from * ease(wk) : hit ? from + (to - from) * ease(h) : to * (1 - 0.6 * ease(r));
      f.mid.rotation.y = th * 0.9;
      guard(f, 1.1);
      orbit(f, two, th, 0.55, 0.45);
      f.tor.rotation.x = f.hunch + (hit ? 0.25 : 0);
      f.legs[0].rotation.x = -0.3 * Math.sin(th);
      f.legs[1].rotation.x = 0.3 * Math.sin(th);
      break;
    }
    case 'charge': {
      // Head down and door forward on the shoulder, legs driving; after, rebounding with the door swung aside.
      const k = winding ? ease(tell) : 1;
      f.tor.rotation.x = f.hunch + 0.5 * k;
      f.head.rotation.x = -0.45 * k;
      f.mid.rotation.x = 0.15 * k;
      guard(f, 1.2);
      orbit(f, two, 0, 0.5 + 0.12 * (hit ? 1 : 0), 0.4, 0.12 * k);
      if (winding) squat(f, 0.5 * ease(wk));
      else if (hit) (f.legs[0].rotation.x = Math.sin(now * 20) * 0.8), (f.legs[1].rotation.x = -Math.sin(now * 20) * 0.8);
      else (f.mid.rotation.x = 0.15 - 0.45 * (1 - r), put(f, 0, 0.8, 0.45, 0.1, Math.PI / 2, 0, 0.2), f.aL.rotation.set(-0.2, 0, 1.4));
      break;
    }
    case 'lock': {
      // Both doors together: hauled back wide, then driven forward in a shove 3 wide; then both stand open.
      f.tor.rotation.x = f.hunch - (winding ? 0.55 * ease(wk) : hit ? 0.55 - 1.1 * ease(h) : -0.55 * (1 - r));
      f.aL.rotation.set(-1.2, 0, 0.9);
      f.aR.rotation.set(-1.2, 0, -0.9);
      const z = winding ? 0.15 + 0.1 * wk : hit ? 0.25 + 0.55 * ease(h) : 0.8 - 0.4 * r;
      put(f, 0, 0.42, 0.5, z, 0.25, 0);
      put(f, 1, -0.42, 0.5, z, -0.25, 0);
      if (!winding && !hit) (f.doors[0].rotation.y = 0.25 + 1.2 * r), (f.doors[1].rotation.y = -0.25 - 1.2 * r);
      f.mid.position.z += hit ? 0.35 * ease(h) : 0;
      break;
    }
    case 'spin': {
      // Crouched with both doors drawn in, then flung out wide, the whole body turning under them (a ring round itself), then dizzy.
      const turn = hit ? Math.PI * 4 * ease(h) : 0;
      f.mid.rotation.y = turn;
      const out = winding ? 0.3 * ease(wk) : hit ? 0.3 + 0.7 * ease(h * 3) : 1 - 0.8 * ease(r);
      f.aL.rotation.set(-0.3, 0, 1.45 * out);
      f.aR.rotation.set(-0.3, 0, -1.45 * out);
      put(f, 0, Math.cos(turn) * (0.4 + 0.5 * out), 0.4, -Math.sin(turn) * (0.4 + 0.5 * out), Math.PI / 2 + turn, 0);
      if (two) put(f, 1, -Math.cos(turn) * (0.4 + 0.5 * out), 0.4, Math.sin(turn) * (0.4 + 0.5 * out), -Math.PI / 2 + turn, 0);
      if (winding) (f.mid.rotation.y = -0.7 * ease(wk)), squat(f, 0.6 * ease(wk));
      if (hit) f.legs[0].rotation.set(Math.sin(now * 18) * 0.5, 0, 0.3), f.legs[1].rotation.set(-Math.sin(now * 18) * 0.5, 0, -0.3);
      if (!winding && !hit) {
        // Dizzy: swaying, the head rolling, the doors hanging low.
        f.mid.rotation.z = Math.sin(now * 3) * 0.18 * (1 - r);
        f.mid.rotation.y = Math.sin(now * 2.2) * 0.25;
        f.head.rotation.set(0.35, Math.sin(now * 3) * 0.4, 0);
        f.stars.visible = r < 0.85;
        f.stars.rotation.y = now * 3;
        f.doors[0].position.y = 0.3, f.doors[1].position.y = 0.3;
      }
      break;
    }
    case 'vault': {
      // Down on the haunches, then up and over with the door held over the head like a roof; down hard with it, then the door swung aside.
      const air = clamp((a.t - (w - 0.4)) / 0.4);
      f.root.position.y = winding && air > 0 ? Math.sin(Math.PI * air) * 1.0 : 0;
      if (winding && air <= 0) squat(f, ease(wk / 0.55));
      f.tor.rotation.x = f.hunch - (air > 0 && winding ? 0.4 : 0);
      f.aL.rotation.set(-2.8, 0, 0.3);
      f.aR.rotation.set(-2.8, 0, -0.3);
      if (winding && air > 0) (f.legs[0].rotation.x = -0.9), (f.legs[1].rotation.x = -0.6);
      const up = winding ? (air > 0 ? 1 : 0.4 * ease(wk / 0.55)) : hit ? 1 - ease(h) : 0;
      orbit(f, two, 0, 0.3 + 0.1 * up, 0.55 + 0.6 * up, -1.1 * up);
      if (hit) squat(f, 1);
      if (!winding && !hit) (squat(f, 1 - ease(r * 1.5)), f.aL.rotation.set(-0.4, 0, 1.2), put(f, 0, 0.8, 0.4, 0.1, Math.PI / 2, 0, 0.15));
      break;
    }
    case 'quake': {
      // Both doors raised on the toes, leaning back; driven edge-first into the floor, a deep squat; held there, then hauled out.
      const lift = winding ? ease(wk) : hit ? 1 - ease(h) : 0;
      f.mid.position.y += winding ? 0.06 * lift : 0;
      f.tor.rotation.x = f.hunch - 0.6 * lift;
      f.head.rotation.x = 0.3 * lift;
      f.aL.rotation.set(-2.9 * lift - 0.4 * (1 - lift), 0, 0.3);
      f.aR.rotation.set(-2.9 * lift - 0.4 * (1 - lift), 0, -0.3);
      const pull = !winding && !hit ? ease(Math.max(0, r - 0.5) * 2) : 0, y = 0.4 + 0.9 * lift + 0.5 * pull, z = 0.3 - 0.1 * lift + 0.35 * (1 - lift) * (1 - pull);
      put(f, 0, 0.18, y, z, 0, -0.3 * lift);
      put(f, 1, -0.18, y, z, 0, -0.3 * lift);
      if (!winding) squat(f, hit ? ease(h) : 1 - pull * 0.8);
      if (!winding && !hit) f.mid.position.x += Math.sin(now * 40) * 0.012 * (1 - r);
      break;
    }
  }
}
