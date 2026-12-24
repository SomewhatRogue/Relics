/**
 * The room's still parts in 3D: the floor (the 2D floor painting itself, laid flat, so floors, soil,
 * marks and water match the pixel view, with blood added as it's spilled), the back wall with its
 * painted face and real thickness and the gap of the way out, low side walls, ledges, the round things,
 * torches and braziers (their flames and light by the hour: lamps3d.ts). Static boxes are merged into one mesh.
 */
import { scatterOf } from '../../shared/scatter';
import { felledCount, syncFelled } from '../felled';
import { LANTERN_Y } from '../daispieces';
import * as THREE from 'three';
import { lowFits } from '../lowview';
import { trackMouths3d } from './tracks3d';
import type { GameMap, Round } from '../../shared/arena';
import { torchIn } from '../daytime';
import type { Fx } from '../fx';
import { OX, OY, PX } from '../world';
import { REDRAW } from '../tilelook';
import { echoesOf, landmarkCut, landmarkOf } from '../sets';
import { redrawFloor, redrawPx } from './redrawfloor';
import { patchTexture, unite, type Rect } from './texpatch';
import { CardSheet, SPECIAL, isCardRound } from './propcards';
import { tuftMesh } from './tufts3d';
import { treeLine } from './treeline3d';
import { sceneCards, scenesOf } from '../tilescenes';
import { type Shaded, treeShade } from './treeshade';
import { Boxes, Seed, jit } from './boxes';
import type { Lamp3 } from './lamps3d';
import type { L3 } from './lights3d';
import { VCOL } from './mats';
import { toonize } from './post';
import { STREET, streetFloor } from './streetkit';
import { kitRound } from './streetprops';
import { markTops } from './treetops';
import { addRound, type Spot } from './rounds3d';
import { addBridge } from './bridge3d';
import { sideGaps } from '../sidegaps';
import { waysOut } from '../wayout';
import { buildWater, SINK } from './water3d';
import { clouded, lifeFrame } from './wind3d';
import type { Wet } from '../wetfx';
import { DEEP, levelAt, waterField } from '../waterfield';
import { addBrazier } from './brazier3d';
import { palisadeRun } from './palisade3d';
import { addMounds } from './mounds3d';
import { gorge, stackLedges, stacked } from './layoutledges';
import { landLedges } from './landledges';
import { groundLv, isLand } from '../../shared/heights';
import { soilOver } from './layoutsoil';
import { gatehouse3d } from './gatehouse3d';
import { GATE_REACH } from '../../shared/gatehouse';

/** How high the back wall stands, and a ledge (tiles). */
export const WALL_H = 2.4;
export const LEDGE_H = 0.75;

/** `near`: each frame, where your hero is (the valley's grass: vale/valeground.ts). */
export interface Ground { near?(x: number, z: number, now: number): void; group: THREE.Group; fires: Spot[]; lights: L3[]; lamps: Lamp3[]; decals(fx: Fx): void; wet(w: Wet, now: number): void; /** Rebuild the trees if one has been felled since (sim/felling.ts). */ trees(): void; dispose(): void }

const BODY: Record<GameMap['theme']['back'], number> = { stone: 0x2a2733, palisade: 0x2e2016, trees: 0x10160e, rockface: 0x26242c, plaster: 0x2a2018 };

function texture(c: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  return t;
}

/** A tree or what is left of one: these can change in a fight (felling), so they are built apart. */
const woody = (o: Round) => o.kind === 'tree' || o.kind === 'deadtree' || o.kind === 'apple' || o.kind === 'stump';

export function buildGround(m: GameMap, bg: HTMLCanvasElement): Ground {
  const group = new THREE.Group(), B = new Boxes(), r = new Seed(m.w * 7 + m.h), fires: Spot[] = [], lights: L3[] = [], lamps: Lamp3[] = [];
  const tk = torchIn(m.theme), body = BODY[m.theme.back];
  // The town's stone levels over its gorge; land's earth levels (landledges.ts) get the normal ground and edge.
  const town = stacked(m) && !isLand(m);
  // The floor: the 2D painting's floor, a copy we can bleed on.
  // (The tile redraw, `?redraw=1`: a stone floor drawn at 20 by 12 a tile, redrawfloor.ts.)
  const rf = REDRAW.on ? redrawFloor(m) : null, fc = rf ?? document.createElement('canvas');
  if (!rf) (fc.width = m.w * PX), (fc.height = m.h * PX);
  const fg = fc.getContext('2d')!;
  if (!rf) fg.drawImage(bg, OX, OY, fc.width, fc.height, 0, 0, fc.width, fc.height);
  const floorTex = texture(fc), floorMat = toonize(new THREE.MeshLambertMaterial({ map: floorTex }));
  // (The living world, wind3d.ts: cloud shadows drifting over the floor.)
  clouded(floorMat);
  // The new look's test street: the generated cobbles (streetkit.ts).
  // (The new look's insides lay their own floor, planks or flags: insidekit.ts.)
  if (STREET) streetFloor(floorMat, m.w, m.h, m.wallH ? (m.theme.floor === 'planks' ? 'mat-planks' : 'mat-flags') : undefined);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(m.w, m.h), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(m.w / 2, 0, m.h / 2);
  floor.receiveShadow = true;
  group.add(floor);
  // The Haulier's tunnel mouths at its tracks' ends (three/tracks3d.ts).
  if (m.tracks) group.add(trackMouths3d(m));
  // (The new town's stops at its south edge, where the gorge drops away: layoutledges.ts.)
  const deep = town ? 30 : 60;
  const under = new THREE.Mesh(new THREE.PlaneGeometry(m.w + 60, m.h + deep), VCOL);
  under.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(12).fill(0.05), 3));
  under.rotation.x = -Math.PI / 2;
  under.position.set(m.w / 2, -0.02, town ? (m.h - 30) / 2 : m.h / 2);
  group.add(under);
  // (The low view sees past the edge: there the land carries on, mirrored, a shade darker: ../lowview.ts.)
  if (lowFits(m)) {
    floorTex.wrapS = floorTex.wrapT = THREE.MirroredRepeatWrapping;
    // (Far ground is many texels to a pixel and would crawl as you walk: blended there, crisp close to.)
    (floorTex.minFilter = THREE.LinearMipmapLinearFilter), (floorTex.generateMipmaps = true), (floorTex.anisotropy = 8);
    under.material = toonize(new THREE.MeshLambertMaterial({ map: floorTex, color: 0xb4b8b4 }));
    const uv = under.geometry.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (1 + 60 / m.w) - 30 / m.w, uv.getY(i) * (1 + deep / m.h) - deep / 2 / m.h);
  }
  // The water, below the bank (water3d.ts): the floor is cut where it lies, so what's under goes lower.
  const water = buildWater(m, floorMat, floorTex);
  // The new town's dirt and mud over the street's cobbles (layoutsoil.ts).
  if (STREET && town) soilOver(floorMat, m);
  if (water) group.add(...water.meshes), (under.position.y = -0.6);
  // The back wall: its painted face (from the 2D painting) on a wall with thickness, cut for the way out.
  const wc = document.createElement('canvas');
  wc.width = bg.width;
  wc.height = OY - 8;
  wc.getContext('2d')!.drawImage(bg, 0, 8, bg.width, wc.height, 0, 0, bg.width, wc.height);
  const wallMat = toonize(new THREE.MeshLambertMaterial({ map: texture(wc) }));
  const gaps = [m.exit, ...(m.roads ?? []).map((q) => q.area)].filter((a): a is NonNullable<typeof a> => !!a && a.y < 1).sort((a, b) => a.x - b.x);
  const segs: [number, number][] = [], northRuns: [number, number][] = [], sideRuns = { W: [] as [number, number][], E: [] as [number, number][] };
  let at = -1;
  // (The town's gatehouse stands over a stretch of the back wall, so the wall leaves it out: gatehouse3d.ts.)
  const cuts0 = [...gaps.map((g): [number, number] => [g.x, g.x + g.w]), ...(m.gate ? [[m.gate.x - GATE_REACH, m.gate.x + GATE_REACH] as [number, number]] : [])].sort((a, b) => a[0] - b[0]);
  for (const [a0, a1] of cuts0) segs.push([at, a0]), (at = a1);
  segs.push([at, m.w + 1]);
  for (const [a, b] of segs) {
    if (b - a < 0.05) continue;
    // A palisade: the logs themselves, stood up, not their painting (palisade3d.ts).
    if (m.theme.back === 'palisade') {
      palisadeRun(B, a, b, WALL_H, r);
      continue;
    }
    // (The tile redraw: a wood's edge is drawn trees, not a painted wall and lumpy crowns, the dark fill set back behind
    // their rows: treeline3d.ts.)
    if (REDRAW.on && m.theme.back === 'trees') {
      B.b((a + b) / 2, 0, -3.1, b - a + 2, WALL_H, 1.2, body);
      northRuns.push([a, b]);
      continue;
    }
    B.b((a + b) / 2, 0, -0.55, b - a, WALL_H, 1.1, body);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(b - a, WALL_H), wallMat), uv = face.geometry.getAttribute('uv') as THREE.BufferAttribute;
    const u0 = (OX + a * PX) / bg.width, u1 = (OX + b * PX) / bg.width;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) < 0.5 ? u0 : u1);
    face.position.set((a + b) / 2, WALL_H / 2, 0.005);
    face.receiveShadow = true;
    group.add(face);
    // What tops it: a stone coping, the trees' crowns, broken rock.
    for (let x = a; x < b - 0.01; x += 0.5) {
      const w = Math.min(0.5, b - x), th = m.theme.back;
      if (th === 'stone' || th === 'plaster') B.b(x + w / 2, WALL_H, -0.5, w - 0.03, 0.14, 1.2, jit(0x4f4a5c, 0.1, r));
      else if (th === 'trees') B.lump(x + w / 2, WALL_H + 0.25 + r.next() * 0.4, -0.6, 1.1, 0.85, 1.3, jit(0x24391f, 0.2, r), r.next() * 3);
      else B.c(x + w / 2, WALL_H + r.next() * 0.3, -0.5, 0.6, 0.5, 1.1, jit(0x34313a, 0.2, r), r.next(), 0.2);
    }
  }
  for (const g of gaps) for (const gx of [g.x - 0.1, g.x + g.w + 0.1]) B.b(gx, 0, -0.2, 0.24, WALL_H + 0.3, 0.4, 0x3a3640);
  // The town's north gatehouse, stood on the back wall (gatehouse3d.ts).
  if (m.gate) group.add(gatehouse3d(m.gate.x));
  // Low side walls and a kerb along the front, so the room has edges without hiding anyone.
  // Cut where a way out or a side way goes through them (layout 3: ../sidegaps.ts), a post either side.
  const cuts = sideGaps(m, waysOut(m)), runs = (a: number, b: number, holes: [number, number][]) => {
    const out: [number, number][] = [];
    let at = a;
    for (const [h0, h1] of holes.sort((p, q) => p[0] - q[0])) (out.push([at, h0]), (at = h1));
    return [...out, [at, b] as [number, number]].filter(([p, q]) => q - p > 0.05);
  };
  for (const [sx, side] of [[-0.45, 'W'], [m.w + 0.45, 'E']] as const) {
    const holes = cuts.filter((g) => g.side === side).map((g): [number, number] => [g.a.y, g.a.y + g.a.h]);
    for (const [z0, z1] of runs(-1, m.h, holes)) B.b(sx, 0, (z0 + z1) / 2, 0.9, 1.0, z1 - z0, body), sideRuns[side].push([z0, z1]);
    for (const [z0, z1] of holes) for (const z of [z0, z1]) B.b(sx, 0, z, 0.3, 1.5, 0.3, 0x3a3640);
  }
  const edge = REDRAW.on && m.theme.back === 'trees' ? treeLine(m.w, northRuns, sideRuns) : null;
  if (edge) group.add(edge);
  const kerb = cuts.filter((g) => g.side === 'S').map((g): [number, number] => [g.a.x, g.a.x + g.a.w]);
  // (The new town's front is a cliff over a gorge, not a kerb: layoutledges.ts.)
  const cliff = town ? gorge(m, LEDGE_H, VCOL) : null;
  if (cliff) group.add(cliff);
  // (Not in the low view: the land carries on there.)
  if (!town && !lowFits(m)) for (const [x0, x1] of runs(-0.9, m.w + 0.9, kerb)) B.b((x0 + x1) / 2, 0, m.h + 0.3, x1 - x0, 0.25, 0.6, body);
  if (!town) for (const [x0, x1] of kerb) for (const x of [x0, x1]) B.b(x, 0, m.h + 0.3, 0.3, 0.9, 0.3, 0x3a3640);
  // The new town's stacked levels: tops in the floor's material, stone faces, steps (layoutledges.ts).
  if (isLand(m)) landLedges(B, group, m, floorMat, LEDGE_H);
  else if (stacked(m)) stackLedges(B, group, m, floorMat, LEDGE_H);
  else for (const l of m.ledges ?? []) {
    B.b(l.x + l.w / 2, 0, l.y + l.h / 2, l.w, LEDGE_H, l.h, l.kind === 'wood' ? 0x5a3d22 : 0x3a3640);
    for (const rp of l.ramps) B.b(rp.x + rp.w / 2, 0, rp.y + rp.h / 2, rp.w, LEDGE_H * 0.45, rp.h, 0x46424e);
  }
  for (const k of m.marks ?? []) if (k.kind === 'bridge') addBridge(B, k);
  // The tended lamps (torches, braziers, lamp posts) give flames and light only while lit (lamps3d.ts).
  const wf = waterField(m);
  // (With a job's standing scatter: stumps, snags, reed beds, paint only: shared/scatter.ts.)
  // The map's own trees and stumps stand in a mesh of their own, so that when one is felled (sim/felling.ts) they
  // alone are rebuilt, not the whole ground. (Not the new look's town, whose trees are the kit's.)
  const own = new Set(STREET && m.name === 'WICKHOLD' ? [] : m.rounds.filter(woody));
  // (The biome set's landmark, ../sets.ts: one of the map's own rounds drawn as it, with a wider shade under it.)
  markTops(m);
  const land = REDRAW.on ? landmarkOf(m) : null;
  if (land) SPECIAL.set(land.round, landmarkCut(land));
  let wood: THREE.Mesh | null = null, woodCards: THREE.Mesh | null = null, shade: THREE.Mesh | null = null, felled = -1;
  const trees = () => {
    syncFelled(m);
    if (felled === (felled = felledCount(m))) return;
    if (wood) group.remove(wood), wood.geometry.dispose();
    if (woodCards) group.remove(woodCards), woodCards.geometry.dispose();
    if (shade) group.remove(shade), shade.geometry.dispose();
    const shaded: Shaded[] = [];
    // (The tile redraw, `?redraw=1`: trees and stumps as the flat view's own pictures, stood up: propcards.ts.)
    const T = new Boxes(), none: Spot[] = [], S = new CardSheet();
    for (const o of own) {
      if (levelAt(wf, o.x, o.y) === DEEP) T.b(o.x, -SINK[DEEP], o.y, Math.min(0.24, o.r), SINK[DEEP], Math.min(0.24, o.r), 0x2a3424);
      const k = T.mark(), up = stacked(m) ? groundLv(m, o.x, o.y) * LEDGE_H : 0;
      if (REDRAW.on && isCardRound(o)) {
        S.addRound(o, up), shaded.push({ x: o.x, y: o.y, r: o.r, kind: o.kind, up });
        if (land?.round === o) for (const dx of [-1.6, 1.6]) shaded.push({ x: o.x + dx, y: o.y + 0.3, r: 0.63, kind: o.kind, up });
        // (The set's echoes by it: an old rope in an oak, swaying a pixel.)
        for (const e of echoesOf(m, o)) S.add(e.cut, o.x + e.dx, o.y + e.dz, up, 1);
      }
      else addRound(T, o, none, new Seed(Math.round(o.x * 31 + o.y * 17)));
      if (up) T.raise(k, up);
    }
    if ((wood = T.mesh(VCOL))) group.add(wood);
    if ((woodCards = S.mesh())) group.add(woodCards);
    // (A pool of shade under each drawn tree: treeshade.ts.)
    if ((shade = treeShade(shaded))) group.add(shade);
  };
  const cards = new CardSheet(), standShade: Shaded[] = [];
  for (const o of [...m.rounds, ...scatterOf(m).stand]) {
    if (own.has(o)) continue;
    const n = fires.length;
    // A reed or a stump standing in deep water: its foot goes down to the water.
    if (levelAt(wf, o.x, o.y) === DEEP) B.b(o.x, -SINK[DEEP], o.y, Math.min(0.24, o.r), SINK[DEEP], Math.min(0.24, o.r), 0x2a3424);
    // (On a stacked level, lifted to stand on it, its flames with it: layoutledges.ts.)
    const k = B.mark(), up = stacked(m) ? groundLv(m, o.x, o.y) * LEDGE_H : 0;
    // The new look (`?hd&street`): in town, the kit's trees, well, lamp posts and street clutter (streetprops.ts).
    if (STREET && m.name === 'WICKHOLD' && kitRound(group, o, up)) {
      if (o.kind === 'post') lamps.push({ x: o.x, y: o.y, fires: [], light: { x: o.x, y: 3 + up, z: o.y + 0.3, r: 6, i: 0.9, c: [1, 0.74, 0.44], f: 5 } });
      continue;
    }
    if (REDRAW.on && isCardRound(o)) {
      cards.addRound(o, up);
      standShade.push({ x: o.x, y: o.y, r: o.r, kind: o.kind, up });
      continue;
    }
    addRound(B, o, fires, r);
    if (up) B.raise(k, up), fires.slice(n).forEach((f) => (f[1] += up));
    if (o.kind === 'post') lamps.push({ x: o.x, y: o.y, fires: fires.splice(n), light: { x: o.x, y: 1.6 + up, z: o.y, r: 4.5, i: 0.8, c: [1, 0.72, 0.42], f: 9 } });
  }
  // (Grass and wheat standing up off the redraw's floor, parting round whoever walks through: tufts3d.ts.)
  const tm = REDRAW.on ? tuftMesh(m, LEDGE_H) : null;
  if (tm) group.add(tm);
  // The small scenes' standing things (a marker, a cairn, candle stubs: ../tilescenes.ts), a candle's light with them.
  const scenes = new CardSheet();
  scenes.edge = false;
  for (const sc of REDRAW.on ? scenesOf(m) : []) {
    let lit = false;
    for (const c of sceneCards(sc)) {
      const up = stacked(m) ? groundLv(m, c.x, c.y) * LEDGE_H : 0;
      scenes.add(c.cut, c.x, c.y, up);
      if (c.lit && !lit) (lit = true), lights.push({ x: c.x, y: 0.5 + up, z: c.y, r: 2.8, i: 0.55, c: [1, 0.74, 0.44], f: 12 });
    }
  }
  const scm = scenes.mesh();
  if (scm) group.add(scm);
  const sm = treeShade(standShade);
  if (sm) group.add(sm);
  const cm = cards.mesh();
  if (cm) group.add(cm);
  for (const t of m.torches) {
    // A cottage's fire is a torch in its hearth's mouth (shared/inside.ts): its flames on the hearth's floor.
    const hearth = m.blocks.find((b) => b.kind === 'hearth' && t.x > b.x && t.x < b.x + b.w && t.y > b.y - 0.1 && t.y < b.y + b.h + 0.1);
    if (hearth) {
      lamps.push({ x: t.x, y: t.y, always: true, fires: [[t.x, 0.05, t.y - 0.05, 0.75]], light: { x: t.x, y: 0.7, z: t.y + 0.7, r: 7, i: 1.1, c: [1, 0.62, 0.32], f: 13 } });
      continue;
    }
    const onWall = t.y < 0.8, y = onWall ? 1.55 : 1.3, z = onWall ? 0.16 : t.y;
    if (onWall) B.b(t.x, y - 0.3, 0.06, 0.08, 0.32, 0.14, 0x3a2a1a);
    else B.b(t.x, 0, z, 0.1, y, 0.1, 0x3a2a1a);
    B.b(t.x, y - 0.02, onWall ? 0.06 : z, 0.11, 0.08, onWall ? 0.16 : 0.11, 0x1a1410);
    lamps.push({ x: t.x, y: t.y, fires: [[t.x, y, z, 0.7]], light: { x: t.x, y: y + 0.4, z: z + 0.5, r: 8, i: 1.1, c: [1, 0.66, 0.36], f: 13 } });
  }
  // Braziers: a bowl on legs, its coals, its flames and light (brazier3d.ts).
  for (const b of m.braziers) {
    const k = B.mark(), n = lamps.length, up = stacked(m) ? groundLv(m, b.x, b.y) * LEDGE_H : 0;
    addBrazier(B, b, lamps);
    if (up) B.raise(k, up), lamps.slice(n).forEach((l) => (l.fires.forEach((f) => (f[1] += up)), l.light && (l.light.y += up)));
  }
  // Fresh graves and the barrows: heaped earth and the marker standing (mounds3d.ts).
  addMounds(B, m, r);
  for (const o of m.rounds) {
    const n = lights.length, k = lamps.length;
    lightsOf(o);
    const up = stacked(m) ? groundLv(m, o.x, o.y) * LEDGE_H : 0;
    if (up) lights.slice(n).forEach((l) => (l.y += up)), lamps.slice(k).forEach((l) => l.light && (l.light.y += up));
  }
  function lightsOf(o: GameMap['rounds'][number]): void {
    if (o.kind === 'cookfire') lights.push({ x: o.x, y: 1.6, z: o.y, r: 4.5, i: 0.8 * tk, c: [1, 0.72, 0.42], f: 9 });
    // The Last Lantern never goes out (but its light, like any fire's, fades under the sun: lamps3d.ts).
    if (o.kind === 'dais') lamps.push({ x: o.x, y: o.y, always: true, fires: [], light: { x: o.x, y: LANTERN_Y, z: o.y, r: 12, i: 1.3, c: [1, 0.78, 0.45], f: 3 } });
    if (o.kind === 'lantern') lamps.push({ x: o.x, y: o.y, always: true, fires: [], light: { x: o.x, y: 2.4, z: o.y, r: 9, i: 1.2, c: [1, 0.78, 0.45], f: 3 } });
    if (o.kind === 'candles') lights.push({ x: o.x, y: 1.2, z: o.y, r: 3.5, i: 0.7, c: [1, 0.78, 0.48], f: 11 });
  }
  const statics = B.mesh(VCOL);
  if (statics) group.add(statics);
  trees();
  // Blood spilled since the last frame goes into the floor's painting.
  const done = new WeakSet<object>();
  // (Only the patch the blood fell on goes to the card, texpatch.ts: the whole floor on every splash was the big
  // maps' worst cost in a fight.)
  let dirty: Rect | null = null;
  const decals = (fx: Fx) => {
    for (let i = fx.decals.length - 1; i >= 0; i--) {
      const d = fx.decals[i];
      if (done.has(d)) break;
      done.add(d);
      fg.fillStyle = d.col;
      const [px, py] = rf ? redrawPx(d.x, d.y) : [d.x - OX, d.y - OY];
      fg.fillRect(px, py, 1, 1);
      dirty = unite(dirty, px, py, 1, 1);
    }
    if (dirty) patchTexture(floorTex, [dirty]), (dirty = null);
  };
  const dispose = () => group.traverse((o) => {
    const mm = o as THREE.Mesh;
    if (mm.isMesh && mm.geometry !== statics?.geometry) mm.geometry.dispose();
  });
  // (Each frame: the living world's clock and whether it's on here, wind3d.ts.)
  const wet = (w: Wet, now: number) => (lifeFrame(m, now, !!water), water?.update(w, now));
  return { group, fires, lights, lamps, decals, wet, trees, dispose: () => (dispose(), water?.dispose(), statics?.geometry.dispose(), floorTex.dispose(), floorMat.dispose(), wallMat.map?.dispose(), wallMat.dispose()) };
}
