/**
 * A phone player for the low view's aiming (docs/design/aiming.md, "Done when"): it walks the valley's road with one
 * thumb on the stick and one on ATTACK, goes for the goblin a person would (the nearest it can see that is up and coming,
 * else the nearest it can see), and never touches the lock. What its aim is comes from client/aiming.ts, looking through
 * the low view's own camera at 390 by 844, and goes to the room as the page sends it. It says what each shot struck.
 */
import * as THREE from 'three';
import { Aiming } from '../src/client/aiming';
import { fair, openTo, type Eye } from '../src/client/aimfoes';
import { readsAt } from '../src/client/aimreach';
import { Game } from '../src/client/game';
import { wantLift } from '../src/client/lowview';
import { MARK } from '../src/client/targetlock';
import { LowCam } from '../src/client/three/lowcam3d';
import { landJob } from '../src/shared/territory';
import { Rng } from '../src/shared/rng';
import { CHARGE, TICK, WEAPONS, type HeroClass, type WeaponId } from '../src/shared/tuning';
import { NO_INTENT, type Enemy, type Hero, type Intent } from '../src/sim/types';

const store = new Map<string, string>();
(globalThis as unknown as { localStorage: unknown }).localStorage ??= { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };

export const PHONE: [number, number] = [390, 844];
/** The low view's camera on a screen this big, and where it puts a spot (views.ts tileScreen). */
export class Lens {
  private low = new LowCam();
  private v = new THREE.Vector3();
  constructor(private size = PHONE) {}
  look(h: Hero, up: number, foes: Enemy[], dt = TICK): void {
    this.low.update(h.x, up, h.y, wantLift(0, h, foes), this.size[0], this.size[1], dt, 0);
  }
  eye: Eye = (x, y, up) => {
    const c = this.low.cam;
    if (y > c.position.z - 1.5) return [this.size[0] / 2, this.size[1] * 3];
    this.v.set(x, up * 0.95, y).project(c);
    return [((this.v.x + 1) / 2) * this.size[0], ((1 - this.v.y) / 2) * this.size[1]];
  };
}

export interface Shot { kit: WeaponId; d: number; meant: number; marked: number | null; hit: number | null; /** Nobody plainly nearer and nearer the way it was going than the one struck. */ fairly: boolean; moving: boolean }
export interface Walk { shots: Shot[]; moves: number; secs: number }

/** `aim`: the new aiming, or as the phone was before it (no aim sent: the room snaps). `walks`: keeps pushing the stick as it looses. */
export function walkUp(cls: HeroClass, kit: WeaponId, o: { seed: number; secs: number; aim: boolean; walks?: boolean; el?: string }): Walk {
  store.clear();
  const g = new Game(), r = new Rng(o.seed * 977 + 5);
  g.create(cls, 'BOT');
  if (g.mode === 'wood') g.skipWood();
  Object.assign(g.profile, { weapon: kit, learned: ['skill', 'leave'], prologue: true, wish: false });
  g.startJob(landJob('valley', o.seed));
  const room = g.room, h = g.hero, lens = new Lens(), aiming = new Aiming(lens.eye, () => PHONE), w = WEAPONS[kit], road = room.map.vale!.roads[0].pts;
  h.weapon = kit;
  if (o.el) h.augments.channel = o.el as never;
  for (const e of room.allEnemies) if (e.maxHp < 900) (e.hp = e.maxHp = e.maxHp * 4);
  aiming.clear();
  const i: Intent = { ...NO_INTENT }, out: Walk = { shots: [], moves: 0, secs: 0 }, tapShot = !!w.combo[0].shot;
  interface Loosed { s: Shot; at: number; hp: Map<number, number>; cold: Map<number, number>; foes: Enemy[]; way: [number, number] }
  let leg = 1, err = 0, meant: Enemy | null = null, held = 0, rest = 0, lean = 0, shot = null as Loosed | null;
  const dist = (e: { x: number; y: number }) => Math.hypot(e.x - h.x, e.y - h.y);
  for (let t = 0; t < o.secs; t += TICK) {
    Object.assign(h, { hp: h.maxHp, stamina: 100, winded: false });
    lens.look(h, 0, room.enemies);
    const seen = room.enemies.filter((e) => { if (!fair(e, h)) return false; const [x, y] = lens.eye(e.x, e.y, 0.5); return x > 8 && x < PHONE[0] - 8 && y > 90 && y < PHONE[1] - 60 && dist(e) < 32; });
    if (!meant || !seen.includes(meant) || (!shot && held <= 0)) {
      const up = seen.filter((e) => e.act !== 'idle' && dist(e) < 20), from = up.length ? up : seen, was: Enemy | null = meant;
      meant = from.length ? from.reduce((a: Enemy, b: Enemy): Enemy => (dist(b) < dist(a) - (b === was ? -0.8 : 0) ? b : a)) : null;
      if (meant !== was) (err = r.range(-0.26, 0.26)), (lean = 0.25);
    }
    // The stick: at the one meant (a thumb is out by up to fifteen degrees), else on up the road.
    while (leg < road.length - 1 && Math.hypot(road[leg].x - h.x, road[leg].y - h.y) < 2) leg++;
    const to = meant ?? road[leg], a = Math.atan2(to.y - h.y, to.x - h.x) + (meant ? err : 0);
    (i.mx = Math.cos(a)), (i.my = Math.sin(a));
    // ATTACK once the ring says it reaches (before: once it would, by the same sum).
    const arms = aiming.arms, d = meant ? dist(meant) : 99, near = !!arms && !!meant && readsAt(arms, d, meant.radius, false) !== 'far' && openTo(h.x, h.y, meant.x - h.x, meant.y - h.y, meant.radius), tap = tapShot || arms?.main === 'tap' || (!!arms && d - (meant?.radius ?? 0) < arms.tap.reach);
    // (It leans on the stick a moment toward whoever it turns to, then stands to shoot.)
    if ((lean -= TICK) <= 0 && !o.walks && ((near && !(tap && !tapShot)) || held > 0 || (shot && t - shot.at < 0.2))) i.mx = i.my = 0;
    i.attack = false;
    if (held > 0) {
      held -= TICK;
      i.attack = held > 0;
      if (held <= 0) loose();
    } else if (near && !shot && rest <= 0 && h.act === 'idle' && !(w.reloads && h.xbowEmpty && !tap)) {
      i.attackSeq++;
      if (tap) loose();
      else (held = (w.draw ?? CHARGE.full) + 0.35), (i.attack = true);
    }
    rest -= TICK;
    const aim = aiming.step(room, h, i, { hand: null, pointer: null, drag: false }, t);
    [i.ax, i.ay] = o.aim ? (aim ?? [0, 0]) : [0, 0];
    if (shot && shot.at === t) shot.s.marked = MARK.id;
    const ev = g.step(TICK, { ...i });
    // (A shield-bearer's board stopped it, or it froze without a scratch: struck all the same.)
    const struck = new Set(room.enemies.filter((e) => (shot && e.hp < (shot.hp.get(e.id) ?? -1)) || (shot && e.frozenUntil > (shot.cold.get(e.id) ?? 1e9)) || ev.some((q) => q.k === 'deflect' && Math.hypot(q.x - e.x, q.y - e.y) < 0.05)).map((e) => e.id));
    if (h.act === 'hurt' || h.act === 'stun') (held = 0), shot && t - shot.at < 0.3 && (shot = null);
    const gone = shot;
    if (gone) {
      const down = room.enemies.filter((e) => struck.has(e.id)).sort((p, q) => Number(q === meant) - Number(p === meant) || Number(q.id === gone.s.marked) - Number(p.id === gone.s.marked))[0];
      if (down || t - gone.at > 1.8) {
        const s = gone.s, off = (e: Enemy) => Math.acos(Math.max(-1, Math.min(1, ((e.x - h.x) * gone.way[0] + (e.y - h.y) * gone.way[1]) / (dist(e) || 1))));
        s.hit = down?.id ?? null;
        s.fairly = !!down && !gone.foes.some((e) => e !== down && dist(e) < dist(down) - 1.5 && off(e) < off(down) - 0.14);
        out.shots.push(s), (shot = null), (rest = 0.15);
      }
    }
    function loose(): void {
      if (!meant) return;
      shot = { s: { kit, d, meant: meant.id, marked: null, hit: null, fairly: false, moving: Math.hypot(...aiming.paces.of(meant.id)) > 0.5 }, at: t, hp: new Map(room.enemies.map((e) => [e.id, e.hp])), cold: new Map(room.enemies.map((e) => [e.id, e.frozenUntil])), foes: [...seen], way: [Math.cos(a), Math.sin(a)] };
    }
  }
  return (out.moves = aiming.soft.moves), (out.secs = o.secs), out;
}

export const share = (l: Shot[], f: (s: Shot) => boolean): number => (l.length ? l.filter(f).length / l.length : NaN);
