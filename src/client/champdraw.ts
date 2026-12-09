/**
 * A champion on screen (shared/champions.ts; sim/champion.ts, champmove.ts). It is a BIG ONE of its body drawn
 * bigger again (its `scale`, strawman.ts), its two affixes on it as on any elite (elitedraw.ts), and here the mark
 * of its move, the very thing the meaty sort it took the move from carries (meatydraw.ts, meatydraw2.ts), so a
 * player who has met that sort knows what is coming: the Swingle's flail (whirled through the wind-up, dragging
 * while it reels), the Pouncer's claws, the Forker's pitchfork along its facing, the Kegman's keg on its back
 * (spitting sparks once it is lit). Over its head its name, where a BIG ONE's tag would be (pacedraw.ts asks).
 * And the effects and sounds of its coming: the way it comes by lit and ringed through its call, its name called
 * as it comes in with a shake and a roar, a fanfare as it falls. Drawing only.
 */
import { CHAMPION, type ChampId } from '../shared/champions';
import { champName } from '../shared/championwords';
import type { Enemy, FightEvent } from '../sim/types';
import type { Ctx } from './draw';
import type { Fx } from './fx';
import { drawMeatyKit } from './meatydraw';
import { drawMeatyKit2 } from './meatydraw2';
import { sfx } from './sfx';
import { butcher } from './voices';

const AS: Record<ChampId, 'swingle' | 'pouncer' | 'forker' | 'kegman'> = { flail: 'swingle', leap: 'pouncer', lane: 'forker', keg: 'kegman' };
export const CHAMP_TAG = '#ff9a6a';

/** The name over a champion (pacedraw.ts draws it where a BIG ONE's tag goes), or null. */
export const champTag = (e: Enemy) => (e.champ ? champName(e.champ.id) : null);

/** The mark of its move, on its body. `x`, `y`: its feet. */
export function drawChampMark(c: Ctx, e: Enemy, x: number, y: number): void {
  if (!e.champ || e.act === 'dead') return;
  const f = e.fx < -0.2 ? -1 : 1, a = e.attack, mine = a?.champ === e.champ.id, wind = mine && a && a.t < a.windup ? a.t / a.windup : 0;
  const as = { ...e, variant: AS[e.champ.id], attack: mine ? a : null } as Enemy, hx = x + f * 5, hy = y - 8;
  if (e.champ.id === 'flail' || e.champ.id === 'lane') drawMeatyKit(c, as, x, y, hx, hy, f, wind);
  else drawMeatyKit2(c, as, x, y, hx, hy, f, wind, c.t ?? c.now);
}

/** Its coming and its fall. True if it was one of these (and has been drawn). */
export function champFx(fx: Fx, ev: FightEvent, x: number, y: number): boolean {
  if (ev.k === 'champcall') {
    // The way it comes by: lit warm through the call, rings going out of it, dust off the ground.
    const t = CHAMPION.enter.call;
    fx.flashes.push({ x, y: y - 10, r: 80, i: 1.1, c: [1, 0.5, 0.25], life: t, max: t });
    for (let i = 0; i < 6; i++) fx.rings.push({ x, y: y - 6, life: 0.3 + i * 0.18, max: 0.3 + i * 0.18, col: i % 2 ? '#ffd27a' : '#ff8a4a', size: 12 + i * 7 });
    fx.burst(x, y - 2, 12, ['#c8b090', '#8a6a40', '#e8dcc0'], 60, false, 200, true);
    fx.shake = Math.max(fx.shake, 2.5);
    return true;
  }
  if (ev.k === 'champion') {
    fx.say(x, y - 52, champName(ev.id), CHAMP_TAG, 2.2);
    fx.burst(x, y - 16, 18, ['#e8501f', '#ffb0a0', '#ffffff'], 80, true);
    fx.flashes.push({ x, y: y - 12, r: 70, i: 1.2, c: [1, 0.7, 0.45], life: 0.3, max: 0.3 });
    fx.shake = Math.max(fx.shake, 6);
    return true;
  }
  if (ev.k === 'champdead') {
    fx.burst(x, y - 12, 20, ['#ffd27a', '#fff1b0', '#ffffff'], 90, true);
    fx.shake = Math.max(fx.shake, 4);
    return true;
  }
  return false;
}

export function champSound(ev: FightEvent): boolean {
  if (ev.k === 'champcall') return sfx.rumble(), butcher.growl(), true;
  if (ev.k === 'champion') return sfx.boom(), butcher.roar(true), true;
  if (ev.k === 'champdead') return sfx.fanfare(), true;
  return false;
}
