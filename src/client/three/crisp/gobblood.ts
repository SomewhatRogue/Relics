/**
 * A crisp goblin's blood: drops thrown along the blow, each a sharp fleck on a true arc; where one lands, a streak pointing the way
 * it flew; under what lies there, a pool that spreads with a ragged edge; a spout from a neck, a smear behind one that drags itself.
 * Flat facets in four dark reds, lit no more than the ground they are on. Written only while something moves: lying still it costs
 * two draws. Only drawing (Math.random is fine here).
 */
import * as THREE from 'three';
import { FX_LAYER } from '../hazards3d';
import { Facets } from '../effects/facets';
import { FIRE, SMOKE } from '../effects/ramps';
import type { Fallen, Floor } from './crispfallen';
import type { Look } from './gobdeaths';
import { V } from './kit';

/** Deep, wet, thrown, and the glint on it; and what a brittle body breaks into; splintered bone; dust knocked up. */
const RED = [0x2a090a, 0x4a0f0f, 0x6e1713, 0x98291d], ICE = [0x35627f, 0x6ea6c4, 0xb9dcea, 0xeef8fb], BONE = [0x8d7f5c, 0xd8cb9c], DUST = [0x4c3a28, 0x77603f];
const G = 13, DROPS = 260, STAINS = 420;
interface Drop { x: number; y: number; z: number; vx: number; vy: number; vz: number; at: number; size: number; tones: readonly number[]; end: number; on: boolean; stain: boolean }
interface Stain { x: number; z: number; dx: number; dz: number; long: number; wide: number; tone: number; end: number; seed: number }
interface Pool { x: number; z: number; r: number; at: number; end: number; seed: number }

/** How much each death throws: drops, how hard, how high, how wide a fan; the pool's size (0 none) and when it starts. */
const SPILL: Record<Look, { n: number; v: number; up: number; fan: number; pool: number; from: number }> = {
  halve: { n: 34, v: 4.6, up: 3.2, fan: 1.1, pool: 0.62, from: 0.2 }, behead: { n: 18, v: 3.4, up: 3.6, fan: 0.9, pool: 0.5, from: 0.5 }, opened: { n: 26, v: 5, up: 2.6, fan: 0.8, pool: 0.5, from: 0.3 },
  through: { n: 16, v: 5.5, up: 1.8, fan: 0.4, pool: 0.42, from: 0.4 }, carried: { n: 12, v: 4.4, up: 2, fan: 0.5, pool: 0.46, from: 0.45 }, fall: { n: 16, v: 4, up: 2.4, fan: 0.8, pool: 0.5, from: 0.35 }, drop: { n: 0, v: 0, up: 0, fan: 0, pool: 0.3, from: 0.8 },
  burst: { n: 52, v: 5, up: 4.4, fan: 6.28, pool: 0.66, from: 0.12 }, crush: { n: 44, v: 4.6, up: 1.7, fan: 6.28, pool: 0.72, from: 0.08 }, burn: { n: 0, v: 0, up: 0, fan: 0, pool: 0, from: 0 }, ice: { n: 30, v: 3.4, up: 2.6, fan: 6.28, pool: 0, from: 0 }, pinned: { n: 0, v: 0, up: 0, fan: 0, pool: 0, from: 0 },
};
const rnd = (a: number, b: number) => a + (b - a) * Math.random();
/** The same number for the same two, 0 to 1. */
const roll = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

export class Blood {
  readonly group = new THREE.Group();
  private solid = new Facets(900, false, 0);
  private flat = new Facets(3600, true, -1);
  private drops: Drop[] = [];
  private stains: Stain[] = [];
  private pools = new Map<number, Pool>();
  private next = 0;
  private nextStain = 0;
  /** The view's clock; the ground, in the world; something on it has changed. */
  private now = 0;
  private world: Floor = () => 0;
  private fresh = true;
  private wet = 0;
  /** How lit it is where they are fighting: a goblin's own light (light.ts), so blood is never brighter than who bled it. */
  private lit = new THREE.Color(1, 1, 1);
  constructor() {
    for (const f of [this.solid, this.flat]) f.mesh.layers.set(FX_LAYER), this.group.add(f.mesh);
  }
  begin(now: number, floor: Floor): void { (this.now = now), (this.world = floor), this.solid.begin(); }

  private shade(c: number): number {
    const { r, g, b } = this.lit;
    return (Math.min(255, (c >> 16) * r) << 16) | (Math.min(255, ((c >> 8) & 255) * g) << 8) | Math.min(255, (c & 255) * b);
  }

  private drop(x: number, y: number, z: number, vx: number, vy: number, vz: number, size: number, end: number, tones: readonly number[] = RED, stain = true): void {
    this.drops[this.next] = { x, y, z, vx, vy, vz, at: this.now, size, tones, end, on: true, stain }, (this.next = (this.next + 1) % DROPS);
  }
  private stain(x: number, z: number, dx: number, dz: number, long: number, wide: number, end: number, tone = 1): void {
    this.stains[this.nextStain] = { x, z, dx, dz, long, wide, tone, end, seed: Math.random() * 99 }, (this.nextStain = (this.nextStain + 1) % STAINS), (this.fresh = true);
  }

  /** The blow itself: `f` just struck at (x, y, z) in the world, thrown along (dx, dz); all gone `end` (the view's clock). */
  struck(f: Fallen, x: number, y: number, z: number, dx: number, dz: number, scale: number, end: number, lit: THREE.Color): void {
    this.lit.copy(lit);
    const s = SPILL[f.look], a0 = Math.atan2(dz, dx), ice = f.look === 'ice', tones = ice ? ICE : RED;
    for (let i = 0; i < s.n; i++) {
      const a = a0 + rnd(-0.5, 0.5) * s.fan, v = s.v * rnd(0.25, 1.15), h = rnd(0.3, 0.8) * scale;
      this.drop(x + rnd(-0.08, 0.08), y + h, z + rnd(-0.08, 0.08), Math.cos(a) * v, s.up * rnd(0.2, 1.2), Math.sin(a) * v, rnd(0.6, 1.8) * (ice ? 1.5 : 1), end, i % 9 === 4 && !ice && s.n > 24 ? BONE : tones, !ice);
    }
  }
  /** `f`, `u` seconds after its blow: what runs out of it as it goes. `at`: a spot of the goblin's own space in the world. */
  body(f: Fallen, u: number, dt: number, end: number, at: (v: THREE.Vector3) => THREE.Vector3): void {
    const { look, body: { g }, id } = f, s = SPILL[look], cold = look === 'ice' || look === 'burn' || look === 'pinned';
    const from = (n: string, y: number, out: THREE.Vector3) => { const o = g[n]; o.updateMatrix(); return at(out.set(0, y, 0).applyMatrix4(o.matrix)); };
    // A neck spouts, in beats, weaker each time; anything cut through runs a little.
    const cut = look === 'behead' ? 0.36 : look === 'halve' ? 0.02 : 0;
    if (cut && u < 1.25 && dt > 0) {
      const beat = Math.max(0, Math.sin(u * 15)) * (1 - u / 1.25), n = beat * dt * (look === 'behead' ? 170 : 90);
      from('ch', cut, P), from('ch', cut + (cut > 0.2 ? 0.2 : -0.2), Q).sub(P).normalize();
      for (let i = Math.floor(n + Math.random()); i > 0; i--) this.drop(P.x, P.y, P.z, Q.x * rnd(2, 4.4) * beat + rnd(-0.5, 0.5), Q.y * rnd(2, 4.4) * beat + rnd(0, 0.6), Q.z * rnd(2, 4.4) * beat + rnd(-0.5, 0.5), rnd(0.6, 1.2), end);
    }
    // What flies free sheds a few as it goes, and leaves a mark where it lands.
    if (!cold && dt > 0) for (const p of f.pieces) {
      if (!FLESH.has(p.names[0])) continue;
      at(P.copy(p.now));
      if (u < p.lands && Math.random() < dt * 26) this.drop(P.x, P.y, P.z, rnd(-0.5, 0.5), rnd(0, 0.8), rnd(-0.5, 0.5), rnd(0.5, 1), end);
      if (u >= p.lands && u - dt < p.lands) for (let i = 0; i < 4; i++) { const a = rnd(0, 6.28); this.stain(P.x + Math.cos(a) * 0.06, P.z + Math.sin(a) * 0.06, Math.cos(a), Math.sin(a), rnd(0.1, 0.26), rnd(0.05, 0.09), end, i % 2); }
    }
    // The ground knocked up where the weight of it comes down.
    const down = f.end.body[f.end.body.length - 1][0] - 0.12;
    if (look !== 'pinned' && u >= down && u - dt < down && dt > 0) { from('ch', 0.15, P); for (let i = 0; i < 9; i++) { const a = rnd(0, 6.28); this.drop(P.x, this.world(P.x, P.z) + 0.03, P.z, Math.cos(a) * rnd(0.8, 2), rnd(0.4, 1.3), Math.sin(a) * rnd(0.8, 2), rnd(0.8, 1.6), end, DUST, false); } }
    // Dragging itself: a smear under it.
    if (f.end.top && f.end.top.length > 6 && u > 0.5 && u < 1.8 && dt > 0 && Math.random() < dt * 22) { from('ch', 0.02, P), from('ch', 0.3, Q).sub(P).normalize(); this.stain(P.x, P.z, Q.x, Q.z, rnd(0.18, 0.32), rnd(0.07, 0.12), end, Math.random() < 0.4 ? 0 : 1); }
    if (look === 'burn' && u < 1.9) this.alight(u, id, from);
    if (look === 'carried') this.shaft(f, at);
    if (!s.pool || u < s.from) return;
    let p = this.pools.get(id);
    from(look === 'behead' ? 'ch' : look === 'halve' || look === 'burst' ? 'pel' : 'ch', look === 'behead' ? 0.34 : 0.12, P);
    if (!p) this.pools.set(id, (p = { x: P.x, z: P.z, r: s.pool, at: this.now - (u - s.from), end, seed: id }));
    if (!f.still) (p.x = P.x), (p.z = P.z);
  }

  /** Tongues of fire on it, torn at the top, a new shape twelve times a second; lower as it goes down, and out. */
  private alight(u: number, id: number, from: (n: string, y: number, out: THREE.Vector3) => THREE.Vector3): void {
    const step = Math.floor(this.now * 12), k = Math.min(1, u / 0.12) * Math.min(1, (1.9 - u) / 0.7);
    for (const [i, [n, y, h]] of ON_FIRE.entries()) {
      const a = roll(step + i * 7, id), b = roll(step * 3 + i, id + 5), H = h * k * (0.55 + 0.75 * a), w = 0.1 * k * (0.7 + 0.5 * b), lean = (b - 0.5) * 0.24;
      if (H < 0.06) continue;
      from(n, y, P);
      const x = P.x + (roll(i, id) - 0.5) * 0.12, z = P.z + 0.05 + roll(i, id + 1) * 0.1, g = P.y - 0.06;
      for (const [q, t, c] of [[1, 1, FIRE[1]], [0.72, 0.72, FIRE[2]], [0.4, 0.42, FIRE[3]]]) {
        const X = w * q, T = H * t, d = z + (1 - q) * 0.06;
        this.solid.tri(x - X, g + T * 0.3, d, x + X, g + T * 0.26, d, x, g, d, c), this.solid.tri(x - X, g + T * 0.3, d, x + X, g + T * 0.26, d, x + lean * t, g + T, d, c);
        if (q === 1) this.solid.tri(x + X * 0.2, g + T * 0.3, d, x + X, g + T * 0.26, d, x + X * 1.3 + lean * 0.5, g + T * 0.66, d, c);
      }
    }
    if (Math.floor(u * 14) !== this.puffs && u > 0.5) (this.puffs = Math.floor(u * 14)), from('ch', 0.2, P), this.drop(P.x + rnd(-0.15, 0.15), P.y, P.z, rnd(-0.2, 0.2), rnd(3.4, 4.2), rnd(-0.2, 0.2), rnd(1, 2), 0, SMOKE, false);
  }
  private puffs = 0;
  /** The arrow that did it, still stood in its chest (or its back). */
  private shaft(f: Fallen, at: (v: THREE.Vector3) => THREE.Vector3): void {
    const m = f.body.g.ch.matrix, s = -f.way, p = (x: number, y: number, z: number, o: THREE.Vector3) => at(o.set(x, y, z).applyMatrix4(m));
    p(0.02, 0.2, 0.05 * s, P), p(0.09, 0.29, 0.56 * s, Q);
    const line = (a: THREE.Vector3, b: THREE.Vector3, w: number, c: number, d: number) => (this.solid.tri(a.x, a.y - w, a.z, a.x, a.y + w, a.z, b.x, b.y + w, b.z, this.shade(c)), this.solid.tri(a.x, a.y - w, a.z, b.x, b.y + w, b.z, b.x, b.y - w, b.z, this.shade(d)), this.solid.tri(a.x - w, a.y, a.z, a.x + w, a.y, a.z, b.x, b.y, b.z, this.shade(c)));
    line(P, Q, 0.014, 0xcaa874, 0x5e462c);
    p(0.075, 0.27, 0.42 * s, R1);
    for (const [x, y] of [[0.05, 0.02], [-0.045, 0.03], [0.005, -0.055]]) p(0.09 + x, 0.29 + y, 0.55 * s, R2), this.solid.tri(R1.x, R1.y, R1.z, Q.x, Q.y, Q.z, R2.x, R2.y, R2.z, this.shade(y < 0 ? 0xb8332a : 0xf0e8d2));
  }

  /** After everyone: the drops on, and what has changed written afresh. */
  end(): void {
    const { solid, now } = this;
    let flying = 0;
    for (const d of this.drops) {
      if (!d?.on) continue;
      const t = now - d.at, x = d.x + d.vx * t, z = d.z + d.vz * t, y = d.y + d.vy * t - (G * t * t) / 2, g = this.world(x, z);
      if (y <= g + 0.01 || t > 2) {
        d.on = false;
        if (d.stain && t <= 2) { const l = Math.hypot(d.vx, d.vz) || 1; this.stain(x, z, d.vx / l, d.vz / l, 0.045 * d.size * (1 + Math.min(4, l * 0.8)), 0.042 * d.size, d.end, d.size > 1.1 ? 1 : 2); }
        continue;
      }
      flying++, this.fleck(x, y, z, d.vx, d.vy - G * t, d.vz, d.size, d.tones, d.at);
    }
    solid.end();
    const growing = [...this.pools.values()].some((p) => now - p.at < SPREAD + 0.1 || p.end - now < 0.9);
    for (const [k, p] of this.pools) if (now > p.end) this.pools.delete(k), (this.fresh = true);
    this.stains.forEach((s, i) => { if (s && now > s.end) delete this.stains[i], (this.fresh = true); });
    // (The ground's own is written on twelves, as the effects are drawn, and only when it has changed.)
    const step = Math.floor(now * 12);
    if (!this.fresh && !(growing && step !== this.wet)) return;
    if (step === this.wet && flying) return;
    (this.wet = step), (this.fresh = false);
    this.lay();
  }

  private fleck(x: number, y: number, z: number, vx: number, vy: number, vz: number, size: number, tones: readonly number[], seed: number): void {
    const l = Math.hypot(vx, vy, vz) || 1, k = 0.042 * size, tail = 0.07 * size + Math.min(0.2, l * 0.024), a = seed * 40 + x * 9, cx = Math.cos(a) * k, cy = Math.sin(a) * k, n = tones.length;
    const tx = x - (vx / l) * tail, ty = y - (vy / l) * tail, tz = z - (vz / l) * tail;
    this.solid.tri(x + cx, y + cy, z, x - cx, y - cy, z, tx, ty, tz, this.shade(tones[Math.min(n - 1, 1 + (Math.floor(a) & 1))]));
    this.solid.tri(x + cx, y + cy, z, x - cx, y - cy, z, x + (vx / l) * k * 1.4, y + (vy / l) * k * 1.4, z + (vz / l) * k * 1.4, this.shade(tones[n - 1]));
  }

  /** The stains and the pools, on the lie of the ground. */
  private lay(): void {
    const f = this.flat, up = (x: number, z: number, h: number) => this.world(x, z) + h;
    const red = RED.map((c) => this.shade(c));
    f.begin();
    for (const s of this.stains) {
      if (!s) continue;
      const { x, z, dx, dz, long, wide } = s, px = -dz * wide, pz = dx * wide, h = up(x, z, 0.018), c = red[s.tone], bx = x - dx * long * 0.35, bz = z - dz * long * 0.35, tx = x + dx * long, tz = z + dz * long, th = up(tx, tz, 0.018);
      f.tri(bx, h, bz, x + px, h, z + pz, x - px, h, z - pz, c), f.tri(x + px, h, z + pz, x - px, h, z - pz, tx, th, tz, c);
      if (long > 0.12) { const q = 1.35 + roll(s.seed, 1) * 0.5; f.tri(x + dx * long * q - px * 0.3, th, z + dz * long * q - pz * 0.3, x + dx * long * q + px * 0.3, th, z + dz * long * q + pz * 0.3, x + dx * long * (q + 0.25), th, z + dz * long * (q + 0.25), c); }
    }
    for (const p of this.pools.values()) {
      const left = Math.min(1, Math.max(0, (p.end - this.now) / 0.8)), k = Math.min(1, (this.now - p.at) / SPREAD), R = p.r * (0.25 + 0.75 * (1 - (1 - k) ** 2)) * left, N = 11;
      const ring = (i: number, r: number) => { const a = ((i % N) / N) * 6.283 + p.seed, w = r * (0.72 + 0.5 * roll(p.seed, i % N)); return [p.x + Math.cos(a) * w, p.z + Math.sin(a) * w * 0.82]; };
      const c0 = up(p.x, p.z, 0.02);
      for (let i = 0; i < N; i++) {
        const [ax, az] = ring(i, R), [bx, bz] = ring(i + 1, R), [cx, cz] = ring(i, R * 0.72), [dx, dz] = ring(i + 1, R * 0.72);
        f.tri(p.x, c0, p.z, ax, up(ax, az, 0.02), az, bx, up(bx, bz, 0.02), bz, red[0]);
        f.tri(p.x, c0 + 0.004, p.z, cx, up(cx, cz, 0.024), cz, dx, up(dx, dz, 0.024), dz, red[1]);
      }
      // (One hard glint on it, up and to the left, where the light is.)
      const gx = p.x - R * 0.3, gz = p.z - R * 0.2, w = R * 0.2;
      if (R > 0.2) f.tri(gx - w, up(gx, gz, 0.03), gz, gx + w * 0.8, up(gx, gz, 0.03), gz - w * 0.4, gx + w * 0.2, up(gx, gz, 0.03), gz + w * 0.35, red[2]);
    }
    f.end();
  }
}
/** How long a pool takes to spread (s). */
const SPREAD = 1.8;
const FLESH = new Set(['hd', 'ch', 'pel', 'uaR', 'uaL', 'thR', 'thL']);
const P = V(), Q = V(), R1 = V(), R2 = V();
/** Where it burns: the bone, how far along it, how high. */
const ON_FIRE: [string, number, number][] = [['ch', 0.32, 0.62], ['ch', 0.12, 0.5], ['hd', 0.12, 0.6], ['pel', 0, 0.42], ['haL', 0, 0.36], ['snR', -0.1, 0.34], ['snL', -0.14, 0.3], ['faR', -0.1, 0.34]];
