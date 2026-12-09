/**
 * The Doorkeepers posed (doorkeep3d.ts builds them; the blows are in doorkeepmoves3d.ts). Read live from `e.boss`:
 *  - WALL holds its door square in front, both arms round it, and walks slow and squared up; MOVER carries its door
 *    out at its side, edge on, ready to swing, and walks heavy and quicker. (They swap jobs, so it's read each frame.)
 *  - The door is swung out flat to the side while it's open (sim/doorwall.ts doorShut false: after a blow, stunned,
 *    staggered, after a lock); knocked DOWN it lies on the floor beside the keeper. Cut straps show bare wood.
 *  - Phase 2 (the partner dead): the survivor carries both doors, one behind the other, its eyes burning red with a
 *    red heat flickering off its shoulders; a roar (roarUntil) throws the head back, arms wide.
 *  - Stunned: stars, swaying, head hung, the door lowered open. Dead: down on its side, the door dropped beside it,
 *    sinking away. A burst, shatter or drown death returns false (nothing to show).
 *  - The teeth (doorkeepteeth3d.ts): sat down before the fight, the entrance, the second half's roar and the one left
 *    alone taking up both doors.
 */
import { deathPose } from './death3d';
import type { Enemy } from '../../sim/types';
import { DOORKEEPERS } from '../../shared/tuning';
import { doorShut } from '../../sim/doorwall';
import type { FoeFig } from './goblins3d';
import type { KeeperFig } from './doorkeep3d';
import { CHAR, FLASH, ICE } from './mats';
import { HIT_FLASH, flash, rest, walk } from './rig';
import { jolt } from './bossjolt3d';
import { guard, keeperMove, put } from './doorkeepmoves3d';
import { enterPose, roarPose, sitPose } from './doorkeepteeth3d';

export function poseKeeper(fig: FoeFig, e: Enemy, t: number, now: number, walked: number): boolean {
  const f = fig as KeeperFig, b = e.boss;
  if (!b) return false;
  rest(f);
  for (const d of f.doors) d.visible = false;
  f.floor.visible = false;
  f.sack.visible = false;
  f.head.visible = true;
  f.root.position.y = 0;
  f.tor.rotation.set(f.hunch, 0, 0);
  f.head.rotation.set(0, 0, 0);
  const two = b.phase === 2, mover = b.job === 'move', a = e.attack;
  const u = f.root.userData as { yaw?: number; yt?: number };
  // Turning to follow you at the keeper's own pace (the wall slowest); a blow's facing is locked by the room.
  const want = Math.atan2(e.fx, e.fy), dt = u.yt === undefined ? 0 : Math.min(0.1, now - u.yt);
  u.yt = now;
  if (u.yaw === undefined || (e.act === 'attack' && (a?.t ?? 1) > 0.05) || e.act === 'dead') u.yaw = want;
  else {
    const d = Math.atan2(Math.sin(want - u.yaw), Math.cos(want - u.yaw)), rate = (mover ? DOORKEEPERS.turn.move : DOORKEEPERS.turn.wall) * dt;
    u.yaw += Math.max(-rate, Math.min(rate, d));
  }
  f.root.rotation.y = u.yaw;
  // Phase 2: burning eyes, heat off the shoulders.
  f.calm.visible = !two;
  f.mad.visible = two;
  f.heat.visible = two;
  if (two) f.heat.scale.set(1, 0.7 + 0.4 * Math.abs(Math.sin(now * 9)), 1);
  strapsShow(f, b.straps);
  if (e.act === 'dead') return dead(f, e, t);
  // Sat down with the stores till it sees you; then up, the door overhead, and down (the entrance).
  const entering = (b.enterUntil ?? -9) > t;
  if (e.alert === false || entering) {
    if (entering) enterPose(f, DOORKEEPERS.enter.time - (b.enterUntil! - t), now);
    else sitPose(f, now);
    return flash(f, t - e.hitAt < HIT_FLASH, FLASH, true), true;
  }
  const down = b.downUntil > t, shut = doorShut(e, t), stunned = e.act === 'stunned', flinch = e.act === 'flinch' || b.stagUntil > t;
  // Walking: a heavy plod, the wall slow, the mover quicker.
  if (e.moving && e.act === 'chase') {
    walk(f, walked * (mover ? 2.6 : 2.0), 1);
    f.mid.rotation.z = Math.sin(walked * (mover ? 2.6 : 2.0)) * 0.05;
  } else f.mid.position.y += Math.sin(now * 1.6) * 0.008;
  // The doors at rest: square in front (wall), at the side edge on (mover), swung out flat (open), or on the floor (down).
  if (down) {
    f.floor.visible = true;
    f.floor.position.set(0.85, 0.05, 0.1);
    f.floor.rotation.set(-Math.PI / 2, 0.3, 0);
    f.aL.rotation.set(-0.2, 0, 0.3);
    f.aR.rotation.set(-0.2, 0, -0.3);
  } else if (shut) {
    if (mover) {
      put(f, 0, 0.5, 0.45, 0.16, 1.15);
      f.aL.rotation.set(-0.5, 0, 0.7);
      f.aR.rotation.set(-0.2, 0, -0.15);
    } else {
      guard(f);
      put(f, 0, 0, 0.45, 0.4);
    }
    if (two) put(f, 1, mover ? -0.5 : 0.04, 0.48, mover ? 0.16 : 0.3, mover ? -1.15 : 0);
  } else {
    put(f, 0, 0.8, 0.45, 0.1, Math.PI / 2, 0, 0.1);
    if (two) put(f, 1, -0.8, 0.45, 0.1, -Math.PI / 2, 0, -0.1);
    f.aL.rotation.set(-0.2, 0, 1.3);
    f.aR.rotation.set(-0.2, 0, two ? -1.3 : -0.2);
  }
  if (a && e.act === 'attack') keeperMove(f, a, now, two);
  // A roar: the head thrown back, shaking; the second half's beats its door, the one left alone takes up both.
  if (b.roarUntil > t) roarPose(f, e, t, now);
  if (flinch && e.act !== 'attack') (f.mid.rotation.x = -0.3), (f.head.rotation.x = 0.3);
  if (stunned) {
    f.stars.visible = true;
    f.stars.rotation.y = now * 3;
    f.mid.rotation.z = Math.sin(now * 4) * 0.2;
    f.head.rotation.x = 0.5;
    f.aL.rotation.x = 0.2;
    for (const d of f.doors) d.position.y = 0.3;
  }
  // Flying through the air (knocked hard): tumbling.
  if ((e.air ?? 0) > 0 && !a) f.root.position.y = 0.3;
  const frozen = e.frozenUntil > t;
  flash(f, frozen || t - e.hitAt < HIT_FLASH, frozen ? ICE : FLASH, true);
  jolt(f, e, t);
  return true;
}

/** Straps still on or cut to bare wood, on the held doors and the one on the floor. */
function strapsShow(f: KeeperFig, cut: number): void {
  f.doors.forEach((_, i) => [0, 1].forEach((k) => ((f.ironOn[i][k].visible = cut <= k), (f.bare[i][k].visible = cut > k))));
  [0, 1].forEach((k) => ((f.floorIron[k].visible = cut <= k), (f.floorBare[k].visible = cut > k)));
}

/**
 * Dead: as the blow killed it (death3d.ts: in two, the head off, an arm off, burst, or down on its face), the eyes and
 * heat out. With no blow to show (died by other means): down on its side, the door dropped beside it, sinking away.
 */
function dead(f: KeeperFig, e: Enemy, t: number): boolean {
  f.calm.visible = f.mad.visible = f.heat.visible = false;
  if (e.death === 'shatter' || e.death === 'drown') return false;
  if (e.death !== '') return rest(f), deathPose(f, e, t);
  const left = e.actDur - e.actT;
  if (left <= 0) return false;
  f.mid.rotation.z = Math.PI / 2;
  f.mid.position.y = 0.16;
  f.aL.rotation.set(0, 0, 0.5);
  f.aR.rotation.set(0.3, 0, -0.3);
  f.floor.visible = true;
  f.floor.position.set(-0.75, 0.05, 0.3);
  f.floor.rotation.set(-Math.PI / 2, -0.4, 0);
  if (left < 0.8) f.root.position.y = -0.5 * (1 - left / 0.8);
  return true;
}
