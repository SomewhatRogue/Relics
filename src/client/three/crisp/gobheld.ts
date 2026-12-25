/**
 * Where a sort's odd gear goes once its hands and its back are placed (crispgobbody.ts `pose`): a thing in the left fist, what
 * is on its back, the blower's horn, a flame that always burns upward, a flag that always hangs down.
 */
import * as THREE from 'three';
import type { GobKit } from './gobarms';
import { BAR } from './gobflag';
import { holdHorn } from './gobhorn';
import { V, aim } from './kit';

/** What it is at with them: the horn on his back (0) or at his lips (1); what he throws gone from his hand; the view's clock and how fast he goes, for what blows about. */
export interface Odd { horn: number; empty: boolean; clock: number; pace: number; /** Its fire is out. */ out: boolean }
export const newOdd = (): Odd => ({ horn: 0, empty: false, clock: 0, pace: 0, out: false });
const t = V(), up = V(0, 1, 0), e = new THREE.Euler(), q = new THREE.Quaternion();
const roll = (n: number) => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); };

export function holdOdd(g: Record<string, THREE.Bone>, k: GobKit, hold: THREE.Vector3, way: THREE.Vector3, fore: THREE.Vector3, turn: number, o: Odd): void {
  if (k.holds === 'thing') aim(g.of, hold, t.copy(hold).add(way), fore), g.of.scale.setScalar(o.empty && k.throws === 'of' ? 0 : 1);
  if (g.hn) holdHorn(g, o.horn, turn);
  if (k.upright && g.sk) g.sk.quaternion.setFromEuler(e.set(0.05 + 0.02 * Math.sin(o.clock * 2.1), turn, 0.02 * Math.sin(o.clock * 1.3), 'YXZ'));
  if (g.fg) {
    // (It hangs from the bar, the wind and his own pace lifting the foot of it.)
    g.sk.updateMatrix();
    g.fg.position.set(0, BAR - 0.02, -0.085).applyMatrix4(g.sk.matrix);
    g.fg.quaternion.setFromEuler(e.set(0.1 + 0.1 * Math.sin(o.clock * 2.7) + Math.min(0.5, o.pace * 0.18), turn, 0.05 * Math.sin(o.clock * 1.9 + 1), 'YXZ'));
  }
  if (g.fl && k.fire && !o.out) {
    const [on, x, y, z] = k.fire, step = Math.floor(o.clock * 12), a = roll(step), b = roll(step + 0.5);
    g[on].updateMatrix(), g.fl.position.set(x, y, z).applyMatrix4(g[on].matrix);
    g.fl.quaternion.copy(q.setFromAxisAngle(up, turn)).multiply(q.setFromEuler(e.set(-0.15 - Math.min(0.7, o.pace * 0.25), 0, (a - 0.5) * 0.3)));
    // (A new shape twelve times a second, as every flame here: docs/design/valley-effects.md.)
    g.fl.scale.set((step % 2 ? 1 : -1) * (0.85 + 0.3 * b), 0.8 + 0.45 * a, 1);
  }
}
