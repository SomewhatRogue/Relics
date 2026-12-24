/**
 * Laying a routed room's goblins out as fights (the table: shared/encounters.ts). The set piece has
 * put its small goblins down in bands; here each band becomes a pack with one template, picked by the
 * room's place in the job, the place, its ruin and what the room has (roofs, a ledge), under a cap on
 * specials for the room and its threat budget (shared/roombudget.ts, numbers shared/threat.ts). The bands
 * take the room's beats in order from the way in: a swarm to splat, a fight to think about, a closer;
 * each spends its share of the budget, its small ones filling what its specials leave. One or two rooms a
 * job keep a BIG ONE for their closer. On its own seeded stream, after everything else in the room is placed.
 * From the second room every room asks something (shared/roomasks.ts): a meaty sort in its turn, never chaff
 * alone, and a room the set piece left empty gets a fight of its own. A champion's room (shared/champions.ts)
 * pays for its champion first and lays fewer small ones.
 */
import { areaShare, SHAPE_AREA } from './deepshapes.js';
import type { Block } from './arena.js';
import { ENCOUNTER, TEMPLATES, BACK_ROLES, type Beat, type Role, type Template } from './encounters.js';
import { BIG, BUDGET, SCREEN, THREAT } from './threat.js';
import { VARIANTS } from './tuning.js';
import { beatsFor, bigRooms, capsFor, roomBudget, threatIn, weighOf } from './roombudget.js';
import type { Job } from './jobs.js';
import { Rng } from './rng.js';
import type { Foe, FoeVariant } from './terrain.js';
import { ROOF } from './raiders.js';
import { CROWS } from './prowlers.js';
import { weightIn } from './debut.js';
import { eliteExtra, eliteRoller, type EliteRoll } from './eliteroll.js';
import { STAGED, stagedSort } from './meatystage.js';
import { OPEN } from './vale/foes.js';
import { championOf, championRoom, courtBudget } from './champions.js';
import { ASKS, asksFor, asksSomething } from './roomasks.js';

type P = { x: number; y: number };
export interface Compose {
  foes: Foe[]; job: Job; index: number; W: number; H: number; spawn: P; blocks: Block[];
  /** The middle of the way on (a room with none: left out). */
  out?: P;
  spot(r: number, y0?: number, y1?: number): P | null;
  free(x: number, y: number, r: number): boolean;
  claim(x: number, y: number, r: number): void;
}

const d = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
// (A new sort's staged pack is its scene's: shared/meatystage.ts.)
const plain = (f: Foe) => f.kind === 'scrapper' && !f.bow && !f.variant && !f.name && !f.task && !STAGED.has(f.pack ?? -1);
const mid = (fs: Foe[]): P => ({ x: fs.reduce((s, f) => s + f.x, 0) / fs.length, y: fs.reduce((s, f) => s + f.y, 0) / fs.length });
export const isSpecial = (f: Foe) => !!f.role && f.role !== 'fodder' && f.role !== 'wolf' && f.role !== 'blind';
/** How many specials a template puts in a pack. */
export const cost = (t: Template) => (t.centre?.length ?? 0) + (t.support?.length ?? 0);
/** Houses standing with their roofs on (a roof archer's perch). */
export const roofsIn = (blocks: Block[]) => blocks.filter((b) => (b.kind === 'house' || b.kind === 'barn') && !b.ruined && b.fate !== 'wrecked' && b.fate !== 'burning' && b.w >= 2.4);

/** Make `f` into a goblin for `role` (its place kept). */
export function cast(f: Foe, role: Role): Foe {
  delete f.variant, delete f.bow;
  f.role = role;
  // (The valley's four are ordinary sorts with a part to play: vale/foes.ts.)
  if (OPEN[role]) return Object.assign(f, OPEN[role]);
  if (role === 'butcher') f.kind = 'butcher';
  else if (role === 'archer') f.bow = true;
  else if (role === 'roofer') (f.bow = true), (f.variant = 'roofer');
  else if (role !== 'fodder') f.variant = role as FoeVariant;
  // Wolves and the blind hunters don't sit at the dead or sleep by a fire: they're up and about.
  if (role === 'wolf' || role === 'blind' || role === 'log') delete f.feeding;
  if (role === 'fodder') delete f.z;
  return f;
}

/** Bands of small goblins: near ones joined, the nearest the way in first. */
function bands(fs: Foe[], spawn: P, most: number): Foe[][] {
  const out: Foe[][] = [];
  for (const f of fs) {
    const near = out.filter((b) => b.some((g) => d(g, f) < ENCOUNTER.band));
    const into = near[0] ?? (out.push([]), out[out.length - 1]);
    into.push(f);
    for (const o of near.slice(1)) into.push(...o.splice(0));
  }
  const live = out.filter((b) => b.length);
  // Too many, or a straggler alone: the smallest joins the nearest.
  while (live.length > 1 && (live.length > most || live.some((b) => b.length < 2))) {
    live.sort((a, b) => a.length - b.length);
    const small = live.shift()!, m = mid(small);
    live.sort((a, b) => d(mid(a), m) - d(mid(b), m))[0].push(...small);
  }
  return live.sort((a, b) => d(mid(a), spawn) - d(mid(b), spawn));
}

/** The templates a band may be, given the room, its beat, what's left of its caps and its budget. */
function fits(c: Compose, left: number, used: Set<string>, first: boolean, beat: Beat, budget: number, big: boolean, most = Infinity, court = false): Template[] {
  const kind = c.job.place.kind, ruin = c.job.place.ruin, roofs = roofsIn(c.blocks).length > 0, cap = capsFor(1, c.index);
  const base = (t: Template) => (!t.places || t.places.includes(kind)) && c.index >= (t.from ?? 0) && ruin >= (t.ruin ?? 0) && (!t.roofs || roofs) &&
    cost(t) <= left && (!used.has(t.id) || t.id === 'swarm' || t.id === 'brute' || t.id === 'cave') && (!first || ENCOUNTER.first.includes(t.id));
  // (A meaty fight always fits a band, unless a new sort staged here is already the room's: shared/meatystage.ts.)
  // (Nor in a champion's room, which pays for its champion first: shared/champions.ts.)
  const floor = court || c.foes.some(stagedSort) ? 0 : THREAT.meaty;
  // A room keeping a BIG ONE: its closer is one.
  if (big) return TEMPLATES.filter((t) => t.big && base(t));
  return TEMPLATES.filter((t) => {
    const w = weighOf(t);
    return !t.big && base(t) && t.beats.includes(beat) && w.meaty <= cap.meaty && w.heavy <= cap.heavy && w.threat <= Math.min(most, Math.max(budget, floor)) && weightIn(t, c.job, c.index) > 0;
  });
}

/**
 * How many small ones each band gets: what the budget leaves after the specials, shared by beat (a swarm
 * the most), each within what its template allows (a swarm may run one over); then, if still over
 * budget, the biggest crowds lose one at a time down to one small one each.
 */
function fill(ts: Template[], beats: Beat[], budget: number, extra: number[] = []): number[] {
  const spare = Math.max(0, budget - ts.reduce((s, t, i) => s + weighOf(t).threat + (extra[i] ?? 0), 0)), sum = beats.reduce((s, b) => s + BUDGET.share[b] * (b === 'splat' ? 2 : 1), 0) || 1;
  const want = ts.map((t, i) => {
    // (No pack alone more than a lone hero's screen: shared/threat.ts SCREEN.)
    const b = beats[i], lo = b === 'splat' ? t.fodder[0] : Math.max(1, t.fodder[0] - 1), hi = Math.min(t.fodder[1] + (b === 'splat' ? 1 : 0), Math.max(0, Math.floor((SCREEN.threat[0] - weighOf(t).threat - (extra[i] ?? 0)) / THREAT.chaff)));
    return Math.max(Math.min(lo, hi), Math.min(hi, Math.round((spare * BUDGET.share[b] * (b === 'splat' ? 2 : 1)) / sum / THREAT.chaff)));
  });
  while (want.reduce((s, n) => s + n, 0) * THREAT.chaff > spare + 1e-9 && want.some((n) => n > 1)) want[want.indexOf(Math.max(...want))]--;
  return want;
}

/** One of `ts` by weight (a new sort's by where it is in its debut: shared/debut.ts). */
function pick(rng: Rng, ts: Template[], c: Compose): Template {
  const w = (t: Template) => weightIn(t, c.job, c.index);
  let r = rng.next() * ts.reduce((s, t) => s + w(t), 0);
  for (const t of ts) if ((r -= w(t)) < 0) return t;
  return ts[ts.length - 1];
}

/** A new goblin by a band, `back` of it (away from the way in) or about it; null if there's no room. */
function addNear(c: Compose, at: P, back: boolean, rng: Rng): Foe | null {
  const ax = at.x - c.spawn.x, ay = at.y - c.spawn.y, l = Math.hypot(ax, ay) || 1;
  for (let t = 0; t < 16; t++) {
    const a = rng.range(0, Math.PI * 2), r = rng.range(1, 2.6), x = at.x + (back ? (ax / l) * 1.8 : 0) + Math.cos(a) * r, y = at.y + (back ? (ay / l) * 1.8 : 0) + Math.sin(a) * r;
    if (x > 1.2 && x < c.W - 1.2 && y > 1.6 && y < c.H - 3 && c.free(x, y, 0.45)) return c.claim(x, y, 0.45), { kind: 'scrapper', x, y };
  }
  const s = c.spot(0.45, 2, c.H - 4);
  return s && { kind: 'scrapper', ...s };
}

/** A roof archer up on a house: the middle of its roof, raised. */
function perch(f: Foe, b: Block): void {
  Object.assign(f, { x: b.x + b.w / 2, y: b.y + b.h * 0.4, z: ROOF.z, awake: false });
  delete f.feeding;
}

/** One band as template `t`: pack `id`. Returns the pack. (An expedition lays its packs with it too: shared/expedpacks.ts.) */
export function lay(c: Compose, band: Foe[], t: Template, id: number, rng: Rng, roofs: Block[], fodder?: number): Foe[] {
  const m = mid(band), out: Foe[] = [], pool = [...band].sort((a, b) => d(a, m) - d(b, m));
  const take = (back: boolean) => {
    if (!pool.length) return addNear(c, m, back, rng);
    // The back of the pack: furthest from the way in; the front: nearest its middle.
    const i = back ? pool.reduce((bi, f, k) => (d(f, c.spawn) > d(pool[bi], c.spawn) ? k : bi), 0) : 0;
    return pool.splice(i, 1)[0];
  };
  for (const role of [...(t.centre ?? []), ...(t.support ?? [])]) {
    const f = take(BACK_ROLES.includes(role));
    if (!f) continue;
    cast(f, role);
    if (role === 'roofer') {
      const b = roofs.shift();
      if (!b) continue;
      perch(f, b);
    }
    out.push(f);
  }
  const roll = t.fodder[0] + rng.int(t.fodder[1] - t.fodder[0] + 1), want = fodder ?? roll;
  // Too many: the ones furthest out go.
  if (pool.length > want) pool.length = want;
  while (pool.length < want) {
    const f = addNear(c, m, false, rng);
    if (!f) break;
    pool.push(f);
  }
  // No room for a single small one (water all round): the backer stands in as one.
  const lone = !pool.length && out.length ? out.pop()! : null;
  for (const f of pool) {
    cast(f, t.fodderKind ?? 'fodder');
    if (t.bunch) f.hp = ENCOUNTER.bunchHp;
    out.push(f);
  }
  if (lone) out.push(cast(lone, 'fodder'));
  const centre = out[0];
  if (centre && t.more) centre.more = t.more;
  // A BIG ONE: its own sort's health BIG.hp times over, and harder blows (shared/threat.ts).
  if (centre && t.big && centre.role === t.centre?.[0]) Object.assign(centre, { big: true, hp: Math.round(VARIANTS[centre.role as 'heavy' | 'ironhide'].hp * BIG.hp), harm: BIG.harm });
  for (const f of out) f.pack = id;
  return out;
}

/** A few small ones for a room with nobody in it: in its middle, away from the way in, to be made a fight like any. */
function seed(c: Compose, rng: Rng): void {
  const at = c.spot(1.2, 3, c.H - 6);
  for (let i = 0; at && i < 3; i++) {
    const f = addNear(c, at, false, rng);
    if (f) c.foes.push(f);
  }
  if (c.foes.some((f) => f.kind === 'scrapper')) return;
  // A room with no free ground by the scene's own rules (a causeway over deep water: its line is all the land there
  // is): three on the line itself, past half way to the way on. (What can't be walked to is dropped: roomreach.ts.)
  const o = c.out ?? { x: c.W / 2, y: 2 }, l = d(o, c.spawn) || 1, ux = (o.x - c.spawn.x) / l, uy = (o.y - c.spawn.y) / l;
  for (let i = 0; i < 3; i++) c.foes.push({ kind: 'scrapper', x: c.spawn.x + ux * l * (0.5 + i * 0.045), y: c.spawn.y + uy * l * (0.5 + i * 0.045) });
}

/** The cheapest fight that is more than chaff and suits the room, for a room that would be chaff alone (`t` if there is none). */
function mixed(c: Compose, left: number, used: Set<string>, beat: Beat, t: Template): Template {
  const ts = [...fits(c, left, used, false, beat, Infinity, false), ...fits(c, left, used, false, 'tactic', Infinity, false)].filter((x) => asksSomething(x) && (!x.roofs || roofsIn(c.blocks).length > 0));
  return ts.sort((a, b) => weighOf(a).threat - weighOf(b).threat || b.weight - a.weight)[0] ?? t;
}

/**
 * The room's goblins as fights. Changes `c.foes` in place: its plain small goblins become packs (some
 * of them specials, a few added or taken away), archers on a ledge their own pack, kept to the cap.
 */
export function composeRoom(c: Compose): Template[] {
  const rng = new Rng(c.job.seed * 97 + c.index * 29 + 11), job = c.job, deep = job.deep || job.place.ruin >= 3;
  const at = Math.min(c.index, ENCOUNTER.specials.length - 1);
  let left = ENCOUNTER.specials[at] + (deep ? ENCOUNTER.deep : 0);
  // Archers up on a ledge: a pack of their own, two of them (three on the high road), counted.
  const ledge = c.foes.filter((f) => f.bow && (f.z ?? 0) > 0);
  const keep = Math.min(left, ledge.length >= 3 ? ENCOUNTER.high : ENCOUNTER.ledge);
  for (const f of ledge.slice(keep)) c.foes.splice(c.foes.indexOf(f), 1);
  for (const f of ledge.slice(0, keep)) (f.pack = 90), (f.role = 'archer');
  left -= Math.min(keep, ledge.length);
  // A new sort staged here counts as one of the room's specials (shared/meatystage.ts).
  left -= c.foes.filter(stagedSort).length;
  // The budget: less the ledge's archers and anyone the room already has at something (a scene's, a debut's).
  const busy = c.foes.filter((f) => (f.kind === 'scrapper' || f.kind === 'butcher') && !f.name && !plain(f));
  // A champion's room: its price off the top, the rest (never under its court) for everyone else.
  const champ = c.index === championRoom(job) ? championOf(job) : null, whole = roomBudget(job, c.index) - threatIn(busy);
  const budget = champ ? courtBudget(whole, champ) : whole;
  // A room from the second that the set piece left with nobody to fight gets a few of its own (shared/roomasks.ts).
  // (Spiders and their nests are somebody: a WEBS room is left to them.)
  if (ASKS.on && c.index >= 1 && !job.floor && !c.foes.length) seed(c, rng);
  // (A big Deep room, a great hall or near it, holds one fight more: shared/deepshapes.ts.)
  const more = job.hall && areaShare(job.hall.w, job.hall.h) >= SHAPE_AREA.oneMore ? 1 : 0;
  const bandsOf = bands(c.foes.filter(plain), c.spawn, ENCOUNTER.fights[at] + more);
  // The beats from the way in (on a stream of their own: shared/roombudget.ts).
  // A room keeping a BIG ONE sets its price aside first (and keeps none if it can't afford one).
  const reserve = THREAT.meaty * THREAT.big + THREAT.chaff, big = bigRooms(job).includes(c.index) && budget >= reserve + THREAT.chaff * (bandsOf.length - 1);
  const beats = beatsFor(bandsOf.length, c.index, new Rng(job.seed * 53 + c.index * 7 + 5), big);
  const roofs = rng.shuffle(roofsIn(c.blocks).sort((a, b) => a.x - b.x || a.y - b.y)), used = new Set<string>(), chose: Template[] = [], asks = asksFor(job, c.index);
  // First each band's template, by its beat and its share of what's left; then the small ones to the budget.
  let spend = budget - (big ? reserve : 0);
  const roll = eliteRoller(job, c.index), elites: EliteRoll[] = [];
  bandsOf.forEach((_, i) => {
    const beat = beats[i], wantBig = big && beat === 'closer' && i === beats.length - 1;
    const rest = beats.slice(i).reduce((s, b, k) => s + (big && i + k === beats.length - 1 ? 0 : BUDGET.share[b]), 0) || 1;
    const share = wantBig ? Math.max(0, spend) + reserve : Math.max(0, spend) * (BUDGET.share[beat] / rest);
    // (Leaving room for a small one in every band: the ones before this have chosen but not yet paid for theirs, which
    // fill() lays last. Only those to come was kept back till 2026-11-24, which let a room run half a point over.)
    let ts = fits(c, Math.max(0, left), used, c.index === 0 && i === 0, beat, share, wantBig, spend - THREAT.chaff * beats.length, !!champ);
    if (wantBig && !ts.length) ts = fits(c, Math.max(0, left), used, false, beat, share, false, spend + reserve);
    if (!roofs.length) ts = ts.filter((t) => !t.roofs);
    // The sort the room asks for takes the first fight that can be it (shared/roomasks.ts); else one by weight.
    const ask = wantBig ? undefined : asks.find((id) => !used.has(id) && ts.some((x) => x.id === id));
    let t = ask ? ts.find((x) => x.id === ask)! : ts.length ? pick(rng, ts, c) : TEMPLATES[0];
    // Never chaff alone from the second room: the last fight, if nothing before it asks anything, is one that does.
    if (ASKS.on && c.index >= 1 && !champ && i === bandsOf.length - 1 && !busy.length && !asksSomething(t) && !chose.some(asksSomething)) t = mixed(c, Math.max(0, left), used, beat, t);
    used.add(t.id), chose.push(t);
    // Elites (shared/eliteroll.ts, their own stream): planned with the template, so the rest of the room pays for them.
    const el = roll(t, i, spend - weighOf(t).threat - THREAT.chaff * beats.length);
    elites.push(...el), (spend -= eliteExtra(el));
    left -= cost(t);
    spend -= weighOf(t).threat - (wantBig && t.big ? reserve : 0);
  });
  // Elites (shared/eliteroll.ts, their own stream): what they cost comes off the small ones.
  const counts = fill(chose, beats, budget, chose.map((_, i) => eliteExtra(elites.filter((r) => r.band === i))));
  bandsOf.forEach((band, i) => {
    const laid = lay(c, band, chose[i], i + 1, rng, roofs, counts[i]), keepers = new Set(laid);
    for (const f of band) if (!keepers.has(f)) c.foes.splice(c.foes.indexOf(f), 1);
    for (const f of keepers) if (!c.foes.includes(f)) c.foes.push(f);
    for (const f of keepers) f.beat = beats[i];
    for (const r of elites) if (r.band === i) {
      const f = laid.filter((g) => g.role === r.role)[r.nth];
      if (f && !f.boss) f.elite = [...r.affixes];
    }
  });
  return chose;
}

/** Carrion crows on the dead out in the open (never down a mine): a flock on a room's dead, now and then. */
export function crowsOn(job: Job, index: number, dead: P[]): P[] {
  if (job.place.kind === 'mine' || !dead.length) return [];
  const rng = new Rng(job.seed * 61 + index * 17 + 3);
  return rng.next() < CROWS.chance ? [{ x: dead[0].x, y: dead[0].y - 0.2 }] : [];
}
