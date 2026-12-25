/**
 * Walking out of Wickhold's north gate and back in, in the low view (docs/design/valley-map.md): no board, no page, no wait. You
 * walk under the arch, its shadow goes over you, and you are on the road. The valley was made while you were in town
 * (three/vale/warm.ts). Alone it just happens; a party goes when its leader does, by the gate's own panel (townui.ts).
 */
import { canGoOut } from '../shared/gatefieldsquest';
import type { LandId } from '../shared/territory';
import { landJob, territoryPlan } from '../shared/territory';
import { townSpots } from '../shared/town';
import type { GameMap } from '../shared/arena';
import type { Game } from './game';
import { LOW } from './lowview';

/** Where the north gate leads: the new valley in the low view, else the north fields as ever. */
export const OUTSIDE: LandId = LOW ? 'valley' : 'gatefields';
/** How far short of the gate (tiles) you are taken out, how far either side of it, and how near the valley's south edge you are taken in. */
const AT = 1.7, SIDE = 2.4, EDGE = 3.2;
/** How far to either side of the road (tiles) the valley's south edge still leads home. */
const WIDE = 40;
/** Seconds the arch's shadow takes to close over you, and to lift. */
const DARK = 0.16, LIFT = 0.3;
/** Seconds in town before the valley is begun, and milliseconds a frame spent on it. */
const SETTLE = 2, SPEND = 3;

/** Walking out, or back in: the stick held mostly that way (`push`, a unit or less; y south), in the right spot. Never by being shoved. Pure. */
export function through(where: 'town' | 'valley', h: { x: number; y: number }, push: { x: number; y: number }, gate: { x: number; y: number }, map: { h: number }): boolean {
  const way = where === 'town' ? -push.y : push.y;
  if (way < 0.35 || way < Math.abs(push.x) * 1.2) return false;
  return where === 'town' ? Math.abs(h.x - gate.x) < SIDE && h.y < gate.y + AT : Math.abs(h.x - gate.x) < WIDE && h.y > map.h - EDGE;
}

/** Is this still the push that walked you in: south, more than across? Pure. */
export const stillHeld = (push: { x: number; y: number }): boolean => push.y > 0.2 && push.y > Math.abs(push.x) * 0.8;

type Go = { act: () => void; at: number } | null;
export class GateOut {
  private go: Go = null;
  private lift = -9;
  private since = -1;
  /** You have let go or turned since you were put down here: a stick still held from the walk over takes you no further. */
  private clear = false;
  private was: unknown = null;
  /** Just come home with the stick still held south: you walked in at the gate, not on down the Rat Steps to the bottom of the town. Your hero stands till you let go of it or turn. */
  held = false;
  holds(push: { x: number; y: number }): boolean {
    return (this.held &&= stillHeld(push));
  }
  private map: GameMap | null = null;
  private el: HTMLElement | null = null;

  /** Once a frame. `warm`: build a little of that map's ground (Views.warm). `ask`: the gate's own panel, for a party. `askHome`: the question before going back in, for the same. */
  frame(game: Game, now: number, busy: boolean, warm: (m: GameMap, ms: number) => boolean, flat: boolean, ask: () => void, askHome: () => void): void {
    const h = game.hero, town = game.mode === 'town' && !game.outside, out = game.mode === 'run' && game.run?.job.land === 'valley' && !game.result;
    if (!LOW || !h || (!town && !out)) return (this.since = -1), (this.was = null), this.shade(now);
    if (town) {
      if (this.since < 0) this.since = now;
      if (now - this.since > SETTLE) warm((this.map ??= territoryPlan(landJob('valley', game.world.day)).map), SPEND);
    } else this.since = -1;
    // (A new body: you have just been put down here.)
    if (this.was !== h) (this.was = h), (this.clear = false);
    const gate = townSpots(game.world).find((s) => s.id === 'gate');
    const push = game.stick, home = game.room.map.hero;
    if ((town ? -push.y : push.y) < 0.2) this.clear = true;
    if (!this.go && !busy && this.clear && h.act !== 'down') {
      if (town && gate && canGoOut(game.profile.level) && through('town', h, push, gate, game.room.map)) {
        if ((game.parties?.current()?.members.length ?? 0) > 1) (h.y = gate.y + AT + 0.4), ask();
        else this.go = { at: now, act: () => (game.parties?.quit(), game.startJob(landJob('valley', game.world.day), 1, 0, undefined, !flat), this.keepAcross(game, h.x - gate.x)) };
      } else if (out && through('valley', h, push, home, game.room.map)) {
        // (In a party you are asked first, and asked again only once you have let go of the stick or turned.)
        if (this.plain(game)) this.go = { at: now, act: () => (game.leaveJob(), (this.held = true)) };
        else (this.clear = false), askHome();
      }
    }
    if (this.go && now - this.go.at > DARK) this.go.act(), (this.go = null), (this.lift = now);
    this.shade(now);
  }

  /** In the valley the way in is the whole end of the road (frame, above), not the one spot the older lands ask at (gatewalk.ts). */
  minds(game: Game): boolean {
    return LOW && game.run?.job.land === 'valley';
  }

  /** Alone in the valley: you walk in, nobody asks. */
  private plain(game: Game): boolean {
    return !game.remote && !game.coop?.company;
  }

  /** Out on the road as far to the side as you were under the arch. */
  private keepAcross(game: Game, dx: number): void {
    const h = game.hero;
    if (h) (h.x += dx), (h.fx = 0), (h.fy = -1);
  }

  /** The arch's shadow over the picture. */
  private shade(now: number): void {
    const k = this.go ? Math.min(1, (now - this.go.at) / DARK) : Math.max(0, 1 - (now - this.lift) / LIFT);
    if (!this.el) {
      if (!k || typeof document === 'undefined') return;
      this.el = document.createElement('div');
      this.el.style.cssText = 'position:fixed;inset:0;background:#0a0908;pointer-events:none;z-index:0';
      document.body.append(this.el);
    }
    this.el.style.opacity = String(k), (this.el.hidden = !k);
  }
}
