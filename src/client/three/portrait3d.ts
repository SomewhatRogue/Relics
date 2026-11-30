/**
 * The hero cards' pictures from the jointed figures (route1figs.ts): a class in its first kit and one of its three
 * looks, standing at ease, seen from the game's own camera angle, drawn small through the pixel material and given a
 * dark outline, so the profile cards and the look buttons (ringcard.ts) show the hero you will play. Feet on the
 * bottom and one scale for every class, as the flat cards were. Drawing only; one shared renderer, made once.
 */
import * as THREE from 'three';
import { CLASS_KITS, type HeroClass } from '../../shared/tuning';
import { newHero } from '../../sim/hero';
import { makeR1, poseR1 } from './route1figs';
import type { KnightFig } from './knight3d';

/** The card in render pixels: the flat cards' 27 by 44, so the cards' CSS still scales it by whole numbers; about the figure's size in play. */
const W = 27, H = 44;
/** World height the card shows: a raised blade or staff and the Mage's hat, with a little air. */
const SPAN = 3.1;
const TILT = (36.87 * Math.PI) / 180;
const LINE = [12, 10, 14];

let gl: THREE.WebGLRenderer | null | undefined;
const made = new Map<string, HTMLCanvasElement>();

function renderer(): THREE.WebGLRenderer | null {
  if (gl !== undefined) return gl;
  try {
    gl = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false, alpha: true, preserveDrawingBuffer: true });
    gl.setPixelRatio(1);
    gl.setSize(W, H, false);
    gl.setClearColor(0x000000, 0);
  } catch {
    gl = null;
  }
  return gl;
}

/** The class's picture in look `look`, or null where there's no WebGL (the flat cards stand in). */
export function portrait3d(cls: HeroClass, look = 0): HTMLCanvasElement | null {
  const key = cls + look;
  const have = made.get(key);
  if (have) return have;
  const r = renderer();
  if (!r) return null;
  const weapon = CLASS_KITS[cls][0], f = makeR1(weapon, cls, look) as KnightFig, h = newHero('card-' + cls, 0, 0);
  Object.assign(h, { weapon, look, fx: 0, fy: 1 });
  poseR1(f, h, 0.4, 0);
  // (A quarter turn toward the light, so the face and the weapon both show.)
  f.root.rotation.y = 0.45;
  f.root.position.set(0, 0, 0);
  // (No pool under the feet: the card's own well stands in for the ground.)
  f.root.children.filter((o) => o.userData.keep && (o as THREE.Mesh).geometry?.type === 'CylinderGeometry' && o.position.y < 0.02).forEach((o) => (o.visible = false));
  const scene = new THREE.Scene();
  scene.add(f.root, new THREE.AmbientLight(0xffffff, 1.1));
  const sun = new THREE.DirectionalLight(0xfff0dc, 1.6);
  sun.position.set(-2, 3, 2);
  scene.add(sun);
  // Orthographic, tilted as the game's camera is: the card shows SPAN of standing height, the feet on the bottom row.
  const cos = Math.cos(TILT), half = (SPAN * cos) / 2, foot = (2.5 / H) * 2 * half;
  const cam = new THREE.OrthographicCamera((-half * W) / H, (half * W) / H, half, -half, 0.1, 50);
  const ty = (half - foot) / cos;
  cam.position.set(0, ty + Math.sin(TILT) * 10, cos * 10);
  cam.lookAt(0, ty, 0);
  r.render(scene, cam);
  const c = document.createElement('canvas');
  (c.width = W), (c.height = H);
  const x = c.getContext('2d')!;
  x.drawImage(r.domElement, 0, 0);
  outline(x);
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) m.geometry.dispose();
  });
  made.set(key, c);
  return c;
}

/** A one-pixel dark edge round the figure (the game's post pass does this on the field). */
function outline(x: CanvasRenderingContext2D): void {
  const img = x.getImageData(0, 0, W, H), d = img.data, solid = (i: number, j: number) => i >= 0 && j >= 0 && i < W && j < H && d[(j * W + i) * 4 + 3] > 40;
  const edge: number[] = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = (j * W + i) * 4;
    if (d[k + 3] > 40) d[k + 3] = 255;
    else if (solid(i - 1, j) || solid(i + 1, j) || solid(i, j - 1) || solid(i, j + 1)) edge.push(k);
    else d[k + 3] = 0;
  }
  for (const k of edge) d.set([...LINE, 255], k);
  x.putImageData(img, 0, 0);
}
