/**
 * The pack's blades, spear, daggers, wand, staff, mace and flail as smooth vector icons (iconvec.ts). Each is drawn
 * lying along x (hilt left, tip right, y across with the lit side at -y), the renderer turns it up 45 degrees. Colours
 * come from the weapon's tier palette (iconvecpal.ts weaponPal); an element lights the tip.
 */
import { alpha, bloom, ell, glint, gem, matte, metal, mix, orb, part, poly, rivet, rrect, soft, stitch, tone, trail, tube, type Ctx, type Ramp, type Shape } from './iconvec';
import type { WPal } from './iconvecpal';

/** A glow and a star at a weapon's tip in the element's colour. */
export function spark(c: Ctx, p: WPal, x: number, y = 0) {
  if (p.el) { bloom(c, x, y, 11, p.el, 0.85); glint(c, x, y, 3.4, p.el); }
}
/** The lit/shaded halves, a centre ridge, green veins and the element's colour toward the tip: drawn inside a blade. */
function bladeInner(c: Ctx, p: WPal, x0: number, x1: number, hw: number) {
  c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x0, -hw, x1 - x0, hw);
  c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x0, 0, x1 - x0, hw);
  c.lineWidth = 0.7; c.strokeStyle = alpha(p.steel.d, 0.7); c.stroke(trail([[x0 + 2, 0], [x1 - 1, 0]]));
  c.lineWidth = 0.9; c.strokeStyle = p.vein;
  for (let i = 0; i < p.veins; i++) { const x = x0 + ((i + 0.7) * (x1 - x0)) / (p.veins + 0.4); c.stroke(trail([[x, -hw], [x + hw * 0.5, -hw * 0.2], [x - hw * 0.3, hw * 0.3], [x + hw * 0.4, hw]])); }
  if (p.el) { const g = c.createLinearGradient(x1 - 16, 0, x1 + 2, 0); g.addColorStop(0, alpha(p.el, 0)); g.addColorStop(1, alpha(p.el, 0.9)); c.fillStyle = g; c.fillRect(x1 - 16, -hw, 20, hw * 2); }
}
const bladeOf = (c: Ctx, p: WPal, s: Shape, x0: number, x1: number, hw: number) => part(c, s, metal(c, s, p.steel), p.steel, { inner: () => bladeInner(c, p, x0, x1, hw) });

export interface Bl { pom: number; gx: number; tip: number; hw: number; taper: number; gw: number; cup?: boolean; gem?: Ramp; poison?: boolean; thick?: number }
/** Any sword: grip with wraps, pommel, blade, crossguard (or a cup) over it. */
export function bladed(c: Ctx, p: WPal, b: Bl) {
  const gr = rrect(b.pom, -2.7, b.gx - b.pom, 5.4, 2.6);
  part(c, gr, matte(c, gr, p.grip), p.grip, { inner: () => { c.strokeStyle = alpha(p.grip.l, 0.6); c.lineWidth = 0.9; for (let x = b.pom + 3; x < b.gx - 1; x += 3.2) c.stroke(trail([[x, -3], [x + 2, 3]])); } });
  orb(c, b.pom, 0, 4.4, p.fit);
  const bl = poly([[b.gx, -b.hw], [b.tip - b.taper, -b.hw], [b.tip, 0], [b.tip - b.taper, b.hw], [b.gx, b.hw]], 0.6);
  bladeOf(c, p, bl, b.gx, b.tip, b.hw);
  if (b.poison) {
    c.save(); c.clip(bl.path); const g = c.createLinearGradient(0, 0, 0, b.hw); g.addColorStop(0, 'rgba(120,230,70,0)'); g.addColorStop(1, 'rgba(120,230,70,.75)'); c.fillStyle = g; c.fillRect(b.gx + 4, 0, b.tip - b.gx, b.hw); c.restore();
    for (const x of [b.gx + 10, b.gx + 17]) { const d = ell(x, b.hw + 3.2, 1.3, 2.2); part(c, d, '#7ee04a', undefined, { lw: 1.4 }); }
  }
  if (b.cup) {
    const cp = ell(b.gx, 0, 3.8, 9.5); part(c, cp, metal(c, cp, p.fit), p.fit, { sh: true });
    c.fillStyle = 'rgba(10,6,12,.4)'; c.beginPath(); c.ellipse(b.gx - 1.3, 0, 1.6, 6.4, 0, 0, 7); c.fill();
  } else {
    const g = rrect(b.gx - 2.3, -b.gw, 4.6 + (b.thick ?? 0), b.gw * 2, 2); part(c, g, metal(c, g, p.fit), p.fit, { sh: true });
    orb(c, b.gx, -b.gw, 2.5, p.fit); orb(c, b.gx, b.gw, 2.5, p.fit);
  }
  if (b.gem) gem(c, b.gx, 0, 3.4, b.gem);
  glint(c, b.gx + (b.tip - b.gx) * 0.32, -b.hw * 0.5, 1.9);
  spark(c, p, b.tip - 3);
}
const sword = (c: Ctx, p: WPal) => bladed(c, p, { pom: -30, gx: -9, tip: 37, hw: 4.8, taper: 9, gw: 11 });
const greatsword = (c: Ctx, p: WPal) => bladed(c, p, { pom: -34, gx: -6, tip: 38, hw: 7, taper: 12, gw: 14, thick: 2 });
/** The claws (the rapier's id): a wrapped knuckle grip and three short hooked blades curving off it. */
const rapier = (c: Ctx, p: WPal) => {
  for (const y of [-9, 0, 9]) {
    c.save(); c.translate(0, y);
    const bl = soft([[-8, -2.4], [12, -2.8], [26, -1.2], [35, 3.6], [36, 7.5], [27, 4.4], [12, 2.6], [-8, 2.4]]);
    bladeOf(c, p, bl, -8, 30, 2.4);
    c.restore();
  }
  const gr = rrect(-26, -15.5, 20, 31, 5);
  part(c, gr, matte(c, gr, p.grip), p.grip, { sh: true, inner: () => { c.strokeStyle = alpha(p.grip.l, 0.6); c.lineWidth = 0.9; for (let y = -12; y < 14; y += 4) c.stroke(trail([[-25, y], [-7, y + 2]])); } });
  for (const y of [-9, 0, 9]) orb(c, -8, y, 2.4, p.fit);
  glint(c, 14, -9.6, 1.8);
  spark(c, p, 33, 7);
};
const poisoner = (c: Ctx, p: WPal) => bladed(c, p, { pom: -24, gx: -8, tip: 25, hw: 4.4, taper: 7, gw: 8, poison: true });
const spellblade = (c: Ctx, p: WPal) => {
  const v = (k: keyof Ramp) => mix(p.steel[k], '#8a52e0', 0.5), q = { ...p, steel: { d: v('d'), m: v('m'), l: v('l') } };
  bladed(c, q, { pom: -30, gx: -9, tip: 37, hw: 4.5, taper: 9, gw: 10, gem: tone('#a070f0') });
  for (const x of [8, 17, 26]) { bloom(c, x, 0, 6, '#d8b8ff', 0.7); glint(c, x, 0, 1.6, '#e8d0ff'); }
};
const daggers = (c: Ctx, p: WPal) => {
  for (const a of [-0.3, 0.3]) { c.save(); c.translate(-2, 0); c.rotate(a); bladed(c, p, { pom: -18, gx: -6, tip: 25, hw: 3.8, taper: 8, gw: 7 }); c.restore(); }
};

const spear = (c: Ctx, p: WPal) => {
  tube(c, trail([[-34, 0], [18, 0]]), 3.4, p.wood);
  const butt = rrect(-37, -2.7, 4.5, 5.4, 1.4); part(c, butt, metal(c, butt, p.fit), p.fit);
  const wrap = rrect(-10, -2.7, 11, 5.4, 1.5); part(c, wrap, matte(c, wrap, p.grip), p.grip, { inner: () => stitch(c, [[-9, 0], [0, 0]], '#c8a878') });
  const col = rrect(13, -3.4, 5.2, 6.8, 1.6); part(c, col, metal(c, col, p.fit), p.fit, { sh: true });
  const hd = poly([[17, -1.8], [21, -6], [28, -6.6], [38, 0], [28, 6.6], [21, 6], [17, 1.8]], 1);
  bladeOf(c, p, hd, 17, 38, 6.4);
  glint(c, 26, -3, 1.9); spark(c, p, 35);
};
const wand = (c: Ctx, p: WPal) => {
  const col = p.el ?? '#7ee0ff', k = tone(col), rod = poly([[-31, -2.4], [14, -1.6], [14, 1.6], [-31, 2.4]], 1.2);
  part(c, rod, matte(c, rod, p.wood), p.wood, { inner: () => { c.strokeStyle = alpha(p.wood.d, 0.55); c.lineWidth = 0.6; c.stroke(trail([[-28, -0.6], [12, -0.3]])); c.stroke(trail([[-22, 1], [8, 0.8]])); } });
  for (const [x, w] of [[-31, 3.6], [9, 4.4]]) { const b = rrect(x, -3, w, 6, 1.4); part(c, b, metal(c, b, p.fit), p.fit); }
  bloom(c, 24, 0, 17, col, 0.65);
  const cr = poly([[14, 0], [20, -5.4], [30, 0], [20, 5.4]], 1.2), g = c.createLinearGradient(20, -5, 22, 6);
  g.addColorStop(0, '#f2fdff'); g.addColorStop(0.45, k.m); g.addColorStop(1, k.d);
  part(c, cr, g, k, { inner: () => { c.strokeStyle = alpha(k.l, 0.7); c.lineWidth = 0.7; c.stroke(trail([[14, 0], [30, 0]])); c.stroke(trail([[20, -5.4], [20, 5.4]])); } });
  glint(c, 21, -2, 2.3); glint(c, 33, -8, 1.3, col); glint(c, 9, 7, 1.1, col);
};
const staff = (c: Ctx, p: WPal) => {
  const col = p.el ?? '#b080ff', k: Ramp = { d: mix(tone(col).d, '#1a0a4a', 0.4), m: col, l: mix(col, '#ffffff', 0.75) };
  tube(c, trail([[-35, 0], [17, 0]]), 4, p.wood);
  const wr = rrect(-16, -3, 13, 6, 1.5); part(c, wr, matte(c, wr, p.grip), p.grip, { inner: () => stitch(c, [[-15, 0], [-4, 0]], '#c8a878') });
  const ft = rrect(-37, -2.8, 4.6, 5.6, 1.6); part(c, ft, metal(c, ft, p.fit), p.fit);
  tube(c, new Path2D('M 15,-2.4 C 17,-12 26,-13 32,-6'), 2.8, p.fit); tube(c, new Path2D('M 15,2.4 C 17,12 26,13 32,6'), 2.8, p.fit);
  const bd = rrect(12, -3.6, 4.6, 7.2, 1.6); part(c, bd, metal(c, bd, p.fit), p.fit, { sh: true });
  bloom(c, 25, 0, 16, col, 0.6); orb(c, 25, 0, 5.8, k, true); glint(c, 23, -2.2, 2.3); glint(c, 33, -9, 1.2, col);
};
const mace = (c: Ctx, p: WPal) => {
  tube(c, trail([[-30, 0], [9, 0]]), 3.8, p.wood);
  const wr = rrect(-27, -2.9, 17, 5.8, 1.6); part(c, wr, matte(c, wr, p.grip), p.grip, { inner: () => { c.strokeStyle = alpha(p.grip.l, 0.55); c.lineWidth = 0.9; for (let x = -25; x < -11; x += 3) c.stroke(trail([[x, -3], [x + 2, 3]])); } });
  orb(c, -31, 0, 3.6, p.fit);
  const cl = rrect(6, -3.8, 5, 7.6, 1.6); part(c, cl, metal(c, cl, p.fit), p.fit, { sh: true });
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3 + 0.2, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], f = (r: number, w: number) => [22 + u[0] * r + v[0] * w, u[1] * r + v[1] * w];
    const fl = poly([f(4, -3), f(12.5, -2), f(14, 0), f(12.5, 2), f(4, 3)], 0.6); part(c, fl, metal(c, fl, p.steel), p.steel);
  }
  orb(c, 22, 0, 7, p.steel, true); rivet(c, 22, 0, p.fit, 1.6); glint(c, 19.5, -3, 1.8); spark(c, p, 35, -1);
};
const flail = (c: Ctx, p: WPal) => {
  tube(c, trail([[-30, 0], [-3, 0]]), 3.6, p.wood);
  const wr = rrect(-27, -2.8, 15, 5.6, 1.6); part(c, wr, matte(c, wr, p.grip), p.grip, { inner: () => stitch(c, [[-26, 0], [-13, 0]], '#c8a878') });
  orb(c, -31, 0, 3.4, p.fit);
  const cl = rrect(-5, -3.8, 4.6, 7.6, 1.6); part(c, cl, metal(c, cl, p.fit), p.fit, { sh: true });
  [[2, 3.3, 2], [7.5, 2.2, 3], [12.5, 3.3, 2]].forEach(([x, rx, ry]) => { const l = new Path2D(); l.ellipse(x, 0, rx, ry, 0, 0, 7); tube(c, l, 1.5, p.steel); });
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + 0.39, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]]; const sp = poly([[26 + u[0] * 5.5 - v[0] * 2.6, u[1] * 5.5 - v[1] * 2.6], [26 + u[0] * 13, u[1] * 13], [26 + u[0] * 5.5 + v[0] * 2.6, u[1] * 5.5 + v[1] * 2.6]], 0.4); part(c, sp, metal(c, sp, p.steel), p.steel, { lw: 2.2 }); }
  orb(c, 26, 0, 7.4, p.steel, true); glint(c, 23.5, -3, 1.9); spark(c, p, 38, -1);
};

/**
 * A heater shield behind a kit that carries one (Kyle, 2026-11-28: "sword and shield"): planks in the weapon's wood,
 * a rim in its fittings, a steel boss. Drawn upright (the weapon's 45 degrees undone), to the lower left, so the
 * blade crosses in front of it.
 */
function shieldBehind(c: Ctx, p: WPal) {
  c.save();
  c.rotate(Math.PI / 4);
  const s = soft([[-27, -12], [3, -12], [3, 6], [-4, 18], [-12, 25], [-20, 18], [-27, 6]]);
  part(c, s, matte(c, s, p.wood), p.wood, { sh: true, lw: 2.6, inner: () => {
    c.strokeStyle = alpha(p.wood.d, 0.75); c.lineWidth = 1;
    for (const x of [-19.5, -12, -4.5]) c.stroke(trail([[x, -12], [x, 26]]));
    // The rim in the fittings' colour, inside the outline.
    c.lineWidth = 2.4; c.strokeStyle = p.fit.m; c.stroke(s.path);
    c.lineWidth = 0.8; c.strokeStyle = alpha(p.fit.l, 0.8); c.stroke(trail([[-26, -10.8], [2, -10.8]]));
  } });
  orb(c, -12, 4, 5, p.steel, true);
  for (const [x, y] of [[-23, -8], [-1, -8], [-23, 8], [-1, 8]]) rivet(c, x, y, p.fit);
  c.restore();
}
const swordShield = (c: Ctx, p: WPal) => { shieldBehind(c, p); sword(c, p); };
const spearShield = (c: Ctx, p: WPal) => { shieldBehind(c, p); spear(c, p); };

export const BLADES: Record<string, (c: Ctx, p: WPal) => void> = { sword: swordShield, greatsword, rapier, poisoner, spellblade, daggers, spear: spearShield, wand, staff, mace, flail };
