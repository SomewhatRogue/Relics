// The effects' stage: the real room, the real effects, drawn in Node. usage: run.sh <scene...> [--tag=] [--only=]
import * as THREE from 'three';
import * as fs from 'fs';
import { CrispHeroes } from '../../src/client/three/crisp/crispheroes';
import { poseHero } from '../../src/client/three/heropose3d';
import { makeR1, poseR1 } from '../../src/client/three/route1figs';
import { makeGob } from '../../src/client/three/gob3d';
import { poseGob } from '../../src/client/three/gobpose3d';
import { clsOf } from '../../src/client/three/heroes3d';
import { Effects } from '../../src/client/three/effects/effects';
import { ArenaRoom } from '../../src/sim/room';
import { newEnemy } from '../../src/sim/enemies';
import { shotLv } from '../../src/shared/heights';
import { useMap } from '../../src/shared/arena';
import { THEMES } from '../../src/shared/terrain';
import { news } from '../../src/client/three/effects/news';
import { Fx } from '../../src/client/fx';
import { TICK } from '../../src/shared/tuning';
import { SCENES } from './scenes';
import { draw } from './paint';

const argv = process.argv.slice(2), opt: any = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), '1'] : [a.slice(2, i), a.slice(i + 1)]; }));
const ROWS = 980, COLS = 453;
export const lens = () => {
  const c = new THREE.PerspectiveCamera(64, COLS / ROWS, 1, 260);
  return c;
};
const slide = (() => { const rad = Math.PI / 180, a = Math.atan2(5.7, 12.8) - 2.5 * rad, at = -Math.tan(a) / Math.tan((64 * rad) / 2); return 1 - 2 * 0.625 - at; })();
function map(): any {
  return { name: 'STAGE', w: 90, h: 90, wallFace: 3, rounds: [], blocks: [], braziers: [], torches: [], hero: { x: 40, y: 60 }, exit: null, theme: (THEMES as any).field, water: [], soil: [], marks: [] };
}
const lights: any = { group: new THREE.Group(), amb: new THREE.AmbientLight(0xffffff, 2), sky: new THREE.DirectionalLight(0xffffff, 2) };

function play(name: string, S: any): any[] {
  const m = map(); S.map?.(m);
  const room: any = new ArenaRoom(4, { scrappers: false, props: false, map: m });
  useMap(m);
  const h: any = room.join('me');
  Object.assign(h, { x: 40, y: 60, fx: 0, fy: -1, hp: 9999, maxHp: 9999, stamina: 999, weapon: S.weapon ?? 'sword', xbowEmpty: false }, S.hero ?? {});
  room.enemies.length = 0;
  (S.foes ?? []).forEach((f: any, i: number) => room.enemies.push(Object.assign(newEnemy(i + 1, f.kind ?? 'scrapper', f.x, f.y), { fx: 0, fy: 1, cooldown: 99, respawns: false, alert: false, hp: 9999, maxHp: 9999 }, f)));
  S.setup?.(room, h);
  const fx: any = new Fx(), eff = new Effects(2, 0.75), crisp: any = new CrispHeroes(), figs = new Map<any, any>(), walked = new Map<any, number>();
  crisp.lights = lights;
  const cells: any[] = [], end = Math.max(...S.at), T0 = 100;
  news.strikes.length = 0, news.boards.fill(99);
  let acc = 0, most = [0, 0], prev = new Map<string, [number, number]>();
  for (let n = 0; n <= Math.round(end * 60); n++) {
    const t = n / 60, now = T0 + t;
    if (n % 2 === 0) {
      for (const o of [...room.heroes, ...room.enemies]) prev.set(o.id, [o.x, o.y]);
      if (S.pin !== false) for (const [i, f] of (S.foes ?? []).entries()) { const e = room.enemies.find((q: any) => q.id === i + 1); if (e && e.act === 'chase') (e.act = 'idle'); }
      S.drive?.(room, h, t);
      room.step();
      if (S.extra && Math.abs(t - S.extra.t) < 1 / 60) room.events.push(S.extra);
      for (const ev of room.events) { S.log && console.log(t.toFixed(2), JSON.stringify(ev)); try { fx.on(ev); } catch (err) { if (!(globalThis as any).__w) console.log('fx', String(err).slice(0, 200)), ((globalThis as any).__w = 1); } }
    }
    const alpha = n % 2 ? 0.5 : 0, lerp = (_k: string, x: number, y: number): [number, number] => [x, y];
    const at = S.look?.(room, h, t) ?? [h.x, h.y, 0];
    const cam = lens();
    const side = S.side;
    if (side) (cam.position.set(at[0] - 16 * Math.sin(side), 5.7, at[1] + 16 * Math.cos(side)), cam.rotation.set(-0.3, -side, 0, 'YXZ'));
    else cam.position.set(S.camx ?? 40, 5.7, (S.camy ?? 60) + 12.8), cam.rotation.set((-2.5 * Math.PI) / 180, 0, 0, 'YXZ');
    cam.updateProjectionMatrix();
    if (!side) cam.projectionMatrix.elements[9] -= slide;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    cam.updateMatrixWorld(true), cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    crisp.begin(), crisp.gobs.begin(), crisp.gobs.look(cam);
    eff.begin(room, now, cam, ROWS, lights, { x: h.x, z: h.y });
    for (const o of room.heroes) {
      let f = figs.get('h' + o.id);
      if (!f) figs.set('h' + o.id, (f = { real: makeR1(o.weapon, clsOf(o.weapon), 0, undefined) })), (f.sub = ({ daggers: 'shortbow', poisoner: 'shortbow', rapier: 'shortbow', mace: 'sword', censer: 'sword', flail: 'sword' } as any)[o.weapon]), f.sub && (f.body = makeR1(f.sub, clsOf(f.sub), 0, undefined));
      const w = walked.get('h' + o.id) ?? 0;
      poseHero(f.real, o, now, w), poseR1(f.real, o, now, w), f.real.root.position.set(o.x, f.real.root.position.y, o.y);
      if (f.sub) { const q = Object.assign(Object.create(o), { weapon: f.sub }); poseHero(f.body, q, now, w), poseR1(f.body, q, now, w), f.body.root.position.set(o.x, f.body.root.position.y, o.y); crisp.hero(q, f.body, o.x, 0, o.y, now, true); }
      else crisp.hero(o, f.real, o.x, 0, o.y, now, true);
      f.real.root.updateMatrixWorld(true);
      (eff as any).hand(o, f.real.bladeTip);
    }
    for (const e of room.enemies) {
      const plain = Object.assign(Object.create(e), { variant: undefined, bow: false });
      let f = figs.get('e' + e.id);
      if (!f) figs.set('e' + e.id, (f = makeGob(plain)));
      if (e.act === 'dead') continue;
      if (!poseGob(f, e, room.time, now, 0)) continue;
      f.root.position.x = e.x, f.root.position.z = e.y;
      if (crisp.gobs.takes(plain, e.x, 0, e.y)) crisp.gobs.foe(plain, f, 0, room.time, now, 0, false);
    }
    crisp.gobs.end(), crisp.end();
    for (const b of room.bolts) eff.bolt(b, shotLv(room.map, b) * 0.75);
    if ((eff as any).javelin) for (const j of room.javelins) (eff as any).javelin(j, 0);
    eff.streams(lerp), eff.finish();
    most = [Math.max(most[0], eff.solid.n), Math.max(most[1], eff.ground.n)];
    S.at.forEach((c: number, i: number) => {
      if (Math.abs(c - t) > 1 / 121) return;
      const [w, hh] = S.size ?? [120, 100], v = new THREE.Vector3(at[0], at[2] ?? 0, at[1]).project(cam), full = cam.clone() as THREE.PerspectiveCamera;
      const cx = Math.round((v.x * 0.5 + 0.5) * COLS), cy = Math.round((0.5 - v.y * 0.5) * ROWS), x0 = S.full ? 0 : cx - (w >> 1), y0 = S.full ? 150 : cy - (hh >> 1);
      // (a crop as a matrix on the projection)
      const crop = new THREE.Matrix4().set(COLS / w, 0, 0, (COLS - 2 * x0 - w) / w, 0, ROWS / hh, 0, -(ROWS - 2 * y0 - hh) / hh, 0, 0, 1, 0, 0, 0, 0, 1);
      full.projectionMatrix.copy(crop.multiply(cam.projectionMatrix));
      full.matrixWorldInverse.copy(cam.matrixWorldInverse);
      const px = draw({ w, h: hh, walls: m.blocks, rounds: m.rounds, water: m.water, teles: room.enemies.filter((e: any) => e.attack && e.act === 'attack').map((e: any) => e.attack), boards: room.enemies.filter((e: any) => e.variant === 'shield' && e.act !== 'dead') }, crisp.group, full, eff);
      cells[i] = { label: `${c.toFixed(2)} ${eff.solid.n}+${eff.ground.n}`, px: Buffer.from(px).toString('base64') };
    });
  }
  console.log(name, 'most', most.join('+'));
  (cells as any).size = S.size ?? [120, 100], (cells as any).zoom = S.zoom ?? 3;
  return cells;
}
for (const name of argv.filter((a) => !a.startsWith('--'))) for (const [n, S] of Object.entries(SCENES).filter(([n]) => n === name || (name.endsWith('*') && n.startsWith(name.slice(0, -1))))) {
  const cells = play(n, S), [w, h] = (cells as any).size, json = `shots/fxsoft/cells-${process.pid}.json`, out = `shots/fxsoft/${n}${opt.tag ? '-' + opt.tag : ''}.png`;
  fs.mkdirSync('shots/fxsoft', { recursive: true });
  fs.writeFileSync(json, JSON.stringify({ w, h, zoom: Number(opt.zoom ?? (cells as any).zoom), cols: (S as any).cols ?? 6, cells: cells.map((c, i) => c ?? { label: 'none' }) }));
  require('child_process').execFileSync('python3', ['scripts/herosoft/compose.py', json, out], { stdio: 'inherit' });
  fs.unlinkSync(json);
  console.log(out);
}
