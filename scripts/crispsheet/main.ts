/**
 * The page behind scripts/crisp-sheet.cjs: crisp goblins put through the real path (today's figure made and posed, then
 * three/crisp/crispgobs.ts), each cell a goblin played on its own clock up to one moment, seen from the low view's height,
 * drawn at the game's own pixels with its own last pass, then blown up. The same cell always draws the same picture.
 */
import * as THREE from 'three';
import type { Enemy, EnemyAttack } from '../../src/sim/types';
import { ARCHER, SCRAPPER, VARIANTS } from '../../src/shared/tuning';
import { WHIRL } from '../../src/shared/foepatterns';
import { LEAP } from '../../src/shared/threat';
import { noteHit } from '../../src/client/hitways';
import { CrispGobs } from '../../src/client/three/crisp/crispgobs';
import { CRISP_LAYER, GRID } from '../../src/client/three/crisp/crispon';
import { layMaterial } from '../../src/client/three/crisp/laypass';
import { makeGob } from '../../src/client/three/gob3d';
import { poseGob } from '../../src/client/three/gobpose3d';
import { LOWU, LOW_FAR, LOW_NEAR } from '../../src/client/three/lowcam3d';
import { makeRT, postMaterial } from '../../src/client/three/post';

/** One picture: whose, turned how (degrees, 0 facing you), doing what (`what`, see `play`), when; `ahead` how far off (tiles), `down` the camera's look. */
export interface Cell { sort: string; yaw: number; what: string; at: number; label?: string }
export interface Sheet { cells: Cell[]; cols: number; /** Crisp pixels a tile, and how many times blown up. */ ppt: number; zoom: number; w: number; h: number; down?: number }

const D = Math.PI / 180, STEP = 1 / 30;
const spec = (s: { windup: number; active: number; recover: number; arc?: number; range?: number }, kind: EnemyAttack['kind'], more = {}) => ({ kind, ...s, arc: s.arc ?? 0, range: s.range ?? 0, t: 0, dx: 0, dy: 1, cx: 0, cy: 0, ox: 0, oy: 0, radius: 0, done: false, dmg: 1, knock: 1, unblockable: false, aimed: '', ...more }) as unknown as EnemyAttack;
/** The blow each sort is known by, on the room's own numbers. */
const blow = (sort: string): EnemyAttack =>
  sort === 'bow' ? spec(ARCHER.shot, 'shot') : sort === 'heavy' ? spec(VARIANTS.heavy.swing, 'cleave') : sort === 'lunger' ? spec(VARIANTS.lunger.stab, 'stab') : sort === 'looter' ? spec(VARIANTS.looter.stab, 'stab') : spec(SCRAPPER.stab, 'stab');
const OTHER: Record<string, (sort: string) => EnemyAttack> = { leap: () => spec(LEAP.spec, 'pounce'), whirl: () => spec(WHIRL.first, 'slam', { spin: true }) };

function goblin(look: string, id: number): Enemy {
  // (A leader: `bow+plated`.)
  const [name, ...elite] = look.split('+'), sort = name === 'knife' ? '' : name;
  return { elite, id, kind: 'scrapper', variant: sort === 'bow' || sort === '' ? undefined : sort, bow: sort === 'bow', x: 0, y: 0, kvx: 0, kvy: 0, fx: 0, fy: 1, hp: 30, maxHp: 30, radius: 0.34, weight: 1, act: 'chase', actT: 0, actDur: 0, attack: null, cooldown: 9, hitstop: 0, hitAt: -9, moving: false, home: { x: 0, y: 0 }, corpse: '', burnUntil: 0, burnNext: 0, chillUntil: 0, frozenUntil: 0, snareUntil: 0, lastBy: '', death: '', respawns: false, z: 0, alert: true } as unknown as Enemy;
}
/** What the room would say of it `t` seconds into `what`: stand, walk:<pace>, blow, leap, whirl, hurt, flinch, tap:<way it is hit, degrees>, heavy:<way>, thrown, down. */
function play(e: Enemy, what: string, t: number): void {
  const [k, v] = what.split(':');
  e.moving = false, e.act = 'chase', e.attack = null;
  if (k === 'walk' || k === 'back') (e.moving = true), (e.y = Number(v || SCRAPPER.speed) * t * (k === 'back' ? -1 : 1));
  if (k === 'blow' || OTHER[k]) {
    const a = k === 'blow' ? blow(v || (e.bow ? 'bow' : e.variant ?? '')) : OTHER[k](e.variant ?? '');
    if (t >= 0 && t < a.windup + a.active + a.recover) (e.act = 'attack'), (e.attack = a), (a.t = t);
  }
  if (k === 'hurt') (e.act = 'stunned'), (e.actT = t), (e.actDur = 9);
  if (k === 'flinch') e.act = 'flinch';
  if ((k === 'tap' || k === 'heavy') && t >= 0 && e.hitAt < 0) {
    const a = Number(v || 180) * D;
    (e.hitAt = 100), (e.kvx = 0), noteHit(0, 0, Math.sin(a), Math.cos(a), k === 'heavy', false);
  }
  if (k === 'thrown') (e.act = 'stunned'), (e.actDur = 2), (e.actT = Math.max(0, t)), (e.kvy = t < 0.3 ? -9 : 0), (e.y = -9 * Math.min(0.3, Math.max(0, t)));
}

export function draw(s: Sheet): string {
  const W = s.w, H = s.h, gl = new THREE.WebGLRenderer({ preserveDrawingBuffer: true, antialias: false });
  gl.setSize(W, H, false), (gl.autoClear = true);
  gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const rows = Math.ceil(s.cells.length / s.cols), out = document.createElement('canvas'), g = out.getContext('2d')!, cw = W * s.zoom, ch = H * s.zoom + 14;
  (out.width = cw * s.cols), (out.height = ch * rows), (g.imageSmoothingEnabled = false);
  (g.fillStyle = '#111'), g.fillRect(0, 0, out.width, out.height);
  const figs = makeRT(W, H, true), solid = (r: number, gg: number, b: number, a = 255) => { const t = new THREE.DataTexture(new Uint8Array([r, gg, b, a]), 1, 1); t.needsUpdate = true; return t; };
  // (The low view from 16 tiles behind, looking down a little: the lens narrowed to give the pixels a tile asked for.)
  const far = 24, down = (s.down ?? 14) * D, cam = new THREE.PerspectiveCamera((2 * Math.atan(H / 2 / s.ppt / far)) / D, W / H, LOW_NEAR, LOW_FAR);
  cam.layers.set(CRISP_LAYER);
  const lay = layMaterial(postMaterial(LOW_NEAR, LOW_FAR).uniforms), stage = new THREE.Scene(), u = lay.uniforms;
  stage.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lay));
  LOWU.uLow.value.set(1, 0, 900, 999);
  (u.uGamma.value = 1), (u.uVig.value = 0), (u.uHN.value = 0), (u.uAny.value = 1), u.uRes.value.set(W, H), (u.uK.value = 1), (u.tWorld.value = solid(74, 80, 52)), (u.tNear.value = solid(255, 255, 255)), (u.tCol.value = figs.texture), (u.tDep.value = figs.depthTexture);
  Object.assign(GRID, { ppu: 900, ox: 0, oy: 0 });
  s.cells.forEach((c, i) => {
    const scene = new THREE.Scene(), group = new THREE.Group(), gobs = new CrispGobs(group, { lights: null, shadows: false }), id = 4 + (i % 1), e = goblin(c.sort, id), f = makeGob(e);
    scene.add(group), scene.add(new THREE.AmbientLight(0xffffff, 1));
    let walked = 0, was = 0;
    // (Told a while before the moment, so its cloth hangs and its last pose has settled.)
    for (let t = Math.min(0, c.at) - 0.8; t < c.at + 1e-6; t = t + STEP > c.at && t < c.at - 1e-6 ? c.at : t + STEP) {
      const clock = 100 + t;
      play(e, t < 0 && !c.what.startsWith('walk') && !c.what.startsWith('back') && !c.what.startsWith('hurt') ? 'stand' : c.what, t);
      walked += Math.abs(e.y - was), (was = e.y);
      const a = c.yaw * D;
      const [x, y] = [Math.sin(a) * e.y, Math.cos(a) * e.y];
      const ee = { ...e, x, y, fx: Math.sin(a), fy: Math.cos(a), kvx: Math.sin(a) * e.kvy, kvy: Math.cos(a) * e.kvy } as Enemy;
      if (e.hitAt > 0) (ee.x = ee.y = 0);
      poseGob(f, ee, clock, clock, walked);
      f.root.position.x = x, f.root.position.z = y;
      cam.position.set(x, 0.8 + Math.sin(down) * far, y + Math.cos(down) * far), cam.lookAt(x, 0.8, y), cam.updateMatrixWorld(), cam.updateProjectionMatrix();
      gobs.begin(), gobs.look(cam);
      if (gobs.takes(ee, x, 0, y)) gobs.foe(ee, f, 0, clock, clock, walked, false);
      gobs.end();
    }
    gl.setClearColor(0, 0), gl.setRenderTarget(figs), gl.clear(), gl.render(scene, cam);
    gl.setRenderTarget(null), gl.render(stage, new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1));
    const cx = (i % s.cols) * cw, cy = Math.floor(i / s.cols) * ch;
    g.drawImage(gl.domElement, 0, 0, W, H, cx, cy + 14, cw, H * s.zoom);
    (g.fillStyle = '#ddd'), (g.font = '11px monospace'), g.fillText(c.label ?? `${c.what} ${c.at}`, cx + 3, cy + 11);
    group.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) (m.material as THREE.Material).dispose(); });
  });
  gl.dispose();
  return out.toDataURL('image/png');
}
(window as unknown as { __sheet: typeof draw }).__sheet = draw;
