/**
 * The hero cards' pictures from the jointed figures (route1figs.ts): a class in its first kit and one of its three
 * looks, standing at ease, seen from the game's own camera angle, drawn small through the pixel material and given a
 * dark outline, so the profile cards and the look buttons (ringcard.ts) show the hero you will play. Feet on the
 * bottom and one scale for every class, as the flat cards were. Drawing only; one shared renderer, made once.
 */
import * as THREE from 'three';
import { CLASS_KITS, WEAPONS, type HeroClass } from '../../shared/tuning';
import { dress, wornKey, wornOf } from './armour3d';
import { newHero } from '../../sim/hero';
import { clothKey, makeR1, poseR1 } from './route1figs';
import type { ClothLook } from '../../shared/clothlook';
import type { KnightFig } from './knight3d';

/** The card in render pixels: the flat cards' 27 by 44, so the cards' CSS still scales it by whole numbers; about the figure's size in play. */
const W = 27, H = 44;
/** World height the card shows: a raised blade or staff and the Mage's hat, with a little air. */
const SPAN = 3.4;
const TILT = (36.87 * Math.PI) / 180;
const LINE = [12, 10, 14];

let gl: THREE.WebGLRenderer | null | undefined;
const made = new Map<string, HTMLCanvasElement>();

function renderer(): THREE.WebGLRenderer | null {
  if (gl !== undefined) return gl;
  try {
    gl = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false, alpha: true, preserveDrawingBuffer: true });
    gl.setPixelRatio(1);
    gl.setClearColor(0x000000, 0);
  } catch {
    gl = null;
  }
  return gl;
}

/** The class's picture in look `look`, or null where there's no WebGL (the flat cards stand in). */
export const portrait3d = (cls: HeroClass, look = 0) => shot(`${cls}${look}`, () => fig(cls, look), W, H, 0.45, () => ({ span: SPAN, foot: 2.5, y: 0 }));

/**
 * A hero as they stand, in their own kit and look and dressed in what they wear (armour3d.ts), `w` by `h` with the
 * feet `foot` rows up from the bottom, at the cards' scale per pixel of height (the pack's paper doll, the statues,
 * the tailor's), turned `turn` from facing you.
 */
export function figure3d(h: { weapon: string; look?: number; clothLook?: ClothLook } & Parameters<typeof wornOf>[0], w: number, high: number, foot = 2.5, worn = true, turn = 0.45): HTMLCanvasElement | null {
  const cls = WEAPONS[h.weapon as keyof typeof WEAPONS].cls as HeroClass, look = h.look ?? 0, wn = worn ? wornOf(h) : null;
  return shot(`${cls}${look}:${h.weapon}:${wn ? wornKey(wn) : ''}${clothKey(h.clothLook)}:${turn}`, () => {
    const f = makeR1(h.weapon, cls, look, h.clothLook) as KnightFig;
    return { f: wn ? dress(f, wn) : f, weapon: h.weapon, look };
  }, w, high, turn, () => ({ span: (SPAN * high) / H, foot, y: 0 }));
}

const fig = (cls: HeroClass, look: number) => ({ f: makeR1(CLASS_KITS[cls][0], cls, look) as KnightFig, weapon: CLASS_KITS[cls][0], look });

/** Head and shoulders for the unit frame (unitframe.ts, 21 by 18): framed on the figure's own head, turned a little. */
export const bust3d = (cls: HeroClass, look = 0) => shot(`${cls}${look}`, () => fig(cls, look), 21, 18, 0.3, (head) => ({ span: 0.78, foot: 0, y: head - 0.12 }));

/**
 * Closer and bigger, for the styled portrait (client/heroportrait.ts paints the light, the backdrop and the frame round
 * it): 40 pixels square, head, shoulders and the top of the chest, turned a little into three-quarters.
 */
export const bustBig = (cls: HeroClass, look = 0) => shot(`${cls}${look}`, () => fig(cls, look), 40, 40, 0.38, (head) => ({ span: 1.5, foot: 0, y: head - 0.3 }));

/** `foot`: rows from the bottom to the feet (0: framed on `y` instead). */
type Frame = (headY: number) => { span: number; foot: number; y: number };

function shot(id: string, make: () => { f: KnightFig; weapon: string; look: number }, w: number, h: number, turn: number, frame: Frame): HTMLCanvasElement | null {
  const key = `${id}:${w}x${h}`;
  const have = made.get(key);
  if (have) return have;
  const r = renderer();
  if (!r) return null;
  r.setSize(w, h, false);
  const { f, weapon, look } = make(), hero = newHero('card', 0, 0);
  Object.assign(hero, { weapon, look, fx: 0, fy: 1 });
  poseR1(f, hero, 0.4, 0);
  // (A quarter turn toward the light, so the face and the weapon both show.)
  f.root.rotation.y = turn;
  f.root.position.set(0, 0, 0);
  // (No pool under the feet: the card's own well stands in for the ground.)
  f.root.children.filter((o) => o.userData.keep && (o as THREE.Mesh).geometry?.type === 'CylinderGeometry' && o.position.y < 0.02).forEach((o) => (o.visible = false));
  f.root.updateMatrixWorld(true);
  const fr = frame(f.head.getWorldPosition(new THREE.Vector3()).y);
  const scene = new THREE.Scene();
  scene.add(f.root, new THREE.AmbientLight(0xffffff, 1.1));
  const sun = new THREE.DirectionalLight(0xfff0dc, 1.6);
  sun.position.set(-2, 3, 2);
  scene.add(sun);
  // Orthographic, tilted as the game's camera is: `span` of standing height, the feet on the bottom row or the
  // frame's middle at `y`.
  const cos = Math.cos(TILT), half = (fr.span * cos) / 2, foot = (fr.foot / h) * 2 * half;
  const cam = new THREE.OrthographicCamera((-half * w) / h, (half * w) / h, half, -half, 0.1, 50);
  const ty = fr.foot ? (half - foot) / cos : fr.y;
  cam.position.set(0, ty + Math.sin(TILT) * 10, cos * 10);
  cam.lookAt(0, ty, 0);
  r.render(scene, cam);
  const c = document.createElement('canvas');
  (c.width = w), (c.height = h);
  const x = c.getContext('2d')!;
  x.drawImage(r.domElement, 0, 0);
  outline(x, w, h);
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) m.geometry.dispose();
  });
  made.set(key, c);
  return c;
}

/** A one-pixel dark edge round the figure (the game's post pass does this on the field). */
function outline(x: CanvasRenderingContext2D, W: number, H: number): void {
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
