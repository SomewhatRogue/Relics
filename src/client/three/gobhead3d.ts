/**
 * A jointed goblin's head (gob3d.ts builds the body), cut hard so it reads at a dozen pixels (Kyle, 2026-12-08: "goblins
 * still don't look sharp enough or dangerous enough"; it was one pale lump with two specks in it): a wedge of a skull
 * with a spined crest down it; a heavy brow in a scowl over one black band of socket, the eyes two slanted embers in
 * it; a hooked nose; a heavy jaw thrust out under a black mouth with a saw of teeth across it and two tusks up from
 * the corners; long ears like blades, dark inside. The butcher's jaw and tusks are bigger. Returns the eyes, so a pose
 * can narrow and flare them (gobface3d.ts).
 */
import type * as THREE from 'three';
import { G } from './mats';
import { K as M } from './pixmat';
import { lump, slab, spike, tube } from './roundparts';

const VOID = G(0x050404), EYE = G(0xff3a20), FANG = M(0xe4dcb8);

/** The saw of teeth: a strip, its lower edge cut into `n` points. */
function saw(w: number, h: number, n: number): [number, number][] {
  const pts: [number, number][] = [[-w, 0], [w, 0]];
  for (let i = 0; i <= n * 2; i++) pts.push([w - (i / (n * 2)) * 2 * w, i % 2 ? -h * 0.2 : -h * (i === 0 || i === n * 2 ? 1.25 : 1)]);
  return pts;
}

export function gobHead(head: THREE.Object3D, skin: THREE.Material, dark: THREE.Material, o: { butcher?: boolean; blind?: boolean }): THREE.Mesh[] {
  const eyes: THREE.Mesh[] = [], k = o.butcher ? 1.35 : 1;
  // The skull: broad at the brow, narrow at the hinge of the jaw, a low peak, a crest of bony spines down the middle.
  tube(head, 0.165, 0.115, 0.23, skin, 0, 0.07, 0, 0.88);
  spike(head, 0.165, 0.09, skin, 0, 0.23, -0.01, 0, 0, 5);
  for (const [y, z, h] of [[0.27, 0.06, 0.07], [0.3, -0.02, 0.09], [0.26, -0.1, 0.08], [0.18, -0.16, 0.07]] as const) spike(head, 0.03, h, dark, 0, y, z, -0.7, 0, 4);
  // The brow: one heavy ridge in a scowl (low in the middle), thrust out over the sockets.
  slab(head, [[-0.18, 0.05], [0.18, 0.05], [0.15, -0.015], [0, -0.055], [-0.15, -0.015]], 0.1, dark, 0, 0.165, 0.13);
  // One black band of socket under it, an ember slanted in each end.
  slab(head, [[-0.15, 0.035], [0.15, 0.035], [0.12, -0.035], [-0.12, -0.035]], 0.03, VOID, 0, 0.095, 0.165).castShadow = false;
  if (!o.blind) for (const s of [1, -1]) {
    const eye = lump(head, [0.05, 0.03, 0.03], EYE, s * 0.082, 0.095, 0.185, 0, s * 0.4);
    eye.castShadow = false;
    eyes.push(eye);
  }
  // The nose hooked down over the mouth.
  spike(head, 0.035, 0.13, dark, 0, 0.0, 0.18, 2.0, 0, 4);
  // The jaw: a heavy block thrust out past the face, a point of chin under it; the mouth a black slot above it.
  slab(head, [[-0.135 * k, 0.03], [0.135 * k, 0.03], [0.1 * k, -0.075 * k], [-0.1 * k, -0.075 * k]], 0.2, dark, 0, -0.105, 0.07);
  spike(head, 0.06, 0.1, dark, 0, -0.2, 0.1, 2.8, 0, 4);
  slab(head, [[-0.12, 0.03], [0.12, 0.03], [0.12, -0.03], [-0.12, -0.03]], 0.02, VOID, 0, -0.045, 0.172).castShadow = false;
  // Teeth: a saw down from above, two tusks up from the corners of the jaw.
  slab(head, saw(0.11, 0.05, 4), 0.016, FANG, 0, -0.018, 0.186);
  for (const s of [1, -1]) spike(head, 0.024 * k, 0.1 * k, FANG, s * 0.1 * k, -0.035, 0.175, 0, s * 0.12, 4);
  // Ears: long blades out from the sides of the skull, the tips a little down; a darker blade laid inside each.
  for (const s of [1, -1]) {
    const ear = spike(head, 0.062, 0.4, skin, s * 0.33, 0.04, -0.04, 0, -s * 1.75, 4), inner = spike(head, 0.036, 0.28, dark, s * 0.28, 0.035, -0.005, 0, -s * 1.75, 4);
    for (const e of [ear, inner]) (e.rotation.order = 'YXZ'), (e.rotation.y = s * 0.15);
  }
  return eyes;
}
