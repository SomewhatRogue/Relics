/**
 * The smooth characters pilot (docs/design/smooth-characters.md), behind `?smooth`, 2.5D only: the Warrior drawn as a
 * smooth puppet (../puppet/) at the screen's full resolution, on a canvas of its own over the 3D view (which is drawn
 * small and scaled up in whole pixels, so a figure inside it could never be smooth). Each figure stands where its card
 * would, at the card's size, moved by the same pose code (heropose.ts, held.ts), and lit by the same 3D lights as the
 * cards (lights3d.ts: the room's ambient, the moon or sun, the nearest lamps and fires), worked out at its chest.
 * Its old card is kept empty for the shadow under it. Only draws.
 *
 * Not yet (later slices): hidden behind a tree or a wall it still shows (no see-through), it casts no sun shadow,
 * another player's Warrior and the goblins keep today's look.
 */
import * as THREE from 'three';
import type { ArenaRoom } from '../../sim/room';
import type { Hero } from '../../sim/types';
import { WEAPONS } from '../../shared/tuning';
import { defaultShield } from '../../shared/shieldlook';
import { bodyLv } from '../../shared/heights';
import { heroPose } from '../heropose';
import { pose as heldPose } from '../held';
import { SWING } from '../swing';
import { facingFor, type Facing } from '../charframe';
import { rig, type Face } from '../puppet/rig';
import { drawWarrior } from '../puppet/warrior';
import type { Lerp } from './actors3d';
import { PITCH } from './camera3d';
import type { Figs } from './figs3d';
import { LEDGE_H } from './ground';
import type { Lights } from './lights3d';

export const SMOOTH = typeof location !== 'undefined' && new URLSearchParams(location.search).has('smooth');
/** `?smooth=px`: the puppet drawn as pixel art at `PXD` times the world's pixel density (hard edges, one-pixel outlines), not smooth. */
const PXD = typeof location !== 'undefined' && new URLSearchParams(location.search).get('smooth') === 'px' ? 2 : 0;

/** The figure's box round its feet (puppet units, 64 a tile), room for a blade swung out. */
const BOX = { x0: -96, y0: -178, x1: 96, y1: 22 };
/** Tiles a full stride (both feet) covers; the pose code's pixels in puppet units (a hero's 1.5, four to a pixel). */
const STRIDE = 1.9, POSE = 6;
/** How far a crouch squashes and widens the figure. */
const SQUASH = { crouch: 0.22, widen: 0.1 };
/** The cards' face toward the light (figs3d.ts FACE) and the height (tiles) a figure is lit at. */
const FACE = new THREE.Vector3(0, 0.75, 0.66).normalize(), CHEST = 1;
const NONE = () => {};

interface Walk { x: number; z: number; dist: number }
interface Item { h: Hero; x: number; up: number; z: number }

const v = new THREE.Vector3(), lp = new THREE.Vector3();
const FO = { facing: 'side' as Facing, flip: false };

export class Smooth {
  readonly canvas = document.createElement('canvas');
  private g = this.canvas.getContext('2d')!;
  private a = document.createElement('canvas');
  private b = document.createElement('canvas');
  private walks = new Map<string, Walk>();
  private list: Item[] = [];
  private S = 1;
  /** Milliseconds spent drawing this frame (the perf readout). */
  ms = 0;

  constructor() {
    Object.assign(this.canvas.style, { position: 'fixed', left: '0', top: '0', pointerEvents: 'none', display: 'none' });
    this.canvas.id = 'smooth3d';
  }

  resize(W: number, H: number, S: number, css: [string, string]): void {
    (this.canvas.width = W * S), (this.canvas.height = H * S), (this.S = S);
    [this.canvas.style.width, this.canvas.style.height] = css;
  }

  show(on: boolean): void {
    this.canvas.style.display = on ? '' : 'none';
  }

  /** The Warriors this frame: their old cards emptied (kept for the shadow). After cards3d's putCards. */
  put(f: Figs, room: ArenaRoom, lerp: Lerp): void {
    this.list.length = 0;
    for (const h of room.heroes) {
      if (WEAPONS[h.weapon].cls !== 'WARRIOR' || h.act === 'down' || h.act === 'carry' || h.act === 'slam') continue;
      const [x, z] = lerp('h:' + h.id, h.x, h.y), up = bodyLv(room.map, x, z, h.z) * LEDGE_H;
      f.put('h' + h.id, x, up, z, NONE, { pool: h.act === 'roll' ? 0.22 : 0.3 });
      this.list.push({ h, x, up, z });
    }
    for (const k of this.walks.keys()) if (!room.heroes.some((h) => 'h' + h.id === k)) this.walks.delete(k);
  }

  /** Draw them, after the 3D frame: `P` the view's projection (its small pixels), `ppu` its pixels a tile. */
  draw(room: ArenaRoom, P: (x: number, y: number, z: number) => [number, number], ppu: number, lights: Lights, now: number): void {
    const t0 = performance.now(), g = this.g;
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    // A flat sprite pixel is `k` of the view's pixels (figs3d.ts), four puppet units; the view is `S` screen pixels a pixel.
    const k = Math.max(1, Math.round((ppu * Math.cos(PITCH)) / 16)), u = PXD ? (k * PXD) / 4 : (k * this.S) / 4;
    g.imageSmoothingEnabled = !PXD;
    this.list.sort((p, q) => p.z - q.z);
    for (const it of this.list) {
      const [sx, sy] = P(it.x, it.up, it.z);
      this.figure(it, room, sx * this.S, sy * this.S, u, light(lights, it.x, it.up + CHEST, it.z), now);
    }
    this.ms = performance.now() - t0;
  }

  private figure(it: Item, room: ArenaRoom, fx: number, fy: number, u: number, L: [number, number, number], now: number): void {
    const { h } = it, t = room.time, p = heroPose(h, t, now), held = heldPose(h, now), w = WEAPONS[h.weapon];
    const { facing, flip } = facingFor(h.fx, h.fy, SWING.yaw, FO);
    const W = Math.ceil((BOX.x1 - BOX.x0) * u), H = Math.ceil((BOX.y1 - BOX.y0) * u);
    for (const cv of [this.a, this.b]) if (cv.width !== W || cv.height !== H) (cv.width = W), (cv.height = H);
    const a = this.a.getContext('2d')!;
    a.setTransform(1, 0, 0, 1, 0, 0), a.clearRect(0, 0, W, H);
    // The body moved as the cards are (chars3d.ts): shifted, leant from the feet, squashed into a crouch, rolled.
    const crouch = Math.max(-0.3, Math.min(0.5, p.crouch)), syk = 1 - crouch * SQUASH.crouch * 2, sxk = 1 + crouch * SQUASH.widen * 2;
    a.setTransform(u, 0, 0, u, -BOX.x0 * u, -BOX.y0 * u);
    a.translate(p.ox * POSE, -p.oy * POSE);
    a.transform(1, 0, -(p.lean * POSE * (flip ? -1 : 1)) / 134, 1, 0, 0);
    a.scale(sxk, syk);
    if (h.act === 'roll') {
      const r = Math.min(1, (t - h.lastRollAt) / w.dodge.time);
      (a.translate(0, -60), a.rotate((flip ? -1 : 1) * r * Math.PI * 2), a.translate(0, 60));
    }
    if (flip) a.scale(-1, 1);
    const ang = held.a, blade: [number, number] = [Math.cos(ang) * (flip ? -1 : 1), Math.sin(ang)];
    // Walking away with it carried, the blade leans over the sword shoulder so it shows above it.
    if (facing === 'back' && h.act !== 'attack' && h.act !== 'charge') blade[0] = Math.abs(blade[0]);
    const out = h.act === 'attack' ? (p.phase === 'windup' ? 0.35 : p.phase === 'recover' ? Math.max(0, 1 - p.k) : 1) : h.act === 'charge' || h.blocking ? 0.5 : 0;
    const walk = this.walked('h' + h.id, it.x, it.z, h.moving);
    drawWarrior(a, rig({ face: facing as Face, walk, moving: h.moving && h.act !== 'roll', crouch: p.crouch, reach: p.reach, raise: p.raise, blade, out, now }), { look: h.look ?? 0, shield: h.shieldLook ?? defaultShield() });
    a.setTransform(1, 0, 0, 1, 0, 0);
    // Lit: the light's colour laid over the figure's own shape, multiplied in.
    const b = this.b.getContext('2d')!;
    b.globalCompositeOperation = 'copy', b.drawImage(this.a, 0, 0);
    b.globalCompositeOperation = 'source-in', (b.fillStyle = rgb(L)), b.fillRect(0, 0, W, H);
    a.globalCompositeOperation = 'multiply', a.drawImage(this.b, 0, 0);
    // Struck: a white wash, then the red fading, unlit (the pose's flash).
    if (p.flash > 0) (a.globalCompositeOperation = 'source-atop'), (a.globalAlpha = p.tint === '#ffffff' ? Math.min(0.6, p.flash * 0.8) : Math.min(0.35, p.flash * 0.45)), (a.fillStyle = p.tint), a.fillRect(0, 0, W, H);
    (a.globalAlpha = 1), (a.globalCompositeOperation = 'source-over');
    if (!PXD) return void this.g.drawImage(this.a, Math.round(fx + BOX.x0 * u), Math.round(fy + BOX.y0 * u));
    // Pixel art: every pixel whole or gone, then scaled up in whole screen pixels.
    const img = a.getImageData(0, 0, W, H), d = img.data;
    for (let i = 3; i < d.length; i += 4) d[i] = d[i] < 128 ? 0 : 255;
    a.putImageData(img, 0, 0);
    const z = Math.max(1, Math.round(this.S / PXD));
    this.g.drawImage(this.a, Math.round(fx + BOX.x0 * u * z), Math.round(fy + BOX.y0 * u * z), W * z, H * z);
  }

  /** The walk's place in a stride, from the ground this figure has covered walking (so the feet plant). */
  private walked(key: string, x: number, z: number, moving: boolean): number {
    let s = this.walks.get(key);
    if (!s) this.walks.set(key, (s = { x, z, dist: 0 }));
    const d = Math.hypot(x - s.x, z - s.z);
    if (moving && d < 1) s.dist += d;
    else if (!moving) s.dist = 0;
    (s.x = x), (s.z = z);
    return (s.dist / STRIDE) % 1;
  }
}

const rgb = (L: [number, number, number]) => `rgb(${L.map((c) => Math.round(Math.min(1, c) * 255)).join(',')})`;

/** The light on a card's face at (x, y, z) as the cards' material works it out (Lambert, three.js's falloff). */
function light(ls: Lights, x: number, y: number, z: number): [number, number, number] {
  const amb = ls.amb, sky = ls.sky, I = 1 / Math.PI;
  let r = amb.color.r * amb.intensity * I, g = amb.color.g * amb.intensity * I, b = amb.color.b * amb.intensity * I;
  v.copy(sky.position).sub(sky.target.position).normalize();
  const ds = Math.max(0, v.dot(FACE)) * sky.intensity * I;
  (r += sky.color.r * ds), (g += sky.color.g * ds), (b += sky.color.b * ds);
  for (const o of ls.group.children) {
    const pl = o as THREE.PointLight;
    if (!pl.isPointLight || pl.intensity <= 0) continue;
    lp.set(pl.position.x - x, pl.position.y - y, pl.position.z - z);
    const d = lp.length();
    if (pl.distance > 0 && d >= pl.distance) continue;
    let fall = 1 / Math.max(Math.pow(d, pl.decay), 0.01);
    if (pl.distance > 0) fall *= Math.max(0, 1 - (d / pl.distance) ** 4) ** 2;
    // (A card faces the camera; a lamp behind it still lights its edge a little.)
    const k = (0.35 + 0.65 * Math.max(0, lp.normalize().dot(FACE))) * fall * pl.intensity * I;
    (r += pl.color.r * k), (g += pl.color.g * k), (b += pl.color.b * k);
  }
  return [r, g, b];
}
