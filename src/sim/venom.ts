/**
 * Blood and poison on goblins, from the Rogue's kits (numbers: shared/venom.ts). A rapier's perfect
 * thrust skewers: a stagger and a bleed. The poisoner's dart poisons a stack; a perfect one makes the
 * goblin retch first (held fast, still ticking), then its poison ticks harder. Shadowstep stuns the goblin
 * you land behind. The room judges all of it, so a guest's goblins bleed and retch as the leader's do.
 */
import { SKEWER, VENOM, foeKind, venomTakes } from '../shared/tuning';
import { KNIFEWORK } from '../shared/techniques';
import { damage, isDead, isDummy, sayWeak, small } from './damage';
import { stun } from './stuns';
import type { Enemy, FightEvent } from './types';

/** Can be knocked helpless: never a nest, nor a goblin mid striped blow or charge (those carry on). */
export const dazeable = (e: Enemy) =>
  !isDead(e) && e.kind !== 'nest' && e.act !== 'pinned' && e.act !== 'carried' && !(e.attack && (e.attack.unblockable || e.attack.kind === 'charge'));

/** Stunned where it stands this long by hero `by`, if it can be (and `by` hasn't lately: sim/stuns.ts). */
export function daze(e: Enemy, time: number, by: string | undefined, now: number, ev: FightEvent[]): boolean {
  if (!dazeable(e) || !stun(e, by, now, time, ev, 'stunned', true)) return false;
  ev.push({ k: 'stunned', x: e.x, y: e.y });
  return true;
}

export const bleeding = (e: Enemy, now: number) => (e.bleedUntil ?? 0) > now;
export const envenomed = (e: Enemy, now: number) => (e.venom ?? 0) > 0 && (e.venomUntil ?? 0) > now;

/** A rapier's perfect thrust: run through on the tip. It staggers and bleeds (a nest has no blood). */
export function skewer(e: Enemy, by: string, now: number, ev: FightEvent[]): void {
  if (isDead(e) || e.kind === 'nest') return;
  ev.push({ k: 'skewer', x: e.x, y: e.y });
  if (!bleeding(e, now)) e.bleedNext = now + SKEWER.every;
  e.bleedUntil = now + SKEWER.time;
  if (dazeable(e)) stun(e, by, now, SKEWER.stagger, ev, 'flinch');
}

/** A dart lands: one more stack (a resistant goblin says so; an immune one takes none). A perfect dart retches it first. */
export function envenom(e: Enemy, perfect: boolean, by: string, now: number, ev: FightEvent[]): void {
  if (isDead(e)) return;
  const takes = isDummy(e) ? 1 : venomTakes(foeKind(e));
  if (takes < 1) sayWeak(e, Math.max(0.01, takes), now, ev, 'physical');
  if (takes <= 0) return;
  if (!envenomed(e, now)) (e.venom = 0), (e.venomNext = now + VENOM.every), (e.venomHard = false);
  e.venom = Math.min(VENOM.most, (e.venom ?? 0) + 1);
  e.venomUntil = now + VENOM.time;
  ev.push({ k: 'envenom', x: e.x, y: e.y });
  if (!perfect) return;
  e.venomHard = true;
  // Retching only once in a while, so darts alone can't hold one goblin down; and only a small one not in the middle
  // of a blow (Kyle, 2026-11-23: a dart never staggers anyone out of an attack, and never a big one). The poison
  // still ticks harder.
  if (now - (e.pukeAt ?? -1e9) < VENOM.pukeEvery || e.attack || !small(e)) return;
  const retch = VENOM.puke * takes;
  if (daze(e, retch, by, now, ev)) (e.pukeUntil = now + retch), (e.pukeAt = now), ev.push({ k: 'puke', x: e.x, y: e.y, dx: e.fx, dy: e.fy });
}

/** Once a tick: bleeds and poison tick (a small number each), and wear off. */
export function stepVenom(enemies: Enemy[], now: number, ev: FightEvent[]): void {
  for (const e of enemies) {
    if (isDead(e)) continue;
    if (!bleeding(e, now)) (e.bleedStacks = undefined), (e.bleedPer = undefined);
    else if (now >= (e.bleedNext ?? 0)) {
      e.bleedNext = now + SKEWER.every;
      // KNIFEWORK's stacks: each past the first ticks a share harder.
      // The claws' stacks (sim/claws.ts) take their own share a stack.
      const n = e.bleedPer ? Math.max(1, Math.round(e.bleedPer * (e.bleedStacks ?? 1))) : Math.round(SKEWER.dmg * (1 + KNIFEWORK.per * ((e.bleedStacks ?? 1) - 1)));
      if (damage(e, n, now, ev, { tick: true, src: 'bleed', how: 'fall' })) continue;
    }
    if (!envenomed(e, now)) {
      if (e.venom) (e.venom = 0), (e.venomHard = false);
      continue;
    }
    if (now < (e.venomNext ?? 0)) continue;
    e.venomNext = now + VENOM.every;
    const takes = isDummy(e) ? 1 : venomTakes(foeKind(e));
    const n = Math.max(1, Math.round(VENOM.dmg * e.venom! * (e.venomHard ? VENOM.hard : 1) * takes));
    damage(e, n, now, ev, { tick: true, src: 'poison', how: 'fall' });
  }
}
