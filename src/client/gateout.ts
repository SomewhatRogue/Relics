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
/** Seconds the arch's shadow takes to close over you, and to lift. */
const DARK = 0.16, LIFT = 0.3;
/** Seconds in town before the valley is begun, and milliseconds a frame spent on it. */
const SETTLE = 2, SPEND = 3;

/** On the way out, or back in: `dy` how far the hero moved south since last asked. Pure. */
export function through(where: 'town' | 'valley', h: { x: number; y: number }, dy: number, gate: { x: number; y: number }, south: number): boolean {
  if (where === 'town') return dy < -0.005 && Math.abs(h.x - gate.x) < SIDE && h.y < gate.y + AT;
  return dy > 0.005 && h.y > south - EDGE;
}

type Go = { act: () => void; at: number } | null;
export class GateOut {
  private go: Go = null;
  private lift = -9;
  private y = 0;
  private since = -1;
  /** You have stood clear of the way through since you came: put down on its doorstep, you are not taken straight back. */
  private clear = false;
  private was: unknown = null;
  private map: GameMap | null = null;
  private el: HTMLElement | null = null;

  /** Once a frame. `warm`: build a little of that map's ground (Views.warm). `ask`: the gate's own panel, for a party. */
  frame(game: Game, now: number, busy: boolean, warm: (m: GameMap, ms: number) => boolean, ask: () => void): void {
    const h = game.hero, town = game.mode === 'town' && !game.outside, out = game.mode === 'run' && game.run?.job.land === 'valley' && !game.result;
    if (!LOW || !h || (!town && !out)) return (this.since = -1), (this.was = null), this.shade(now);
    if (town) {
      if (this.since < 0) this.since = now;
      if (now - this.since > SETTLE) warm((this.map ??= territoryPlan(landJob('valley', game.world.day)).map), SPEND);
    } else this.since = -1;
    const dy = h.y - this.y;
    this.y = h.y;
    // (A new body: you have just been put down here.)
    if (this.was !== h) (this.was = h), (this.clear = false);
    const gate = townSpots(game.world).find((s) => s.id === 'gate');
    if (town ? !!gate && Math.hypot(h.x - gate.x, h.y - gate.y) > AT + 1 : h.y < game.room.map.h - EDGE - 1) this.clear = true;
    if (!this.go && !busy && this.clear && Math.abs(dy) < 2) {
      if (town && gate && canGoOut(game.profile.level) && through('town', h, dy, gate, 0)) {
        if ((game.parties?.current()?.members.length ?? 0) > 1) (h.y = gate.y + AT + 0.4), ask();
        else this.go = { at: now, act: () => (game.parties?.quit(), game.startJob(landJob('valley', game.world.day), 1, 0, undefined, true), this.keepAcross(game, h.x - gate.x)) };
      } else if (out && !game.remote && !game.coop?.company && through('valley', h, dy, { x: 0, y: 0 }, game.room.map.h)) this.go = { at: now, act: () => game.leaveJob() };
    }
    if (this.go && now - this.go.at > DARK) this.go.act(), (this.go = null), (this.lift = now), (this.y = game.hero?.y ?? 0);
    this.shade(now);
  }

  /** Alone in the valley: you walk in, nobody asks. */
  plain(game: Game): boolean {
    return LOW && game.run?.job.land === 'valley' && !game.remote && !game.coop?.company;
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
      this.el.style.cssText = 'position:fixed;inset:0;background:#0a0908;pointer-events:none;z-index:5';
      document.body.append(this.el);
    }
    this.el.style.opacity = String(k), (this.el.hidden = !k);
  }
}
