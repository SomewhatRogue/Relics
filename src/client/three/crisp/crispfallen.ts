/**
 * One goblin dying and dead (gobdeaths.ts says how), drawn on the body it had alive: its beats played on its own clock (the
 * room's time in that act), what comes off let go as pieces (gobpieces.ts), the rest set down on the ground by its own weight.
 */
import type { CrispGoblin } from './crispgobbody';
import { recoil } from './gobmoves';
import { APART, ENDS_OF, endOf, looseOf, type Beat, type Course, type Look } from './gobdeaths';
import { CRUSHED, CURLED, DRAG, DRAG2, DRIVEN, HITBACK, HITFACE, LEGSDOWN, ONBACK, ONFACE } from './deadkeys';
import { Piece, hullOf, lowest } from './gobpieces';
import type { GobSort } from './gobarms';
import { FLUNG } from './gobways';
import { clamp } from './kit';
import { copyP, mixInto, newPose, type KP } from './pose';

const LYING = new Set<KP>([ONBACK, HITBACK, ONFACE, HITFACE, CURLED, CRUSHED, DRIVEN, LEGSDOWN, DRAG, DRAG2]);
const TRUNK = ['pel', 'ch', 'hd'], HEADLESS = ['pel', 'ch'], HIPS = ['pel'], RIBS = ['ch', 'hd'];
export type Floor = (x: number, z: number) => number;
/** How high a body's hips are when it lies as this pose has it, by the body: a shape's own, worked out once. */
const beds = new WeakMap<object, Map<string, Map<KP, number>>>();
const try1 = newPose(), low = newPose(), high = newPose(), under = newPose(), over = newPose();

/** The whole of a pose moved `z` along the blow and `y` up. */
function moved(p: KP, y: number, z: number): KP {
  for (const k of ['pel', 'hR', 'hL', 'fL', 'fR'] as const) (p[k][1] += y), (p[k][2] += z);
  return p;
}

/** The whole of a pose turned `r` about the line up through its hips. */
function turned(p: KP, r: number): KP {
  const c = Math.cos(r), s = Math.sin(r), [ox, , oz] = p.pel;
  for (const k of ['hR', 'hL', 'fL', 'fR'] as const) { const x = p[k][0] - ox, z = p[k][2] - oz; (p[k][0] = ox + x * c + z * s), (p[k][2] = oz + z * c - x * s); }
  for (const k of ['wR', 'sh', 'eR', 'eL'] as const) { const [x, , z] = p[k]; (p[k][0] = x * c + z * s), (p[k][2] = z * c - x * s); }
  for (const k of ['pr', 'ch', 'hd'] as const) p[k][1] += r;
  return (p.fL[4] += r), (p.fR[4] += r), p;
}

export class Fallen {
  readonly end: Course;
  readonly pieces: Piece[] = [];
  /** As it was the moment it was struck, the blow in it. */
  private struck = newPose();
  /** All of it at rest, and so for good. */
  still = false;
  constructor(readonly body: CrispGoblin, readonly sort: GobSort, readonly look: Look, readonly way: 1 | -1, was: KP, readonly id: number, private floor: Floor) {
    const r = (id * 7 + 3) % 4, heavy = sort === 'heavy' || sort === 'stoker' || sort === 'butcher', g = body.g;
    copyP(this.struck, was);
    if (look !== 'ice' && look !== 'pinned') recoil(this.struck, { at: 0, bf: way, bs: 0, heavy: true, n: 1 }, 0, id, FLUNG[sort]);
    this.end = endOf(look, way, r, heavy);
    body.open(ENDS_OF[look]);
    body.cuts(0), (body.limp = APART.has(look));
    if (look === 'crush') g.hd.scale.set(1.42, 0.8, 1.3), g.ch.scale.y *= 0.92, (g.ch.scale.z *= 0.62), (g.ch.scale.x *= 1.16);
    // (An archer's string is out of its fingers; a flame goes out.)
    (body.odd.out = true), g.fl?.scale.setScalar(0);
    Object.assign(body.bowed, { nock: 0, shiver: 9 });
    this.posed(0);
    const hull = hullOf(body.shape);
    for (const [names, toss] of looseOf(look, way, r, heavy)) if (names.some((n) => g[n] && hull.has(n))) this.pieces.push(new Piece(g, hull, names, toss, id * 3 + this.pieces.length * 5, floor));
  }

  /** How long after the blow all of it lies still. */
  get rest(): number { return Math.max(this.end.still, ...this.pieces.map((p) => p.still)); }

  /** The hips' height for a lying pose, by this body's own back, brow or side. */
  private bed(p: KP, names: string[]): number {
    const { shape, g } = this.body, key = names.join();
    let all = beds.get(shape), m = all?.get(key);
    if (!all) beds.set(shape, (all = new Map()));
    if (!m) all.set(key, (m = new Map()));
    let y = m.get(p);
    if (y === undefined) this.body.pose(copyP(try1, p)), m.set(p, (y = p.pel[1] - lowest(g, hullOf(shape), names)));
    return y;
  }
  private key(out: KP, [, p, z = 0]: Beat, names: string[]): KP {
    copyP(out, p === '*' ? this.struck : p);
    if (p !== '*' && LYING.has(p)) out.pel[1] = this.bed(p, names);
    return moved(out, this.floor(0, z), z);
  }
  /** Where it is in its beats, `u` seconds after the blow. */
  private play(out: KP, beats: Beat[], u: number, names: string[]): KP {
    let i = 0;
    while (i < beats.length - 1 && beats[i + 1][0] <= u) i++;
    const from = this.key(low, beats[i], names), next = beats[i + 1];
    if (!next) return copyP(out, from);
    const to = this.key(high, next, names), k = clamp((u - beats[i][0]) / Math.max(1e-3, next[0] - beats[i][0])), e = next[3] === 'in' ? k * k : next[3] === 'out' ? 1 - (1 - k) ** 2 : k;
    mixInto(out, from, to, e);
    return next[4] ? moved(out, 4 * next[4] * k * (1 - k), 0) : out;
  }
  /** Its bones for this moment, no piece let go yet. */
  private posed(u: number): void {
    const { body, end } = this, hull = hullOf(body.shape), two = !!end.top, trunk = two ? HIPS : this.look === 'behead' ? HEADLESS : TRUNK, p = this.play(under, end.body, u, trunk), t = two ? this.play(over, end.top!, u, RIBS) : p;
    // (It goes round as it goes down, so it lies across the way it was thrown and not end on to who threw it.)
    const round = (1 - (1 - clamp(u / Math.max(0.01, end.still - 0.12))) ** 2) * end.turn;
    turned(p, round), two && turned(t, round);
    body.grip = 0;
    body.pose(p, t);
    if (u >= end.still) return;
    // (On the way down no part of the trunk goes through the ground.)
    const deep = lowest(body.g, hull, trunk) - this.floor(0, p.pel[2]), sunk = two ? lowest(body.g, hull, RIBS) - this.floor(0, t.pel[2]) : 0;
    if (deep > -0.005 && sunk > -0.005) return;
    p.pel[1] -= Math.min(0, deep), two && (t.pel[1] -= Math.min(0, sunk));
    body.pose(p, t);
  }
  /** Put it where it is `u` seconds after the blow. */
  at(u: number): void {
    if (this.still) return;
    this.posed(u);
    // (The light goes out of its eyes once it is down.)
    if (u > 0.55) this.body.g.eyR.scale.setScalar(0), this.body.g.eyL.scale.setScalar(0);
    for (const p of this.pieces) p.put(this.body.g, u, this.floor);
    this.body.g.pel.updateMatrix(), this.body.g.ch.updateMatrix(), this.body.rehang();
    if (u > this.rest + 0.02) this.still = true;
  }
}
