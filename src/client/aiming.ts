/**
 * Aiming in the low view (docs/design/aiming.md; Kyle, 2026-12-24: "distance of attacks will become more important ...
 * targeting even more important"). Once a frame it says who is marked (targetlock.ts MARK, drawn by three/lockmark3d.ts)
 * and gives the aim to send: at the foe you locked on; else, while you attack, at the one marked for you, a shot led to
 * where it will be; else nothing, so your hero faces where they walk. A hand on the aim (a drag off ATTACK, the mouse)
 * wins over a mark made for you. Only the aim that is sent changes: the room decides the fight as ever.
 */
import type { GameMap } from '../shared/arena';
import type { ArenaRoom } from '../sim/room';
import type { Hero, Intent } from '../sim/types';
import { barOf, candOf, fair, inPicture, Sight, type Eye } from './aimfoes';
import { Paces, led } from './aimlead';
import { SoftMark, type Cand } from './aimpick';
import { FRIENDLY, ROOMS_OWN, THROWN, armsOf, readsAt, wayNow, type Arms } from './aimreach';
import { FINGER, POINTER, inTurn, nextOver, tapped, type Bar } from './aimscreen';
import { FINE } from './longaim';
import { LOCK, MARK } from './targetlock';

/** `lock`: how far off one can be locked (tiles), `grace`: out of that this long lets it go (s). `press`: a press counts as attacking this long. `mouse`, `blade`: how wide of the pointer a foe is still the one it means (radians), for a shot and a blade. `snap`: a thumb's drag this near a foe is at it. `reaction`: how far back a tap looks (s). */
const AIM = { lock: 34, grace: 2, press: 0.35, mouse: 0.22, blade: 0.8, snap: 0.1, mouseGo: 30, reaction: 0.16 };

/** Where the aim comes from this frame besides the marks: `hand`, tiles from the hero (the mouse, or a drag); `pointer`, the mouse on the screen; `drag`: a thumb's drag off ATTACK is on; `fine`: it is the long draw's arrow being turned (longaim.ts), so nothing takes it that is not nearly on it. */
export interface Hand { hand: [number, number] | null; pointer: [number, number] | null; drag: boolean; fine?: boolean }

export class Aiming {
  readonly soft = new SoftMark();
  readonly paces = new Paces();
  bars: Bar[] = [];
  arms: Arms | null = null;
  /** For pictures (scripts/aim-look.cjs): this ring, whatever is so. */
  show: Partial<typeof MARK> | null = null;
  private sight = new Sight();
  private seq = { attack: -1, relic: -1, sign: -1 };
  private at = { attack: -9, relic: -9, sign: -9, near: -9 };
  /** Where they were on the screen a moment ago: a finger lands on where one was. */
  private was: { t: number; bars: Bar[] }[] = [];
  private lockedAt: [number, number] | null = null;
  private pointer: [number, number] | null = null;

  /** `eye`: a spot of the land to the screen. `size`: the screen. */
  constructor(private eye: Eye, private size: () => [number, number] = () => [innerWidth, innerHeight]) {}

  /** Nobody marked, nobody locked. */
  clear(): void {
    (LOCK.id = MARK.id = this.soft.id = null), (MARK.hard = false), (this.bars = []);
  }

  /** Who is locked and marked now (for scripts/aim-play.cjs). */
  locked = () => ({ lock: LOCK.id, mark: MARK.id, hard: MARK.hard, reads: MARK.reads });

  /** The aim to send (tiles from the hero), or null for none. `now`: seconds, any clock that only goes on. */
  step(room: Pick<ArenaRoom, 'enemies' | 'time' | 'map'>, h: Hero, i: Intent, hand: Hand, now: number): [number, number] | null {
    if (h.act === 'down' || h.out) return this.clear(), hand.hand;
    this.presses(i, now);
    const map = room.map as GameMap, arms = (this.arms = armsOf(map, h)), [W, H] = this.size(), t = room.time, foes = room.enemies.filter((e) => fair(e, h) && Math.hypot(e.x - h.x, e.y - h.y) < Math.max(AIM.lock, arms.look) + 6);
    this.paces.watch(foes, t);
    if (!this.was.length || now - this.was[this.was.length - 1].t >= 0.05 || now < this.was[0].t) this.was = [...this.was.filter((q) => now - q.t < AIM.reaction && now >= q.t), { t: now, bars: this.bars }];
    this.bars = [];
    const list: Cand[] = foes.map((e) => {
      const b = barOf(map, e, h, this.eye), seen = inPicture(b, W, H);
      if (seen) this.bars.push(b);
      return candOf(e, h, seen);
    });
    this.pointer = hand.pointer;
    const over = hand.pointer ? tapped(this.bars, hand.pointer[0], hand.pointer[1], POINTER) : null, drawing = h.act === 'charge' || (h.act === 'attack' && h.heavy);
    this.keepLock(list, over, now);
    const relic = this.skill(h, i, now), fighting = this.fighting(h, i, now, relic), way = wayNow(arms, drawing);
    // Who is marked: the one locked on (unless a thumb is aiming for itself), the one under the mouse, or the best placed.
    const locked = LOCK.id !== null && !hand.drag ? LOCK.id : null, ways = hand.hand ?? (Math.hypot(i.mx, i.my) > 0.25 ? [i.mx, i.my] as [number, number] : [h.fx, h.fy] as [number, number]);
    const tight = hand.fine ? FINE.tight : 1, id = locked ?? (over !== null ? (this.soft.id = over) : this.soft.step(list, { way: ways, ...(fighting && !hand.hand ? { facing: [h.fx, h.fy] } : {}), ...(hand.hand ? { widest: way.shot ? AIM.mouse * tight : AIM.blade } : {}), look: arms.look, reach: way.reach }, t, drawing, (c) => this.sight.open(h, c, t)));
    if (locked !== null) this.soft.id = locked;
    const c = id === null ? undefined : list.find((q) => q.id === id), was = MARK.id === id ? MARK.reads : undefined;
    (MARK.id = c ? c.id : null), (MARK.hard = locked !== null && !!c);
    if (!c) return hand.hand;
    const d = Math.hypot(c.dx, c.dy);
    // (A wall between you: whatever the distance, it will not get there.)
    MARK.reads = this.sight.open(h, c, t) ? readsAt(arms, d, c.r, drawing, was) : 'far';
    // A skill for a friend is never turned by a foe.
    if (relic && FRIENDLY.has(relic)) return hand.pointer ? hand.hand : null;
    const [vx, vy] = this.paces.of(c.id), at = led(c.dx, c.dy, vx, vy, (relic && THROWN[relic]) || (drawing ? arms.hold : arms.tap));
    if (locked !== null) return at;
    if (hand.hand) return over === c.id || (hand.drag && this.near(hand.hand, at, c.r, hand.fine ? AIM.mouse * tight : AIM.snap)) ? at : hand.hand;
    return fighting ? at : null;
  }

  /** A finger on the screen (CSS pixels): who it is on, or null. Asked as it lands, so one that runs on is still the one you meant. */
  touched(x: number, y: number): number | null {
    return tapped(this.bars, x, y, FINGER, this.was[0]?.bars.filter((b) => this.bars.some((q) => q.id === b.id)));
  }
  /** Lock on, or let go of the one you have. */
  toggle(id: number | null): void {
    if (id !== null) this.lock(id === LOCK.id ? null : id);
  }
  /** A flick, while locked on: the next foe that way. */
  flick(way: -1 | 1): boolean {
    const to = LOCK.id === null ? null : nextOver(this.bars, LOCK.id, way);
    return to !== null && (this.lock(to), true);
  }
  /** The laptop's key: lock on to the one marked; again, the next in turn; let go when there is no other. */
  turn(way: -1 | 1 = 1): void {
    const to = LOCK.id === null ? MARK.id ?? [...this.bars].sort((a, b) => a.d - b.d)[0]?.id ?? null : inTurn(this.bars, LOCK.id, way);
    this.lock(to === LOCK.id ? null : to);
  }
  /** The wheel button: the one under the pointer, or the one marked; pressed again, let go. */
  wheel(): void {
    const on = this.pointer ? tapped(this.bars, this.pointer[0], this.pointer[1], POINTER) : null;
    this.lock(on !== null && on !== LOCK.id ? on : LOCK.id === null ? MARK.id : null);
  }

  private lock(id: number | null): void {
    (LOCK.id = id), (this.at.near = -9), (this.lockedAt = this.pointer);
  }

  /** Dead, or out of range for a while: let go. The mouse taken off it and onto another: that one. */
  private keepLock(list: readonly Cand[], over: number | null, now: number): void {
    if (LOCK.id === null) return;
    const c = list.find((q) => q.id === LOCK.id);
    if (!c) return this.lock(null);
    if (this.at.near < 0 || Math.hypot(c.dx, c.dy) <= Math.max(AIM.lock, this.arms?.look ?? 0)) this.at.near = now;
    if (now - this.at.near > AIM.grace) return this.lock(null);
    const p = this.pointer, l = this.lockedAt;
    if (over !== null && over !== LOCK.id && p && (!l || Math.hypot(p[0] - l[0], p[1] - l[1]) > AIM.mouseGo)) this.lock(over);
  }

  private presses(i: Intent, now: number): void {
    const s = this.seq, on = (k: 'attack' | 'relic' | 'sign', n: number) => { if (s[k] >= 0 && n !== s[k]) this.at[k] = now; s[k] = n; };
    on('attack', i.attackSeq), on('relic', i.relicSeq), on('sign', i.signSeq ?? 0);
  }
  /** The skill pressed or going off now. */
  private skill(h: Hero, i: Intent, now: number) {
    return h.act === 'throw' && !h.signing ? h.relic : now - this.at.relic < AIM.press ? h.relics[i.relicPick] ?? null : null;
  }
  private fighting(h: Hero, i: Intent, now: number, relic: Hero['relic'] | null): boolean {
    if (relic) return !ROOMS_OWN.has(relic);
    return i.attack || h.act === 'attack' || h.act === 'charge' || h.act === 'throw' || now - this.at.attack < AIM.press || now - this.at.sign < AIM.press;
  }
  /** A thumb's drag passing this close to a body is at it. */
  private near(hand: [number, number], at: [number, number], r: number, snap: number): boolean {
    const d = Math.hypot(...at), k = (hand[0] * at[0] + hand[1] * at[1]) / ((Math.hypot(...hand) || 1) * (d || 1));
    return Math.acos(Math.max(-1, Math.min(1, k))) < snap + Math.atan2(r, d);
  }
}
