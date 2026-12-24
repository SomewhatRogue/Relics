/**
 * The valley's three ways of fighting on open ground, drawn (docs/design/far-and-near.md): over today's figures and with today's red.
 * - THE SPEAR RUNNER's line, laid along the rise and fall of the ground from him to where he means to stop (the very line the room holds:
 *   sim/spearrun.ts). Thin while he may still turn, with arrows running down it the way he comes; full, and beating, once it is fixed.
 * - His pose: the spear levelled, the legs going under it.
 * - THE HORN BLOWER with his horn up at his mouth, and rings going out over his head, big enough to see from where he stands.
 * Drawing only.
 */
import * as THREE from 'three';
import type { ArenaRoom } from '../../../sim/room';
import type { Enemy } from '../../../sim/types';
import { groundLv } from '../../../shared/heights';
import { calling } from '../../../sim/hornstate';
import { paceAt, spearDown } from '../../../sim/spearrun';
import { SPEAR_TILT } from '../gobgear3d';
import type { FoeFig } from '../goblins3d';
import { LEDGE_H } from '../ground';
import { FX_LAYER } from '../hazards3d';
import { BAYER } from '../post';
import { TELE_ORDER } from '../teleg3d';

/** Pieces along a line; how many tiles nearer the eye it is held to be, so grass and a furrow's lip do not bury it. */
const N = 40, NEARER = 0.9;
const VS = `attribute vec2 aAt; varying vec2 vAt; void main(){ vAt = aAt; vec4 v = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v;
  vec4 n = projectionMatrix * vec4(v.xy, v.z + ${NEARER.toFixed(1)}, 1.0); gl_Position.z = n.z / n.w * gl_Position.w; }`;
// (aAt: tiles from him along it, and -1 to 1 across.) uLen its length, uGo how far his spear is down (0 to 1), uFix 1 once it is fixed.
const FS = BAYER + `
uniform float uLen, uGo, uFix, uT; varying vec2 vAt;
void main(){
  float x = vAt.x, a = abs(vAt.y), b = bay4(floor(gl_FragCoord.xy)), beat = 0.5 + 0.5 * sin(uT * 26.0);
  if (x > uLen) discard;
  vec3 red = vec3(0.89, 0.2, 0.15), hot = vec3(1.0, 0.8, 0.5);
  if (a > 0.84) { gl_FragColor = vec4(uFix > 0.5 ? mix(red, hot, 0.35 + 0.65 * beat) : red, 0.2); return; }
  if (x > uLen * uGo) discard;
  float chev = fract((x + a * 0.9) * 0.45 - uT * 1.5);
  if (chev < 0.2) { gl_FragColor = vec4(mix(red, hot, uFix > 0.5 ? 0.8 : 0.45), 0.2); return; }
  if (b > (uFix > 0.5 ? 0.62 : 0.28)) discard;
  gl_FragColor = vec4(red * (uFix > 0.5 ? 0.75 + 0.25 * beat : 0.7), 0.5);
}`;

/** One line, its strip built once and moved each frame. */
class Lane {
  readonly at = new Float32Array((N + 1) * 4);
  readonly pos = new Float32Array((N + 1) * 6);
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  constructor() {
    const g = new THREE.BufferGeometry(), ix: number[] = [];
    for (let i = 0; i < N; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(ix);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)), g.setAttribute('aAt', new THREE.BufferAttribute(this.at, 2));
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uLen: { value: 1 }, uGo: { value: 0 }, uFix: { value: 0 }, uT: { value: 0 } }, vertexShader: VS, fragmentShader: FS, blending: THREE.NoBlending, side: THREE.DoubleSide }));
    (this.mesh.frustumCulled = false), (this.mesh.renderOrder = TELE_ORDER), this.mesh.layers.set(FX_LAYER);
  }
  lay(room: ArenaRoom, e: Enemy, x: number, y: number, now: number): void {
    const a = e.attack!, u = this.mesh.material.uniforms, m = room.map, len = a.range;
    for (let i = 0; i <= N; i++) {
      const d = (len * i) / N, up = (px: number, py: number) => groundLv(m, px, py) * LEDGE_H + 0.05;
      for (const s of [0, 1]) {
        const w = (s * 2 - 1) * a.radius, px = x + a.dx * d - a.dy * w, py = y + a.dy * d + a.dx * w, k = i * 2 + s;
        (this.pos[k * 3] = px), (this.pos[k * 3 + 1] = up(px, py)), (this.pos[k * 3 + 2] = py), (this.at[k * 2] = d), (this.at[k * 2 + 1] = s * 2 - 1);
      }
    }
    this.mesh.geometry.attributes.position.needsUpdate = this.mesh.geometry.attributes.aAt.needsUpdate = true;
    (u.uLen.value = len), (u.uGo.value = Math.min(1, a.t / (a.windup * 0.8))), (u.uFix.value = a.lock ? 1 : 0), (u.uT.value = now);
  }
}

/** The rings of a horn going up: one after another out from his mouth, all round him, quicker and redder till it is blown. */
class Rings {
  readonly mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uK: { value: 0 } }, blending: THREE.NoBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy * 2.0; vec4 v = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v;
      vec4 n = projectionMatrix * vec4(v.xy, v.z + 6.0, 1.0); gl_Position.z = n.z / n.w * gl_Position.w; }`,
    fragmentShader: BAYER + `uniform float uT, uK; varying vec2 vP;
      void main(){
        float d = length(vP), r = fract(d * 2.0 - uT * (1.2 + uK)), b = bay4(floor(gl_FragCoord.xy));
        if (d > 1.0 || d < 0.24 || r > 0.4 || b > 1.5 - d) discard;
        // (A dark rim outside each, so it stands out on gold grass and an evening sky alike.)
        gl_FragColor = r > 0.27 ? vec4(0.16, 0.03, 0.03, 0.4) : vec4(mix(vec3(0.95, 0.42, 0.2), vec3(1.0, 0.2, 0.14), uK), 0.15);
      }`,
  }));
  constructor() { this.mesh.renderOrder = TELE_ORDER, this.mesh.layers.set(FX_LAYER); }
}

export class OpenFoes {
  readonly group = new THREE.Group();
  private lanes: Lane[] = [];
  private rings: Rings[] = [];
  /** Every line and every horn up now. `at`: where each is drawn, between ticks. */
  update(room: ArenaRoom, now: number, at: (e: Enemy) => [number, number]): void {
    let n = 0, k = 0;
    if (room.map.vale) for (const e of room.enemies) {
      if (e.attack?.run && e.act === 'attack' && spearDown(e)) {
        const l = (this.lanes[n] ??= this.add(new Lane()));
        n++, l.lay(room, e, ...at(e), now);
      } else if (e.role === 'blower' && calling(e, room.time)) {
        const r = (this.rings[k] ??= this.add(new Rings())), [x, y] = at(e), c = e.call!, q = (room.time - c.at) / Math.max(0.01, c.until - c.at), s = 6.5 + 2.5 * q;
        k++, r.mesh.position.set(x, groundLv(room.map, x, y) * LEDGE_H + 1.9, y), r.mesh.scale.set(s, s, 1);
        (r.mesh.material.uniforms.uT.value = now), (r.mesh.material.uniforms.uK.value = q);
      }
    }
    this.lanes.forEach((l, i) => (l.mesh.visible = i < n)), this.rings.forEach((r, i) => (r.mesh.visible = i < k));
  }
  private add<T extends { mesh: THREE.Mesh }>(o: T): T { return this.group.add(o.mesh), o; }
}

/** Over his figure as today's hands have posed it (three/gobpose3d.ts): the spear couched and level while he lowers it and runs; the horn up. */
export function openPose(f: FoeFig, e: Enemy, t: number, now: number): void {
  const a = e.attack;
  if (a?.run && e.act === 'attack') {
    const down = Math.min(1, a.t / (a.windup * 0.35)), going = a.t >= a.windup && spearDown(e), lean = (going ? 0.42 : 0.12) * down, open = !spearDown(e);
    if (open) return void (f.mid.rotation.set(0.5, 0, 0), f.aR.rotation.set(-0.2, 0, 0), f.aL.rotation.set(-0.9, 0, 0.2), (f.tor.rotation.x = 0.35 + Math.sin(now * 9) * 0.07));
    f.mid.rotation.set(lean, -0.25 * down * (going ? 0 : 1), 0);
    f.tor.rotation.set(0.1, 0, 0);
    f.aR.rotation.set((Math.PI / 2 - SPEAR_TILT - lean - 0.1) * down - 0.4 * (1 - down), 0, 0);
    f.aL.rotation.set(-1.1 * down, 0, -0.35 * down);
    f.head.rotation.set(-lean * 0.8, 0, 0);
    const k = going ? Math.sin(now * paceAt(a.t - a.windup) * 2.1) * 0.95 : 0.45 * down;
    (f.legs[0].rotation.x = -k), (f.legs[1].rotation.x = k);
  } else if (e.role === 'blower' && calling(e, t)) {
    // Leaning back, the arm up, the horn to the sky.
    f.mid.rotation.set(-0.28, 0, 0), f.tor.rotation.set(-0.12, 0, 0), f.head.rotation.set(-0.5, 0, 0);
    f.aL.rotation.set(-2.45 + Math.sin(now * 22) * 0.04, 0, -0.55), f.aR.rotation.set(-0.5, 0, 0.5);
    f.legs[0].rotation.x = -0.35, f.legs[1].rotation.x = 0.3;
  }
}
