/** The streak behind a blow by where the end of it has really been (a ball on a chain cannot be posed again, as a blade can: trail.ts): the last moments seen, drawn as one smooth crescent. */
import * as THREE from 'three';
import { V } from './kit';
import type { Trail } from './trail';

const KEEP = 24, SPAN = 0.09;
interface Seen { t: number; base: THREE.Vector3; tip: THREE.Vector3 }
const inv = new THREE.Matrix4();
/** Through `b` and `c` at `k` between them, minding the ones either side. */
function through(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, k: number, out: THREE.Vector3): void {
  const f = (p: number, q: number, r: number, s: number) => 0.5 * (2 * q + (r - p) * k + (2 * p - 5 * q + 4 * r - s) * k * k + (3 * q - p - 3 * r + s) * k * k * k);
  out.set(f(a.x, b.x, c.x, d.x), f(a.y, b.y, c.y, d.y), f(a.z, b.z, c.z, d.z));
}
export class Streak {
  private seen: Seen[] = [];
  private of = '';
  /** The two ends now, in his space, `m` where he stands; `of` what they are the ends of. */
  see(of: string, t: number, base: THREE.Vector3, tip: THREE.Vector3, m: THREE.Matrix4): void {
    const l = this.seen, last = l[l.length - 1];
    if (last && (t < last.t || t - last.t > 0.25 || of !== this.of)) l.length = 0;
    else if (last && t === last.t) l.pop();
    this.of = of;
    const o = l.length >= KEEP ? l.shift()! : { t, base: V(), tip: V() };
    (o.t = t), o.base.copy(base).applyMatrix4(m), o.tip.copy(tip).applyMatrix4(m), l.push(o);
  }
  /** Drawn into `m` (his own space): the last of it, from no earlier than `since`. `broad`: a blow straight down is a line from behind him, so it is given this much breadth. */
  draw(trail: Trail, now: number, since: number, m: THREE.Matrix4, broad = 0): void {
    const l = this.seen, from = Math.max(since, now - SPAN);
    let i0 = l.length - 1;
    while (i0 > 0 && l[i0 - 1].t >= from - 1e-6) i0--;
    if (l.length - i0 < 2) return;
    const t0 = Math.max(l[i0].t, from), at = (i: number) => l[Math.min(l.length - 1, Math.max(i0, i))];
    inv.copy(m).invert();
    trail.draw((k, base, tip) => {
      const t = t0 + (now - t0) * k;
      let i = i0;
      while (i < l.length - 2 && l[i + 1].t < t) i++;
      const u = Math.min(1, Math.max(0, (t - l[i].t) / Math.max(1e-5, l[i + 1].t - l[i].t)));
      through(at(i - 1).base, at(i).base, at(i + 1).base, at(i + 2).base, u, base), through(at(i - 1).tip, at(i).tip, at(i + 1).tip, at(i + 2).tip, u, tip);
      base.applyMatrix4(inv), tip.applyMatrix4(inv);
      if (broad) { const w = broad * Math.sin(Math.PI * k ** 0.6) + 0.02; (tip.x -= w), (base.x = tip.x + 2.6 * w), (base.y = tip.y), (base.z = tip.z); }
    });
  }
}
