// What scripts/gob-soft.sh draws: crisp goblins put through the game's own path (today's figure made and posed, crispgobs.ts after it),
// each played on the room's clock up to a moment. `poses`: a sort's stand, run and blow. `deaths`: a kind of death, frame by frame.
// `far`: a row of them on the checker's empty frame at 5 to 20 tiles, through the upright phone's own lens, with the numbers.
import * as fs from 'fs';
import * as THREE from 'three';
import type { Enemy, EnemyAttack } from '../../src/sim/types';
import { ARCHER, BUTCHER, SCRAPPER, VARIANTS } from '../../src/shared/tuning';
import { noteDeath } from '../../src/client/deathways';
import { noteHit } from '../../src/client/hitways';
import { CrispGobs } from '../../src/client/three/crisp/crispgobs';
import { GRID } from '../../src/client/three/crisp/crispon';
import { makeGob } from '../../src/client/three/gob3d';
import { poseGob } from '../../src/client/three/gobpose3d';
import { LOWU } from '../../src/client/three/lowcam3d';
import { Lights } from '../../src/client/three/lights3d';
import { paint } from './paint';

const argv = process.argv.slice(2), mode = argv.find((a) => !a.startsWith('--')) ?? 'poses', opt = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), '1'] : [a.slice(2, i), a.slice(i + 1)]; })) as Record<string, string>;
const D = Math.PI / 180, sorts = (opt.sorts ?? 'knife').split(','), nums = (s: string | undefined, d: number[]) => (s ? s.split(',').map(Number) : d);
const HOURS: Record<string, object> = { dusk: { time: 'dusk', ambient: [0.429, 0.354, 0.319], torch: 0.8, sun: 1, moon: 0 }, day: { time: 'day', ambient: [0.462, 0.558, 0.622], torch: 0.35, sun: 0, moon: 0, day: true }, night: { time: 'night', ambient: [0.093, 0.111, 0.18], torch: 1, moon: 0.35 } };
const sky = new Lights(1, 0);
sky.setSky(HOURS[opt.hour ?? 'dusk'] as never, 0, 0);

const spec = (s: object, kind: string) => ({ kind, arc: 60, range: 0, t: 0, dx: 0, dy: 1, cx: 0, cy: 0, ox: 0, oy: 0, radius: 0, done: false, dmg: 1, knock: 1, unblockable: false, aimed: '', ...s }) as unknown as EnemyAttack;
const BLOW: Record<string, () => EnemyAttack> = { butcher: () => spec(BUTCHER.cleave, 'cleave'), netter: () => spec({ windup: 0.8, active: 0.1, recover: 0.8 }, 'net'), oiler: () => spec({ windup: 0.8, active: 0.1, recover: 0.8 }, 'lob'), torch: () => spec({ windup: 0.9, active: 0.1, recover: 0.8 }, 'torch'), hexer: () => spec({ windup: 1.25, active: 0.12, recover: 0.7 }, 'hex'), stoker: () => spec(VARIANTS.stoker.sweep, 'cleave'), ironhide: () => spec({ windup: 0.95, active: 0.1, recover: 0.85 }, 'cleave'), runner: () => spec(VARIANTS.lunger.stab, 'stab'), bow: () => spec(ARCHER.shot, 'shot'), heavy: () => spec(VARIANTS.heavy.swing, 'cleave'), lunger: () => spec(VARIANTS.lunger.stab, 'stab') };
/** `bow+plated`, `shield@rank` (a role), `heavy:SKARN` (a name). */
export function goblin(look: string, id: number): Enemy {
  const [a, name] = look.split(':'), [b, role] = a.split('@'), [s, ...elite] = b.split('+'), sort = s === 'knife' ? '' : s, bow = sort === 'bow', parts: Record<string, [string | undefined, string]> = { runner: ['lunger', 'runner'], blower: [undefined, 'blower'], rank: ['shield', 'rank'] };
  const part = parts[sort];
  return { elite, role: part?.[1] ?? role, name, id, kind: sort === 'butcher' ? 'butcher' : 'scrapper', variant: sort === 'butcher' ? undefined : part ? part[0] : bow || !sort ? undefined : sort, bow, x: 0, y: 0, kvx: 0, kvy: 0, fx: 0, fy: 1, hp: 30, maxHp: 30, radius: 0.34, weight: 1, act: 'chase', actT: 0, actDur: 0, attack: null, cooldown: 9, hitstop: 0, hitAt: -9, moving: false, home: { x: 0, y: 0 }, corpse: '', burnUntil: 0, burnNext: 0, chillUntil: 0, frozenUntil: 0, snareUntil: 0, lastBy: '', death: '', respawns: false, z: 0, alert: true } as unknown as Enemy;
}
interface One { e: Enemy; f: ReturnType<typeof makeGob>; x: number; y: number }
const T0 = 100;
class Stage {
  readonly group = new THREE.Group();
  readonly gobs = new CrispGobs(this.group, { lights: sky as never, shadows: true });
  walked = 0;
  frame(all: One[], t: number, cam: THREE.Camera): void {
    this.gobs.begin(t, () => 0), this.gobs.look(cam);
    for (const { e, f, x, y } of all) {
      if (e.act === 'dead') { this.gobs.dead(e, x, 0, y, t, t); continue; }
      poseGob(f as never, e, t, t, this.walked);
      f.root.position.x = x, f.root.position.z = y;
      if (this.gobs.takes(e, x, 0, y)) this.gobs.foe(e, f as never, 0, t, t, this.walked, false);
    }
    this.gobs.end();
  }
}
const cells: object[] = [], b64 = (u: Uint8Array) => Buffer.from(u).toString('base64'), ppt = Number(opt.ppt ?? 56), W = Math.round(ppt * Number(opt.wide ?? 3.4)), H = Math.round(ppt * Number(opt.high ?? 2.4)), out = 'shots/gobs';
Object.assign(GRID, { ppu: 400 });
const near = (yaw: number, z = 0) => {
  // (The low view's own height over them, 5 tiles past the hero, the lens narrowed to give the pixels a tile asked for.)
  const far = 17.8, cam = new THREE.PerspectiveCamera((2 * Math.atan(H / 2 / ppt / far)) / D, W / H, 1, 260), a = yaw * D;
  cam.position.set(Math.sin(a) * far, 0.62 + 5.2, z + Math.cos(a) * far), cam.lookAt(0, 0.62, z), cam.updateMatrixWorld(true), cam.updateProjectionMatrix();
  return cam;
};
const keep = (label: string, cam: THREE.PerspectiveCamera, g: THREE.Object3D) => { const p = paint(g, cam, W, H); cells.push({ label, w: W, h: H, rgb: b64(p.rgb), thru: b64(p.thru) }); return p.tris; };
let cols = 8;
if (mode === 'deaths') {
  // Struck standing, the blow from in front of it (the near side of the picture is where you are), behind, or its left.
  const looks = (opt.looks ?? 'halve,behead,opened,through,burn,burst,crush,carried,ice,fall').split(','), times = nums(opt.times, [0, 0.06, 0.14, 0.24, 0.34, 0.48, 0.8, 1.6]), ways = (opt.way ?? 'front').split(',');
  const HOW: Record<string, [string, string]> = { halve: ['halve', 'sword'], behead: ['behead', 'sword'], opened: ['opened', 'sword'], through: ['fall', 'spear'], burn: ['burn', 'fire'], burst: ['burst', 'keg'], crush: ['burst', 'mace'], carried: ['fall', 'arrow'], ice: ['shatter', 'frost'], fall: ['fall', 'sword'], drop: ['fall', 'poison'] };
  cols = times.length;
  let id = Number(opt.id ?? 5);
  for (const sort of sorts) for (const look of looks) for (const way of ways) {
    const st = new Stage(), e = goblin(sort, id), one = { e, f: makeGob(e), x: 0, y: 0 }, cam = near(Number(opt.yaws ?? 0), -0.35), dt = 1 / 60, [how, src] = HOW[look];
    // (It faces you; you, at the near side, are who struck it: a blow on its front goes away from you.)
    const [dx, dy] = way === 'rear' ? [0, 1] : way === 'left' ? [1, 0.1] : [0, -1];
    if (way === 'rear') e.fy = 1;
    id += Number(opt.step ?? 1);
    for (let t = -0.8; t < 0; t += dt) st.frame([one], T0 + t, cam);
    if (look !== 'drop') noteDeath(0, 0, dx, dy, src);
    Object.assign(e, { act: 'dead', actT: 0, actDur: 5, hp: 0, death: how, hitAt: T0 }), noteHit(0, 0, dx, dy, true, false, src);
    let k = 0;
    for (let n = 0; k < times.length; n++) { e.actT = n * dt; st.frame([one], T0 + n * dt, cam); while (k < times.length && n * dt >= times[k] - 1e-6) keep(`${sort} ${look} ${way} ${times[k]}`, cam, st.group), k++; }
  }
} else if (mode === 'poses') {
  const yaws = nums(opt.yaws, [0, 90, 180]);
  for (const sort of sorts) {
    const [a0] = sort.split(/[+@:]/), a = (BLOW[a0] ?? (() => spec(SCRAPPER.stab, 'stab')))(), at: [string, number][] = [['stand', 0.3], ['stand', 2.4], ['run', 1.05], ['run', 1.2], ['blow', a.windup * 0.6], ['blow', a.windup + a.active * 0.6], ['blow', a.windup + a.active + a.recover * 0.4], ['hurt', 0.5], ...(a0 === 'blower' ? [['call', 0.6]] : a0 === 'drummer' ? [['drum', 0.7], ['drum', 1.15]] : []) as [string, number][]];
    cols = at.length;
    for (const yaw of yaws) for (const [what, t1] of at.filter(([w]) => !opt.only || opt.only.split(',').includes(w))) {
      const st = new Stage(), e = goblin(sort, 4), one = { e, f: makeGob(e), x: 0, y: 0 }, cam = near(yaw);
      for (let t = -0.8; t <= t1 + 1e-6; t += 1 / 30) {
        e.moving = what === 'run', e.act = what === 'hurt' ? 'stunned' : 'chase', e.attack = null;
        (e as { call?: object }).call = what === 'call' && t > 0 ? {} : undefined, (e as { drumming?: boolean }).drumming = what === 'drum';
        if (what === 'run') (one.y = e.y = SCRAPPER.speed * t), (st.walked += SCRAPPER.speed / 30), cam.position.setZ(Math.cos(yaw * D) * 17.8 + e.y), cam.updateMatrixWorld(true);
        if (what === 'blow' && t >= 0) (e.act = 'attack'), (e.attack = a), (a.t = t);
        st.frame([one], T0 + t, cam);
      }
      const n = keep(`${sort} ${yaw} ${what} ${t1.toFixed(2)}`, cam, st.group);
      if (what === 'stand' && t1 < 1 && yaw === yaws[0]) console.log(sort, n, 'triangles');
    }
  }
} else {
  // The upright phone's lens (lowview.ts TALL) and size: a crisp pixel is a CSS one.
  const back = opt.back ?? '/home/claude/crew/check2/figures', hour = opt.hour ?? 'dusk';
  cols = nums(opt.tiles, [5, 10, 15, 20]).length;
  for (const d of nums(opt.tiles, [5, 10, 15, 20])) {
    const cam = new THREE.PerspectiveCamera(64, 390 / 844, 1, 260), w = Math.min(1.7, (5.4 + d * 0.42) / 6), st = new Stage(), n = sorts.length;
    LOWU.uLow.value.x = opt.flat ? 0 : 1;
    cam.updateProjectionMatrix();
    const slope = Math.atan2(5.7, 12.8) - 2.5 * D;
    cam.projectionMatrix.elements[9] -= 1 - 2 * 0.625 + Math.tan(slope) / Math.tan(32 * D), cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    cam.position.set(0, 5.7, 12.8), cam.rotation.set(-2.5 * D, 0, 0), cam.updateMatrixWorld(true);
    const all = sorts.map((s, i): One => { const e = goblin(s, 4 + i); return { e, f: makeGob(e), x: (i - (n - 1) / 2) * w, y: -d }; });
    for (const o of all) (o.e.x = o.x), (o.e.y = o.y);
    for (let t = -0.8; t <= 0; t += 1 / 30) st.frame(all, T0 + t, cam);
    const p = paint(st.group, cam, 390, 844, 0, true), px = (x: number, y: number) => { const v = new THREE.Vector3(x, y, -d).project(cam); return [(v.x * 0.5 + 0.5) * 390, (0.5 - v.y * 0.5) * 844]; };
    cells.push({ label: `${hour} ${d} tiles`, w: 390, h: 844, rgb: b64(p.rgb), thru: b64(p.thru), back: `${back}/far-${hour}-sorts-${[5, 10, 15, 20].includes(d) ? d : 15}-0.png`, spots: all.map((o, i) => [sorts[i], px(o.x - w * 0.62, 0)[0], px(o.x + w * 0.62, 0)[0], px(o.x, 2.9)[1], px(o.x, -0.05)[1]]) });
  }
}
fs.mkdirSync(out, { recursive: true });
const tmp = require('os').tmpdir() + `/gobs-${process.pid}.json`, file = `${out}/${opt.name ?? mode + '-' + sorts.join('-').replace(/[^a-z0-9-]+/gi, '_')}.png`;
fs.writeFileSync(tmp, JSON.stringify({ zoom: Number(opt.zoom ?? (mode === 'far' ? 2 : 3)), cols: Number(opt.cols ?? cols), cells, ...(mode === 'far' ? { crop: [0, 250, 390, 330] } : {}) }));
require('child_process').execFileSync('python3', [process.env.SOFT_DIR + '/compose.py', tmp, file], { stdio: 'inherit' });
fs.unlinkSync(tmp);
