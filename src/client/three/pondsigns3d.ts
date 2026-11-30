/**
 * The millpond read in 2.5D while you fish (client/fishwater.ts has what they mean): rings spreading where something
 * rises, bubbles coming up over the bottom feeders, a dark swirl where a hunter turns; the weed beds off the reeds,
 * dark with a lily pad or two; and while you aim, a mark on the water where the cast will go, its ring as wide as it
 * might land off. Drawing only, from FISH3D (fishing3d.ts).
 */
import * as THREE from 'three';
import { FISH3D } from './fishing3d';
import { READ, type PondWater, type Sign } from '../fishwater';

const basic = (color: number, opacity: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
const flat = (m: THREE.Mesh) => ((m.rotation.x = -Math.PI / 2), m);
const RING = new THREE.RingGeometry(0.86, 1, 24);
const PAD = new THREE.CircleGeometry(1, 9, 0.5, Math.PI * 1.75), BED = new THREE.CircleGeometry(1, 10);

/** A circle (or part of one) in the water's plane, as a one-pixel line: crisp at any size, as the art is. */
function loop(color: number, opacity: number, from = 0, sweep = Math.PI * 2, n = 28): THREE.Line {
  const pts = Array.from({ length: n + 1 }, (_, i) => new THREE.Vector3(Math.cos(from + (sweep * i) / n), 0, Math.sin(from + (sweep * i) / n)));
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
}

/** One sign's pieces, reused as signs come and go. */
class SignMarks {
  readonly group = new THREE.Group();
  private rings = [0, 1, 2].map(() => loop(0xc8dce0, 0.8));
  private bubbles = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(15), 3)),
    new THREE.PointsMaterial({ color: 0xe0ecec, size: 2, sizeAttenuation: false, transparent: true, depthWrite: false }));
  private dark = flat(new THREE.Mesh(new THREE.CircleGeometry(1, 14), basic(0x020406, 0.5)));
  private arcs = [loop(0xa8c4cc, 0.85, 0, Math.PI * 0.9, 12), loop(0xa8c4cc, 0.6, Math.PI, Math.PI * 0.7, 10)];
  constructor() {
    this.group.add(...this.rings, this.bubbles, this.dark, ...this.arcs);
  }

  show(s: Sign, y: number, now: number): void {
    const age = now - s.born, fade = Math.max(0, Math.min(1, age / 0.4, (s.life - age) / 1));
    this.group.visible = fade > 0;
    this.group.position.set(s.x, y, s.y);
    for (const r of this.rings) r.visible = s.kind === 'rise';
    this.bubbles.visible = s.kind === 'bubbles';
    this.dark.visible = s.kind === 'swirl';
    for (const a of this.arcs) a.visible = s.kind === 'swirl';
    if (s.kind === 'rise') this.rings.forEach((r, i) => {
      // Rings spreading out from the rise, one after another, over and over.
      const k = (age * 0.6 + i / 3) % 1;
      r.scale.setScalar(0.06 + k * 0.6), ((r.material as THREE.LineBasicMaterial).opacity = (1 - k) * 0.9 * fade);
    });
    else if (s.kind === 'bubbles') {
      // Bubbles popping up here and there round the spot.
      const pos = this.bubbles.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < 5; i++) {
        const k = (age * 1.3 + i * 0.37) % 1, g = Math.floor(age * 1.3 + i * 0.37), a = i * 2.4 + g * 1.7, r = 0.05 + (((i + g) * 0.13) % 0.3);
        pos.setXYZ(i, Math.cos(a) * r, k < 0.65 ? 0 : -9, Math.sin(a) * r);
      }
      pos.needsUpdate = true;
      (this.bubbles.material as THREE.PointsMaterial).opacity = 0.95 * fade;
    } else {
      // A dark turn in the water, glints along its edge going round.
      const turn = age * 2.4, k = 0.3 + 0.1 * Math.sin(age * 3);
      this.dark.scale.setScalar(k * 0.8), ((this.dark.material as THREE.MeshBasicMaterial).opacity = 0.45 * fade);
      this.arcs.forEach((a, i) => (a.rotation.y = -turn - i * 0.4, a.scale.setScalar(k * (1 + i * 0.35)), ((a.material as THREE.LineBasicMaterial).opacity = (i ? 0.6 : 0.9) * fade)));
    }
  }
}

export class PondSigns {
  readonly group = new THREE.Group();
  private marks = Array.from({ length: READ.signs }, () => new SignMarks());
  private weeds = new THREE.Group();
  private pond: PondWater | null = null;
  private aim = new THREE.Group();
  private aimRing = flat(new THREE.Mesh(RING, basic(0xe8dcc0, 0.7)));
  private aimDot = flat(new THREE.Mesh(new THREE.CircleGeometry(0.06, 8), basic(0xe8dcc0, 0.9)));

  constructor() {
    this.aim.add(this.aimRing, this.aimDot);
    this.group.add(this.weeds, this.aim, ...this.marks.map((m) => m.group));
    this.group.visible = false;
  }

  /** Each frame, `y` the water's height. (The signs keep the page's clock, as fishmode.ts times them.) */
  update(y: number): void {
    const now = performance.now() / 1000;
    const p = FISH3D.pond, s = FISH3D.s;
    this.group.visible = !!(FISH3D.on && p && s);
    if (!this.group.visible || !p || !s) return;
    if (p !== this.pond) this.lay(p, y);
    this.marks.forEach((m, i) => (p.signs[i] ? m.show(p.signs[i], y + 0.004, now) : (m.group.visible = false)));
    // The aim: where the cast is going, the ring as wide as it might land off (narrowing as the meter tops out).
    const at = FISH3D.aim;
    this.aim.visible = !!at && (s.phase === 'aim' || s.phase === 'ready' || s.phase === 'landed' || s.phase === 'lost');
    if (at && this.aim.visible) {
      this.aim.position.set(at[0], y + 0.006, at[1]);
      this.aimRing.scale.setScalar(s.phase === 'aim' ? 0.18 + (1 - s.meter) * READ.scatter : 0.3);
    }
  }

  /** The weed beds off the reeds, laid once a pond: a dark patch and a pad or two on each. */
  private lay(p: PondWater, y: number): void {
    this.pond = p;
    this.weeds.clear();
    const dark = basic(0x14261a, 0.7), pad = basic(0x3a5a2a, 0.95), padD = basic(0x24401e, 0.95);
    p.weeds.forEach((w, i) => {
      for (let j = 0; j < 3; j++) {
        const a = i * 1.9 + j * 2.1, r = w.r * (0.35 + 0.15 * j), m = flat(new THREE.Mesh(BED, dark));
        m.position.set(w.x + Math.cos(a) * w.r * 0.3, y + 0.002, w.y + Math.sin(a) * w.r * 0.25), m.scale.set(r, r * 0.8, 1);
        this.weeds.add(m);
      }
      for (let j = 0; j < 2; j++) {
        const a = i * 2.7 + j * 2.5, m = flat(new THREE.Mesh(PAD, j ? padD : pad));
        m.position.set(w.x + Math.cos(a) * w.r * 0.45, y + 0.003, w.y + Math.sin(a) * w.r * 0.35), m.scale.setScalar(0.13 + 0.04 * j), (m.rotation.z = a);
        this.weeds.add(m);
      }
    });
  }
}
