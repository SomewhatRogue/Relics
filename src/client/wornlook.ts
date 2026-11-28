/**
 * The head, hands and feet on the hero (docs/design/paper-doll.md slice 3; Kyle, 2026-11-28: "changing armor,
 * helmet etc changes your character look"), by weight, in armourlook.ts's colours so a tier tints them the same:
 * - head: a hood (leather, over the crown and down both sides, the face left open, falling to the shoulders as a
 *   cloak's top), a mail coif (the crown and sides in mail), a helm (plate over the crown and cheeks). For now a
 *   recolour inside the head's own outline, so over a class's hat it reads faintly: drawn headgear is next.
 * - hands: the hand rows of each arm: leather gloves, mail mittens, plate gauntlets with a bright knuckle row.
 * - feet: the bottom two rows of each leg: leather boots, shod boots with an iron toe, plate sabatons.
 * The body piece's own paint comes first (armourlook.ts); these fill what it leaves. Drawing only.
 */
import type { ArmourLook } from '../shared/gearlook';
import type { JointKind } from './joints';

export interface WornLooks { h: ArmourLook | null; g: ArmourLook | null; f: ArmourLook | null }
const PLATE = ['#6a727c', '#8a929c', '#aab2be'], MAIL = ['#6a727c', '#9aa4ae'], LEATHER = ['#4a3420', '#8b6a3a'];

/** A worn piece's colour at a pixel of a part, or none. `rows`: the part's height; `cx`: 0 at its left, 1 at its right. */
export function paintWorn(kind: JointKind, w: WornLooks, r: number, rb: number, rows: number, cx: number, x: number, t: number): string | null {
  const side = cx < 0.22 || cx > 0.78;
  if (w.h && kind === 'head') {
    if (w.h.weight === 'light') return r < 2 || side ? LEATHER[r === 0 || t > 1 ? 1 : 0] : null;
    if (w.h.weight === 'medium') return r < 2 || side ? MAIL[(x + r) % 2] : null;
    // The helm: the crown and the cheeks down to the jaw (a nasal read as a stripe on the face: left out).
    if (r < 3) return PLATE[r === 0 ? 2 : Math.min(1, t)];
    return side && rb > 0 ? PLATE[Math.min(1, t)] : null;
  }
  // The hood falls to the shoulders: a cloak's top over the neck of whatever's worn under it.
  if (w.h?.weight === 'light' && kind === 'torso' && r < 1) return LEATHER[0];
  if (w.g && (kind === 'arm' || kind === 'back') && rb < 2) {
    if (w.g.weight === 'heavy') return rb === 1 ? PLATE[2] : PLATE[Math.min(1, t)];
    if (w.g.weight === 'medium') return MAIL[(x + rb) % 2];
    return LEATHER[rb ? 1 : 0];
  }
  if (w.f && (kind === 'legL' || kind === 'legR') && rb < 2) {
    if (w.f.weight === 'heavy') return rb === 1 ? PLATE[2] : PLATE[Math.min(1, t)];
    // Shod: an iron toe on the leather, toward the front of the foot.
    if (w.f.weight === 'medium') return (cx > 0.6) ? MAIL[1] : LEATHER[0];
    return LEATHER[rb ? 1 : 0];
  }
  return null;
}
