/**
 * A piece of the valley for the 2.5D view (view3d.ts), in place of ground.ts, all modelled at one scale (shared/vale/scale.ts)
 * and painted one way (geo.ts). However big the land is, only what is round your hero is ever made: the grass a square at a
 * time, what people built as you come near it, the trees stamped from a few (flock.ts). At most one thing is made a frame,
 * and what falls far behind is let go. The room walks into the same list (shared/vale/things.ts `solids`).
 */
import * as THREE from 'three';
import type { GameMap } from '../../../shared/arena';
import { Rng } from '../../../shared/rng';
import type { Thing, ThingKind } from '../../../shared/vale/things';
import { CLOSING } from '../../hidden';
import type { Ground } from '../ground';
import { toonize } from '../post';
import { STANDS } from '../seefade';
import * as B from './build';
import { FELL, FELL_GLSL } from './fell';
import { FLOCK, Flock } from './flock';
import { floorSteps, groundUp } from './floor';
import { Geo } from './geo';
import { growBox } from './grass';
import { GLOWS, MAKERS } from './places';
import { leafLight } from './leaflight';
import { hedge } from './trees';

type Built = Exclude<ThingKind, `${string}.${string}` | 'mill' | 'oak' | 'ash' | 'thorn' | 'bush' | 'rock'>;
const MAKE: Record<Built, (g: Geo, o: Thing) => void> = { hedge, cottage: B.cottage, wall: B.wall, fence: B.fence, cart: B.cart, stack: B.stack, stook: B.stook, stone: B.stone, scare: B.scare, well: B.well, tent: B.tent, fire: B.fire, post: B.post, log: B.log };
/** Squares of grass (tiles a side), how far off they are grown, and how far built things are made and let go. */
const PATCH = 10, GROW = 40, BUILD = 130, DROP = 170;

/** The woods on a test piece's hills, past where anyone walks (the whole valley has its own). */
function farWoods(m: GameMap, skirt: number): Thing[] {
  const r = new Rng(9), out: Thing[] = [];
  for (let i = 0; i < 420; i++) {
    const x = r.range(-skirt + 4, m.w + skirt - 4), z = r.range(-skirt + 4, m.h * 0.86), side = Math.max(-x, x - m.w), north = -z;
    // (Thick at the sides, open ground up to the mill.)
    if (Math.max(side, north) < 5 || (side < 3 && north < 52 && Math.abs(x - 52) < 26) || Math.sin(x * 0.13 + z * 0.09) + Math.sin(z * 0.17) * 0.6 < -0.25) continue;
    out.push({ k: r.next() < 0.5 ? 'oak' : 'ash', x, y: z, s: r.range(0.7, 1), seed: i });
  }
  return out;
}

/** Your hero, for the grass to part round, the wind's clock, and how far it has closed over them instead (a Rogue in cover: ../../hidden.ts). */
export const BLOW = { uBlow: { value: new THREE.Vector4(0, 0, 0, 0) } };
/** Paint on facets, under the room's light. `sway`: grass and corn, which lean with the wind and away from your hero. */
export function paint(sway: boolean): THREE.MeshLambertMaterial {
  const m = toonize(new THREE.MeshLambertMaterial({ vertexColors: true, side: sway ? THREE.DoubleSide : THREE.FrontSide }));
  m.defines = { ...m.defines, ...STANDS };
  if (!sway) return leafLight(m, 'built');
  const was = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    was.call(m, sh, r);
    sh.uniforms.uBlow = BLOW.uBlow, (sh.uniforms.uFell = FELL.uFell);
    // (`over`: how high a point stands over its own ground, geo.ts drape.)
    sh.vertexShader = 'uniform vec4 uBlow; attribute float over;\n' + FELL_GLSL.head + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec2 to = position.xz - uBlow.xy; float d = length(to), near = clamp(1.0 - d / 1.3, 0.0, 1.0);
        float gust = sin(uBlow.z * 1.7 + position.x * 0.35 + position.z * 0.22) + 0.5 * sin(uBlow.z * 3.1 + position.x * 0.9);
        transformed.x += over * gust * 0.07; float over2 = uBlow.w * clamp(1.0 - abs(d - 0.85) / 0.95, 0.0, 1.0); near *= 1.0 - uBlow.w;
        transformed.xz += to / max(d, 0.2) * (near * 0.75 - over2 * 0.42) * over; transformed.y += (over2 * 0.22 - near * 0.35) * over;
        vColor.rgb *= 1.0 - 0.72 * uBlow.w * clamp(1.75 - d / 1.9, 0.0, 1.0);
      ${FELL_GLSL.body} }`);
    // (Seen from either side it is lit the same.)
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  m.customProgramCacheKey = () => 'vale-grass';
  return leafLight(m, 'grass');
}

/** A thing or a square of grass: where it is, how to make it, and what was made. */
interface Part { x: number; z: number; r: number; make(): Geo; mat: THREE.Material; cast: boolean; mesh?: THREE.Mesh | null }

/** The land round `m.hero`, made a step at a time (warm.ts makes it ahead, while you are still in town). */
export function* valeSteps(m: GameMap): Generator<void, Ground> {
  const v = m.vale!, group = new THREE.Group(), hard = paint(false), soft = paint(true), floor = yield* floorSteps(m, v), up = groundUp(m, v), lights: Ground['lights'] = [], lamps: Ground['lamps'] = [];
  const flock = new Flock(v.relief ? v.things : [...v.things, ...farWoods(m, v.skirt)], up, hard), built: Part[] = [], grass = new Map<string, Part>();
  group.add(floor.group, flock.group);
  for (const o of v.things) {
    if (FLOCK.has(o.k)) continue;
    const x = o.x2 === undefined ? o.x : (o.x + o.x2) / 2, z = o.y2 === undefined ? o.y : (o.y + o.y2) / 2, at = up(o.x, o.y);
    built.push({ x, z, r: o.k === 'mill' || o.far ? 1e3 : 0, mat: hard, cast: true, make: () => {
      const g = new Geo();
      if (o.k === 'mill') return B.mill(g, o, at - 0.5), g;
      (MAKE[o.k as Built] ?? MAKERS[o.k])(g, o);
      // (A long run lies along the ground; a thing stands level on it.)
      return g.drape(0, o.x2 === undefined ? () => at : up), g;
    } });
    const glow = GLOWS[o.k]?.(o, at);
    if (glow?.light) lights.push(glow.light);
    if (glow?.lamp) lamps.push(glow.lamp);
    if (o.k === 'fire') lamps.push({ x: o.x, y: o.y, always: true, fires: [[o.x, at + 0.2, o.y, 1.7]], light: { x: o.x, y: at + 1.8, z: o.y, r: 13, i: 1.5, c: [1, 0.6, 0.3], f: 11 } });
    if (o.k === 'cottage') lights.push({ x: o.x - 2.6, y: at + 1.6, z: o.y + 5.6, r: 5, i: 0.55, c: [1, 0.72, 0.42], f: 5 });
  }
  const put = (p: Part): void => {
    const g = p.make();
    p.mesh = null;
    if (!g.count) return;
    const q = new THREE.Mesh(g.build(), p.mat);
    (q.castShadow = p.cast), (q.receiveShadow = true), (q.matrixAutoUpdate = false);
    group.add((p.mesh = q));
  };
  const drop = (p: Part): void => { if (p.mesh) group.remove(p.mesh), p.mesh.geometry.dispose(); p.mesh = undefined; };
  let last: [number, number] | null = null, todo: Part[] = [], spent = 0;
  /** What is wanted round (x, z), nearest first; what is far behind let go. */
  const plan = (x: number, z: number): void => {
    last = [x, z], (todo = []);
    for (const p of built) { const d = Math.hypot(p.x - x, p.z - z) - p.r; if (p.mesh === undefined && d < BUILD) todo.push(p); else if (p.mesh && d > DROP) drop(p); }
    for (let j = Math.floor((z - GROW) / PATCH); j <= (z + 18) / PATCH; j++) for (let i = Math.floor((x - GROW) / PATCH); i <= (x + GROW) / PATCH; i++) {
      const x0 = i * PATCH, z0 = j * PATCH, k = i + ',' + j;
      if (x0 < 0 || z0 < 0 || x0 >= m.w || z0 >= m.h || grass.has(k) || Math.hypot(x0 + PATCH / 2 - x, z0 + PATCH / 2 - z) > GROW) continue;
      const p: Part = { x: x0 + PATCH / 2, z: z0 + PATCH / 2, r: 0, mat: soft, cast: false, make: () => growBox(m, v, x0, z0, Math.min(m.w, x0 + PATCH), Math.min(m.h, z0 + PATCH), up) };
      grass.set(k, p), todo.push(p);
    }
    for (const [k, p] of grass) if (Math.hypot(p.x - x, p.z - z) > GROW + 14) drop(p), grass.delete(k);
    todo = todo.filter((p) => p.mesh === undefined).sort((a, b) => Math.hypot(a.x - x, a.z - z) - a.r - (Math.hypot(b.x - x, b.z - z) - b.r));
  };
  const near = (x: number, z: number, now: number) => {
    BLOW.uBlow.value.set(x, z, now, CLOSING.k);
    const t0 = performance.now(), far = last && Math.hypot(x - last[0], z - last[1]) > 30;
    if (!last || far || Math.hypot(x - last[0], z - last[1]) > 3) plan(x, z);
    // (All of it at once if you have been put down somewhere new; after that one a frame.)
    if (far) while (todo.length) put(todo.shift()!);
    else while (todo.length) { const p = todo.shift()!; if (p.mesh === undefined) { put(p); break; } }
    flock.look(x, z);
    spent = Math.max(0.001, performance.now() - t0);
    VALE_COST.last = spent, (VALE_COST.worst = Math.max(VALE_COST.worst, spent));
  };
  yield* flock.grow();
  for (plan(m.hero.x, m.hero.y); todo.length; yield) put(todo.shift()!);
  near(m.hero.x, m.hero.y, 0), (VALE_COST.worst = 0);
  return {
    group, fires: [], lights, lamps, near, trees: () => {}, decals: () => {}, wet: () => {},
    dispose: () => (built.forEach(drop), grass.forEach(drop), flock.dispose(), hard.dispose(), soft.dispose(), floor.dispose()),
  };
}
/** What making the land round you cost this frame, and the most since you came (ms): for the tests. */
export const VALE_COST = { last: 0, worst: 0 };
