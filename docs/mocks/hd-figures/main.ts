// The mock's page: today's figures by the game's own code (top), the HD ones (bottom), the same moves at the same moments.
import * as THREE from 'three';
import { postMaterial, QUAD_VS } from '../../../src/client/three/post';
import { makeR1, poseR1 } from '../../../src/client/three/route1figs';
import { makeGob } from '../../../src/client/three/gob3d';
import { poseGob } from '../../../src/client/three/gobpose3d';
import { rest } from '../../../src/client/three/rig';
import { newHero } from '../../../src/sim/hero';
import type { KnightFig } from '../../../src/client/three/knight3d';
import { V, clamp } from './kit';
import { HDKnight, knightFight, knightIdle, knightRun, FIGHT_X, track, T_LOOP } from './knight';
import { HDGoblin, gobFight, gobIdle, gobRun, GOB_X, GFL } from './goblin';
import { GROUND } from './ground';

type Mode = 'stand' | 'run' | 'fight';
const PITCH = (23.578 * Math.PI) / 180, NEAR = 20, FAR = 110, PPU = 20, SPEED = 4.26;
const gl = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
gl.setPixelRatio(1);
gl.outputColorSpace = THREE.LinearSRGBColorSpace;
gl.shadowMap.enabled = true;
gl.shadowMap.type = THREE.BasicShadowMap;
gl.autoClear = true;

const ground = new Image();
let W = 134, H = 104; // world pixels a panel
const LOOK = V(0, 0.86, 0);

function camera(): THREE.OrthographicCamera { const c = new THREE.OrthographicCamera(-1, 1, 1, -1, NEAR, FAR); c.rotation.set(-PITCH, 0, 0, 'YXZ'); return c; }
function fit(c: THREE.OrthographicCamera, w: number, h: number, ppu: number): void {
  Object.assign(c, { left: -w / 2 / ppu, right: w / 2 / ppu, top: h / 2 / ppu, bottom: -h / 2 / ppu });
  c.position.copy(LOOK).add(V(0, Math.sin(PITCH) * 60, Math.cos(PITCH) * 60));
  c.updateProjectionMatrix(), c.updateMatrixWorld(true);
}
function sun(scene: THREE.Scene, k: number): THREE.DirectionalLight {
  const l = new THREE.DirectionalLight(0xffffff, k);
  l.position.set(-9, 20, 11), (l.castShadow = true), l.shadow.mapSize.set(2048, 2048), (l.shadow.bias = -0.002), (l.shadow.normalBias = 0.012);
  Object.assign(l.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 50 });
  scene.add(l, l.target);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.45 }));
  floor.receiveShadow = true, scene.add(floor);
  return l;
}
function target(w: number, h: number): THREE.WebGLRenderTarget {
  const t = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
  t.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
  return t;
}
const quadScene = (m: THREE.Material) => { const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return s; };
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// ------------------------------------------------------------ today's
const A = { scene: new THREE.Scene(), cam: camera(), rt: null as THREE.WebGLRenderTarget | null, post: postMaterial(NEAR, FAR) };
A.scene.add(new THREE.AmbientLight(0xffffff, Math.PI * 1.02));
sun(A.scene, Math.PI * 0.62);
const aPost = quadScene(A.post);
const kn0 = makeR1('sword', 'WARRIOR', 0) as KnightFig, hero = newHero('mock', 0, 0);
const gobE = { id: 1, kind: 'scrapper', act: 'idle', actT: 0, x: 0, y: 0, fx: -1, fy: 1, kvx: 0, kvy: 0, hitAt: -99, frozenUntil: -9, attack: null, moving: false, radius: 0.3, hp: 10, maxHp: 10 } as never as Parameters<typeof makeGob>[0] & Record<string, unknown>;
const gb0 = makeGob(gobE);
A.scene.add(kn0.root, gb0.root);

// ------------------------------------------------------------ HD
const B = { scene: new THREE.Scene(), cam: camera(), rt: null as THREE.WebGLRenderTarget | null };
sun(B.scene, Math.PI);
const kn1 = new HDKnight(), gb1 = new HDGoblin();
kn1.root.scale.setScalar(1.16);
B.scene.add(kn1.root, gb1.root);
const bMat = new THREE.ShaderMaterial({
  uniforms: { tCol: { value: null }, tDep: { value: null }, uRes: { value: new THREE.Vector2() } }, vertexShader: QUAD_VS, depthTest: false, depthWrite: false, transparent: true, blending: THREE.NoBlending,
  fragmentShader: `
uniform sampler2D tCol, tDep; uniform vec2 uRes;
vec4 C(vec2 p){ return texture2D(tCol, p); }
float D(vec2 p){ return ${(FAR - NEAR).toFixed(1)} * texture2D(tDep, p).x; }
float F(vec4 c){ return c.a > 0.95 ? 1.0 : 0.0; }
void main(){
  vec2 t = 1.0 / uRes, uv = (floor(gl_FragCoord.xy) + 0.5) * t;
  vec2 o[4]; o[0] = vec2(-t.x, 0.0); o[1] = vec2(t.x, 0.0); o[2] = vec2(0.0, t.y); o[3] = vec2(0.0, -t.y);
  vec4 c = C(uv); float d = D(uv), me = F(c), n = 0.0, over = 0.0, same = 0.0; vec3 s = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec4 q = C(uv + o[i]); float f = F(q);
    n += f; s += q.rgb * f;
    if (f > 0.5 && me > 0.5) { if (d - D(uv + o[i]) > 0.075) over = 1.0; if (distance(q.rgb, c.rgb) < 0.02) same += 1.0; }
  }
  if (c.a > 0.7 && c.a < 0.9) { gl_FragColor = vec4(c.rgb / c.a, 1.0); return; }                       // a blade's smear: no line
  if (me > 0.5 && n < 1.5) { me = 0.0; c = vec4(0.0); n = max(n, 1.0); }                       // a lone pixel is dropped into the line
  if (me > 0.5) {
    vec3 col = c.rgb;
    if (over > 0.5) col = col * vec3(0.36, 0.34, 0.42);                                         // a near part laid over a far one: a dark line
    else if (same < 0.5 && n > 3.5) col = s / n;                                                // a stray speck takes its neighbours' tone
    gl_FragColor = vec4(col, 1.0); return;
  }
  if (n > 0.5) { gl_FragColor = vec4(s / max(n, 1.0) * 0.13 + vec3(0.016, 0.012, 0.024), 1.0); return; }
  gl_FragColor = c.a > 0.2 ? vec4(0.02, 0.02, 0.05, 0.46) : vec4(0.0);
}` });
const bPost = quadScene(bMat);
/** A blade's trail: a crescent in three flat tones, brightest at the edge that cuts. */
class Smear {
  n = 14; g = new THREE.BufferGeometry(); m: THREE.Mesh;
  constructor() {
    this.g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.n * 9), 3)), this.g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.n * 9), 3));
    const ix: number[] = []; for (let i = 0; i < this.n - 1; i++) for (const k of [0, 1]) { const a = i * 3 + k; ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
    this.g.setIndex(ix);
    const mt = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    mt.onBeforeCompile = (s) => void (s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'vec3 q = vColor.r > 0.8 ? vec3(1.0, 0.99, 0.94) : vColor.r > 0.45 ? vec3(0.72, 0.79, 0.89) : vec3(0.42, 0.49, 0.62);\ngl_FragColor = vec4(q * 0.8, 0.8);'));
    this.m = new THREE.Mesh(this.g, mt), (this.m.frustumCulled = false), (this.m.visible = false), B.scene.add(this.m);
  }
  set(pts: [THREE.Vector3, THREE.Vector3][]): void {
    const p = this.g.getAttribute('position') as THREE.BufferAttribute, c = this.g.getAttribute('color') as THREE.BufferAttribute, v = V();
    pts.forEach(([b, t], i) => { const k = i / (this.n - 1), w = 0.12 + 0.75 * k ** 1.5; // (0 the tail, 1 the blade now)
      [0, 0.45, 1].forEach((q, j) => { v.copy(t).lerp(b, w * q), p.setXYZ(i * 3 + j, v.x, v.y, v.z); const l = (0.25 + 0.75 * k) * (1.15 - 0.75 * q); c.setXYZ(i * 3 + j, l, l, l); }); });
    p.needsUpdate = c.needsUpdate = true, (this.m.visible = true);
  }
}
const smK = new Smear(), smG = new Smear();

// ------------------------------------------------------------ the stage
let mode: Mode = 'fight', turn = 0, slow = false, T = 0, wall = 0, scroll = [0, 0];
const place = (o: THREE.Object3D, x: number, z: number) => o.position.set(x, 0, z);
const KX = -1.2, KZ = -0.1, GX = 0.92, GZ = 0.26, DIR = V(GX - KX, 0, GZ - KZ).normalize();
const HITS: [number, number, number, boolean][] = [[0.8, 0.95, 1.0, false], [1.225, 0.95, 1.15, false], [1.865, 0.72, 0.9, true], [3.565, -0.62, 1.32, true]];

function posAt(t: number): { k: THREE.Vector3; g: THREE.Vector3 } {
  if (mode !== 'fight') return { k: V(KX - 0.1, 0, KZ), g: V(GX + 0.25, 0, GZ) };
  const u = t % T_LOOP, a = track(FIGHT_X, u), b = track(GOB_X, u);
  return { k: V(KX, 0, KZ).addScaledVector(DIR, a), g: V(GX, 0, GZ).addScaledVector(DIR, -b) };
}
let walked = 0, clock = 10;
function drawToday(at: number, dt: number): void {
  // (The game's figures carry motion over from frame to frame, so their clock only ever runs on.)
  clock += Math.max(0, dt);
  const t = clock, p = posAt(at), u = at % T_LOOP, start = t - u, h = hero as Record<string, unknown> & typeof hero, e = gobE as Record<string, unknown>;
  rest(kn0);
  const run = mode === 'run';
  walked += run ? SPEED * dt : 0;
  Object.assign(h, { act: 'idle', actT: 0, combo: 0, heavy: false, blocking: false, moving: run, fx: run ? 1 : 0.71, fy: run ? 0 : 0.71, x: walked, y: 0 });
  Object.assign(e, { act: run ? 'chase' : 'idle', moving: run, attack: null, kvx: 0, kvy: 0, fx: run ? 0.95 : -0.75, fy: run ? 0.3 : 0.66, hitAt: -99 });
  if (mode === 'fight') {
    for (const [i, s, d] of [[0, 0.58, 0.46], [1, 1.04, 0.48], [2, 1.56, 0.79]]) if (u >= s && u < s + d) Object.assign(h, { act: 'attack', actT: u - s, combo: i });
    if (u > 3.08 && u < 3.95) h.blocking = true;
    let last = -99; for (const [at, , , heavy] of HITS.slice(0, 3)) if (u >= at) (last = start + at), u - at < 0.05 && Object.assign(e, { kvx: DIR.x * (heavy ? 5.6 : 3), kvy: DIR.z * (heavy ? 5.6 : 3) });
    e.hitAt = last;
    if (u > 3.0 && u < 4.1) Object.assign(e, { act: 'attack', attack: { kind: 'stab', t: u - 3.0, windup: 0.5, active: 0.12, recover: 0.45, arc: 60 } });
  }
  kn0.root.rotation.y = Math.atan2(h.fx, h.fy) + turn;
  Object.assign(kn0.root.userData, { stillT: undefined, stowT: undefined });
  poseR1(kn0, h, t, walked);
  place(kn0.root, p.k.x, p.k.z);
  poseGob(gb0, e as never, t, t, walked);
  gb0.root.rotation.y += turn;
  place(gb0.root, p.g.x, p.g.z);
}
const kPose = (t: number) => (mode === 'fight' ? knightFight(t) : mode === 'run' ? knightRun(t) : knightIdle(t));
const gPose = (t: number) => (mode === 'fight' ? gobFight(t) : mode === 'run' ? gobRun(t) : gobIdle(t));
function poseHD(t: number): void {
  const p = posAt(t), run = mode === 'run';
  kn1.root.rotation.y = (run ? 1.12 : 0.74) + turn, gb1.root.rotation.y = (run ? 1.12 : -0.72) + turn;
  kn1.root.position.copy(p.k), gb1.root.position.copy(p.g);
  kn1.root.updateMatrixWorld(true), gb1.root.updateMatrixWorld(true);
  kn1.pose(kPose(t)), gb1.pose(gPose(t));
}
function stepHD(t: number, dt: number): void {
  poseHD(t);
  const g = Math.sin(t * 1.7) * Math.sin(t * 0.63 + 1), run = mode === 'run';
  const w = run ? V(Math.sin(t * 9) * 3, 5 + Math.sin(t * 13) * 5, -30 + Math.sin(t * 7.3) * 5) : V(1.6 + g * 1.6, 0, -1.2 - g * 1.4);
  for (const c of [...kn1.cloths, ...gb1.cloths]) c.step(dt, w);
}
function smears(t: number): void {
  smK.m.visible = smG.m.visible = false;
  if (mode !== 'fight') return;
  const u = t % T_LOOP, trail = (s: Smear, f: HDKnight | HDGoblin, span: number, from: number) => {
    const pts: [THREE.Vector3, THREE.Vector3][] = [], a = Math.max(from, u - span);
    if (u - a < 0.012) return;
    for (let i = 0; i < s.n; i++) { poseHD(t - u + a + ((u - a) * i) / (s.n - 1)); pts.push([f.root.localToWorld(f.base.clone()), f.root.localToWorld(f.tip.clone())]); }
    s.set(pts);
  };
  for (const [a, b] of [[0.742, 0.885], [1.172, 1.315], [1.8, 1.945]]) if (u > a && u < b) trail(smK, kn1, 0.085, a);
  if (u > 3.44 && u < 3.62) trail(smG, gb1, 0.075, 3.44);
  poseHD(t);
}

const dead = matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const cA = document.getElementById('a') as HTMLCanvasElement, cB = document.getElementById('b') as HTMLCanvasElement;
/** World to a panel's pixels. */
const proj = (x: number, y: number, z: number, k: number): [number, number] => [Math.round((W / 2 + x * PPU) * k), Math.round((H / 2 - ((y - LOOK.y) * Math.cos(PITCH) - z * Math.sin(PITCH)) * PPU) * k)];
function effects(x: CanvasRenderingContext2D, k: number, t: number): void {
  if (mode === 'run') { // dust off the heels
    for (let i = 0; i < 7; i++) { const a = (t * 2.6 + i / 7) % 1, s = Math.floor(t * 2.6 + i / 7) * 7 + i, r = (n: number) => { const v = Math.sin(s * 12.9 + n * 78.2) * 43758.5; return v - Math.floor(v); };
      const [X, Y] = proj((i % 2 ? KX : GX) - 0.45 - a * 1.5, 0.05 + a * 0.3 * r(1), KZ + r(2) * 0.4, k), z = Math.max(1, Math.round((1 - a) * 2.4 * k * 0.8)); x.fillStyle = a < 0.5 ? '#6d5a3f' : '#4a4030'; x.fillRect(X, Y, z, z); } return; }
  if (mode !== 'fight') return;
  const u = t % T_LOOP;
  HITS.forEach(([at, dx, y, heavy], n) => {
    const a = u - at; if (a < 0 || a > 0.42) return;
    const p = posAt(t - u + at), o = (n === 3 ? p.k : p.g), px = o.x + (n === 3 ? 0.95 : -0.15), pz = o.z + 0.3, metal = n === 3;
    void dx;
    if (a < 0.07) { const [X, Y] = proj(px, y, pz, k), L = Math.round((heavy ? 9 : 6) * k); x.fillStyle = '#fffbe8'; x.fillRect(X - L, Y, L * 2 + 1, k > 1 ? 1 : 1), x.fillRect(X, Y - L, 1, L * 2 + 1); const q = Math.round(2 * k); x.fillRect(X - q, Y - q, q * 2 + 1, q * 2 + 1); x.fillStyle = metal ? '#ffd977' : '#ff7a4a'; const L2 = Math.round(L * 0.6); for (let i = -L2; i <= L2; i++) x.fillRect(X + i, Y + i, 1, 1), x.fillRect(X + i, Y - i, 1, 1); }
    const N = heavy ? 16 : 10;
    for (let i = 0; i < N; i++) { const r = (m: number) => { const v = Math.sin((n * 31 + i) * 12.9 + m * 78.2) * 43758.5; return v - Math.floor(v); }, sp = 1.4 + r(1) * 3, an = metal ? 2.2 + r(2) * 2 : -0.9 + r(2) * 1.7;
      const X0 = px + Math.cos(an) * sp * a, Y0 = y + Math.sin(an) * sp * a + 1.2 * a - 6 * a * a; if (Y0 < 0 || a > 0.16 + r(3) * 0.26) continue;
      const [X, Y] = proj(X0, Y0, pz + (r(4) - 0.5) * a, k); x.fillStyle = metal ? (a < 0.12 ? '#fff3c4' : '#f0a437') : a < 0.08 ? '#ff8a5a' : i % 3 ? '#8e1a16' : '#c8321f'; const z = Math.max(1, Math.round((r(5) > 0.6 ? 2 : 1) * (k > 1 ? 1 : 1))); x.fillRect(X, Y, z, z); }
  });
}
function paint(c: HTMLCanvasElement, k: number, t: number): void {
  const x = c.getContext('2d')!, u = t % T_LOOP;
  let sx = 0, sy = 0;
  if (mode === 'fight' && !dead) for (const [at, , , heavy] of HITS) { const a = u - at; if (a >= 0 && a < (heavy ? 0.16 : 0.07)) (sx = (Math.floor(a * 40) % 2 ? 1 : -1) * (heavy ? 2 : 1) * (1 - a / 0.2)), (sy = heavy && a < 0.08 ? 1 : 0); }
  sx = Math.round(sx), sy = Math.round(sy);
  x.setTransform(1, 0, 0, 1, 0, 0), (x.imageSmoothingEnabled = false);
  const gw = ground.width, gh = ground.height, ox = ((((Math.round(scroll[0] * PPU) % gw) + gw) % gw)), oy = ((((Math.round(scroll[1] * 8) % gh) + gh) % gh));
  for (let j = -1; j < 3; j++) for (let i = -1; i < 3; i++) x.drawImage(ground, (i * gw - ox + sx) * k, (j * gh - oy + sy) * k, gw * k, gh * k);
  x.drawImage(gl.domElement, sx * k, sy * k);
  effects(x, k, t);
}
const FRAME = V();
function render(t: number, dt: number): void {
  drawToday(t, dt);
  gl.setSize(W, H, false), gl.setClearColor(0x000000, 1);
  // (Today's pass wants the ground behind it to be ordinary and far: a flat colour keyed out after.)
  gl.setRenderTarget(A.rt), gl.clear(), gl.render(A.scene, A.cam);
  Object.assign(A.post.uniforms.tCol, { value: A.rt!.texture }), Object.assign(A.post.uniforms.tDep, { value: A.rt!.depthTexture }), A.post.uniforms.uRes.value.set(W, H);
  gl.setRenderTarget(null), gl.render(aPost, quadCam);
  paint(cA, 1, t);
  smears(t);
  for (const c of [...kn1.cloths, ...gb1.cloths]) c.draw();
  const u = t % T_LOOP;
  GFL.value = mode === 'fight' && HITS.slice(0, 3).some(([a]) => u >= a && u < a + 0.045) ? 1 : 0;
  gl.setSize(W * 2, H * 2, false), gl.setClearColor(0x000000, 0);
  gl.setRenderTarget(B.rt), gl.clear(), gl.render(B.scene, B.cam);
  bMat.uniforms.tCol.value = B.rt!.texture, bMat.uniforms.tDep.value = B.rt!.depthTexture, bMat.uniforms.uRes.value.set(W * 2, H * 2);
  gl.setRenderTarget(null), gl.render(bPost, quadCam);
  paint(cB, 2, t);
  void FRAME;
}
// (Today's own post pass draws over an ordinary far ground: the panel's real one, put behind it as a backdrop.)
const bgTex = new THREE.CanvasTexture(document.createElement('canvas'));
bgTex.minFilter = bgTex.magFilter = THREE.NearestFilter;
A.scene.background = bgTex;
function backdrop(): void {
  const c = bgTex.image as HTMLCanvasElement; if (c.width !== W || c.height !== H) (c.width = W), (c.height = H), bgTex.dispose();
  const x = c.getContext('2d')!, gw = ground.width, gh = ground.height, ox = ((((Math.round(scroll[0] * PPU) % gw) + gw) % gw)), oy = ((((Math.round(scroll[1] * 8) % gh) + gh) % gh));
  for (let j = -1; j < 3; j++) for (let i = -1; i < 3; i++) x.drawImage(ground, i * gw - ox, j * gh - oy);
  bgTex.needsUpdate = true;
}
function size(): void {
  const box = cA.parentElement!.getBoundingClientRect(), dpr = Math.max(1, window.devicePixelRatio || 1), dev = Math.round(box.width * dpr);
  // (A whole number of screen pixels to each HD pixel, so neither panel shimmers; the world's pixel is twice that.)
  const k = Math.max(1, Math.round(dev / 268)), wide = Math.min(230, Math.ceil(dev / k / 2));
  W = wide, H = Math.round(Math.min(112, Math.max(96, wide * 0.78)));
  for (const [c, m] of [[cA, 1], [cB, 2]] as const) (c.width = W * m), (c.height = H * m), (c.style.width = (W * 2 * k) / dpr + 'px'), (c.style.height = (H * 2 * k) / dpr + 'px');
  fit(A.cam, W, H, PPU), fit(B.cam, W * 2, H * 2, PPU * 2);
  A.rt?.dispose(), B.rt?.dispose(), (A.rt = target(W, H)), (B.rt = target(W * 2, H * 2));
}
const SIM = 1 / 60;
let shown = -1, lastT = 0;
function advance(dt: number): void {
  for (let left = dt; left > 1e-6; left -= SIM) { const d = Math.min(SIM, left); T += d; stepHD(T, d); if (mode === 'run') (scroll[0] += SPEED * d * 0.97), (scroll[1] += SPEED * d * 0.12); }
}
function settle(): void { for (const c of [...kn1.cloths, ...gb1.cloths]) c.reset(); for (let i = 0; i < 60; i++) stepHD(T, SIM); }
function setMode(m: Mode): void {
  mode = m, (T = 0), (lastT = 0), (scroll = [0, 0]), (shown = -1);
  poseHD(0), settle();
  document.querySelectorAll<HTMLButtonElement>('[data-m]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
}
function frame(now: number): void {
  const dt = Math.min(0.05, (now - wall) / 1000) * (slow ? 0.25 : 1); wall = now;
  advance(dt);
  const f = Math.floor(T * (mode === 'fight' ? 30 : 20));
  if (f !== shown) { shown = f, backdrop(), render(T, T - lastT), (lastT = T); }
  requestAnimationFrame(frame);
}
document.querySelectorAll<HTMLButtonElement>('[data-m]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.m as Mode)));
const sb = document.getElementById('slow')!; sb.addEventListener('click', () => { slow = !slow; sb.setAttribute('aria-pressed', String(slow)); });
for (const c of [cA, cB]) { let x0: number | null = null, t0 = 0; c.addEventListener('pointerdown', (e) => { x0 = e.clientX, (t0 = turn), c.setPointerCapture(e.pointerId); }); c.addEventListener('pointermove', (e) => { if (x0 !== null) (turn = t0 + (e.clientX - x0) * 0.014), (shown = -1); }); const up = () => (x0 = null); c.addEventListener('pointerup', up), c.addEventListener('pointercancel', up); }
ground.onload = () => {
  size(), addEventListener('resize', () => size());
  setMode('fight');
  // (For stills: hold the clock at a moment.)
  (window as never as Record<string, unknown>).__still = (m: Mode, t: number, tr = 0) => { cancel = true; turn = tr; setMode(m); lastT = 0; while (T < t - 1e-6) { const d = Math.min(SIM, t - T); advance(d); if (Math.floor(T * 60) % 2 === 0) drawToday(T, SIM * 2); } backdrop(), render(T, SIM); };
  if (!location.hash.includes('hold')) { wall = performance.now(), requestAnimationFrame(frame); }
  (window as never as Record<string, unknown>).__ready = true;
};
let cancel = false; void cancel; void clamp;
ground.src = GROUND;
