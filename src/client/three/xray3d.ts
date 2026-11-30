/**
 * Seeing the jointed figures through what stands in front of them (Kyle, 2026-11-29: "I can't see hero or enemies
 * behind trees"), as the cards were seen (figmat.ts `xrayMaterial`): a hero always, a foe while it's behind a tree
 * (behindtree.ts). Each on a layer of its own; view3d.ts draws a layer once as a dithered silhouette only where
 * something nearer covers it (`depthFunc` greater), then as itself. Drawing only.
 */
import * as THREE from 'three';

export const HERO_LAYER = 3, FOE_LAYER = 4;

/**
 * A figure's ghost: its own vertex colours (bake3d.ts fuses them in), lifted toward a pale tint, blended half over what
 * hides it. The target's alpha is left as it is (the post pass reads alpha as glow: mats.ts G). `tint`: a foe's ghost
 * leans a little red, a hero's a little cold.
 */
function ghost(tint: [number, number, number]): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexColors: true,
    vertexShader: 'varying vec3 vC; void main(){ vC = vec3(1.0); \n#ifdef USE_COLOR\n vC = color.rgb; \n#endif\n gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 tint; varying vec3 vC;
      void main(){ vec3 c = max(vC, vec3(0.12)); gl_FragColor = vec4(mix(c * 1.25, tint, 0.35), 0.5); }`,
    uniforms: { tint: { value: new THREE.Vector3(...tint) } },
    depthFunc: THREE.GreaterDepth,
    depthWrite: false,
    transparent: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
}
const GHOST_HERO = ghost([0.72, 0.8, 0.92]), GHOST_FOE = ghost([0.9, 0.62, 0.58]);

/** Put a figure on `layer` (0: back to the ordinary pass), its pool and kept parts left as they are. */
export function onLayer<T extends { root: THREE.Object3D }>(f: T, layer: number): T {
  const u = f.root.userData as { layer?: number };
  if ((u.layer ?? 0) === layer) return f;
  u.layer = layer;
  f.root.traverse((o) => !o.userData.keep && o.layers.set(layer));
  return f;
}

/** The ghosts, then the figures themselves (view3d.ts, after the cards' own). */
export function drawSeeThrough(gl: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.Camera): void {
  for (const [layer, mat] of [[HERO_LAYER, GHOST_HERO], [FOE_LAYER, GHOST_FOE]] as const) {
    cam.layers.set(layer);
    scene.overrideMaterial = mat;
    gl.render(scene, cam);
    scene.overrideMaterial = null;
    gl.render(scene, cam);
  }
}
