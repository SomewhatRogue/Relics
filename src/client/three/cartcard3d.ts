/**
 * The Haulier's ore carts in the 2.5D view as cards drawn the tile way (../tileorecart.ts), one pixel to one render
 * pixel: side on when it rolls across the screen, end on when it rolls up or down it. A hurled cart tumbles in the
 * screen's own plane, about its middle. Drawing only: where it is and where it goes are the room's (sim/haulcarts.ts).
 */
import * as THREE from 'three';
import type { Prop } from '../../sim/types';
import { oreCartEnd, oreCartSide } from '../tileorecart';
import type { Cut } from './propcards';
import { KX } from '../tilekit';
import { PITCH } from './camera3d';
import { cardMaterial } from './figmat';

const tex = (cv: HTMLCanvasElement) => Object.assign(new THREE.CanvasTexture(cv), { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, generateMipmaps: false });
let cuts: { side: Cut; end: Cut } | null = null;

/** A card of `c`, its anchor (the foot's middle) at the pivot's foot, raised `lift` so the pivot is its middle. */
function card(c: Cut, lift: number): THREE.Mesh {
  const w = c.w / KX, h = c.h / (KX * Math.cos(PITCH)), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cardMaterial(tex(c.lit), tex(c.glow), true));
  m.position.set((c.w / 2 - c.ax) / KX, h / 2 - lift, 0.05);
  m.castShadow = true;
  return m;
}

export function makeCart(): THREE.Group {
  cuts ??= { side: oreCartSide(), end: oreCartEnd() };
  const root = new THREE.Group(), pivot = new THREE.Group(), lift = cuts.side.h / (KX * Math.cos(PITCH)) / 2;
  pivot.position.y = lift;
  const side = card(cuts.side, lift), end = card(cuts.end, lift);
  pivot.add(side, end);
  root.add(pivot);
  root.userData = { pivot, side, end };
  return root;
}

/** Which card shows, and a hurled cart's tumble (the caller sets where it stands). */
export function poseCart(o: THREE.Object3D, p: Prop): void {
  const u = o.userData as { pivot: THREE.Group; side: THREE.Mesh; end: THREE.Mesh };
  const endOn = Math.abs(p.wy ?? 0) > Math.abs(p.wx ?? 1);
  u.side.visible = !endOn, u.end.visible = endOn;
  o.rotation.set(0, 0, 0);
  u.pivot.rotation.z = (p.air ?? 0) > 0 ? p.spin * 2 : 0;
}
