/**
 * The Mage's wand leaves its element on the air as it casts (Kyle, 2026-11-30: "more interesting swish effects for the
 * wand for each element"): a streak behind the glowing tip while a spell is cast or held, and what comes off it. Fire:
 * yellow to red, embers rising off it. Frost: white to pale blue, flakes of ice drifting down. Storm: white to violet,
 * the streak forking anew every frame, sparks snapping off. Drawn only, in one-pixel lines and two-pixel dots so it
 * keeps to the art; glowing (alpha 0, as mats.ts G). The element is the room's (sim/channel.ts castElement);
 * actors3d.ts calls `track` for each Mage, `step` once a frame.
 */
import * as THREE from 'three';
import type { Hero } from '../../sim/types';
import { castElement } from '../../sim/channel';
import type { Element } from '../../shared/tuning';
import type { KnightFig } from './knight3d';

/** The streak's colours head to tail, and what comes off it: colours, speed up (negative falls), spread, life (s). */
const LOOK: Record<Element, { line: number[]; bits: number[]; up: number; spread: number; life: number; each: number }> = {
  fire: { line: [0xfff0a0, 0xffa030, 0xe04a14, 0x80200c], bits: [0xffd060, 0xff8a20, 0xff5a10], up: 0.9, spread: 0.25, life: 0.6, each: 2 },
  frost: { line: [0xffffff, 0xc8ecff, 0x7cc0f0, 0x3a6cb8], bits: [0xffffff, 0xd8f0ff, 0xa0d4ff], up: -0.35, spread: 0.18, life: 0.9, each: 1 },
  storm: { line: [0xffffff, 0xe0d8ff, 0xa890ff, 0x5a3ce0], bits: [0xffffff, 0xe8e0ff], up: 0, spread: 1.6, life: 0.16, each: 2 },
};
/** How long the streak trails behind the tip (s), at most how many bits in the air at once. */
const KEEP = 0.2, BITS = 60;

const glowLine = () => new THREE.LineBasicMaterial({ vertexColors: true, opacity: 0, blending: THREE.NoBlending });

/** One Mage's streak: where the tip has been lately, as two lines a pixel apart (a two-pixel streak). */
class Streak {
  readonly at: { p: THREE.Vector3; t: number }[] = [];
  readonly lines = [0, 1].map(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(16 * 3), 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(16 * 3), 3));
    const l = new THREE.Line(g, glowLine());
    l.frustumCulled = false;
    return l;
  });
  seen = 0;
}

export class WandTrails {
  readonly group = new THREE.Group();
  private streaks = new Map<string, Streak>();
  private tip = new THREE.Vector3();
  private col = new THREE.Color();
  private bits: { p: THREE.Vector3; v: THREE.Vector3; t: number; life: number; c: number }[] = [];
  private dots: THREE.Points;
  private last = 0;

  constructor() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(BITS * 3), 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(BITS * 3), 3));
    this.dots = new THREE.Points(g, new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, opacity: 0, blending: THREE.NoBlending }));
    this.dots.frustumCulled = false;
    this.group.add(this.dots);
  }

  /** A Mage this frame: while a spell is cast or held, the wand's tip marks the air. */
  track(h: Hero, f: KnightFig, now: number): void {
    if (h.weapon !== 'wand' || !f.bladeTip) return;
    let s = this.streaks.get(h.id);
    if (!s) this.streaks.set(h.id, (s = new Streak())), this.group.add(...s.lines);
    s.seen = now;
    const el = castElement(h), look = LOOK[el];
    const casting = h.act === 'attack' || h.act === 'charge';
    f.bladeTip.getWorldPosition(this.tip);
    const prev = s.at[0]?.p;
    if (casting && (!prev || prev.distanceTo(this.tip) > 0.01)) s.at.unshift({ p: this.tip.clone(), t: now });
    while (s.at.length > 16 || (s.at.length && now - s.at[s.at.length - 1].t > KEEP)) s.at.pop();
    // What comes off it, as the tip moves.
    if (casting && prev && prev.distanceTo(this.tip) > 0.03)
      for (let i = 0; i < look.each && this.bits.length < BITS; i++) {
        const v = new THREE.Vector3((Math.random() - 0.5) * look.spread, look.up * (0.6 + Math.random() * 0.8) + (el === 'storm' ? (Math.random() - 0.5) * look.spread : 0), (Math.random() - 0.5) * look.spread);
        this.bits.push({ p: this.tip.clone(), v, t: now, life: look.life * (0.6 + Math.random() * 0.8), c: look.bits[(Math.random() * look.bits.length) | 0] });
      }
    this.draw(s, el, now);
  }

  /** The streak, head to tail, its colours running the element's way; storm forks it anew each frame. */
  private draw(s: Streak, el: Element, now: number): void {
    const look = LOOK[el], n = s.at.length;
    s.lines.forEach((l, k) => {
      l.visible = n > 1;
      if (n < 2) return;
      const pos = l.geometry.getAttribute('position') as THREE.BufferAttribute, col = l.geometry.getAttribute('color') as THREE.BufferAttribute;
      for (let i = 0; i < 16; i++) {
        const a = s.at[Math.min(i, n - 1)], q = Math.min(1, i / Math.max(1, n - 1)), j = el === 'storm' && i > 0 && i < n - 1 ? 0.06 : 0;
        pos.setXYZ(i, a.p.x + (Math.random() - 0.5) * j, a.p.y + k * 0.02 + (Math.random() - 0.5) * j, a.p.z + (Math.random() - 0.5) * j);
        const c = look.line[Math.min(look.line.length - 1, Math.floor(q * look.line.length))];
        this.col.setHex(c).multiplyScalar(k ? 0.75 : 1);
        col.setXYZ(i, this.col.r, this.col.g, this.col.b);
      }
      l.geometry.setDrawRange(0, n);
      pos.needsUpdate = col.needsUpdate = true;
    });
    void now;
  }

  /** Once a frame: the bits fly and fade, and the streaks of Mages gone from view go. */
  step(now: number): void {
    const dt = Math.min(0.05, now - (this.last || now));
    this.last = now;
    for (const [id, s] of this.streaks) if (now - s.seen > 0.5) (this.group.remove(...s.lines), this.streaks.delete(id));
    this.bits = this.bits.filter((b) => now - b.t < b.life);
    const pos = this.dots.geometry.getAttribute('position') as THREE.BufferAttribute, col = this.dots.geometry.getAttribute('color') as THREE.BufferAttribute;
    for (let i = 0; i < BITS; i++) {
      const b = this.bits[i];
      if (!b) {
        pos.setXYZ(i, 0, -99, 0);
        continue;
      }
      const age = (now - b.t) / b.life;
      if (age > 0.8) {
        pos.setXYZ(i, 0, -99, 0);
        continue;
      }
      b.p.addScaledVector(b.v, dt);
      // (Frost drifts side to side as it falls; embers slow as they rise.)
      if (b.v.y < 0) b.p.x += Math.sin((now - b.t) * 9 + i) * 0.004;
      else b.v.multiplyScalar(0.97);
      pos.setXYZ(i, b.p.x, b.p.y, b.p.z);
      // Each dims a little, then it's gone (glowing dots can't go see-through; dimmed to black they'd be specks).
      this.col.setHex(b.c).multiplyScalar(1 - 0.5 * age);
      col.setXYZ(i, this.col.r, this.col.g, this.col.b);
    }
    pos.needsUpdate = col.needsUpdate = true;
  }
}
