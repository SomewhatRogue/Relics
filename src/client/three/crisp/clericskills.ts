/** The crisp Cleric's skills as key poses, by kit (`coil`, `go` as it takes, `after`): SANCTUARY, what he fights with stood up and driven into the ground before him, the light going out over it; CHAIN, the censer (or the flail) thrown out ahead and hauled back; LIGHT, folded over the coals, then the censer high and open. */
import type { Cast } from './castkeys';
import type { ClericKit } from './clericarms';
import { READY_C, lit } from './clerickeys';
import { K } from './knightkeys';

export interface Rites { sanctuary: Cast; chain: Cast; light: Cast }
const made: Partial<Record<ClericKit, Rites>> = {};
export function rites(kit: ClericKit): Rites {
  const B = K({ sh: [0, 0, 0], face: lit(0, 0.5) }, READY_C[kit]), flail = kit === 'flail';
  /** How high his fist is with the end of it on the ground. */
  const stood = kit === 'censer' ? 0.97 : 0.65;
  const DEEP = K({ pel: [0, 0.62, -0.02], pr: [0.14, 0, 0], ch: [0.44, 0, 0], hd: [0.05, 0, 0], eR: [-1, 0, -0.1], fL: [0.2, 0, 0.26, 0, 0.3], fR: [-0.21, 0, -0.2, 0.15, -0.7] }, B);
  const UP = K({ pel: [0, 0.92, -0.02], pr: [-0.05, -0.1, 0], ch: [-0.16, -0.1, 0], hd: [-0.16, 0, 0], eR: [-1, 0, 0], eL: [1, 0, 0] }, B);
  return (made[kit] ??= {
    sanctuary: flail
      ? { // (His bare palm to the ground.)
        coil: K({ hL: [0.28, 1.9, 0.14], hR: [-0.5, 1.3, 0.06], wR: [-0.5, 0.8, 0.2], face: lit(0, 0, 0.9) }, UP),
        go: K({ pel: [0, 0.48, 0.02], ch: [0.62, -0.1, 0], hL: [0.12, 0.36, 0.56], eL: [1, 0.1, 0], hR: [-0.56, 1.06, -0.1], wR: [-0.6, 0.7, -0.3], fL: [0.2, 0, 0.3, 0, 0.3], fR: [-0.2, 0.02, -0.34, 0.9, -0.4], face: lit(0, 0, 1.5) }, DEEP),
        after: K({ pel: [0, 0.52, 0.01], ch: [0.55, -0.1, 0], hL: [0.14, 0.42, 0.56], eL: [1, 0.1, 0], hR: [-0.55, 1.04, -0.06], wR: [-0.6, 0.7, -0.3], fL: [0.2, 0, 0.3, 0, 0.3], fR: [-0.2, 0.02, -0.34, 0.8, -0.4], face: lit(0, 0, 0.8) }, DEEP),
      }
      : {
        coil: K({ hR: [-0.42, 1.78, 0.2], wR: [-0.02, -1, 0.06], hL: [0.46, 1.46, 0.24], face: lit(0.5, 0.8) }, UP),
        go: K({ hR: [-0.46, stood, 0.36], wR: [0, -1, 0.04], hL: [0.6, 1.16, 0.12], eL: [0.6, -0.4, -0.5], sh: [0.6, 0.1, -0.2], face: lit(1.2, 1, 0.6) }, DEEP),
        after: K({ hR: [-0.46, stood + 0.01, 0.36], wR: [0, -1, 0.04], hL: [0.56, 1.08, 0.16], eL: [0.7, -0.3, -0.5], face: lit(0.6, 0.8) }, DEEP),
      },
    chain: flail
      ? {
        coil: K({ pel: [0, 0.79, -0.08], pr: [0, -0.5, 0], ch: [-0.02, -0.85, 0], hR: [-0.5, 1.46, -0.2], wR: [-0.35, 0.6, -0.7], eR: [-0.9, 0, -0.5], hL: [0.14, 1.3, 0.46], sh: [-0.3, 0.1, -0.7] }, B),
        go: K({ pel: [0, 0.74, 0.18], pr: [0.06, 0.1, 0], ch: [0.28, 0.2, 0], hR: [-0.26, 1.42, 0.68], wR: [0, 0.12, 0.99], eR: [-0.9, -0.4, 0], hL: [0.48, 1.12, -0.12], sh: [0.02, 0.05, 1], fL: [0.18, 0, 0.5, 0, 0.05], fR: [-0.2, 0, -0.26, 0.45, -0.6] }, B),
        after: K({ pel: [0, 0.78, -0.08], pr: [-0.04, -0.3, 0], ch: [-0.1, -0.55, 0], hR: [-0.46, 1.16, 0.04], wR: [-0.3, 0.5, 0.8], eR: [-0.8, 0, -0.7], hL: [0.24, 1.2, 0.4] }, B),
      }
      : {
        coil: K({ pel: [0, 0.79, -0.08], pr: [0, 0.4, 0], ch: [0, 0.75, 0], hd: [0.02, 0.05, 0], hL: [0.56, 1.36, -0.2], eL: [0.8, 0, -0.6], sh: [0.3, 0, -0.75], hR: [-0.3, 1.18, 0.4], wR: [-0.3, 0.9, 0.3], face: lit(0, 1) }, B),
        go: K({ pel: [0, 0.74, 0.18], pr: [0.06, -0.1, 0], ch: [0.28, -0.25, 0], hL: [0.24, 1.42, 0.7], eL: [0.9, -0.4, 0], sh: [0, 0.05, 1], hR: [-0.56, 1.14, -0.1], wR: [-0.6, 0.7, -0.35], eR: [-0.7, 0, -0.7], fL: [0.18, 0, 0.5, 0, 0.05], fR: [-0.2, 0, -0.26, 0.45, -0.6], face: lit(0, 1.4) }, B),
        after: K({ pel: [0, 0.78, -0.08], pr: [-0.04, 0.3, 0], ch: [-0.1, 0.5, 0], hL: [0.46, 1.2, 0.02], eL: [0.8, 0, -0.7], hR: [-0.42, 1.24, 0.24], wR: [-0.3, 0.9, 0.3], face: lit(0, 0.7) }, B),
      },
    light: {
      coil: K({ pel: [0, 0.7, 0], pr: [0.1, 0.1, 0], ch: [0.44, 0.1, 0], hd: [0.3, 0, 0], hL: [0.16, flail ? 1.1 : 1.36, 0.46], eL: [0.9, -0.3, 0], hR: [-0.34, 1.06, 0.3], eR: [-0.9, -0.1, -0.2], face: flail ? lit(0, 0, 0.5) : lit(0.2, 1, 0.15) }, B),
      go: K({ pel: [0, 0.93, 0], pr: [-0.05, 0, 0], ch: [-0.18, 0, 0], hd: [-0.26, 0, 0], hL: [0.42, 1.9, 0.1], eL: [1, 0, 0], hR: [-0.6, 1.3, 0.04], wR: [-0.75, 0.6, 0.1], eR: [-0.6, -0.5, -0.5], fL: [0.2, 0, 0.12, 0.15, 0.4], fR: [-0.2, 0, -0.1, 0.15, -0.6], face: flail ? lit(0, 0, 2) : lit(0.6, 1, 1.9) }, B),
      after: K({ pel: [0, 0.89, 0], ch: [-0.1, 0, 0], hd: [-0.14, 0, 0], hL: [0.44, 1.86, 0.1], eL: [1, 0, 0], hR: [-0.56, 1.2, 0.08], wR: [-0.6, 0.75, 0.2], eR: [-0.6, -0.4, -0.6], fL: [0.2, 0, 0.12, 0, 0.4], fR: [-0.2, 0, -0.1, 0, -0.6], face: flail ? lit(0, 0, 1) : lit(0.2, 1, 0.8) }, B),
    },
  });
}
