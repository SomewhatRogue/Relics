/**
 * A piece of the valley for the 2.5D view (view3d.ts), in place of ground.ts: the ground, everything standing on it and what
 * grows, all modelled at one scale (shared/vale/scale.ts) and painted one way (geo.ts). Cut into squares, so what is behind
 * you or far off is not drawn; grass only near your hero. The room walks into the same list (shared/vale/things.ts `solids`).
 */
import * as THREE from 'three';
import type { GameMap } from '../../../shared/arena';
import { Rng } from '../../../shared/rng';
import type { Thing, ThingKind } from '../../../shared/vale/things';
import type { Ground } from '../ground';
import { toonize } from '../post';
import * as B from './build';
import { buildFloor } from './floor';
import { Geo } from './geo';
import { growBox } from './grass';
import { hillAt } from './hills';
import { crown } from './leaf';
import { ASH, BARK, OAK } from './ramps';
import { ash, bush, hedge, oak, thorn } from './trees';

const MAKE: Record<Exclude<ThingKind, 'mill'>, (g: Geo, o: Thing) => void> = { oak, ash, thorn, bush, hedge, rock: B.rock, cottage: B.cottage, wall: B.wall, fence: B.fence, cart: B.cart, stack: B.stack, stook: B.stook, stone: B.stone, scare: B.scare, well: B.well, tent: B.tent, fire: B.fire, post: B.post, log: B.log };
const CUT = 20, GROW = 40;

/** The woods on the hills beyond: trees of a few big leaves, since nobody comes near them. */
function farWoods(g: Geo, m: GameMap, skirt: number): void {
  const r = new Rng(9);
  for (let i = 0; i < 420; i++) {
    const x = r.range(-skirt + 4, m.w + skirt - 4), z = r.range(-skirt + 4, m.h * 0.86);
    const side = Math.max(-x, x - m.w), north = -z;
    // (Thick at the sides, open ground up to the mill.)
    if (Math.max(side, north) < 5 || (side < 3 && north < 52 && Math.abs(x - 52) < 26) || Math.sin(x * 0.13 + z * 0.09) + Math.sin(z * 0.17) * 0.6 < -0.25) continue;
    const s = r.range(0.75, 1.25), oakish = r.next() < 0.5, h = (oakish ? 12 : 13) * s;
    g.at(x, hillAt(m.w, m.h, x, z), z, 0, 1);
    g.limb([[0, -0.5, 0], [0, h * 0.5, 0]], [0.5 * s, 0.3 * s], BARK, 4);
    crown(g, [{ x: -1.5 * s, y: h * 0.52, z: 0, r: 2.9 * s, flat: 0.8 }, { x: 1.7 * s, y: h * 0.58, z: 0.2, r: 2.8 * s, flat: 0.8 }, { x: 0.1, y: h * 0.78, z: 0, r: 2.7 * s, flat: 0.85 }], oakish ? OAK : ASH, r, 0.9, 1.3);
  }
}

/** Your hero, for the grass to part round, and the wind's clock. */
const BLOW = { uBlow: { value: new THREE.Vector4(0, 0, 0, 0) } };
/** Paint on facets, under the room's light. `sway`: grass and corn, which lean with the wind and away from your hero. */
function paint(sway: boolean): THREE.MeshLambertMaterial {
  const m = toonize(new THREE.MeshLambertMaterial({ vertexColors: true, side: sway ? THREE.DoubleSide : THREE.FrontSide }));
  if (!sway) return m;
  const was = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    was.call(m, sh, r);
    sh.uniforms.uBlow = BLOW.uBlow;
    sh.vertexShader = 'uniform vec4 uBlow;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float up = position.y; vec2 to = position.xz - uBlow.xy; float d = length(to), near = clamp(1.0 - d / 1.3, 0.0, 1.0);
        float gust = sin(uBlow.z * 1.7 + position.x * 0.35 + position.z * 0.22) + 0.5 * sin(uBlow.z * 3.1 + position.x * 0.9);
        transformed.x += up * gust * 0.07; transformed.xz += to / max(d, 0.2) * near * up * 0.75; transformed.y -= near * up * 0.35; }`);
    // (Seen from either side it is lit the same.)
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  m.customProgramCacheKey = () => 'vale-grass';
  return m;
}

export function buildVale(m: GameMap): Ground {
  const v = m.vale!, group = new THREE.Group(), hard = paint(false), soft = paint(true), floor = buildFloor(m, v), lights: Ground['lights'] = [], lamps: Ground['lamps'] = [];
  group.add(floor.mesh);
  const add = (g: Geo, mat: THREE.Material, cast: boolean): THREE.Mesh | null => {
    if (!g.count) return null;
    const q = new THREE.Mesh(g.build(), mat);
    (q.castShadow = cast), (q.receiveShadow = true), (q.matrixAutoUpdate = false);
    group.add(q);
    return q;
  };
  // Things by the square they stand in (a long run in the one its middle is in).
  const cuts = new Map<string, Geo>();
  for (const o of v.things) {
    const x = o.x2 === undefined ? o.x : (o.x + o.x2) / 2, y = o.y2 === undefined ? o.y : (o.y + o.y2) / 2, key = `${Math.floor(x / CUT)},${Math.floor(y / CUT)}`;
    let g = cuts.get(key);
    if (!g) cuts.set(key, (g = new Geo()));
    if (o.k === 'mill') B.mill(g, o, hillAt(m.w, m.h, o.x, o.y) - 0.5);
    else MAKE[o.k](g, o);
    if (o.k === 'fire') lamps.push({ x: o.x, y: o.y, always: true, fires: [[o.x, 0.2, o.y, 1.7]], light: { x: o.x, y: 1.8, z: o.y, r: 13, i: 1.5, c: [1, 0.6, 0.3], f: 11 } });
    if (o.k === 'cottage') lights.push({ x: o.x - 2.6, y: 1.6, z: o.y + 5.6, r: 5, i: 0.55, c: [1, 0.72, 0.42], f: 5 });
  }
  for (const g of cuts.values()) add(g, hard, true);
  const woods = new Geo();
  farWoods(woods, m, v.skirt), add(woods, hard, false);
  const grown: [THREE.Mesh, number, number][] = [];
  for (let y = 0; y < m.h; y += 12.5) for (let x = 0; x < m.w; x += 12.67) {
    const q = add(growBox(m, v, x, y, Math.min(m.w, x + 12.67), Math.min(m.h, y + 12.5)), soft, false);
    if (q) grown.push([q, x + 6.3, y + 6.2]);
  }
  const near = (x: number, z: number, now: number) => {
    BLOW.uBlow.value.set(x, z, now, 0);
    for (const [q, qx, qz] of grown) q.visible = Math.hypot(qx - x, qz - z) < GROW;
  };
  return {
    group, fires: [], lights, lamps, near, trees: () => {}, decals: () => {}, wet: () => {},
    dispose: () => (group.traverse((o) => void (o as THREE.Mesh).geometry?.dispose()), hard.dispose(), soft.dispose(), floor.dispose()),
  };
}
