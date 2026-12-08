/**
 * A hero's figure put in the pose of what the room says it's doing: walking, a swing (a combo's
 * swings alternate sides; a heavy comes over the top), a charge held back, the guard up, a roll, a
 * dash or a blink, hurt, stunned, down. Rough on purpose: the room's numbers stay the truth.
 */
import { EL_COL, heldEl } from '../palette';
import { WEAPONS } from '../../shared/tuning';
import { CLAWS } from '../../shared/claws';
import type { Hero } from '../../sim/types';
import type { HeroFig } from './heroes3d';
import { G, hex } from './mats';
import { flash, rest, walk } from './rig';
import { tapCast, tapGlow } from '../magetap';
import { counterPose } from './counterpose3d';
import { leapPose } from './leappose3d';

const ease = (k: number) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 2;

/** `walked`: how far this hero has walked (tiles), so the stride matches the ground. */
export function poseHero(f: HeroFig, h: Hero, now: number, walked: number): void {
  rest(f);
  f.root.visible = true;
  // (The spear is out on its chain: the hand is empty till it's back, sim/spearchain.ts.)
  f.held.visible = !h.chainOut;
  f.root.rotation.y = Math.atan2(h.fx, h.fy);
  // (A dodge has no actDur: it lasts its kit's dodge.time, sim/hero.ts. Without this every roll, hop and dash stood
  // frozen at its first instant: Kyle 2026-12-07, "the rogue dash in town looks like he's ice skating".)
  const dur = h.actDur > 0 ? h.actDur : h.act === 'roll' ? (h.pounce ? CLAWS.pounce.air : WEAPONS[h.weapon].dodge.time) : 0;
  const k = dur > 0 ? Math.min(1, h.actT / dur) : 0, w = WEAPONS[h.weapon], cls = f.cls, side = h.combo % 2 ? -1 : 1;
  const bow = cls === 'RANGER', caster = cls === 'MAGE';
  // At rest: arms a little forward, a breath.
  f.aR.rotation.x = -0.25;
  f.aL.rotation.x = bow ? -0.5 : -0.2;
  f.mid.position.y += Math.sin(now * 2.2) * 0.008;
  if (h.moving && (h.act === 'idle' || h.act === 'carry')) {
    walk(f, walked * 4.2, 1);
    f.aL.rotation.x += -Math.sin(walked * 4.2) * 0.4;
    f.aR.rotation.x += Math.sin(walked * 4.2) * 0.3;
  }
  if (h.blocking && h.act === 'idle') (f.aL.rotation.x = -1.35), (f.aL.rotation.y = -0.5), (f.aR.rotation.x = -0.6);
  switch (h.act) {
    case 'charge': {
      const shake = Math.sin(now * 40) * 0.03 * Math.min(1, h.actT);
      if (bow) (f.aL.rotation.x = -1.55), (f.aR.rotation.x = -1.4), (f.aR.rotation.z = 0.5 + shake);
      else if (caster) (f.aR.rotation.x = -1.9 + shake), (f.aL.rotation.x = -1.4);
      else (f.aR.rotation.x = -2.7 + shake), (f.mid.rotation.x = -0.15), (f.body.rotation.y = 0.5);
      break;
    }
    case 'attack': {
      const e = ease(k * 1.6), tap = tapCast(h);
      if (bow) (f.aL.rotation.x = -1.55), (f.aR.rotation.x = -1.4 + e * 0.8);
      else if (caster && tap && h.weapon !== 'spellblade') {
        // The quick cast: the focus comes up, the wrist cocked back, then flicks out along the aim.
        if (tap.wind) (f.aR.rotation.x = -1.6 - 0.9 * ease(tap.k)), (f.aR.rotation.z = -0.35 * ease(tap.k)), (f.mid.rotation.x = -0.06 * tap.k);
        else {
          const q = Math.min(1, tap.age / 0.12);
          (f.aR.rotation.x = -1.35 - 0.25 * q), (f.aR.rotation.z = 0.25 * Math.sin(q * Math.PI)), (f.mid.rotation.x = 0.1 * (1 - q));
        }
      } else if (caster && h.weapon !== 'spellblade') (f.aR.rotation.x = -1.6), (f.mid.rotation.x = 0.12 * (1 - e));
      else if (h.heavy || cls === 'HEALER') (f.aR.rotation.x = -3.0 + e * 2.4), (f.mid.rotation.x = 0.25 * e);
      else if (h.weapon === 'spear') (f.aR.rotation.x = -1.5), (f.mid.position.z = -0.2 + e * 0.5), (f.mid.rotation.x = 0.2);
      else {
        f.aR.rotation.x = -1.45;
        f.body.rotation.y = side * (1.1 - e * 2.2);
        f.mid.rotation.x = 0.12;
        if (cls === 'ROGUE') (f.aL.rotation.x = -1.3), (f.aL.rotation.y = -side * 0.8 * e);
      }
      break;
    }
    case 'throw':
      f.aR.rotation.x = -2.8 + ease(k * 1.4) * 2.2;
      break;
    case 'zip':
    case 'bash':
      (f.mid.rotation.x = 0.4), (f.aL.rotation.x = -1.4), (f.aR.rotation.x = -0.8);
      break;
    case 'roll': {
      const kind = w.dodge.kind;
      // The claws' pounce: a low spring in an arc, both claws thrown forward (sim/claws.ts).
      if (h.pounce) (f.mid.rotation.x = 0.55), (f.mid.position.y += Math.sin(k * Math.PI) * 0.35 - 0.1), (f.legs[0].rotation.x = -0.9), (f.legs[1].rotation.x = 0.4), (f.aR.rotation.x = -1.5), (f.aL.rotation.x = -1.5);
      else if (kind === 'blink') (f.mid.scale.y = 1 - Math.sin(k * Math.PI) * 0.8), (f.root.visible = Math.floor(now * 30) % 2 === 0 || k > 0.8);
      // The Rogue's dash: low and driving, the arms swept back, the back leg still pushing off, as he goes and as he
      // comes back (between, he's gone: dashfx3d.ts, a vanish and a reappearing with afterimages between).
      else if (kind === 'dash') (f.mid.rotation.x = 0.95), (f.mid.position.y -= 0.12), (f.legs[0].rotation.x = 0.55), (f.legs[1].rotation.x = -1.05), (f.aR.rotation.x = 1.25), (f.aL.rotation.x = 1.15);
      // A Ranger's hop away keeps facing the threat; aimed forward or to the side (dragged from the button), it's a roll
      // that way instead, turned to it, so it never looks like a jump backwards going forwards (Kyle, 2026-12-07).
      else if (kind === 'backstep' && h.rollDx * h.fx + h.rollDy * h.fy > -0.4)
        (f.root.rotation.y = Math.atan2(h.rollDx, h.rollDy)), (f.mid.rotation.x = k * Math.PI * 2), (f.mid.position.y -= Math.sin(k * Math.PI) * 0.2), (f.legs[0].rotation.x = f.legs[1].rotation.x = -1.2);
      else if (kind === 'backstep') (f.mid.rotation.x = -0.35), (f.mid.position.y += Math.sin(k * Math.PI) * 0.3);
      else (f.mid.rotation.x = k * Math.PI * 2), (f.mid.position.y -= Math.sin(k * Math.PI) * 0.2), (f.legs[0].rotation.x = f.legs[1].rotation.x = -1.2);
      break;
    }
    case 'hurt':
      (f.mid.rotation.x = -0.3), (f.aR.rotation.x = 0.3), (f.aL.rotation.x = 0.3);
      break;
    case 'stun':
      (f.stars.visible = true), (f.stars.rotation.y = now * 3), (f.mid.rotation.z = Math.sin(now * 4) * 0.18), (f.aR.rotation.x = f.aL.rotation.x = 0.2);
      break;
    case 'down':
      (f.mid.rotation.x = -Math.PI / 2), (f.mid.position.y = 0.2), (f.aR.rotation.x = f.aL.rotation.x = -0.3);
      break;
    case 'carry':
      f.aR.rotation.x = f.aL.rotation.x = -2.9;
      break;
    case 'slam':
      f.aR.rotation.x = f.aL.rotation.x = -2.9 + ease(k * 1.3) * 2.2;
      break;
  }
  // The Warrior's LEAP: crouched, up, over and down (leappose3d.ts).
  leapPose(f, h);
  // The COUNTER stance: planted, shield up and forward (counterpose3d.ts).
  counterPose(f, h);
  // A Mage's tip burns in the element its spells are in; brighter primed.
  if (f.tip && caster) f.tip.material = G(hex(EL_COL[heldEl(h)]), h.primed ? 0 : 0.2);
  // A quick cast swells the focus's light as it gathers and flashes it white as it goes (../magetap.ts).
  if (f.tip && caster && h.weapon !== 'spellblade') {
    const tg = tapGlow(h);
    f.tip.scale.setScalar(1 + 0.8 * tg);
    if (tg > 0.6) f.tip.material = G(0xffffff, 0);
  }
  flash(f, h.act === 'hurt' && h.actT < 0.08);
}
