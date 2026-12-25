/** What a hero holds and how: each weapon's pose through rest, charge and swing, then drawn in hand. */
import { OFF } from './sideview';
import { cutPose } from './cutdraw';
import { CHARGE, RELEASE, RELICS, WEAPONS } from '../shared/tuning';
import { chargeFull, currentSwing } from '../sim/hero';
import type { Hero } from '../sim/types';
import { ease, line as rawLine, smear, type Ctx } from './draw';
// Blades, hafts and bows in the old body's pixels, drawn 1.5x on whole pixels (heroscale.ts); a reach is never scaled.
import { HS, hline as line, hs } from './heroscale';
import { EL_COL, heldEl } from './palette';
import { PX } from './world';
import { bladeLength, censer, drawKit, kitPose } from './heldkits';
import { bladeEdge } from './blademark';
import { flourish, tapPose, tapSmearCol } from './castflourish';
import { focusMotes } from './wisps';
import { strain } from '../sim/longdraw';
import { paintWeapon } from './weaponpaint';
import { weaponMarks } from './weaponmarks';

export interface Pose { a: number; ext: number; from?: number; thrust?: boolean; reach: number; pull: number; /** The main-hand blade isn't in the hand (flipped in an idle: idlepose.ts). */ hide?: boolean }

// (A Ranger draws the bow on a hold, though their tap is the short sword.)
const ranged = (h: Hero) => !!WEAPONS[h.weapon].combo[0].shot || WEAPONS[h.weapon].cls === 'RANGER';

/** Where the weapon points now (and what it has swept through, for the smear). */
export function pose(h: Hero, now: number): Pose {
  const fa = Math.atan2(h.fy, h.fx), side = h.fx >= -0.2 ? 1 : -1;
  // At rest and walking a weapon is carried at a set angle, flipping only with the side faced: it doesn't swivel
  // round the hero after the aim (Kyle, 2026-11-12: "makes the mace feel not powerful or solid"). Attacks,
  // charges and blocks still point where they're aimed.
  const fw = side > 0 ? 0 : Math.PI;
  const rest: Partial<Record<Hero['weapon'], number>> = {
    // (A sword, a spellblade and a mace are carried up, against the shoulder, not down at the side: Kyle, 2026-11-19.)
    sword: -Math.PI / 2 - side * 0.42, greatsword: -Math.PI / 2 - side * 0.7, spear: -Math.PI / 2 + side * 0.3, daggers: fw + side * 1.4,
    longbow: fw + side * 1.2, shortbow: fw + side * 1.1, crossbow: fw + side * 0.9, wand: fw + side * 1.1, staff: -Math.PI / 2 + side * 0.25,
    spellblade: -Math.PI / 2 - side * 0.42, mace: -Math.PI / 2 - side * 0.5,
  };
  // The long cut: the blade low behind in the stance, drawn through on the slash, going away at the hip (cutdraw.ts).
  if (h.act === 'cut') return cutPose(h.actT, fa, side);
  const charge = Math.min(1, (h.actT + CHARGE.start) / chargeFull(WEAPONS[h.weapon], h));
  const kit = kitPose(h, now, fa, side, charge) ?? tapPose(h, fa, side);
  if (kit) return kit;
  // HEARTSEEKER's aim (sim/heartseeker.ts): the bow drawn along the aim through the skill's wind-up (General chat, 2026-11-23).
  if (h.act === 'throw' && h.relic === 'sic' && ranged(h)) return { a: fa, ext: 0, reach: 0, pull: Math.min(1, h.actT / RELICS.sic.windup) };
  if (h.act === 'charge') {
    // (Held past the flash a draw stays full and steady (Kyle, 2026-11-08), till a longbow tires and shakes: 2026-11-24.)
    const tire = WEAPONS[h.weapon].tire, past = strain(h, h.actT + CHARGE.start - chargeFull(WEAPONS[h.weapon], h));
    const over = tire && past > tire.after ? Math.sin(now * 38) * 0.05 * Math.min(1, (past - tire.after) / tire.over + 0.4) : 0;
    // The staff is raised high while its spell gathers.
    if (ranged(h) || h.weapon === 'staff') return { a: (h.weapon === 'staff' ? -Math.PI / 2 + side * 0.25 : fa) + over, ext: 0, reach: 0, pull: charge };
    // The healer lifts the mace to call down a smite.
    if (h.weapon === 'mace') return { a: -Math.PI / 2 + side * 0.2, ext: 0, reach: 0, pull: charge };
    if (h.weapon === 'spear') return { a: fa, ext: -5 * charge, reach: 0, pull: 0 };
    // The Rogue draws a dagger back over the shoulder to throw it.
    if (h.weapon === 'daggers') return { a: -Math.PI / 2 - side * (0.5 + 0.9 * charge), ext: 0, reach: 0, pull: charge };
    // (Steady: a tremble here read as the hands jittering, Kyle 2026-11-27.)
    return { a: fa - side * (1.5 + 0.7 * charge), ext: 0, reach: 0, pull: 0 };
  }
  if (h.act === 'attack') {
    const s = currentSwing(h), t = h.actT;
    if (s.shot === 'smite') return { a: t < s.windup ? -Math.PI / 2 : fa, ext: 0, reach: 0, pull: t < s.windup ? 1 : 0 };
    if (s.shot) {
      const pull = t < s.windup ? (h.heavy ? 1 : t / s.windup) : 0;
      return { a: fa, ext: t >= s.windup && t < s.windup + 0.08 ? (h.weapon === 'staff' ? 3 : -1) : 0, reach: 0, pull };
    }
    if (s.thrust) {
      const ext = t < s.windup ? -4 * (t / s.windup) : t < s.windup + s.active ? -4 + 14 * ((t - s.windup) / s.active) : 10 * (1 - ease((t - s.windup - s.active) / s.recover));
      return { a: fa, ext, thrust: true, from: t >= s.windup && t < s.windup + s.active + 0.06 ? fa : undefined, reach: s.range * PX, pull: 0 };
    }
    const dir = (h.heavy ? 1 : h.combo % 2 ? -1 : 1) * side, half = ((Math.min(s.arc, 359) / 2) * Math.PI) / 180;
    const start = fa - dir * half, end = fa + dir * half;
    if (t < s.windup) return { a: start - dir * 0.6 * ease(t / s.windup), ext: 0, reach: 0, pull: 0 };
    if (t < s.windup + s.active) return { a: start + (end - start) * ((t - s.windup) / s.active), ext: 0, from: start, reach: s.range * PX, pull: 0 };
    return { a: end, ext: 0, from: t < s.windup + s.active + 0.07 ? start : undefined, reach: s.range * PX, pull: 0 };
  }
  if (h.blocking) return { a: h.weapon === 'sword' ? rest.sword! : fa + side * (h.weapon === 'greatsword' ? Math.PI / 2 : 1.3), ext: 0, reach: 0, pull: 0 };
  return { a: rest[h.weapon] ?? fa, ext: 0, reach: 0, pull: 0 };
}

/** A gloved fist round a grip or a string: pale leather knuckles ringed dark, so it reads on a body or the floor. */
function fist(c: Ctx, x: number, y: number): void {
  const fx = Math.round(x) - 1, fy = Math.round(y) - 1;
  c.lit.fillStyle = '#241a12';
  c.lit.fillRect(fx - 1, fy, 4, 2);
  c.lit.fillRect(fx, fy - 1, 2, 4);
  c.lit.fillStyle = '#d6aa70';
  c.lit.fillRect(fx, fy, 2, 1);
  c.lit.fillStyle = '#9a7040';
  c.lit.fillRect(fx, fy + 1, 2, 1);
}

/**
 * A bow (`r` is half its length), its belly toward the target, held in the bow hand (the weapon arm, out
 * toward the aim); the other hand draws the string back with an arrow on it (Kyle, 2026-11-13: it shot from
 * the hand holding the bow). `after`: just loosed, the string straight and the draw hand still back at the
 * anchor, opened past it.
 */
function bow(c: Ctx, x: number, y: number, a: number, pull: number, r0 = 6, after = false, side = 1): void {
  // The bow arm out straight to the grip, a leather bracer down the forearm.
  const r = r0 * HS, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, gx = x + dx * 3 * HS, gy = y + dy * 3 * HS;
  rawLine(c.lit, x, y, a, 0, 3 * HS, '#4a3420', 2);
  const at = (k: number): [number, number] => [gx + nx * k - dx * ((k * k) / (r * 2.4)), gy + ny * k - dy * ((k * k) / (r * 2.4))];
  c.lit.fillStyle = r0 > 5 ? '#8b6a3a' : '#6b4a2b';
  for (let k = -r; k <= r; k += 0.5) {
    const [px, py] = at(k);
    c.lit.fillRect(Math.round(px), Math.round(py), 1, 1);
  }
  // (Drawn back to the anchor by the face, the bow's width short of the far shoulder.)
  const draw = (r0 > 5 ? 3.4 : 2.6) * HS, back = (k: number): [number, number] => [gx - dx * (2.6 * HS + draw * k), gy - dy * (2.6 * HS + draw * k)];
  const [ax, ay] = at(-r), [bx, by] = at(r), nock = back(pull);
  for (const [ex, ey] of [[ax, ay], [bx, by]]) {
    const d = Math.hypot(nock[0] - ex, nock[1] - ey);
    rawLine(c.lit, ex, ey, Math.atan2(nock[1] - ey, nock[0] - ex), 0, d, '#d8d0bc');
  }
  if (pull > 0.05) {
    line(c.lit, nock[0], nock[1], a, 0, 9, '#8b6a3a');
    line(c.lit, nock[0], nock[1], a, 9, 10, '#dfe6ec');
    if (pull >= 1) (c.glow.fillStyle = '#ffffff'), c.glow.fillRect(Math.round(nock[0] + dx * 10 * HS), Math.round(nock[1] + dy * 10 * HS), 1, 1);
  }
  // The draw arm: the forearm from the far shoulder to the hand on the string.
  const hand = pull > 0.05 ? nock : after ? back(1.3) : null, sx = x - side * hs(6) * OFF.reach, sy = y - hs(3);
  if (hand) rawLine(c.lit, sx, sy, Math.atan2(hand[1] - sy, hand[0] - sx), 0, Math.hypot(hand[0] - sx, hand[1] - sy), '#4a3420', 2);
  fist(c, gx, gy);
  if (hand) fist(c, hand[0], hand[1]);
}

/**
 * A caster's tip: while the spell gathers, light draws in to it from around (faster and brighter as it
 * fills, white at full); as it goes, a flash at the tip.
 */
function tip(c: Ctx, h: Hero, tx: number, ty: number, el: string): void {
  // A held spell, or a tapped one being cast (it takes a moment, rooted in place).
  const cast = h.act === 'attack' && !h.heavy && h.actT < currentSwing(h).windup;
  if (h.act === 'charge' || cast) {
    const k = cast ? Math.min(0.99, h.actT / currentSwing(h).windup) : Math.min(1, (h.actT + CHARGE.start) / chargeFull(WEAPONS[h.weapon], h));
    for (let i = 0; i < 6; i++) {
      const f = (c.now * (1.2 + k) + i / 6) % 1, a = i * 1.05 + c.now * 0.7, r = (2 + 9 * (1 - f)) * HS;
      c.glow.globalAlpha = 0.3 + 0.7 * f;
      c.glow.fillStyle = k >= 1 || i % 3 === 0 ? '#ffffff' : el;
      c.glow.fillRect(Math.round(tx + Math.cos(a) * r), Math.round(ty + Math.sin(a) * r * 0.7), 1, 1);
    }
    c.glow.globalAlpha = 1;
    if (k >= 1) (c.glow.fillStyle = '#ffffff'), c.glow.fillRect(Math.round(tx) - 1, Math.round(ty), 3, 1), c.glow.fillRect(Math.round(tx), Math.round(ty) - 1, 1, 3);
  } else if (h.act === 'attack' && currentSwing(h).shot) {
    const s = currentSwing(h), age = h.actT - s.windup;
    if (age < 0 || age > 0.1) return;
    // The flash as it goes: a bright cross, bigger for a held spell.
    const r = h.heavy ? 3 : 2;
    c.glow.fillStyle = '#ffffff';
    c.glow.fillRect(Math.round(tx) - r, Math.round(ty), r * 2 + 1, 1);
    c.glow.fillRect(Math.round(tx), Math.round(ty) - r, 1, r * 2 + 1);
    c.glow.fillStyle = el;
    c.glow.fillRect(Math.round(tx) - 1, Math.round(ty) - 1, 3, 3);
  }
}

/** A sword along `a` from the hand: pommel, grip, cross, then a blade `len` long (hero units), wider for a greatsword. */
function sword(g: CanvasRenderingContext2D, ox: number, oy: number, a: number, len: number, guard: number, great = false): void {
  const ca = Math.cos(a), sa = Math.sin(a), grip = great ? 4 : 2.6;
  line(g, ox, oy, a, -1.6, -0.8, '#d4a537', 2);
  line(g, ox, oy, a, -0.8, grip - 0.4, '#4a3420', 2);
  line(g, ox + ca * (grip - 0.2) * HS, oy + sa * (grip - 0.2) * HS, a + Math.PI / 2, -guard, guard, '#d4a537', 2);
  line(g, ox, oy, a, grip + 0.6, len - 1.2, '#9aa4ae', great ? 3 : 2);
  line(g, ox, oy, a, grip + 0.6, len - 1.2, '#eef2f5');
  line(g, ox, oy, a, len - 1.2, len, '#cfd6dc');
}

/** The weapon in hand, in its tier's and element's look (weaponpaint.ts, weaponmarks.ts: colours only). */
export function drawWeapon(c: Ctx, h: Hero, px: number, py: number, p: Pose): void {
  const undo = paintWeapon(c, h);
  try {
    inHand(c, h, px, py, p);
  } finally {
    undo();
  }
}

function inHand(c: Ctx, h: Hero, px: number, py: number, p: Pose): void {
  const g = c.lit, ox = px + Math.cos(p.a) * p.ext * HS, oy = py + Math.sin(p.a) * p.ext * HS;
  const side = h.fx >= -0.2 ? 1 : -1, el = EL_COL[heldEl(h)];
  if (drawKit(c, h, px, py, ox, oy, p)) {
    // (The Rogue's and Cleric's other kits: heldkits.ts.)
  } else if (h.weapon === 'sword') {
    // An arming sword at the tall heroes' size (Kyle, 2026-11-13: "so small"): a gold pommel, a bound grip,
    // a broad gold cross, a blade two pixels wide with a bright edge, narrowing to its point.
    // (Dark and gold: weapons longer, docs/design/dark-gold.md; drawing only, the reach is the room's.)
    sword(g, ox, oy, p.a, 18, 3);
    // The edge flashes as the blow goes out.
    if (h.act === 'attack' && h.actT >= currentSwing(h).windup && h.actT < currentSwing(h).windup + 0.08) line(c.glow, ox, oy, p.a, 4, 18, '#ffffff');
  } else if (h.weapon === 'greatsword') {
    sword(g, ox, oy, p.a, 25, 4, true);
  } else if (h.weapon === 'spear') {
    line(g, ox, oy, p.a, -9, 16, '#8b6a3a');
    line(g, ox, oy, p.a, 16, 21, '#dfe6ec', 2);
  } else if (WEAPONS[h.weapon].cls === 'RANGER' && h.act === 'attack' && !currentSwing(h).shot) {
    // The Ranger's short sword, out for a quick cut.
    line(g, ox, oy, p.a, 2, 9, '#dfe6ec');
    line(g, ox, oy, p.a, 0, 2, '#8b6a3a');
    line(g, ox + Math.cos(p.a) * 2 * HS, oy + Math.sin(p.a) * 2 * HS, p.a + Math.PI / 2, -1, 1, '#9aa3ad');
  } else if (h.weapon === 'longbow' || h.weapon === 'shortbow') {
    // Just loosed: the draw hand stays back a beat after the string goes.
    const s = h.act === 'attack' ? currentSwing(h) : null, after = !!s?.shot && h.actT >= s.windup && h.actT < s.windup + 0.2;
    bow(c, ox, oy, p.a, p.pull, h.weapon === 'longbow' ? 7 : 4, after, side);
  } else if (h.weapon === 'crossbow') {
    // Stock along the aim, the prod across it; a bolt sits on it unless it's empty (sim/crossbow.ts). Held in
    // both hands: one under the fore-end, the trigger hand at the back of the stock.
    // Aimed (drawn, held, loosed), it comes up to the shoulder.
    const loaded = !h.xbowEmpty, ca = Math.cos(p.a), sa = Math.sin(p.a), up = h.act === 'charge' || h.act === 'attack' ? hs(1.5) : 0, cy = oy - up;
    line(g, ox, cy, p.a, -3, 6, '#5a3d22', 2);
    line(g, ox + ca * 5 * HS, cy + sa * 5 * HS, p.a + Math.PI / 2, -4, 4, '#9aa3ad');
    if (loaded) line(g, ox, cy, p.a, 1, 8, '#cfd6dc');
    fist(c, ox + ca * 3 * HS, cy + sa * 3 * HS + 1);
    fist(c, ox - ca * 2 * HS, cy - sa * 2 * HS + 1);
  } else if (h.weapon === 'spellblade') {
    // A plain sword whose edge glows with your magic (blademark.ts).
    line(g, ox, oy, p.a, 2, 12, '#cfd6e8');
    line(g, ox, oy, p.a, 0, 2, '#7a5aa8');
    line(g, ox + Math.cos(p.a) * 2 * HS, oy + Math.sin(p.a) * 2 * HS, p.a + Math.PI / 2, -1.5, 1.5, '#9aa3ad');
    bladeEdge(c, h, ox, oy, p.a);
    flourish(c, h, ox, oy, p.a);
  } else if (h.weapon === 'wand') {
    line(g, ox, oy, p.a, 0, 6, '#6b4a2b');
    const tl = 7 * HS, tx = ox + Math.cos(p.a) * tl, ty = oy + Math.sin(p.a) * tl, r = Math.round(p.pull * 3);
    c.glow.fillStyle = el;
    c.glow.fillRect(Math.round(tx - r / 2), Math.round(ty - r / 2), r + 1, r + 1);
    tip(c, h, tx, ty, el);
    if (h.act !== 'charge') focusMotes(c, tx, ty, el);
    flourish(c, h, tx, ty, p.a);
  } else if (h.weapon === 'staff') {
    line(g, ox, oy, p.a, -8, 15, '#6b4a2b');
    const tx = ox + Math.cos(p.a) * 16 * HS, ty = oy + Math.sin(p.a) * 16 * HS, r = 1 + Math.round(p.pull * 4);
    c.glow.fillStyle = el;
    c.glow.globalAlpha = 0.7 + 0.3 * Math.sin(c.now * 9);
    c.glow.fillRect(Math.round(tx - r / 2), Math.round(ty - r / 2), r + 1, r + 1);
    c.glow.globalAlpha = 1;
    c.glow.fillStyle = '#ffffff';
    c.glow.fillRect(Math.round(tx), Math.round(ty), 1, 1);
    tip(c, h, tx, ty, el);
    if (h.act !== 'charge') focusMotes(c, tx, ty, el);
    flourish(c, h, tx, ty, p.a);
  } else if (h.weapon === 'mace') {
    if (p.pull > 0) {
      c.glow.globalAlpha = 0.3 + 0.6 * p.pull;
      line(c.glow, ox, oy, p.a, 7, 12, p.pull >= 1 ? '#ffffff' : '#ffe9a8', 3);
      c.glow.globalAlpha = 1;
    }
    // A flanged mace, heavier (2026-11-13): a gripped haft, a gold collar, an iron head with flanges and a spike.
    line(g, ox, oy, p.a, -1, 9, '#5a3d22', 2);
    line(g, ox, oy, p.a, 0, 2, '#3a2a1a', 2);
    line(g, ox, oy, p.a, 9, 9.6, '#d4a537', 3);
    line(g, ox, oy, p.a, 9.8, 13.4, '#6a727c', 4);
    line(g, ox, oy, p.a, 10, 13.2, '#aab2be', 2);
    const ma = Math.cos(p.a), mb = Math.sin(p.a);
    for (const r of [10.6, 12.4]) line(g, ox + ma * r * HS, oy + mb * r * HS, p.a + Math.PI / 2, -2.4, 2.4, '#8a929c');
    line(g, ox, oy, p.a, 13.4, 14.8, '#cfd6dc');
    // The censer in the off hand, a coal lit from the Last Lantern swinging in it.
    censer(c, px, py, side);
  } else {
    // Twin daggers: one in each hand, the off hand trailing the swing.
    const lx = ox - side * hs(6) * OFF.reach, ly = oy + hs(1), la = p.a - side * 0.6;
    for (const [x0, y0, a] of (p.hide ? [[lx, ly, la]] : [[ox, oy, p.a], [lx, ly, la]]) as [number, number, number][]) {
      line(g, x0, y0, a, 0, 2, '#2a2420');
      line(g, x0, y0, a, 2, 7, '#e6ecf0');
    }
  }
  weaponMarks(c, h, ox, oy, p);
  if (h.act === 'charge' && !ranged(h) && bladeLength(h.weapon)) {
    const k = Math.min(1, (h.actT + CHARGE.start) / chargeFull(WEAPONS[h.weapon], h)), len = bladeLength(h.weapon);
    c.glow.globalAlpha = 0.4 + 0.5 * k * (0.6 + 0.4 * Math.sin(c.now * 30));
    line(c.glow, ox, oy, p.a, len - 4 * k - 2, len, k >= 1 ? '#ffffff' : '#ffd860');
    c.glow.globalAlpha = 1;
  }
  if (p.from !== undefined) {
    // Frozen on contact (the hitstop): the trail burns white and fuller, the impact frame.
    const hold = h.hitstop > 0, tc = tapSmearCol(h), col = hold ? '#ffffff' : h.counter ? '#ffa040' : h.heavy ? '#ffe9a8' : '#ffffff';
    if (p.thrust) {
      c.glow.globalAlpha = hold ? 1 : 0.7;
      rawLine(c.glow, px, py, p.a, 10 * HS, p.reach, col, hold ? 2 : 1);
      c.glow.globalAlpha = 1;
    } else if (hold) {
      // The room judges the whole arc as the blow lands: the contact frame shows all of it.
      const fa = Math.atan2(h.fy, h.fx);
      // (A Mage's quick cut burns in its element round the white: castflourish.ts.)
      if (tc) smear(c.glow, px, py, p.from, 2 * fa - p.from, p.reach * 0.4, p.reach * 1.05, tc);
      smear(c.glow, px, py, p.from, 2 * fa - p.from, p.reach * (tc ? 0.7 : 0.55), p.reach, col);
    } else if (tc) smear(c.glow, px, py, p.from, p.a, p.reach * 0.4, p.reach, tc), smear(c.glow, px, py, p.from, p.a, p.reach * 0.8, p.reach * 0.95, '#ffffff');
    else smear(c.glow, px, py, p.from, p.a, p.reach * 0.5, p.reach * 0.95, col);
  }
}
