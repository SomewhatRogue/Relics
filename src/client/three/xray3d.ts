/**
 * Seeing the jointed figures through what stands in front of them (Kyle, 2026-11-29: "I can't see hero or enemies
 * behind trees"), as the cards were seen (figmat.ts `xrayMaterial`): a hero always, a foe while it's behind a tree
 * (behindtree.ts). Each on a layer of its own; view3d.ts draws a layer once as a dithered silhouette only where
 * something nearer covers it (`depthFunc` greater), then as itself. Drawing only.
 */
import * as THREE from 'three';
import { XRAY } from './mats';

export const HERO_LAYER = 3, FOE_LAYER = 4;

/** A foe's silhouette: the heroes' dither in a dull red. */
export const XRAY_FOE = new THREE.ShaderMaterial({
  vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'void main(){ if (mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.0) > 0.5) discard; gl_FragColor = vec4(1.0, 0.55, 0.5, 0.35); }',
  depthFunc: THREE.GreaterDepth,
  depthWrite: false,
  blending: THREE.NoBlending,
});

/** Put a figure on `layer` (0: back to the ordinary pass), its pool and kept parts left as they are. */
export function onLayer<T extends { root: THREE.Object3D }>(f: T, layer: number): T {
  const u = f.root.userData as { layer?: number };
  if ((u.layer ?? 0) === layer) return f;
  u.layer = layer;
  f.root.traverse((o) => !o.userData.keep && o.layers.set(layer));
  return f;
}

/** The silhouettes, then the figures themselves (view3d.ts, after the cards' own). */
export function drawSeeThrough(gl: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.Camera): void {
  for (const [layer, mat] of [[HERO_LAYER, XRAY], [FOE_LAYER, XRAY_FOE]] as const) {
    cam.layers.set(layer);
    scene.overrideMaterial = mat;
    gl.render(scene, cam);
    scene.overrideMaterial = null;
    gl.render(scene, cam);
  }
}
