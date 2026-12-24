/**
 * The page behind scripts/hero-sheet.cjs: one crisp hero on a bare stage, through the low view's phone lens at the game's own
 * pixels, played through a made-up moment (a draw, a run, a fall) on the room's own clock. The hero is posed by the game's
 * code from end to end (poseHero, poseR1, CrispHeroes), so what a sheet shows is what the game draws. Only for looking.
 */
import * as THREE from 'three';
import { CrispHeroes } from '../src/client/three/crisp/crispheroes';
import { CRISP_LAYER } from '../src/client/three/crisp/crispon';
import { noteKneels } from '../src/client/kneel';
import { poseHero } from '../src/client/three/heropose3d';
import type { KnightFig } from '../src/client/three/knight3d';
import { QUAD_VS } from '../src/client/three/post';
import { makeR1, poseR1 } from '../src/client/three/route1figs';
import type { HeroFig } from '../src/client/three/heroes3d';
import type { WeaponId } from '../src/shared/tuning';
import { newHero } from '../src/sim/hero';
import type { Hero } from '../src/sim/types';

/** A moment to look at: from `t` on, these are the hero's (`act` starts its clock again), walking at `v` (tiles a second) `way` radians off its facing. */
export interface Beat { t: number; h: Partial<Hero>; v?: number; way?: number }
export interface Cell { label: string; t: number; yaw: number }
export interface Row { cls: string; weapon: WeaponId; look?: number; dye?: number; beats: Beat[]; cells: Cell[]; peace?: boolean; stowed?: boolean }
interface Sheet { rows: Row[]; w: number; h: number; zoom: number; cols: number; tile: number; up: number }

const gl = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
gl.outputColorSpace = THREE.LinearSRGBColorSpace;
gl.shadowMap.enabled = true, gl.shadowMap.type = THREE.BasicShadowMap;
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
/** The last pass's drawing rules (crisp/laypass.ts) without the world and the air. */
const lay = new THREE.ShaderMaterial({
  uniforms: { tCol: { value: null }, tDep: { value: null }, uRes: { value: new THREE.Vector2() } }, vertexShader: QUAD_VS, depthTest: false, depthWrite: false,
  fragmentShader: `uniform sampler2D tCol, tDep; uniform vec2 uRes;
vec4 C(vec2 p){ return texture2D(tCol, p); } float D(vec2 p){ return 260.0 / (260.0 - texture2D(tDep, p).x * 259.0); } float F(vec4 c){ return c.a > 0.93 ? 1.0 : 0.0; }
void main(){
  vec2 t = 1.0 / uRes, uv = (floor(gl_FragCoord.xy) + 0.5) * t, o[4]; o[0] = vec2(-t.x, 0.0); o[1] = vec2(t.x, 0.0); o[2] = vec2(0.0, t.y); o[3] = vec2(0.0, -t.y);
  vec4 c = C(uv); vec3 under = vec3(0.36, 0.33, 0.255) * (c.a > 0.2 && c.a < 0.7 ? 0.55 : 1.0), s = vec3(0.0), col = under; float d = D(uv), me = F(c), n = 0.0, over = 0.0, same = 0.0;
  for (int i = 0; i < 4; i++) { vec4 q = C(uv + o[i]); float f = F(q); n += f; s += q.rgb * f; if (f > 0.5 && me > 0.5) { if (d - D(uv + o[i]) > 0.075) over = 1.0; if (distance(q.rgb, c.rgb) < 0.02) same += 1.0; } }
  if (c.a > 0.7 && c.a < 0.9) col = c.rgb;
  else { if (me > 0.5 && n < 1.5) me = 0.0;
    if (me > 0.5) col = over > 0.5 ? c.rgb * vec3(0.36, 0.34, 0.42) : same < 0.5 && n > 3.5 ? s / n : c.rgb;
    else if (n > 0.5) col = s / n * 0.13 + vec3(0.016, 0.012, 0.024); }
  gl_FragColor = vec4(col, 1.0);
}` });
const quad = new THREE.Scene();
quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lay));

function stage(): { scene: THREE.Scene; heroes: CrispHeroes } {
  const scene = new THREE.Scene(), heroes = new CrispHeroes(), sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.position.set(-9, 20, 11), (sun.castShadow = true), sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 50 });
  sun.shadow.camera.layers.enable(CRISP_LAYER);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.5 }));
  floor.receiveShadow = true;
  for (const o of [sun, floor]) o.layers.enable(CRISP_LAYER);
  scene.add(sun, sun.target, floor, heroes.group);
  return { scene, heroes };
}

/** One row played through at sixty steps a second, its cells drawn as their moments come. */
function play(r: Row, s: Sheet, rt: THREE.WebGLRenderTarget, put: (i: number, stats: string) => void): void {
  const { scene, heroes } = stage(), fig = makeR1(r.weapon, r.cls, r.look ?? 0, r.dye ? { dye: r.dye, edge: 0, cut: 0 } : undefined) as KnightFig;
  const h = Object.assign(newHero('studio', 0, 0), { weapon: r.weapon, look: r.look ?? 0, xbowEmpty: false }) as Hero;
  if (r.dye) h.clothLook = { dye: r.dye, edge: 0, cut: 0 };
  Object.assign(h, { fx: 0, fy: -1 });
  const cam = new THREE.PerspectiveCamera(60, 0.46, 1, 260), full = Math.round(s.tile * 20.4), wide = Math.round(full * 0.462);
  cam.layers.set(CRISP_LAYER);
  const u = fig.root.userData as Record<string, number | boolean>, T0 = 100;
  if (r.stowed) u.stowed = true;
  let act = 'idle', from = 0, walked = 0, x = 0, y = 0, turned = 0, done = 0;
  const end = Math.max(...r.cells.map((c) => c.t));
  for (let n = 0; n <= Math.round(end * 60); n++) {
    const t = n / 60, beats = r.beats.filter((b) => b.t <= t + 1e-6), b = beats[beats.length - 1];
    for (const o of beats) if (Math.abs(o.t - t) < 1 / 120) { Object.assign(h, o.h); if (o.h.act) (act = o.h.act), (from = t); }
    h.act = act as Hero['act'], (h.actT = t - from), (h.moving = !!b?.v);
    const v = b?.v ?? 0, a = Math.PI + turned + (b?.way ?? 0);
    (x += (Math.sin(a) * v) / 60), (y += (Math.cos(a) * v) / 60), (walked += v / 60);
    Object.assign(h, { x, y });
    // (`raises`: a friend out, lying there from him.)
    const f = (h as { raises?: number[] }).raises;
    noteKneels(!f ? [] : [h, { ...h, id: 'friend', x: x + f[0], y: y + f[1], out: true, riseBy: h.id, riseAt: T0 + 0.4 } as Hero], T0 + t);
    const one = (yaw: number, now: number): void => {
      Object.assign(h, { fx: Math.sin(Math.PI + yaw), fy: Math.cos(Math.PI + yaw) });
      poseHero(fig as unknown as HeroFig, h, now, walked), poseR1(fig, h, now, walked);
      if (r.stowed && act === 'idle') u.stowed = true;
      fig.root.position.set(x, fig.root.position.y, y);
      heroes.begin(), heroes.hero(h, fig, x, 0, y, now, true), heroes.end();
    };
    one(0, T0 + t);
    r.cells.forEach((c, i) => {
      if (Math.abs(c.t - t) > 1 / 120) return;
      // (Turned for the picture only: the figure stands as it was posed.)
      const o = heroes.group.children[0];
      const was = o.rotation.y;
      o.rotation.y = was + c.yaw;
      cam.position.set(x, 7.5, y + 16), cam.rotation.set((-4 * Math.PI) / 180, 0, 0);
      const at = new THREE.Vector3(x, s.up, y);
      cam.clearViewOffset(), (cam.aspect = wide / full), cam.updateProjectionMatrix(), cam.updateMatrixWorld(true);
      at.project(cam);
      cam.setViewOffset(wide, full, Math.round(((at.x + 1) / 2) * wide - s.w / 2), Math.round(((1 - at.y) / 2) * full - s.h / 2), s.w, s.h);
      cam.updateProjectionMatrix();
      const sun = scene.children[0] as THREE.DirectionalLight;
      sun.position.set(x - 9, 20, y + 11), sun.target.position.set(x, 0, y), sun.target.updateMatrixWorld();
      gl.setClearColor(0, 0), gl.setRenderTarget(rt), gl.clear(), gl.render(scene, cam);
      const stats = `${gl.info.render.calls}d ${gl.info.render.triangles}t`;
      Object.assign(lay.uniforms.tCol, { value: rt.texture }), Object.assign(lay.uniforms.tDep, { value: rt.depthTexture }), lay.uniforms.uRes.value.set(s.w, s.h);
      gl.setRenderTarget(null), gl.render(quad, quadCam);
      o.rotation.y = was;
      done++, put(i, stats);
    });
  }
  if (done < r.cells.length) console.log(`herostage: ${r.cells.length - done} cells of ${r.weapon} fell between steps`);
}

(window as unknown as { __sheet: (s: Sheet) => string }).__sheet = (s) => {
  gl.setSize(s.w, s.h, false);
  const rt = new THREE.WebGLRenderTarget(s.w, s.h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
  rt.depthTexture = new THREE.DepthTexture(s.w, s.h, THREE.UnsignedIntType);
  const W = s.w * s.zoom, H = s.h * s.zoom, cells = s.rows.flatMap((r) => r.cells), c = document.createElement('canvas'), g = c.getContext('2d')!;
  (c.width = W * s.cols), (c.height = H * Math.ceil(cells.length / s.cols)), (g.imageSmoothingEnabled = false), (g.font = '600 13px monospace');
  let at = 0;
  for (const r of s.rows) {
    const base = at;
    play(r, s, rt, (i, stats) => {
      const k = base + i, px = (k % s.cols) * W, py = Math.floor(k / s.cols) * H;
      g.drawImage(gl.domElement, px, py, W, H);
      (g.fillStyle = '#000a'), g.fillRect(px, py, W, 17), (g.fillStyle = '#ffe27a'), g.fillText(`${r.cells[i].label}${i ? '' : '  ' + stats}`, px + 4, py + 13);
    });
    at += r.cells.length;
  }
  rt.dispose();
  return c.toDataURL('image/png');
};
