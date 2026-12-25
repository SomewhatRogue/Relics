import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import type { Npc } from '../src/shared/arena';
import { npcAt } from '../src/shared/arena';
import { CrispFolk } from '../src/client/three/crisp/crispfolkbody';
import { CrispFolks, whoIs } from '../src/client/three/crisp/crispfolk';
import { GAITS } from '../src/client/three/crisp/folkacts';
import { passerBy } from '../src/client/three/crisp/folkcrowd';
import { faced } from '../src/client/three/crisp/folkfacing';
import { INDOORS } from '../src/client/three/crisp/folkindoors';
import { FA, UA } from '../src/client/three/crisp/folkkit';
import { folkPose, type Moment } from '../src/client/three/crisp/folkmoves';
import { folkShape } from '../src/client/three/crisp/folkshape';
import { mountOf } from '../src/client/three/crisp/folktools';
import { OUTDOORS } from '../src/client/three/crisp/folkwho';
import { Walker } from '../src/client/three/crisp/gait';
import { newPose } from '../src/client/three/crisp/pose';
import { newWorld, type WorldState } from '../src/shared/story';
import { LAYOUT, townMap } from '../src/shared/town';

vi.mock('../src/client/three/camera3d', () => ({ PITCH: 0.64 }));
vi.mock('../src/client/three/crisp/crispon', () => ({ CRISP: true, CRISP_LAYER: 5, UNDRAWN_LAYER: 6, GRID: { ppu: 20, ox: 0, oy: 0 } }));

// The townsfolk drawn crisp (docs/design/crisp-figures.md, slice 16): everyone has a body, it is light, and it does what the map says.
const EVERYONE = { ...OUTDOORS, ...INDOORS };
const crowd = ['villager', 'survivor', 'farmer', 'labourer', 'child', 'elder', 'guard', 'soldier', 'priest', 'ranger', 'mage'].flatMap((l) => [1, 2, 3, 4, 5, 6].map((i) => passerBy(l, i * 977)));
const moment = (n: Npc, o: Partial<Moment> = {}): Moment => ({ n, who: whoIs(n).who, now: 3, seed: 11, x: n.x, walking: false, fx: 1, walk: new Walker(), to: 0, mind: 0, tools: new Set(), ...o });
/** The town remade, as it is on the first day; and with every work done (the watch out, the traders in, the grate open). */
const DONE: Partial<WorldState> = { rescued: 16, dens: 99, flags: { 'north-fields': 'refugees' }, works: Object.fromEntries(['wash', 'dig', 'lanes', 'lanterns', 'shutters', 'plant', 'arbour', 'stakes', 'timber', 'stonewall', 'watch', 'oldquarter'].map((k) => [k, 99999])) };
const town = (o: Partial<WorldState> = {}) => { LAYOUT.vale = true; try { return townMap({ ...newWorld(), ...o }); } finally { LAYOUT.vale = false; } };
const ALL = () => [...town().npcs!, ...town(DONE).npcs!];

describe('crisp townsfolk', () => {
  it('knows everyone out of doors by name', () => {
    const all = ALL();
    for (const n of all) if (n.name !== 'A CHILD') expect(EVERYONE[n.name], n.name).toBeTruthy();
    for (const name of ['COBB', 'DESSA THE TRADER', 'ORLA OF THE WATCH', 'WATCHMAN PIKE', 'GOODMAN TULL']) expect(all.some((n) => n.name === name), name).toBe(true);
  });

  it('dresses a nobody by their number, the same for everyone who looks', () => {
    const a = whoIs({ name: '', look: 'villager', x: 12.5, y: 40 }), b = whoIs({ name: '', look: 'villager', x: 12.5, y: 40 }), c = whoIs({ name: '', look: 'villager', x: 14, y: 40 });
    expect(b).toEqual(a);
    expect(c.key).not.toBe(a.key);
    expect(whoIs({ name: '', look: 'survivor', x: 3, y: 3 }, 7).key).toBe(whoIs({ name: '', look: 'survivor', x: 30, y: 9 }, 7).key);
    expect(new Set(crowd.map((p) => JSON.stringify(p))).size).toBe(crowd.length);
  });

  it('is one mesh a person, light near and lighter far, its cloth shared out whole', () => {
    for (const [name, d] of [...Object.entries(EVERYONE), ...crowd.map((p, i) => ['nobody ' + i, p] as const)]) {
      const near = folkShape(d, false), far = folkShape(d, true), W = near.geo.getAttribute('skinWeight'), I = near.geo.getAttribute('skinIndex');
      expect(near.bones).toEqual(far.bones);
      expect(near.geo.index!.count / 3, name).toBeLessThan(4600);
      expect(far.geo.index!.count / 3, name + ' far').toBeLessThan(1700);
      for (let i = 0; i < W.count; i += 7) {
        expect(W.getX(i) + W.getY(i) + W.getZ(i) + W.getW(i), name).toBeCloseTo(1, 4);
        // (Nothing is left on the bone the skirt was only sculpted on.)
        expect(near.bones[I.getX(i)], name).not.toBe('sk');
      }
    }
  });

  it('has in hand only what it was made with, standing, walking and at work, and reaches what it holds', () => {
    const p = newPose(), jobs: Npc[] = ALL().map((n) => ({ ...n }));
    for (const [name, who] of Object.entries(EVERYONE)) jobs.push({ name, x: 0, y: 0, talk: '', look: 'villager' }), expect(GAITS[who.gait ?? 'stroll']).toBeTruthy();
    for (const n of jobs) for (const walking of n.path ? [false, true] : [false]) for (let t = 0; t < 14; t += 0.7) {
      const at = npcAt(n, t * 6), m = moment(n, { now: t, walking, x: at.x, fx: at.fx }), body = p;
      folkPose(body, m);
      for (const tool of m.tools) expect(m.who.tools ?? [], `${n.name} ${n.work ?? ''}`).toContain(tool);
      for (const key of Object.keys(p) as (keyof typeof p)[]) for (const v of p[key]) expect(Number.isFinite(v), `${n.name} ${key}`).toBe(true);
      for (const tool of m.tools) if (mountOf(tool) === 'R') expect(Math.hypot(...p.wR), `${n.name} ${tool}`).toBeGreaterThan(0.1);
    }
  });

  it('keeps every foot out of the ground and every arm on its shoulder', () => {
    const p = newPose(), v = new THREE.Vector3();
    for (const n of ALL()) {
      const w = whoIs(n), b = new CrispFolk(w.key, w.who);
      for (let t = 0; t < 9; t += 0.45) {
        const at = npcAt(n, t * 5), m = moment(n, { now: t, x: at.x, tools: b.gear.out });
        folkPose(p, m), b.pose(p);
        for (const s of ['R', 'L']) {
          expect(b.g['ft' + s].position.y, `${n.name} foot`).toBeGreaterThan(0.06);
          expect(v.copy(b.g['fa' + s].position).distanceTo(b.g['ua' + s].position), `${n.name} arm`).toBeLessThan(UA + 0.01);
          for (const x of b.g['fa' + s].matrix.elements) expect(Number.isFinite(x), n.name).toBe(true);
        }
      }
      expect(FA).toBeGreaterThan(0);
      b.dispose();
    }
  });

  it('faces the smith to his anvil and the woodcutter to his block, wherever this town stood them', () => {
    const map = town();
    for (const [name, kind] of [['A SMITH', 'anvil'], ['A WOODCUTTER', 'chopblock']] as const) {
      const n = map.npcs!.find((q) => q.name === name)!, [x, y] = n.path![0], f = faced(map, n, { x, y, fx: 1, fy: 0, still: true }), it = map.rounds.filter((r) => r.kind === kind).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
      expect(Math.sign(f.fx), name).toBe(Math.sign(it.x - x));
    }
  });

  it('turns whoever stands about to a hero who comes up, and steps the far ones less often', () => {
    const group = new THREE.Group(), room = { lights: null, mine: { x: 10, y: 8 } as { x: number; y: number } | null }, folk = new CrispFolks(group, room), cam = new THREE.PerspectiveCamera(80, 1, 0.1, 500);
    cam.position.set(10, 4, 40), cam.updateMatrixWorld(true), cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    const n: Npc = { name: 'HESTER THE TAILOR', x: 8, y: 8, talk: 'tailor', look: 'tailor' }, far: Npc = { name: 'OLD WENNA', x: 10, y: -30, talk: 'chat', look: 'elder' };
    const steps = { near: 0, far: 0 };
    for (let f = -9; f < 120; f++) {
      folk.begin(cam);
      folk.person('n', n, { x: 8, y: 8, fx: 0, fy: 1, still: true }, 0, f / 60), folk.person('f', far, { x: 10, y: -30, fx: 0, fy: 1, still: true }, 0, f / 60);
      folk.end();
      const bodies = group.children.filter((o) => o.type === 'Group');
      if (!f) for (const [k, o] of [['near', bodies[0]], ['far', bodies[1]]] as const) { const was = o.rotation._onChangeCallback; o.rotation._onChange(() => (steps[k]++, was())); }
    }
    const [near, off] = group.children.filter((o) => o.type === 'Group');
    // (He is due east of her.)
    expect(near.rotation.y).toBeCloseTo(Math.PI / 2, 1);
    expect(Math.abs(off.rotation.y)).toBeLessThan(0.05);
    expect(steps.far).toBeLessThan(steps.near / 2.5);
    expect(folk.patches.count).toBe(2);
    folk.begin(cam), folk.end();
    expect(folk.any).toBe(false);
  });
});
