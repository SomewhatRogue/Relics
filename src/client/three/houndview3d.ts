/**
 * The jointed hound (hound3dr1.ts) painted onto a small 2D canvas, for Maeve's panel (houndpreview.ts): the hound
 * as picked so far, from the game's own camera angle, side on, going through the preview's loop of paces. One shared
 * renderer, made the first time; null where there's no WebGL (the flat hound stands in). Drawing only.
 */
import * as THREE from 'three';
import type { HoundLook } from '../../shared/houndlook';
import type { Hound } from '../../sim/types';
import type { PoseName } from '../houndposes';
import { makeHoundR1 } from './hound3dr1';
import { poseHoundR1, type HoundDo } from './houndpose3dr1';
import { houndKey } from './houndr1';
import type { Figure } from './rig';

const TILT = (36.87 * Math.PI) / 180;
let gl: THREE.WebGLRenderer | null | undefined;
const figs = new Map<string, Figure>();
let scene: THREE.Scene | null = null;

function renderer(w: number, h: number): THREE.WebGLRenderer | null {
  if (gl === undefined) {
    try {
      gl = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false, alpha: true, preserveDrawingBuffer: true });
      gl.setPixelRatio(1);
      gl.setClearColor(0x000000, 0);
    } catch {
      gl = null;
    }
  }
  gl?.setSize(w, h, false);
  return gl;
}

/** The preview's pose names as the jointed hound's state, play and own idle, with a pace for its feet. */
function as(pose: PoseName, t: number): { d: Partial<Hound>; o: HoundDo; pace: number } {
  if (pose === 'trot') return { d: { moving: true }, o: {}, pace: 2.4 };
  if (pose === 'walk') return { d: { moving: true }, o: {}, pace: 1.3 };
  if (pose === 'run') return { d: { moving: true, state: 'run' }, o: {}, pace: 5.5 };
  if (pose === 'sit') return { d: {}, o: { mood: { sit: true, wag: true } }, pace: 0 };
  if (pose === 'sniff') return { d: {}, o: { idle: { id: 'sniff', t } }, pace: 0 };
  if (pose === 'shake') return { d: {}, o: { idle: { id: 'shake', t: t % 1.2 } }, pace: 0 };
  if (pose === 'down') return { d: { down: true }, o: {}, pace: 0 };
  return { d: {}, o: {}, pace: 0 };
}

/** Paint the hound into `x` (w by h), feet near the bottom, in `pose` `t` seconds in; false with no WebGL. */
export function paintHound(x: CanvasRenderingContext2D, w: number, h: number, look: HoundLook, pose: PoseName, t: number, now: number): boolean {
  const r = renderer(w, h);
  if (!r) return false;
  const key = houndKey(look);
  let f = figs.get(key);
  if (!f) {
    figs.set(key, (f = makeHoundR1(look)));
    // (No pool under it: the panel's own well stands in for the ground.)
    f.root.children.filter((o) => o.userData.keep && (o as THREE.Mesh).geometry?.type === 'CylinderGeometry' && o.position.y < 0.02).forEach((o) => (o.visible = false));
  }
  if (!scene) {
    scene = new THREE.Scene();
    const sun = new THREE.DirectionalLight(0xfff0dc, 1.6);
    sun.position.set(-2, 3, 2);
    scene.add(new THREE.AmbientLight(0xffffff, 1.1), sun);
  }
  for (const c of [...scene.children]) if (!(c as THREE.Light).isLight) scene.remove(c);
  scene.add(f.root);
  const { d, o, pace } = as(pose, t), hound = { x: 0, y: 0, fx: 1, fy: 0, state: 'heel', target: 0, t: 0.3, next: 0, back: 0, bites: 0, moving: false, ...d } as Hound;
  poseHoundR1(f, hound, now * pace, now, o);
  f.root.position.set(0, f.root.position.y, 0);
  const half = (2.3 * Math.cos(TILT)) / 2, cam = new THREE.OrthographicCamera((-half * w) / h, (half * w) / h, half, -half, 0.1, 50);
  const ty = 0.62;
  cam.position.set(0, ty + Math.sin(TILT) * 10, Math.cos(TILT) * 10);
  cam.lookAt(0, ty, 0);
  r.render(scene, cam);
  x.drawImage(r.domElement, 0, 0);
  return true;
}
