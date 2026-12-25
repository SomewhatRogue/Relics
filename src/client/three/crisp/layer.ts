/**
 * The crisp layer of the 2.5D view: the crisp figures drawn into a target of their own at twice the world's pixels, with
 * their own depth, then the last pass, which lays them over the finished world: every world pixel an exact two by two block,
 * a crisp pixel over it where it is nearer. The camera is the world's own, so the two grids agree and nothing swims.
 * view3d.ts makes one only under `?crisp` (crispon.ts).
 */
import * as THREE from 'three';
import { makeRT } from '../post';
import type { Lights } from '../lights3d';
import type { CrispHeroes } from './crispheroes';
import { CRISP_LAYER, GRID } from './crispon';
import { layMaterial } from './laypass';

export class CrispLayer {
  /** The world as its own post pass left it, at its own size. */
  private world: THREE.WebGLRenderTarget | null = null;
  private figs: THREE.WebGLRenderTarget | null = null;
  private lay: THREE.ShaderMaterial;
  private stage = new THREE.Scene();
  private quad = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private lit: Lights | null = null;
  private was = new THREE.Color();
  calls = 0;
  tris = 0;

  /** `air`: the world's post pass's uniforms (fog, mist, vignette, brightness), shared so they fall on the figures too. */
  constructor(private heroes: CrispHeroes, air: Record<string, THREE.IUniform>) {
    this.lay = layMaterial(air);
    this.stage.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.lay));
  }

  resize(gl: THREE.WebGLRenderer, W: number, H: number, ppu: number, fine = 1): void {
    for (const t of [this.world, this.figs]) t?.depthTexture?.dispose(), t?.dispose();
    // (`fine` 2: the world is drawn at the figures' own pixels already, the valley's: vale/valeground.ts.)
    this.world = makeRT(W * fine, H * fine, false);
    this.figs = makeRT(W * 2, H * 2, true);
    this.lay.uniforms.uRes.value.set(W * fine, H * fine), (this.lay.uniforms.uK.value = 2 / fine);
    Object.assign(GRID, { ppu, ox: (W % 2) / 2, oy: (H % 2) / 2 });
    // (The canvas is twice the world across; its place on the screen is view3d.ts's, unchanged.)
    gl.setSize(W * 2, H * 2, false);
  }

  /** Before the figures are posed: the room's lights to them, and them into the sun's shadow. */
  begin(lights: Lights, cam: THREE.Camera): void {
    this.heroes.lights = lights;
    this.heroes.shadows = lights.sky.castShadow;
    this.heroes.gobs.look(cam), this.heroes.folk.begin(cam);
    if (this.lit === lights) return;
    this.lit = lights;
    lights.group.traverse((o) => o.layers.enable(CRISP_LAYER));
    // (three.js casts what the drawing camera's layers see: the crisp layer is let in once the world's own list is made,
    // just as the shadow is drawn, so the figures cast on the ground without being drawn into the world.)
    const s = lights.sky.shadow, plain = s.updateMatrices.bind(s);
    s.updateMatrices = (l: THREE.Light) => (cam.layers.enable(CRISP_LAYER), plain(l));
  }

  /** The figures, into their own target (after the world; nothing has moved since). */
  draw(gl: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.Camera): void {
    this.calls = this.tris = 0;
    this.heroes.folk.end();
    this.lay.uniforms.uAny.value = this.heroes.any ? 1 : 0;
    if (!this.heroes.any) return;
    const a = gl.getClearAlpha(), auto = gl.autoClear;
    gl.getClearColor(this.was);
    gl.setClearColor(0x000000, 0);
    gl.setRenderTarget(this.figs);
    gl.clear();
    cam.layers.set(CRISP_LAYER);
    gl.autoClear = false;
    gl.render(scene, cam);
    gl.autoClear = auto;
    (this.calls = gl.info.render.calls), (this.tris = gl.info.render.triangles);
    gl.setClearColor(this.was, a);
  }

  /** Where the world's post pass should go. */
  get under(): THREE.WebGLRenderTarget { return this.world!; }
  /** The world and the figures together, to the screen. `rt`: the world as drawn, for its depth. */
  finish(gl: THREE.WebGLRenderer, rt: THREE.WebGLRenderTarget): void {
    const u = this.lay.uniforms;
    (u.tWorld.value = this.world!.texture), (u.tNear.value = rt.depthTexture), (u.tCol.value = this.figs!.texture), (u.tDep.value = this.figs!.depthTexture);
    gl.setRenderTarget(null);
    gl.render(this.stage, this.quad);
  }
}
