// The townsfolk's sheets for scripts/hero-soft.sh: folk:town, folk:indoors (everyone by name: front, side, back, and as small as at 12 tiles on a phone),
// folk:crowd (24 nobodies), folk:work (each trade, eight moments), folk:walk, folk:row (all by name in a line, small). --only=NAME,NAME picks some; --t= the moment.
import * as THREE from 'three';
import type { Npc } from '../../src/shared/arena';
import { CrispFolks } from '../../src/client/three/crisp/crispfolk';
import { INDOORS } from '../../src/client/three/crisp/folkindoors';
import { OUTDOORS } from '../../src/client/three/crisp/folkwho';

type Draw = (s: any, group: THREE.Object3D, cam: THREE.PerspectiveCamera) => { px: Uint8Array; tris: number };
interface Cell { n: Npc; t: number; yaw: number; tile: number; label: string; still?: boolean; v?: number; far?: boolean; freed?: any }
const BACK = Math.PI, SIDE = Math.PI / 2 + 0.35;
const at = (name: string, o: Partial<Npc> = {}): Npc => ({ name, x: 0, y: 0, talk: 'chat', look: 'villager', ...o });
const two = (work: Npc['work'], stops: number[]): Partial<Npc> => ({ work, path: [[0, 0], [6, 0], [12, 0]].slice(0, stops.length) as [number, number][], stops });

export function folkSheet(what: string, opt: any, draw: Draw): { s: any; cells: { label: string; px: string }[] } {
  const s = { w: Number(opt.w ?? 92), h: Number(opt.h ?? 138), zoom: Number(opt.zoom ?? 2), cols: Number(opt.cols ?? 12) }, T = Number(opt.t ?? 2), big = Number(opt.tile ?? 48), small = Number(opt.small ?? 24);
  const only = opt.only?.split(','), some = (all: string[]) => all.filter((n) => !only || only.some((o: string) => n.includes(o))), views = (n: Npc, label: string): Cell[] => [['', 0.25], [' side', SIDE], [' back', BACK + 0.2]].map(([v, yaw]) => ({ n, t: T, yaw: yaw as number, tile: big, label: label + v, still: true })).concat([{ n, t: T, yaw: 0, tile: small, label: '12 tiles', still: true }]);
  let cells: Cell[] = [];
  if (what === 'town' || what === 'indoors') cells = some(Object.keys(what === 'town' ? OUTDOORS : INDOORS)).flatMap((n) => views(at(n), n));
  if (what === 'crowd') cells = Array.from({ length: Number(opt.n ?? 24) }, (_, i) => ['villager', 'survivor', 'farmer', 'labourer', 'child', 'elder', 'guard', 'villager'][i % 8]).flatMap((look, i) => views(at('', { look, x: i * 3.1, y: i * 1.7 }), look).filter((_, j) => j !== 1));
  if (what === 'row') cells = some([...Object.keys(OUTDOORS), ...Object.keys(INDOORS)]).map((n) => ({ n: at(n), t: T, yaw: 0, tile: small, label: n, still: true, far: !!opt.far }));
  if (what === 'work') {
    const jobs: [string, Partial<Npc>, number, number, number][] = [['A SMITH', two('smith', [9, 3]), 0, 0, 3.6], ['A SMITH', two('smith', [9, 3]), 6, 0, 2], ['GOODWIFE MAB', { work: 'well' }, 0, 0, 7], ['A WASHERWOMAN', two('wash', [4, 8, 5]), 0, 0, 2.8], ['A WASHERWOMAN', two('wash', [4, 8, 5]), 6, 0, 1.2], ['A WASHERWOMAN', two('wash', [4, 8, 5]), 12, 0, 3.4], ['A WOODCUTTER', two('chop', [9, 2]), 0, 0, 2.4], ['A WOODCUTTER', two('chop', [9, 2]), 6, 0, 1.3], ['A CARTER', two('cart', [6, 6]), 0, 0, 2.8], ['A CARTER', two('cart', [6, 6]), 3, 1, 1], ['A POTBOY', two('sweep', [3, 3]), 0, 0, 2.4], ['A HAULER', two('haul', [3, 3]), 3, 1.2, 1], ['A DIGGER', two('shovel', [7, 3]), 0, 0, 2.2], ['GRAVEDIGGER COBB', { work: 'bury', path: [[8, 0], [2, 0]] }, 5, -0.6, 2], ['COBB', { work: 'ladder' }, 0, 0, 8], ['RECRUIT WAT', { work: 'whet' }, 0, 0, 2.2], ['GOODMAN TULL', { work: 'warm' }, 0, 0, 7], ['A CHILD', { ...two('hoop', [0, 0]), look: 'child' }, 3, 1.5, 0.8], ['ROWAN THE BARD', { look: 'bard' }, 0, 0, 2.1], ['OLD PENNOCK', {}, 0, 0, 8], ['HEW', { kneel: true }, 0, 0, 2], ['HEW', { sneak: true }, 3, 0.8, 1]];
    const n = Number(opt.n ?? 8);
    cells = jobs.filter(([name, o]) => !only || only.some((q: string) => name.includes(q) || o.work === q)).flatMap(([name, o, x, v, span]) => Array.from({ length: n }, (_, i): Cell => ({ n: { ...at(name, o), x }, t: 1 + (span * i) / n, yaw: opt.yaw ? Number(opt.yaw) : 0.75, tile: big, label: `${name} ${(o.work ?? '') + (v ? ' walks' : '')}`, still: !v, v })));
  }
  if (what === 'walk') cells = some(['OLD WENNA', 'SERGEANT DUNN', 'WATCHMAN HOB', 'WATCHMAN PIKE', 'ORLA OF THE WATCH', 'TAM', 'GOODWIFE MAB', 'REEVE HOLLIS']).flatMap((name) => Array.from({ length: 8 }, (_, i): Cell => ({ n: at(name, { path: [[0, 0], [90, 0]] }), t: 1 + (i / 8) * (1.5 / 0.9), yaw: opt.yaw ? Number(opt.yaw) : 0.75, tile: big, label: name, v: name === 'TAM' ? 1.8 : 0.9 })));
  if (what === 'freed') cells = [['led', { led: true, thanks: 0, fallen: 0 }], ['thanks', { led: false, thanks: 1, fallen: 0 }], ['dead', { led: false, thanks: 0, fallen: 1 }]].flatMap(([l, f], j) => [0, 1, 2, 3].map((i): Cell => ({ n: at('', { look: ['survivor', 'farmer', 'villager', 'digger'][i], x: 20 + i * 2 + j }), t: T, yaw: 0.4, tile: big, label: l as string, still: true, freed: f })));

  const cam = new THREE.PerspectiveCamera(60, 0.46, 1, 260), wide = new THREE.PerspectiveCamera(60, 1, 0.1, 9000);
  wide.position.set(0, 5, 900), wide.lookAt(0, 0, 0), wide.updateMatrixWorld(true), wide.matrixWorldInverse.copy(wide.matrixWorld).invert();
  let sum = 0;
  const out = cells.map((c) => {
    const group = new THREE.Group(), room = { lights: null, mine: null as { x: number; y: number } | null }, folk = new CrispFolks(group, room), x0 = c.n.x;
    let x = x0;
    const from = c.v ? 0 : Math.max(0, c.t - 1.5);
    for (let f = Math.round(from * 60); f <= Math.round(c.t * 60); f++) {
      const n = c.n, way = n.work === 'bury' ? -1 : 1;
      if (c.v) x = x0 + (way * c.v * f) / 60;
      room.mine = c.far ? { x, y: 22 } : { x: x + 5, y: 5 };
      folk.begin(wide), folk.person('k', n, { x, y: 0, fx: c.v || n.path ? way : 0, fy: c.v || n.path ? 0 : 1, still: !!c.still }, 0, 100 + f / 60, undefined, c.freed), folk.end();
    }
    const o = group.children.find((q) => !(q as THREE.InstancedMesh).isInstancedMesh)!;
    o.rotation.y = c.yaw;
    const S = { ...s, tile: c.tile }, full = Math.round(c.tile * 20.4), w = Math.round(full * 0.462);
    cam.position.set(x, 7.5, 16), cam.rotation.set((-4 * Math.PI) / 180, 0, 0), cam.clearViewOffset(), (cam.aspect = w / full), cam.updateProjectionMatrix(), cam.updateMatrixWorld(true), cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    const p = new THREE.Vector3(x, Number(opt.up ?? 1.22), 0).project(cam);
    cam.setViewOffset(w, full, Math.round(((p.x + 1) / 2) * w - s.w / 2), Math.round(((1 - p.y) / 2) * full - s.h / 2), s.w, s.h), cam.updateProjectionMatrix();
    const { px, tris } = draw(S, group, cam);
    sum += tris;
    return { label: `${c.label} ${tris}t`, px: Buffer.from(px).toString('base64') };
  });
  console.log(what, cells.length + ' cells', Math.round(sum / cells.length) + ' triangles each');
  return { s, cells: out };
}
