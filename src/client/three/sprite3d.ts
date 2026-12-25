/**
 * The sprite test (behind `?sprites`, 2.5D only): the Warrior and the knife goblins as generated pixel art cleaned to a
 * true grid (spritekit.ts), at half the world's pixel size, on a canvas of their own over the 3D view (which is drawn
 * small and scaled up in whole pixels, so finer pixels can't live inside it). Each figure stands where its card would,
 * lit by the 3D lights worked out at its chest (a goblin's eyes stay lit), its old card kept empty for the shadow.
 *
 * Animation, by the pose code's own clock (heropose.ts, foepose.ts), the room's timing kept: side-on the walk's frames
 * by the ground covered; facing you or away the legs step in turn and the body bobs; standing, a breath. A blow plays
 * the side-on frames (anticipation, smear, follow-through pushed a pixel in, recovery), turned to the aim. Struck, a
 * white then red flash; rolling, a turn; a dead goblin topples and dissolves. Only draws.
 */
import { stanceView } from '../counterview';
import * as THREE from 'three';
import type { ArenaRoom } from '../../sim/room';
import type { Enemy, Hero } from '../../sim/types';
import { WEAPONS } from '../../shared/tuning';
import { bodyLv } from '../../shared/heights';
import { heroPose } from '../heropose';
import { scrapperPose } from '../foepose';
import type { BodyPose } from '../motion';
import { SWING } from '../swing';
import { facingFor, type Facing } from '../charframe';
import type { Lerp } from './actors3d';
import { PITCH } from './camera3d';
import type { Figs } from './figs3d';
import { LEDGE_H } from './ground';
import type { Lights } from './lights3d';
import { plainDecay } from './post';
import { loadKit, type Frame, type Kit } from './spritekit';

export const SPRITES = (typeof location !== 'undefined' && new URLSearchParams(location.search).has('sprites')) || import.meta.env.VITE_SPRITES === '1';

/** Tiles a full stride (both feet) covers. */
const STRIDE = { knight: 1.9, goblin: 1.2 };
/** The cards' face toward the light (figs3d.ts FACE); the height (tiles) a figure is lit at. */
const FACE = new THREE.Vector3(0, 0.75, 0.66).normalize(), CHEST = 0.9;
/** The goblins drawn so: the plain ones, the lungers and the looters. */
const KNIFE = new Set([undefined, 'lunger', 'looter']);
const NONE = () => {};
/** A 4x4 ordered dither, for a dead goblin dissolving pixel by pixel. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

interface Walk { x: number; z: number; dist: number }
interface Item { kit: Kit; key: string; x: number; up: number; z: number; fx: number; fy: number; moving: boolean; p: BodyPose; blow: boolean; roll: number; dead: number; stride: number; block: boolean }

const v = new THREE.Vector3(), lp = new THREE.Vector3();
const FO = { facing: 'side' as Facing, flip: false };
const blank = () => document.createElement('canvas');

export class Sprites {
  readonly canvas = blank();
  private g = this.canvas.getContext('2d')!;
  private a = blank();
  private b = blank();
  private knight = loadKit('knight');
  private great = loadKit('gs');
  private goblin = loadKit('gob', (r, g, b) => r > 200 && g > 170 && b < 110);
  private walks = new Map<string, Walk>();
  private list: Item[] = [];
  private S = 1;

  constructor() {
    Object.assign(this.canvas.style, { position: 'fixed', left: '0', top: '0', pointerEvents: 'none', display: 'none' });
    this.canvas.id = 'sprites3d';
  }

  resize(W: number, H: number, S: number, css: [string, string]): void {
    (this.canvas.width = W * S), (this.canvas.height = H * S), (this.S = S);
    [this.canvas.style.width, this.canvas.style.height] = css;
  }

  show(on: boolean): void {
    this.canvas.style.display = on ? '' : 'none';
  }

  /** Who is drawn this frame: their old cards emptied (kept for the shadow). After cards3d's putCards. */
  put(f: Figs, room: ArenaRoom, lerp: Lerp, now: number): void {
    this.list.length = 0;
    const t = room.time;
    if (this.knight.ready) for (const hh of room.heroes) {
      const h = stanceView(hh);
      // (The sword and shield, and the greatsword; the spear needs frames of its own.)
      const kit = h.weapon === 'sword' ? this.knight : h.weapon === 'greatsword' && this.great.ready ? this.great : null;
      if (!kit || h.act === 'down' || h.act === 'carry' || h.act === 'slam') continue;
      const [x, z] = lerp('h:' + h.id, h.x, h.y), up = bodyLv(room.map, x, z, h.z) * LEDGE_H, key = 'h' + h.id, w = WEAPONS[h.weapon];
      f.put(key, x, up, z, NONE, { pool: h.act === 'roll' ? 0.22 : 0.3 });
      const roll = h.act === 'roll' ? Math.min(1, (t - h.lastRollAt) / w.dodge.time) : -1;
      this.list.push({ kit, key, x, up, z, fx: h.fx, fy: h.fy, moving: h.moving && h.act !== 'roll', p: { ...heroPose(h, t, now) }, blow: h.act === 'attack' || h.act === 'charge', roll, dead: -1, stride: STRIDE.knight, block: h.blocking && h.act !== 'attack' });
    }
    if (this.goblin.ready) for (const e of room.enemies) {
      if (!this.drawsGoblin(e, room)) continue;
      const [x, z] = lerp('e:' + e.id, e.x, e.y), up = bodyLv(room.map, x, z, Math.max(0, e.z ?? 0)) * LEDGE_H, key = 'e' + e.id;
      const dead = e.act === 'dead' ? e.actT : -1;
      f.put(key, x, up, z, NONE, dead < 0 ? { pool: 0.26 } : {});
      this.list.push({ kit: this.goblin, key, x, up, z, fx: e.fx, fy: e.fy, moving: e.moving && dead < 0, p: { ...scrapperPose(e, t, now) }, blow: !!e.attack && dead < 0, roll: -1, dead: dead < 0 ? -1 : Math.min(1, e.actT / Math.max(0.3, e.actDur)), stride: STRIDE.goblin, block: false });
    }
    for (const k of this.walks.keys()) if (!this.list.some((i) => i.key === k)) this.walks.delete(k);
  }

  /** A knife goblin on its feet, or fallen whole (cut apart, burst, eaten or ashed it keeps today's drawing). */
  private drawsGoblin(e: Enemy, room: ArenaRoom): boolean {
    if (e.kind !== 'scrapper' || !KNIFE.has(e.variant) || (e.z ?? 0) >= 2 || e.corpse || e.drownAt !== undefined) return false;
    if (e.act === 'carried' || e.act === 'pinned' || room.heroes.some((h: Hero) => h.carrying === e.id)) return false;
    if (e.act === 'dead') return (e.death === '' || e.death === 'fall') && !e.eaten && !e.ashed;
    return true;
  }

  /** Draw them, after the 3D frame: `P` the view's projection (its small pixels), `ppu` its pixels a tile. */
  draw(P: (x: number, y: number, z: number) => [number, number], ppu: number, lights: Lights, now: number): void {
    const g = this.g;
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.imageSmoothingEnabled = false;
    // A world pixel is `k` of the view's pixels (figs3d.ts), `S` screen pixels each; a sprite pixel is half of one.
    const z = (Math.max(1, Math.round((ppu * Math.cos(PITCH)) / 16)) * this.S) / 2;
    this.list.sort((p, q) => p.z - q.z);
    for (const it of this.list) {
      const [sx, sy] = P(it.x, it.up, it.z);
      this.figure(it, sx * this.S, sy * this.S, z, light(lights, it.x, it.up + CHEST, it.z), now);
    }
  }

  private figure(it: Item, fx: number, fy: number, z: number, L: [number, number, number], now: number): void {
    const { kit, p } = it;
    let { facing, flip } = facingFor(it.fx, it.fy, SWING.yaw, FO);
    let fr: Frame = kit[facing], push = 0, drawn = false;
    const walkAt = this.walked(it.key, it.x, it.z, it.moving, it.stride);
    // A blow plays the side-on frames, turned to the aim.
    if (it.blow && kit.blow.length >= 4) {
      const i = p.phase === 'windup' || p.phase === 'charge' ? 0 : p.phase === 'release' ? (p.k < 0.5 ? 1 : 2) : p.phase === 'contact' ? 2 : p.phase === 'recover' ? (p.k < 0.45 ? 2 : 3) : -1;
      if (i >= 0) (fr = kit.blow[i]), (facing = 'side'), (flip = Math.cos(SWING.yaw) * it.fx + Math.sin(SWING.yaw) * it.fy < 0), (push = i === 2 ? 1 : 0);
    } else if (it.block && kit.block[facing]) fr = kit.block[facing]!;
    else if (it.moving) {
      const cyc = facing === 'side' ? kit.walk : facing === 'front' ? kit.walkf : kit.walkb;
      if (cyc.length) (fr = cyc[Math.floor(walkAt * cyc.length) % cyc.length]), (drawn = true);
    }
    // Into the figure's own small canvas (a pixel a sprite pixel), with room round it to bob, step and fall.
    const pad = 6, W = fr.w + pad * 2, H = fr.h + pad * 2;
    for (const cv of [this.a, this.b]) if (cv.width < W || cv.height < H) (cv.width = Math.max(cv.width, W)), (cv.height = Math.max(cv.height, H));
    const a = this.a.getContext('2d')!;
    a.setTransform(1, 0, 0, 1, 0, 0), a.clearRect(0, 0, this.a.width, this.a.height);
    // (End on with no drawn walk, the legs step in turn under a bobbing body.)
    const walking = it.moving && !it.blow && !it.block && facing !== 'side' && !drawn, ph = walkAt * Math.PI * 2;
    // Standing, a breath every second and a half (the top two fifths up a pixel); walking end on, a bob.
    const bob = walking ? -Math.round(Math.abs(Math.sin(ph))) : !it.moving && !it.blow && it.dead < 0 && Math.sin(now * 4.2 + it.x) > 0.2 ? -1 : 0;
    this.layer(a, fr.lit, fr, pad, walking, ph, bob, walking ? 0 : bob ? Math.round(fr.ay - kit.tall * 0.6) : -1);
    const glow = fr.glow;
    // Lit: the light's colour in the figure's own shape, multiplied in.
    const b = this.b.getContext('2d')!;
    b.globalCompositeOperation = 'copy', b.drawImage(this.a, 0, 0);
    b.globalCompositeOperation = 'source-in', (b.fillStyle = rgb(L)), b.fillRect(0, 0, W, H);
    a.globalCompositeOperation = 'multiply', a.drawImage(this.b, 0, 0, W, H, 0, 0, W, H);
    a.globalCompositeOperation = 'source-over';
    if (glow) this.layer(a, glow, fr, pad, walking, ph, bob, walking ? 0 : bob ? Math.round(fr.ay - kit.tall * 0.6) : -1);
    // Struck: a white wash, then the red fading.
    if (p.flash > 0) (a.globalCompositeOperation = 'source-atop'), (a.globalAlpha = p.tint === '#ffffff' ? Math.min(0.7, p.flash * 0.9) : Math.min(0.45, p.flash * 0.55)), (a.fillStyle = p.tint), a.fillRect(0, 0, W, H);
    (a.globalAlpha = 1), (a.globalCompositeOperation = 'source-over');
    if (it.dead > 0) dissolve(a, Math.max(0, it.dead - 0.35) / 0.65, W, H);
    // Onto the screen: feet at the figure's spot, mirrored to face left, shifted by the pose (a lunge, a stagger), turned in
    // a roll or a fall, every sprite pixel `z` screen pixels.
    const g = this.g, dir = flip ? -1 : 1, ox = (p.ox * 1.5 * 2 + push * dir) * z, oy = -p.oy * 1.5 * 2 * z;
    g.save();
    g.translate(Math.round(fx + ox), Math.round(fy + oy));
    if (it.roll >= 0) (g.translate(0, (-kit.tall * z) / 2), g.rotate(dir * it.roll * Math.PI * 2), g.translate(0, (kit.tall * z) / 2));
    if (it.dead >= 0) g.rotate(dir * Math.min(1, it.dead * 3.2) * (Math.PI / 2) * 0.92);
    g.scale(dir * z, z);
    g.drawImage(this.a, 0, 0, W, H, -(fr.ax + pad), -(fr.ay + pad), W, H);
    g.restore();
  }

  /** Draw a frame into the figure's canvas; end on, walking, its legs step in turn (`ph`) under a bobbing body; `cut`
   *  (a row, or -1) lifts what is above it by `bob`. */
  private layer(a: CanvasRenderingContext2D, src: HTMLCanvasElement, fr: Frame, pad: number, walking: boolean, ph: number, bob: number, cut: number): void {
    if (walking) {
      const hip = Math.round(fr.ay - fr.h * 0.3), mid = fr.ax, lift = (k: number) => -Math.round(Math.max(0, Math.sin(k)) * 2);
      a.drawImage(src, 0, hip, mid, fr.h - hip, pad, pad + hip + lift(ph), mid, fr.h - hip);
      a.drawImage(src, mid, hip, fr.w - mid, fr.h - hip, pad + mid, pad + hip + lift(ph + Math.PI), fr.w - mid, fr.h - hip);
      a.drawImage(src, 0, 0, fr.w, hip + 1, pad, pad + bob, fr.w, hip + 1);
    } else if (cut > 0 && bob) {
      a.drawImage(src, 0, cut, fr.w, fr.h - cut, pad, pad + cut, fr.w, fr.h - cut);
      a.drawImage(src, 0, 0, fr.w, cut + 1, pad, pad + bob, fr.w, cut + 1);
    } else a.drawImage(src, pad, pad);
  }

  /** The walk's place in a stride, from the ground this figure has covered walking (so the feet plant). */
  private walked(key: string, x: number, z: number, moving: boolean, stride: number): number {
    let s = this.walks.get(key);
    if (!s) this.walks.set(key, (s = { x, z, dist: 0 }));
    const d = Math.hypot(x - s.x, z - s.z);
    if (moving && d < 1) s.dist += d;
    else if (!moving) s.dist = 0;
    (s.x = x), (s.z = z);
    return (s.dist / stride) % 1;
  }
}

const rgb = (L: [number, number, number]) => `rgb(${L.map((c) => Math.round(Math.min(1, c) * 255)).join(',')})`;

const dithers = new Map<number, CanvasPattern | null>();
function dissolve(a: CanvasRenderingContext2D, gone: number, W: number, H: number): void {
  const lv = Math.min(16, Math.round(gone * 16));
  if (lv <= 0) return;
  let pat = dithers.get(lv);
  if (pat === undefined) {
    const c = blank();
    (c.width = c.height = 4);
    const x = c.getContext('2d')!;
    for (let i = 0; i < 16; i++) if (BAYER[i] < lv) x.fillRect(i % 4, i >> 2, 1, 1);
    dithers.set(lv, (pat = a.createPattern(c, 'repeat')));
  }
  if (!pat) return;
  (a.globalCompositeOperation = 'destination-out'), (a.fillStyle = pat), a.fillRect(0, 0, W, H), (a.globalCompositeOperation = 'source-over');
}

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
    let fall = 1 / Math.max(Math.pow(d, plainDecay(pl.decay)), 0.01);
    if (pl.distance > 0) fall *= Math.max(0, 1 - (d / pl.distance) ** 4) ** 2;
    const k = (0.35 + 0.65 * Math.max(0, lp.normalize().dot(FACE))) * fall * pl.intensity * I;
    (r += pl.color.r * k), (g += pl.color.g * k), (b += pl.color.b * k);
  }
  // A little lift so the near-black armour still reads in the dark (the cards' banding does the same).
  return [r * 1.08 + 0.05, g * 1.08 + 0.05, b * 1.08 + 0.06];
}
