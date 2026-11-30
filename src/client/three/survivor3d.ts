/**
 * The freed (sim/survivors.ts) on the jointed townsfolk's body (villager3d.ts), so they stand among the jointed heroes
 * at a person's size, not the card's small peasant: a working look each (by id), facing the way they walk. Freed, both
 * hands up in thanks a moment; led on a rope, hands bound in front; hurt, a flash; killed, they go over and lie where
 * they fell; brought home, they walk off and are gone. The card still says their thanks and shows the sparks and the
 * cutting-loose ring (captives.ts `drawSurvivor` with no body). A false prisoner, the netted, the eaten and the burned
 * to ash stay on the card. Drawing only.
 */
import type { Survivor } from '../../sim/types';
import type { Npc } from '../../shared/arena';
import { SURVIVOR } from '../../shared/tuning';
import { ROUTE1 } from './route1';
import { flashFig } from './tell3d';
import { makeVillager, poseVillager, type VillagerFig } from './villager3d';

const SORTS = ['survivor', 'farmer', 'villager', 'labourer', 'digger'];
export const survivorLook = (s: Survivor) => SORTS[(s.id - 1 + SORTS.length) % SORTS.length];
/** Drawn jointed (else the card draws all of them). */
export const route1Survivor = (s: Survivor) => ROUTE1 && !s.gone && s.tearAt === undefined && !s.netted && !(s.dead && (s.eaten || s.ashed));

export const makeSurvivor = (s: Survivor): VillagerFig => makeVillager(survivorLook(s));

/** Facing per survivor: the way they last walked (the room keeps only left or right). */
const faces = new Map<number, { x: number; y: number; fx: number; fy: number }>();

/** `t` the room's time (when they were freed, hurt, killed, brought home), `now` the drawing clock. */
export function poseSurvivor(f: VillagerFig, s: Survivor, x: number, y: number, t: number, now: number, walked: number): void {
  let fc = faces.get(s.id);
  if (!fc) faces.set(s.id, (fc = { x, y, fx: s.fx < 0 ? -1 : 1, fy: 0.3 }));
  const dx = x - fc.x, dy = y - fc.y, d = Math.hypot(dx, dy);
  if (d > 0.02) Object.assign(fc, { fx: dx / d, fy: dy / d });
  Object.assign(fc, { x, y });
  const n: Npc = { x, y, name: '', talk: '', look: survivorLook(s), walking: s.moving && !s.dead };
  poseVillager(f, n, fc.fx, fc.fy, x, now, s.dead ? 0 : walked);
  f.root.rotation.set(0, Math.atan2(fc.fx, fc.fy), 0, 'YXZ');
  const since = t - s.at;
  if (s.dead) {
    // Over in a moment, then flat on the back where they fell.
    const k = Math.min(1, (t - s.deadAt) / 0.3);
    f.root.rotation.x = -k * (Math.PI / 2);
    f.root.position.y = k * 0.12;
    f.aR.rotation.x = f.aL.rotation.x = -0.4 * k;
  } else if (s.led) {
    // Hands bound in front, the head down.
    (f.aR.rotation.x = f.aL.rotation.x = -0.75), (f.aR.rotation.z = 0.35), (f.aL.rotation.z = -0.35), (f.head.rotation.x = 0.3);
  } else if (since < 1.2 && !s.stay) {
    // Both hands up: thank you.
    const w = Math.sin(now * 12) * 0.15;
    (f.aR.rotation.x = -2.7 + w), (f.aL.rotation.x = -2.7 - w), (f.aR.rotation.z = -0.2), (f.aL.rotation.z = 0.2);
  }
  flashFig(f.root, t - s.hitAt < 0.12);
  // Brought home: they walk off toward the way in and are gone.
  f.root.visible = s.home < 0 || t - s.home < SURVIVOR.walkOff * 0.6;
}
