/**
 * Fishing in the town itself, in 2.5D (docs/design/pastimes-redesign.md slice 1): while you fish (client/fishmode.ts
 * sets FISH3D), the town is drawn as ever, the camera a step closer; your jointed hero sits on the bank with a rod in
 * the right hand (a child of the hand's pivot, so it follows the pose), the line from its tip to the float, the float
 * bobbing, twitching at a nibble and pulled under at the bite, and the fish's dark shape under it while you play it.
 * Every bit read from the rules' own state (shared/fishing.ts). Drawing only.
 */
import * as THREE from 'three';
import { FISH } from '../../shared/fishtune';
import { nibbling, type FishState } from '../../shared/fishing';
import { K } from './pixmat';
import { lump, tube } from './roundparts';
import type { KnightFig } from './knight3d';
import type { PondWater } from '../fishwater';

/** Whether fishing is drawn in the town in 2.5D (main.ts says: the jointed figures on and the 2.5D view showing). */
let use3d = () => false;
export const fishIn3d = () => use3d();
export const setFishIn3d = (f: () => boolean) => void (use3d = f);
/** A CSS pixel to the water's surface (tiles): main.ts gives the 2.5D view's own (three/views.ts `toFloor`). */
let floorOf: (cx: number, cy: number) => [number, number] | null = () => null;
export const fishFloor = (cx: number, cy: number) => floorOf(cx, cy);
export const setFishFloor = (f: typeof floorOf) => void (floorOf = f);

/**
 * On while you fish in 2.5D: the rules' state and whose hero holds the rod; the pond read (client/fishwater.ts), where
 * you're aiming, where the cast landed, and the spot the camera frames (fishmode.ts sets them).
 */
export const FISH3D: { on: boolean; s: FishState | null; who: string; pond: PondWater | null; aim: [number, number] | null; land: [number, number] | null; look: [number, number] | null } =
  { on: false, s: null, who: '', pond: null, aim: null, land: null, look: null };

const ROD = K(0x5a3e22), ROD_D = K(0x3a2818), CORK = K(0x9a7a4a), FLOAT_R = K(0xc8402a), FLOAT_W = K(0xe8e0d0), SHADE = new THREE.MeshBasicMaterial({ color: 0x0a1418, transparent: true, opacity: 0.55, depthWrite: false });
const LINE = new THREE.LineBasicMaterial({ color: 0xd8d0c0 });

/** The rod made once and hung on a hero's hand: butt, cork grip, a blank tapering to a tip that bends with the pull. */
function makeRod(): THREE.Group {
  const g = new THREE.Group(), bend = new THREE.Group();
  g.userData.fishRod = true;
  tube(g, 0.026, 0.03, 0.22, CORK, 0, 0, 0.06, 1, Math.PI / 2);
  tube(g, 0.02, 0.026, 1.1, ROD, 0, 0, 0.7, 1, Math.PI / 2);
  bend.position.set(0, 0, 1.25);
  g.add(bend);
  tube(bend, 0.01, 0.018, 0.9, ROD_D, 0, 0, 0.45, 1, Math.PI / 2);
  const tip = new THREE.Object3D();
  tip.position.set(0, 0, 0.9);
  bend.add(tip);
  Object.assign(g.userData, { bend, tip });
  return g;
}

/** Sat on the bank with the rod out over the water, its pull bending it (`pose` after the figure's own). */
/**
 * Which way the fisher faces (x, y): out at the water, toward the cast once it's out, else where you're aiming, else the
 * pond's middle (Kyle, 2026-11-30: "I keep sometimes facing down, not facing the lake"); the room's own facing is
 * wherever the mouse was as you sat down. Unaimed (the flat view's way), the room's.
 */
export function fishFacing(hx: number, hy: number, fx: number, fy: number): [number, number] {
  const s = FISH3D.s, to = (s && s.phase !== 'ready' && s.phase !== 'aim' && FISH3D.land) || FISH3D.aim || FISH3D.look;
  const d = to ? Math.hypot(to[0] - hx, to[1] - hy) : 0;
  return to && d > 0.2 ? [(to[0] - hx) / d, (to[1] - hy) / d] : [fx, fy];
}

export function poseFisher(f: KnightFig, s: FishState, now: number, face?: [number, number]): THREE.Object3D {
  if (face) f.root.rotation.y = Math.atan2(face[0], face[1]);
  let rod = f.held.children.find((c) => c.userData.fishRod) as THREE.Group | undefined;
  if (!rod) ((rod = makeRod()), f.held.add(rod));
  for (const c of f.held.children) c.visible = c === rod;
  f.off.visible = false;
  const u = f.root.userData as { stowR?: THREE.Object3D; stowL?: THREE.Object3D };
  for (const c of [u.stowR, u.stowL]) if (c) c.visible = false;
  // Sat on the bank: hips down, thighs out level, shins hanging, the rod in both hands at the lap.
  f.mid.position.y -= 0.42;
  f.pelvis.position.y -= 0.42;
  for (const L of f.legs) L.rotation.x = -1.45;
  for (const S of f.shins) S.rotation.x = 1.35;
  const reel = s.phase === 'reel', aim = s.phase === 'aim';
  const lift = aim ? -0.5 + s.meter * 0.9 : reel ? 0.25 + s.tension * 0.4 : s.phase === 'bite' ? 0.35 : 0.1;
  f.aR.rotation.set(-1.05 - lift * 0.4, 0, -0.15, 'YXZ');
  f.foreR.rotation.set(-0.35, 0, 0);
  f.aL.rotation.set(-0.9 - lift * 0.3, 0, 0.2, 'YXZ');
  f.foreL.rotation.set(-0.6, 0, 0);
  // The rod points out and up from the hand; it bends down at the tip with the pull, and rocks as the reel turns.
  rod.rotation.set(-0.35 - lift * 0.6, 0, 0);
  const bend = rod.userData.bend as THREE.Group, pull = reel ? s.tension : s.phase === 'bite' ? 0.5 : 0.05;
  bend.rotation.x = pull * 0.9 + (reel && s.running ? Math.sin(now * 30) * 0.05 : 0);
  return rod.userData.tip as THREE.Object3D;
}

/** Not fishing (or done): the rod away, the weapon and off hand back. */
export function unFish(f: KnightFig): void {
  const rod = f.held.children.find((c) => c.userData.fishRod);
  if (!rod || !rod.visible) return;
  rod.visible = false;
  for (const c of f.held.children) if (c !== rod) c.visible = true;
  f.off.visible = true;
}

/** The line, the float and the fish under it, in the world. */
export class FishGear {
  readonly group = new THREE.Group();
  private line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 14 }, () => new THREE.Vector3())), LINE);
  private float = new THREE.Group();
  private fish = new THREE.Mesh(new THREE.CircleGeometry(1, 10), SHADE);
  private tip = new THREE.Vector3();

  constructor() {
    lump(this.float, [0.05, 0.05, 0.05], FLOAT_W, 0, 0.03, 0);
    lump(this.float, [0.045, 0.06, 0.045], FLOAT_R, 0, 0.09, 0);
    this.fish.rotation.x = -Math.PI / 2;
    this.fish.scale.set(0.12, 0.32, 1);
    this.group.add(this.line, this.float, this.fish);
    this.group.visible = false;
  }

  /**
   * Each frame: `tip` the rod's tip (its object), (sx, sy) where the hero sits, (fx, fy) the way to the water, `water`
   * the water's height there.
   */
  update(tipObj: THREE.Object3D | null, sx: number, sy: number, fx: number, fy: number, water: number, now: number): void {
    const s = FISH3D.s;
    this.group.visible = !!(FISH3D.on && s && tipObj);
    if (!this.group.visible || !s || !tipObj) return;
    tipObj.getWorldPosition(this.tip);
    // How far out the float sits: as far as the cast, coming in as the fish is reeled.
    // (Aimed at the pond: where it landed, drawn in toward the seat as the fish is reeled.)
    const full = FISH.dist + FISH.distFar, out = s.phase === 'reel' ? 0.9 + (s.dist / full) * 3.6 : 0.9 + 3.6 * (FISH.dist + FISH.distFar * s.reach) / full;
    const side = Math.sin(s.seed % 7) * 0.4, land = FISH3D.land, k = s.phase === 'reel' ? Math.min(1, s.dist / (FISH.dist + FISH.distFar * s.reach)) : 1;
    const gx = land ? sx + (land[0] - sx) * k : sx + fx * out - fy * side, gy = land ? sy + (land[1] - sy) * k : sy + fy * out + fx * side;
    let fyh = water + 0.02, fxw = gx, fzw = gy;
    const flying = s.phase === 'fly', waiting = s.phase === 'wait', resting = s.phase === 'ready' || s.phase === 'aim' || s.phase === 'landed' || s.phase === 'lost';
    if (flying) {
      // Out in an arc from the tip to where it lands.
      const k = Math.min(1, s.t / FISH.fly);
      fxw = this.tip.x + (gx - this.tip.x) * k;
      fzw = this.tip.z + (gy - this.tip.z) * k;
      fyh = this.tip.y + (water - this.tip.y) * k + Math.sin(Math.PI * k) * 0.8;
    } else if (resting) {
      // In: the float hangs just under the tip.
      (fxw = this.tip.x), (fzw = this.tip.z), (fyh = this.tip.y - 0.35);
    } else {
      // On the water: a slow bob; a twitch at a nibble; under at the bite; dragged and dipping as it runs.
      fyh += Math.sin(now * 2.2) * 0.015;
      if (waiting && nibbling(s)) fyh -= 0.04 + Math.abs(Math.sin(now * 40)) * 0.03;
      if (s.phase === 'bite') fyh -= 0.16;
      if (s.phase === 'reel') (fyh -= s.running ? 0.1 : 0.03), (fxw += Math.sin(now * (s.running ? 9 : 2)) * (s.running ? 0.12 : 0.04));
    }
    this.float.position.set(fxw, fyh, fzw);
    // The fish: a dark shape just under the surface by the float while it's on, turning as it runs.
    this.fish.visible = s.phase === 'reel' || s.phase === 'bite';
    if (this.fish.visible) {
      this.fish.position.set(fxw + fx * 0.25, water + 0.005, fzw + fy * 0.25);
      this.fish.rotation.z = Math.atan2(fx, fy) + (s.running ? Math.sin(now * 8) * 0.6 : Math.sin(now * 2) * 0.2);
      const size = 0.7 + Math.min(1.4, (s.fish?.oz ?? 16) / 160);
      this.fish.scale.set(0.12 * size, 0.32 * size, 1);
    }
    // The line: from the tip to the float, sagging when it's slack, straight when it's taut.
    const taut = s.phase === 'reel' ? Math.min(1, s.tension * 1.4) : s.phase === 'bite' ? 0.7 : 0.15, pos = this.line.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < 14; i++) {
      const k = i / 13, sag = Math.sin(Math.PI * k) * (1 - taut) * 0.45;
      pos.setXYZ(i, this.tip.x + (fxw - this.tip.x) * k, this.tip.y + (fyh + 0.1 - this.tip.y) * k - sag, this.tip.z + (fzw - this.tip.z) * k);
    }
    pos.needsUpdate = true;
    this.line.geometry.computeBoundingSphere();
  }
}
