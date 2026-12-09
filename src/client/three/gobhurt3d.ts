/**
 * A jointed goblin staggered, and one thrown off its feet (docs/design/teeth.md 13; Kyle, 2026-12-08). It swayed
 * upright under a ring of turning stars, dizzy and cute, and a thrown one spun end over end like a toy.
 *  - Staggered (the room's `stunned`): no stars, no sway. Feet planted wide, hips dropped, listing to one side and
 *    held there, the blade still out toward you, the free hand clutched across its gut, the head hanging; its chest
 *    heaves in two hard steps and every so often the head jerks up to glare. Hurt, and still dangerous.
 *  - Thrown (knocked hard, or flung through the air): laid out flat along the throw, stiff, the limbs trailing, no
 *    spin; and where the throw ends it SLAMS: flat on the ground that frame, limbs flung wide, and it lies there
 *    while the room holds it stunned, getting to the brace only for the last third of a second.
 */
import type { Enemy } from '../../sim/types';
import type { FoeFig } from './goblins3d';

/** How fast (tiles a second) counts as thrown, as foepose3d.ts has it; the last of a stun spent getting up (s). */
const THROWN = 6, UP = 0.35;

/** The brace. */
export function hurt(f: FoeFig, e: Enemy, now: number, hunch: number): void {
  const my = f.mid.userData.y as number, glare = Math.floor(now * 2.5 + e.id * 0.37) % 4 === 3, heave = Math.floor(now * 5 + e.id) % 2 ? 0.07 : 0;
  f.stars.visible = false;
  // (Still on its feet: bent over it looked like a thing crawling, from this high camera.)
  const side = e.id % 2 ? 1 : -1;
  f.mid.rotation.set(0.05, 0, side * 0.2);
  f.mid.position.set(0, my - 0.06, 0);
  f.tor.rotation.set(hunch + 0.18 - heave, 0, side * 0.15);
  f.legs[0].rotation.set(-0.5, 0, 0.2);
  if (f.legs[1]) f.legs[1].rotation.set(0.45, 0, -0.2);
  f.aR.rotation.set(-0.95, 0, -0.45);
  f.aL.rotation.set(-0.95 + heave, 0, -0.9);
  f.head.rotation.set(glare ? -0.55 : 0.3, 0, glare ? 0 : -side * 0.25);
}

/**
 * Thrown, or lying where the throw slammed it down. True when this pose is the whole of it (nothing else to lay over).
 * `away`: it goes back first (the usual way, knocked from the front); else it was thrown on from behind, face first.
 */
export function thrown(f: FoeFig, e: Enemy, t: number, hunch: number): boolean {
  const u = f.root.userData as { thrown?: { away: boolean; down: number } }, sp = Math.hypot(e.kvx, e.kvy), air = (e.air ?? 0) > 0;
  if (sp > THROWN || air) {
    const away = sp > 0.1 ? e.kvx * e.fx + e.kvy * e.fy <= 0 : u.thrown?.away ?? true, s = away ? -1 : 1;
    u.thrown = { away, down: -1 };
    f.stars.visible = false;
    f.root.position.y = 0.22;
    f.mid.rotation.set(s * 1.3, 0, 0);
    f.tor.rotation.x = hunch - 0.3;
    f.head.rotation.x = s * -0.5;
    // (Limbs left behind by the throw: out toward where it came from.)
    f.aR.rotation.set(s * 1.1, 0, -0.5);
    f.aL.rotation.set(s * 1.3, 0, 0.6);
    f.legs[0].rotation.set(s * 0.7, 0, 0.15);
    if (f.legs[1]) f.legs[1].rotation.set(s * 0.35, 0, -0.15);
    return true;
  }
  const th = u.thrown;
  if (!th) return false;
  if (th.down < 0) th.down = t;
  // Lying where it came down, only while the room holds it (stunned, a flinch): a goblin the room has moving gets up.
  const held = e.act === 'stunned' || e.act === 'flinch', left = e.actDur - e.actT;
  if (!held || left < UP || t - th.down > 4) return void (u.thrown = undefined), false;
  const s = th.away ? -1 : 1, hitGround = t - th.down < 0.07;
  f.stars.visible = false;
  f.mid.rotation.set(s * 1.52, 0, 0);
  f.mid.position.set(0, 0.13, 0);
  f.tor.rotation.x = hunch - 0.35;
  f.head.rotation.x = hitGround ? s * 0.5 : s * -0.1;
  // (The frame it lands the limbs are still up; the next they are down, flung wide.)
  const up = hitGround ? 0.7 : 0;
  f.aR.rotation.set(s * up, 0, -1.35);
  f.aL.rotation.set(s * up, 0, 1.45);
  f.legs[0].rotation.set(s * up * 0.8, 0, 0.4);
  if (f.legs[1]) f.legs[1].rotation.set(s * up * 0.4, 0, -0.3);
  return true;
}
