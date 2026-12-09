/**
 * What the self-play bot does in a room with nothing left to fight (client/selfplay.ts asks): the room's own work, as a
 * player does it. A cage, a larder rack or a den is broken with the kit; a spider nest is set alight (GRAB, held
 * still till it catches); then the way on, once it is open, with whoever was freed following.
 * Returns the moves to add to a resting Intent, or null when there is nothing it knows how to do.
 */
import { HERO, NEST, WEAPONS } from '../../shared/tuning';
import { isDead } from '../damage';
import { wayTo } from '../pathing';
import type { ArenaRoom } from '../room';
import { torchable } from '../torch';
import type { Hero, Intent } from '../types';
import type { Seq } from './brain';

type Spot = { x: number; y: number; how: 'smash' | 'burn' | 'wait' };

/** The nearest piece of the room's work to `h`. */
function nearest(room: ArenaRoom, h: Hero): Spot | null {
  const out: Spot[] = [];
  for (const p of room.props) if ((p.kind === 'cage' || p.kind === 'larder') && !p.broken) out.push({ x: p.x, y: p.y, how: 'smash' });
  for (const e of room.enemies) if (e.kind === 'nest' && !isDead(e)) out.push({ x: e.x, y: e.y, how: e.ashAt ? 'wait' : 'burn' });
  // (A den is chipped down like any wooden wall: the nearest point of it.)
  for (const b of room.map.blocks) if (b.kind === 'den' && !b.ruined) out.push({ x: Math.max(b.x, Math.min(b.x + b.w, h.x)), y: Math.max(b.y, Math.min(b.y + b.h, h.y)), how: 'smash' });
  const d = (s: Spot) => Math.hypot(s.x - h.x, s.y - h.y);
  return out.length ? out.reduce((a, b) => (d(b) < d(a) ? b : a)) : null;
}

/** This tick's moves for a bot with nothing to fight. `open`: the way on is open (or the bot is indoors and should come out). */
export function chore(room: ArenaRoom, h: Hero, s: Seq, open: boolean): Partial<Intent> | null {
  const now = room.time, job = nearest(room, h);
  const walk = (x: number, y: number): Partial<Intent> => {
    const wp = wayTo({ x: h.x, y: h.y, radius: HERO.radius, z: h.z }, x, y);
    return { mx: wp.x - h.x, my: wp.y - h.y };
  };
  if (job) {
    const d = Math.hypot(job.x - h.x, job.y - h.y), aim = { ax: job.x - h.x, ay: job.y - h.y };
    // (A nest alight: stood by till it is ash.)
    if (job.how === 'wait') return aim;
    if (job.how === 'smash') {
      if (d > WEAPONS[h.weapon].combo[0].range * 0.7 + 0.4) return { ...walk(job.x, job.y), ...aim };
      if (now >= s.next) s.a++, (s.next = now + 0.5);
      return { ...aim, attackSeq: s.a };
    }
    // Setting it alight: GRAB once in reach, then still till it catches (a step away puts it out).
    if (torchable(h, room.enemies)) {
      if (now >= s.next) s.g++, (s.next = now + 1);
      return { ...aim, grabSeq: s.g };
    }
    return d > NEST.reach - 0.25 ? { ...walk(job.x, job.y), ...aim } : aim;
  }
  // The way on, once it is open; or with someone freed still to bring out, who follows.
  const a = room.map.roads?.[0]?.area ?? room.map.exit, led = room.survivors.some((v) => v.home < 0 && !v.gone && !v.out);
  return (open || led) && a ? walk(a.x + a.w / 2, a.y + a.h / 2) : null;
}
