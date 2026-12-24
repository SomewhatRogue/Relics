/**
 * The Rogue's dash as a vanish and a reappearing (Kyle, 2026-11-30: "more like a vanish / reappear, ghosting in between;
 * don't have them look like they're ice skating"): a puff of smoke where he goes, the figure itself gone for the middle
 * of it, smoky afterimages of him strung along the way, and a puff where he comes back. The afterimages are the figure
 * itself drawn again at points along the path in a smoke-dark see-through (`drawAfterimages`, view3d.ts, after the
 * see-through pass); they fade a moment after he's back. Drawing only, timed by his own dodge (actT / actDur).
 * actors3d.ts calls `track` for each hero, `step` once a frame.
 */
import * as THREE from 'three';
import type { Hero } from '../../sim/types';
import { WEAPONS } from '../../shared/tuning';
import type { Ghost } from './crisp/rogueghost';
import { HERO_LAYER } from './xray3d';

/** Gone from this share of the dash to that; the afterimages along it (share of the way), how long they hang after (s). */
const GONE = [0.12, 0.86], AT = [0.22, 0.48, 0.74], HANG = 0.3;
/** A puff: how many motes, how long it lasts (s), how far they spread. */
const PUFF = { n: 14, life: 0.38, spread: 0.9 };

/** The smoke-dark see-through the afterimages are drawn in: the figure's own colours sunk toward grey, `a` how solid. */
const AFTER = new THREE.ShaderMaterial({
  vertexColors: true,
  vertexShader: 'varying vec3 vC; void main(){ vC = vec3(0.5); \n#ifdef USE_COLOR\n vC = color.rgb; \n#endif\n gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform float a; varying vec3 vC; void main(){ gl_FragColor = vec4(mix(vC * 0.7, vec3(0.2, 0.21, 0.26), 0.55), a); }',
  uniforms: { a: { value: 0.5 } },
  depthWrite: false,
  transparent: true,
  blending: THREE.CustomBlending,
  blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
});

interface Dash { root: THREE.Object3D; from: THREE.Vector3; to: THREE.Vector3; key: number; on: boolean; endAt: number; seen: number }
interface Puff { pts: THREE.Points; at: THREE.Vector3; t: number; dirs: THREE.Vector3[] }

export class DashFx {
  readonly group = new THREE.Group();
  private dashes = new Map<string, Dash>();
  private puffs: Puff[] = [];
  private stage = new THREE.Scene();
  private keep = new THREE.Vector3();

  /** A hero this frame, his figure's root placed at (x, ground, y): while dashing he's gone between, with puffs at the ends. */
  track(h: Hero, root: THREE.Object3D, x: number, up: number, y: number, now: number): void {
    const dashing = h.act === 'roll' && !h.pounce && WEAPONS[h.weapon]?.dodge.kind === 'dash';
    let d = this.dashes.get(h.id);
    if (!dashing && !d) return;
    if (!d) this.dashes.set(h.id, (d = { root, from: new THREE.Vector3(), to: new THREE.Vector3(), key: -1, on: false, endAt: -9, seen: now }));
    d.root = root;
    d.seen = now;
    if (dashing) {
      if (d.key !== h.lastRollAt) (d.key = h.lastRollAt), d.from.set(x, up, y), this.puff(d.from, now);
      d.to.set(x, up, y);
      d.on = true;
      // (A dodge has no actDur: it lasts the kit's dodge.time, sim/hero.ts. Read as 0, he never vanished: he slid.)
      const dur = h.actDur > 0 ? h.actDur : WEAPONS[h.weapon].dodge.time, k = dur > 0 ? h.actT / dur : 0;
      root.visible = k < GONE[0] || k > GONE[1];
    } else if (d.on) (d.on = false), (d.endAt = now), this.puff(d.to, now), (root.visible = true);
  }

  private puff(at: THREE.Vector3, now: number): void {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(PUFF.n * 3), 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x5c6070, size: 2, sizeAttenuation: false, transparent: true, depthWrite: false }));
    pts.frustumCulled = false;
    // Motes thrown out round him from waist height, a little up (cosmetic: Math.random is fine here).
    const dirs = Array.from({ length: PUFF.n }, () => new THREE.Vector3(Math.random() - 0.5, 0.2 + Math.random() * 0.9, Math.random() - 0.5));
    this.group.add(pts);
    this.puffs.push({ pts, at: at.clone(), t: now, dirs });
  }

  /** Once a frame: the puffs spread and thin, and the dashes of heroes gone from view go. */
  step(now: number): void {
    for (const [id, d] of this.dashes) if (now - d.seen > 0.5 || (!d.on && now - d.endAt > HANG)) this.dashes.delete(id);
    this.puffs = this.puffs.filter((p) => {
      const k = (now - p.t) / PUFF.life;
      if (k >= 1) return this.group.remove(p.pts), p.pts.geometry.dispose(), false;
      const pos = p.pts.geometry.getAttribute('position') as THREE.BufferAttribute, r = PUFF.spread * Math.sqrt(k);
      p.dirs.forEach((v, i) => pos.setXYZ(i, p.at.x + v.x * r, p.at.y + 0.35 + v.y * r * 0.8, p.at.z + v.z * r));
      pos.needsUpdate = true;
      (p.pts.material as THREE.PointsMaterial).opacity = 0.85 * (1 - k);
      return true;
    });
  }

  /**
   * The afterimages: each dashing (or just-back) hero's figure drawn again along his path, the oldest faintest, in a
   * small stage of its own so nothing else draws with it; then put back as it was. After the see-through pass.
   */
  drawAfterimages(gl: THREE.WebGLRenderer, cam: THREE.Camera, now: number): void {
    if (!this.dashes.size) return;
    for (const d of this.dashes.values()) {
      const fade = d.on ? 1 : 1 - (now - d.endAt) / HANG;
      if (fade <= 0 || d.from.distanceTo(d.to) < 0.3) continue;
      // (Drawn crisp, the afterimages are of that figure: crisp/rogueghost.ts.)
      const own = d.root.userData.ghost as Ghost | undefined, root = own?.root ?? d.root, mat = own?.mat ?? AFTER;
      cam.layers.set(own?.layer ?? HERO_LAYER), (this.stage.overrideMaterial = mat);
      const parent = root.parent, shown = root.visible;
      this.keep.copy(root.position);
      this.stage.add(root);
      root.visible = true;
      AT.forEach((f, i) => {
        root.position.lerpVectors(d.from, d.to, f).setY(this.keep.y);
        mat.uniforms.a.value = (0.18 + 0.14 * i) * fade;
        gl.render(this.stage, cam);
      });
      root.position.copy(this.keep);
      root.visible = shown;
      parent?.add(root);
    }
    this.stage.overrideMaterial = null;
  }
}
