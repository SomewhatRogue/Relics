/**
 * What any crisp hero does with a goblin over his head, and with a rope round his ankle: carrying it, slamming it down, hurling it, and
 * hung upside down in a snare. The same poses for all five (crispheroes.ts asks here for whatever a class has no pose of its own for),
 * by the room's own numbers (sim/grab.ts, sim/snares.ts).
 */
import * as THREE from 'three';
import { GRAB } from '../../../shared/tuning';
import type { Hero } from '../../../sim/types';
import { CRISP_LAYER } from './crispon';
import { feet, type Walker } from './gait';
import { Sculpt, clamp, loft, smooth } from './kit';
import { K } from './knightkeys';
import { SACK, crispMaterial, wear, type Ramp, type Wear } from './paint';
import { copyP, keyed, mixInto, newPose, type KP } from './pose';
import { held20 } from './rangeridle';

const NONE = [0, 0, 0, 0, 0];
/** Both arms up under it, the weight of it on bent knees. */
const CARRY: KP = {
  pel: [0, 0.82, 0], pr: [0.02, 0, 0], ch: [-0.08, 0, 0], hd: [0.02, 0, 0], hR: [-0.3, 1.8, 0.04], wR: [-0.2, -0.95, 0.2], hL: [0.3, 1.8, 0.04], sh: [0, 0, 0],
  fL: [0.2, 0, 0.16, 0, 0.25], fR: [-0.2, 0, -0.12, 0, -0.35], eR: [-1, 0.1, 0.3], eL: [1, 0.1, 0.3], face: NONE,
};
/** The slam: arched back with it high; over; and bent double where it went in. */
const HIGH = K({ pel: [0, 0.9, -0.04], pr: [-0.1, 0, 0], ch: [-0.32, 0, 0], hd: [0.18, 0, 0], hR: [-0.27, 1.92, -0.12], hL: [0.27, 1.92, -0.12], fL: [0.2, 0, 0.3, 0, 0.15], fR: [-0.2, 0, -0.26, 0.4, -0.4] }, CARRY);
const DOWN = K({ pel: [0, 0.62, 0.02], pr: [0.3, 0, 0], ch: [0.98, 0, 0], hd: [0.1, 0, 0], hR: [-0.22, 0.46, 0.8], hL: [0.22, 0.46, 0.8], eR: [-1, 0.3, 0], eL: [1, 0.3, 0], fL: [0.21, 0, 0.32, 0, 0.15], fR: [-0.21, 0.02, -0.3, 0.6, -0.4] }, CARRY);
/** Hurled: both arms thrown after it, his weight gone over the front foot. */
const HURL = K({ pel: [0, 0.8, 0.14], pr: [0.1, 0, 0], ch: [0.4, 0, 0], hd: [-0.05, 0, 0], hR: [-0.24, 1.34, 0.72], hL: [0.24, 1.34, 0.72], fL: [0.2, 0, 0.42, 0, 0.1], fR: [-0.2, 0, -0.3, 0.6, -0.4] }, CARRY);
const FLING = 0.24;
/** Hung by the right ankle, a tile off the ground: the free leg fallen out bent, both arms let hang past his head. (`face`: all the Warrior held is on the ground.) */
const ANKLE = [0.04, 2.56, 0.0];
const HUNG: KP = {
  pel: [0, 1.66, 0], pr: [0, 0, Math.PI], ch: [0.12, 0.1, Math.PI], hd: [-0.2, 0.1, Math.PI], hR: [0.36, 0.62, 0.16], wR: [0.2, -0.95, 0.2], hL: [-0.32, 0.56, 0.1], sh: [0, 0, 0],
  fL: [-0.4, 2.02, 0.16, 0, 0], fR: [ANKLE[0], ANKLE[1], ANKLE[2], 0, 0], eR: [0.8, 0.2, -0.5], eL: [-0.8, 0.2, -0.5], face: [1, 1, 1, 0, 0],
};

export class Borne {
  private at = -9;
  private readonly tmp = newPose();
  /** Is something of his held up over his head (his weapons are put by)? */
  static full = (h: Hero): boolean => h.act === 'carry' || h.act === 'slam';
  /** His pose for it into `out`, and its name; `key` what his own moves had to say, `out` as they left it. */
  pose(out: KP, key: string, h: Hero, now: number, walk: Walker, full: number): string {
    if (h.act === 'carry') {
      const j = held20(now);
      (this.at = now), copyP(out, CARRY), (out.pel[0] += Math.sin(j * 9) * 0.012), (out.hR[1] += Math.sin(j * 13) * 0.014), (out.hL[1] += Math.sin(j * 11 + 1) * 0.014);
      if (h.moving) feet(out, walk, full, 0.15, 0, 0.8);
      return 'carry';
    }
    if (h.act === 'slam') {
      const k = h.actT / GRAB.slamWindup, r = clamp((h.actT - GRAB.slamWindup) / GRAB.slamRecover);
      keyed(out, [[0, CARRY], [0.5, HIGH, 1.6], [1, DOWN], [9, DOWN]], k);
      if (r > 0.4) mixInto(out, DOWN, K({ hR: [-0.34, 0.95, 0.2], hL: [0.34, 0.95, 0.2] }, CARRY), 0.6 * smooth((r - 0.4) / 0.6));
      return 'slam';
    }
    if (h.hoisted && h.act === 'stun') return hung(out, h, now), 'hung';
    // (Only while he stands there: walking off, blocking or striking, he has done with it.)
    const t = now - this.at;
    if (!key || h.act !== 'idle' || h.moving || h.blocking || t >= FLING) return key;
    copyP(this.tmp, out);
    return keyed(out, [[0, CARRY], [0.07, HURL, 1.5], [0.12, HURL], [FLING, this.tmp]], t), 'hurl';
  }
}

/** Swinging from the ankle, writhing now and then to get at the rope. */
function hung(out: KP, h: Hero, now: number): void {
  const j = held20(now), s = Math.sin(j * 1.9) * 0.1, w = Math.max(0, Math.sin(h.actT * 2.6)) ** 2, top = 6;
  copyP(out, HUNG);
  (out.ch[0] += 0.5 * w), (out.hd[0] -= 0.3 * w), (out.hR[1] += 0.16 * w + Math.sin(j * 11) * 0.04 * w), (out.hL[1] += 0.12 * w + Math.sin(j * 13) * 0.04 * w), (out.fL[2] += Math.sin(j * 7) * 0.12 * w);
  // (All of him swung about a point well up the rope.)
  const c = Math.cos(s), i = Math.sin(s);
  for (const p of [out.pel, out.hR, out.hL, out.fL, out.fR]) { const x = p[0], y = p[1] - top; (p[0] = x * c - y * i), (p[1] = top + x * i + y * c); }
  for (const p of [out.pr, out.ch, out.hd]) p[2] += s;
}

/** The rope: a loop round his ankle and up out of sight, in the light he stands in. */
export class Rope {
  readonly mesh: THREE.Mesh;
  private static made: THREE.BufferGeometry | null = null;
  constructor(body: Wear) {
    const paints: readonly Ramp[] = ROPE, w: Wear = { ...body, tPaint: wear(paints).tPaint, uFlBone: { value: -9 } };
    Rope.made ??= (() => {
      const s = new Sculpt(paints), p = { s, bone: 0 };
      loft(p, SACK, [[0, 0.022, 0.022], [9, 0.022, 0.022]], { seg: 6, open: true });
      for (const y of [-0.03, 0.02, 0.07]) loft(p, SACK, [[y + 0.028, 0.085, 0.085], [y - 0.028, 0.085, 0.085]], { seg: 8 });
      return s.geometry();
    })();
    this.mesh = new THREE.Mesh(Rope.made, crispMaterial(w));
    (this.mesh.frustumCulled = false), (this.mesh.castShadow = true), this.mesh.layers.set(CRISP_LAYER);
  }
  /** Round the ankle at `p.fR`, straight up as it hangs. */
  set(p: KP): void {
    const [x, y, z] = p.fR;
    this.mesh.position.set(x, y + 0.06, z), this.mesh.rotation.set(0, 0, p.pr[2] - Math.PI);
  }
  dispose(): void { (this.mesh.material as THREE.Material).dispose(); }
}
const ROPE: readonly Ramp[] = [SACK];
