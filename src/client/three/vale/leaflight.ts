/**
 * Lamplight, spells and a drawn bow on what grows: they may lift a leaf no more than two of its own five tones (ramps.ts: two up is
 * about 1.8 times as bright, and the top tones are paler, not stronger). Unbounded, corn by your lantern went neon yellow and grass
 * by frost acid green (2026-12-24, crew-fixview.md). Daylight, stone, timber and the road are lit as before.
 */
import * as THREE from 'three';

/** `lift`: how much brighter than by daylight alone a dark or middling leaf may be, `pale`: one near its top tone already. `grey`: how far toward its own grey it goes at the most. */
export const LEAF = { lift: 1.6, pale: 1.15, grey: 0.22 };

const SPOTS = '#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )';
/** How much of a leaf a pixel is: all of it (`grass`: everything on this material grows), told by its hue (`built`: leaves and corn among stone and wood), or set by the paint itself (`ground`: a float `leafy`). */
type Leafy = 'grass' | 'built' | 'ground';
const WHICH: Record<Leafy, string> = {
  grass: 'float leafy = 1.0;',
  // (Green, or the yellow of straw and corn; not a lit window, which is paler than any ear.)
  built: 'float leafy = max(step(leaf.r * 0.98, leaf.g) * step(leaf.b, leaf.g * 0.8), 1.0 - smoothstep(0.42, 0.52, leaf.b / max(leaf.r, 0.004))) * step(dot(leaf, vec3(0.3, 0.59, 0.11)), 0.77);',
  ground: '',
};

/** The cap itself, just before the light is added up: `lamps` is what the point lights gave this pixel. */
const cap = (which: Leafy) => /* glsl */ `
{
  vec3 leaf = diffuseColor.rgb; ${WHICH[which]}
  const vec3 LUM = vec3(0.3, 0.59, 0.11);
  float own = dot(leaf, LUM), day = max(dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse - lamps, LUM), own * 0.19), lamp = dot(lamps, LUM);
  float room = day * (mix(${LEAF.lift.toFixed(2)}, ${LEAF.pale.toFixed(2)}, smoothstep(0.3, 0.62, own)) - 1.0), k = lamp > room ? room / lamp : 1.0;
  vec3 less = mix(lamps * k, vec3(lamp * k), ${LEAF.grey.toFixed(2)} * clamp(lamp / max(room, 0.001), 0.0, 1.0));
  reflectedLight.directDiffuse += (less - lamps) * leafy;
}
`;

/** Put the cap into a material already banded by post.ts `toonize`. */
export function leafLight<T extends THREE.Material>(m: T, which: Leafy): T {
  const was = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    was.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <lights_fragment_begin>', 'vec3 lamps = vec3(0.0);\n' + THREE.ShaderChunk.lights_fragment_begin.replace(SPOTS, 'lamps = reflectedLight.directDiffuse;\n' + SPOTS))
      .replace('#include <aomap_fragment>', cap(which) + '#include <aomap_fragment>');
  };
  m.customProgramCacheKey = () => key + ':leaf-' + which;
  return m;
}
