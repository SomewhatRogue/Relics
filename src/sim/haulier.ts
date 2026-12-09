/**
 * The Haulier's turn (docs/design/deep-bosses.md; numbers shared/haultune.ts). stepEnemy hands a boss over
 * to sim/doorkeepers.ts, which hands the Haulier here once its blow (if any) has run. It wakes when it sees
 * you, walks to whoever it faces, and works through its rotation (the plan's, one seeded swap, one more for
 * a party of four): the PICK (a red wedge), the OVERHEAD (a striped circle ahead, the pick stuck after), the
 * HURL (it walks to a cart at rest, lifts it overhead and hurls it at its hero: a striped lane out to where
 * the cart will stop shows, then the cart goes) and, in phase 2, the DRAG (a striped ring round itself). Threat (boss-threat.md
 * step 3): the LEAP at the hero furthest off (a striped circle where it lands), the CRANK (sparks off the gear
 * under everyone, sim/sparkshape.ts, then burning floor) and, in phase 2, the WRENCH straight after the
 * overhead (a quick red wedge: rolling at the last moment from under the pick isn't free). Every blow has the
 * kit's pose first (BOSS.tell), and the pick and the overhead turn with their hero until BOSS.aimLock of the
 * wind-up (sim/bosskit.ts trackAim). Phase 2 (sim/haulbook.ts): HAULIER.faster its pace, walk, turn, wind-ups
 * and rests, never under the Doorkeepers' enraged floors. Staggered or knocked down by a cart, it does nothing.
 * `boss.move` says which blow is under way, for the screen to pose on (client/hauldraw.ts).
 */
import { BOSS, DOORKEEPERS, HAULIER as H, HERO, WEAPONS, type EnemyAttackSpec } from '../shared/tuning';
import { begin, walk } from './enemies';
import { bossTarget, theBook, turnTo, type BossOn } from './bosskit';
import { haulState, nearestCart } from './haulcarts';
import { sparkSpots } from './sparkshape';
import { cartPath } from './cartpath';
import { wayTo } from './pathing';
import { farDone, farMove, oneTwo } from './haulteeth';
import type { AttackKind, Enemy, FightEvent, Hero, Prop } from './types';
import type { HaulMove } from '../shared/haultune';

const KIND: Record<HaulMove, AttackKind> = { pick: 'cleave', overhead: 'slam', hurl: 'charge', drag: 'slam', leap: 'slam', wrench: 'cleave', crank: 'slam' };
const SPEC: Record<HaulMove, EnemyAttackSpec> = { pick: H.pick, overhead: H.overhead, hurl: H.hurl, drag: H.drag, leap: H.leap, wrench: H.wrench, crank: H.crank };
/** Local numbers (shared/haultune.ts has none for them): how fast it turns, and how long it tries one blow before passing it over. */
const TURN = 4, SKIP = 5;
/** A far blow's hurl only at a cart within this of it (else the crank). */
const FAR_CART = 6;
/** The slowest kit's pace (a striped floor is walked out of from its middle in 60% of it at this: as bosskit.ts). */
const SLOWEST = Math.min(...Object.values(WEAPONS).map((w) => HERO.speed * (w.speed ?? 1)));
const E = DOORKEEPERS.enrage.floor;

/** The rotation for a phase: the plan's, one seeded swap, and one more for a party of four. */
export function haulRotation(phase: 1 | 2, party: number, swap: number): HaulMove[] {
  const r = [...H.rotation[phase]];
  const i = ((swap % r.length) + r.length) % r.length, j = (i + 1) % r.length;
  [r[i], r[j]] = [r[j], r[i]];
  if (party >= 4) r.push(H.more);
  return r;
}

/**
 * Begin one of its blows at `t`: the pose first, its floor after; phase 2 quicker, never under the floors.
 * The hurl's lane runs from just ahead of it at its hero, out to where the cart will stop.
 */
export function haulBegin(e: Enemy, move: HaulMove, t: Hero, ev: FightEvent[], cart?: Prop, heroes: Hero[] = [t]): boolean {
  const spec = SPEC[move], b = e.boss!, k = b.phase === 2 && move !== 'wrench' ? H.faster : 1;
  begin(e, KIND[move], spec, t, ev);
  const a = e.attack;
  if (!a) return false;
  // The leap: where it'll land is where its hero stands now (aimed at nobody, so it doesn't turn with them).
  if (move === 'leap') Object.assign(a, { aimed: '', cx: t.x, cy: t.y });
  // The crank: no blow of its own; the sparks fall where heroes stand now (sim/haulbook.ts lets them go).
  if (move === 'crank') (a.aimed = ''), (a.hit = heroes.map((h) => h.id)), (b.sparks = sparkSpots(e, heroes));
  if (move === 'hurl') {
    if (!cart) return (e.attack = null), (e.act = 'chase'), false;
    // At its hero, from just ahead of it, out to where the cart will stop (sim/cartpath.ts): the striped lane. It lifts the cart now.
    const l = Math.hypot(t.x - e.x, t.y - e.y) || 1, dx = (t.x - e.x) / l, dy = (t.y - e.y) / l;
    const ox = e.x + dx * H.hurlFrom, oy = e.y + dy * H.hurlFrom, way = cartPath(ox, oy, dx, dy, cart.radius);
    Object.assign(a, { aimed: '', ox, oy, dx, dy, cx: ox, cy: oy, range: way.len, radius: H.cart.width / 2, hit: [] });
    e.fx = dx;
    e.fy = dy;
    cart.heldBy = 'haulier';
    haulState(theBook()!).hurl = cart.id;
  }
  if (k > 1) {
    const floor = spec.unblockable ? Math.max(E.striped, ((spec.radius ?? H.cart.width / 2) + HERO.radius) / SLOWEST / 0.6) : E.red;
    // (Never under the floors, and never slower than phase 1 either.)
    a.windup = Math.min(a.windup, Math.max(floor, a.windup / k));
    a.recover /= k;
  }
  // Phase 2: the overhead's stuck time cut short, the wrench straight after it.
  if (move === 'overhead' && b.phase === 2) a.recover = H.chainRecover;
  Object.assign(a, { boss: move, tell: BOSS.tell, windup: +(a.windup + BOSS.tell).toFixed(3) });
  b.move = move;
  return true;
}

export function stepHaulier(e: Enemy, heroes: Hero[], now: number, dt: number, ev: FightEvent[], notice: () => boolean): void {
  const b = e.boss!, bk = theBook();
  if (e.alert === false && !notice()) return;
  e.alert = true;
  const t = bossTarget(e, heroes, now);
  if (!t) return;
  // Roaring (a phase change): it faces you, and nothing lands either way. Staggered or down: it does nothing.
  if (b.roarUntil > now) return void turnTo(e, t.x - e.x, t.y - e.y, 6, dt);
  if (b.stagUntil > now || b.downUntil > now) return;
  const k = b.phase === 2 ? H.faster : 1, st = bk ? haulState(bk) : null, props = st ? st.props : [];
  const rot = haulRotation(b.phase, b.party, bk?.swaps[b.phase - 1] ?? 0);
  // The one-two's second, else its hero kept far off (sim/haulteeth.ts), else the rotation.
  const far = b.follow ? null : farMove(bk, st, e, heroes, now, !!nearestCart(props, e.x, e.y, FAR_CART));
  const own = b.follow ?? far, next = own ?? rot[b.rot % rot.length];
  // A move it can't get to in time is passed over (a hero keeping off can't stall it for ever).
  if (!own && e.cooldown <= 0 && now - b.rotAt > SKIP) return void advance(b, now, 0);
  // The hurl is made at a cart at rest: it goes to the nearest, else passes it over.
  const cart = next === 'hurl' ? nearestCart(props, e.x, e.y, far ? FAR_CART : Infinity) : undefined;
  if (next === 'hurl' && !cart) return void pass(b, bk, far, now);
  // The leap goes for the hero furthest off (the one-two's, its hero wherever they went); with nobody far enough, it's passed over.
  const to = next === 'leap' ? furthest(e, heroes, b.follow === 'leap' ? H.teeth.two.leapFrom : far ? H.teeth.far.from : H.leapFrom) : undefined;
  if (next === 'leap' && !to) return void pass(b, bk, far, now);
  const who = cart ?? to ?? t, ux = who.x - e.x, uy = who.y - e.y, d = Math.hypot(ux, uy) || 1;
  // The one-two's wrench is for a hero gone off to its side (rolled sideways out of the pick); one square in front is spared it.
  if (b.follow === 'wrench' && !b.chase && (ux * e.fx + uy * e.fy) / d > H.teeth.two.side) return void pass(b, bk, far, now);
  const facing = turnTo(e, ux, uy, TURN * k, dt);
  if (e.cooldown > 0) return void (d > H.pick.range! * 0.8 && toward(e, who, facing, k, dt));
  const s = SPEC[next];
  const ok = next === 'pick' || next === 'wrench' ? d <= s.range! + 0.1 && facing > 0.8 : next === 'overhead' ? d <= s.ahead! + s.radius! - 0.3 && facing > 0.8 : next === 'drag' ? d <= s.radius! - 0.3 : next === 'leap' ? facing > 0.6 : next === 'crank' ? true : d <= H.hurlReach;
  // The wrench is a punish: with nobody close for it, it's passed over at once (and so is a one-two's that can't land).
  if (next === 'wrench' && !ok) return void pass(b, bk, far, now);
  if (next === 'leap' && !ok) return;
  if (ok && haulBegin(e, next, to ?? t, ev, cart, heroes)) {
    const busy = e.attack!.windup + e.attack!.active + e.attack!.recover;
    farDone(bk, !!far && !b.follow);
    // (The chase: a far blow, and the seconds that follow it; a blow of the rotation ends it.)
    b.chase = far ? true : b.follow ? b.chase : false;
    if (b.follow || far) (b.follow = undefined), (b.rotAt = now + busy);
    else advance(b, now, busy);
    return void oneTwo(e, next);
  }
  if (d > (next === 'hurl' ? H.hurlReach - 0.4 : next === 'drag' ? s.radius! - 0.6 : H.walk.close)) toward(e, who, facing, k, dt);
}

/** A blow it can't make: a one-two's second dropped, a far one's turn moved on, else the rotation's. */
function pass(b: BossOn, bk: ReturnType<typeof theBook>, far: HaulMove | null, now: number): void {
  if (b.follow) b.follow = undefined;
  else if (far) farDone(bk!);
  else advance(b, now, 0);
}

/** The hero standing furthest off, if any is at least HAULIER.leapFrom away. */
function furthest(e: Enemy, heroes: Hero[], from: number = H.leapFrom): Hero | undefined {
  let best: Hero | undefined, bd = from;
  for (const h of heroes) {
    if (h.act === 'down' || h.out || h.id === 'squire') continue;
    const d = Math.hypot(h.x - e.x, h.y - e.y);
    if (d >= bd) (best = h), (bd = d);
  }
  return best;
}

/** On to the next in its rotation (the clock for it starts once this blow is done). */
function advance(b: BossOn, now: number, busy: number): void {
  b.rot++;
  b.rotAt = now + busy;
}

/** Walk at `h` round what's in the way, at the pace it faces. */
function toward(e: Enemy, h: { x: number; y: number }, facing: number, k: number, dt: number): void {
  const g = wayTo(e, h.x, h.y);
  walk(e, g.x - e.x, g.y - e.y, H.walk.pace * k * Math.max(0.3, facing), dt);
}
