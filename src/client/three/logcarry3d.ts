/**
 * The log-carriers (sim/logs.ts; card: foedraw.ts drawLogs) as one jointed figure: two goblin bodies (makeGob's, the
 * knife left off) one behind the other along the way it faces, a barked trunk held up on both their raised hands
 * between them, its rear end cut and pale, its front end iron-shod. They walk in step, the trunk bobbing with them.
 * The charge (`charge`: wind-up then a run): through the wind-up they lower the log level and lean in, shaking; in the
 * run they lean hard and pound along; after it the log comes back up. Panting when stood. On the box goblins'
 * pivots at the top level (mid, body), so foepose3d.ts does the dead, the stunned and the flash for the whole thing.
 */
import * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import { K as M } from './pixmat';
import { collect, middle, pivot, stars } from './rig';
import { tube } from './roundparts';
import { makeGob } from './gob3d';
import { poseFoe } from './foepose3d';
import type { FoeFig } from './goblins3d';

const BARK = M(0x5a3f28), BARK_D = M(0x3a2818), BARK_L = M(0x7a5a38), HEART = M(0xc89850), ROPE = M(0xa89a72), IRON = M(0x6a6c76);
/** How far apart the two carriers stand, the log's length, and the goblins' scale (gob3d.ts scales a small one 1.35). */
const APART = 1.0, LEN = 3.5, SCALE = 1.35;
/** The reach of the arm from the shoulder to the grip (the arm's hand is 0.53 down it, in the goblin's own units). */
const REACH = 0.72, SHOULDER_Y = SCALE * 0.4, SHOULDER_R = SCALE * 0.33;
const HOLD = -2.75, LEAN = 0.15;

interface Carry { gobs: FoeFig[]; log: THREE.Group }

/** The trunk along z, centred on its pivot: bark in bands, a pale cut end behind, an iron shoe on the front. */
function trunk(parent: THREE.Object3D): THREE.Group {
  const g = pivot(parent, 0, 0, 0), R = Math.PI / 2;
  tube(g, 0.17, 0.17, LEN, BARK, 0, 0, 0, 1, R);
  tube(g, 0.045, 0.045, LEN * 0.96, BARK_L, -0.07, 0.12, 0, 1, R);
  tube(g, 0.05, 0.05, LEN * 0.92, BARK_D, 0.08, -0.12, 0, 1, R);
  // A knot or two, and the rope bands at the hands.
  tube(g, 0.06, 0.06, 0.06, BARK_D, 0.12, 0.1, 0.5, 1, 0, R);
  for (const z of [-APART, APART]) tube(g, 0.185, 0.185, 0.07, ROPE, 0, 0, z, 1, R);
  // The rear end sawn off: a pale face with a ring of bark round it; the front shod in iron.
  tube(g, 0.15, 0.15, 0.03, HEART, 0, 0, -LEN / 2 - 0.005, 1, R);
  tube(g, 0.065, 0.065, 0.035, BARK_L, 0.01, 0.01, -LEN / 2 - 0.012, 1, R);
  tube(g, 0.185, 0.185, 0.16, IRON, 0, 0, LEN / 2 - 0.06, 1, R);
  return g;
}

export function makeLogCarry(e: Enemy): FoeFig {
  const root = new THREE.Group(), [mid, body] = middle(root, 0.4);
  // Two plain goblins (no name, no gear): the front one and the rear one, the knife hidden.
  const plain = { ...e, variant: undefined, name: undefined, bow: false, elite: undefined } as Enemy;
  const gobs = [APART, -APART].map((z) => {
    const gob = makeGob(plain);
    gob.root.position.set(0, 0, z);
    gob.wpn.visible = false;
    body.add(gob.root);
    return gob;
  });
  const log = trunk(body);
  const st = stars(root, 2.2, 0.5);
  const fig = collect({ root, mid, body, legs: gobs.flatMap((g) => g.legs), aR: gobs[0].aR, aL: gobs[0].aL, head: gobs[0].head, stars: st });
  Object.assign(root.userData, { carry: { gobs, log } satisfies Carry });
  return { ...fig, wpn: gobs[0].wpn, off: gobs[0].off, tor: gobs[0].tor, big: false };
}

const clamp = (k: number) => Math.min(1, Math.max(0, k));
const ease = (k: number) => 1 - (1 - clamp(k)) ** 2;

export function poseLogCarry(f: FoeFig, e: Enemy, t: number, now: number, walked: number): boolean {
  if (!poseFoe(f, e, t, now, walked)) return false;
  // (Dead: death3d.ts has it, through poseFoe.)
  if (e.act === 'dead') return true;
  const c = (f.root.userData as { carry: Carry }).carry;
  let lean = LEAN, grip = HOLD, bob = 0, stride = 0, p = 0;
  const a = e.attack, charging = a && e.act === 'attack' && a.kind === 'charge';
  const down = e.act === 'stunned' || e.act === 'pinned' || (e.air ?? 0) > 0 || Math.hypot(e.kvx, e.kvy) > 6;
  if (down) stride = 0;
  else if (charging) {
    const wind = clamp(a.t / a.windup), done = clamp((a.t - a.windup - a.active) / Math.max(0.05, a.recover));
    // Lower the log level and lean in through the wind-up, held low in the run, brought back up in the recovery.
    const low = a.t < a.windup ? ease(wind) : 1 - ease(done);
    grip = HOLD + 1.0 * low, lean = LEAN + 0.35 * low;
    if (a.t < a.windup) bob = Math.sin(now * 30) * 0.012 * wind;
    else if (a.t < a.windup + a.active) (p = now * 16), (stride = 0.9), (bob = Math.abs(Math.cos(p)) * 0.07);
  } else if (e.moving) (p = walked * 3.4), (stride = 0.6), (bob = Math.abs(Math.cos(p)) * 0.045);
  else bob = Math.sin(now * 5) * 0.012, lean += Math.sin(now * 5) * 0.03;
  const s = Math.sin(p);
  for (const g of c.gobs) {
    // Both in step; every joint set each frame, the arms up to the log (turned in so the hands meet on it).
    g.mid.position.y = g.mid.userData.y + bob;
    g.mid.rotation.set(0, 0, 0);
    g.tor.rotation.set(lean, 0, 0);
    g.head.rotation.set(-lean * 0.9, 0, 0);
    g.aR.rotation.set(grip, 0, 0.25);
    g.aL.rotation.set(grip, 0, -0.25);
    g.legs[0].rotation.set(stride * s, 0, 0);
    g.legs[1].rotation.set(-stride * s, 0, 0);
  }
  // The log rides the hands: from the shoulder (leaned with the body), out along the raised arm.
  const ang = grip + lean;
  c.log.position.set(0, SHOULDER_Y + SHOULDER_R * Math.cos(lean) + REACH * -Math.cos(ang) + SCALE * bob + 0.12, SHOULDER_R * Math.sin(lean) + REACH * -Math.sin(ang));
  c.log.rotation.x = charging ? 0.05 : 0;
  return true;
}
