/**
 * Edge warnings in the low view (docs/design/low-view.md, the crew's rules: "never surround from off the screen without a
 * warning"): a foe that is after your hero and off the screen shows as a small wedge at the edge where it is, warm once it
 * winds up. The sums only, in whatever pixels the caller uses; edgewarndraw.ts measures the screen and draws. Never the fight.
 */
export interface WarnFoe {
  id: number; x: number; y: number; act: string; dozing?: unknown; alert?: boolean; held?: unknown; lost?: unknown; tauntBy?: string; tauntUntil?: number; quarry?: string;
  attack: { t: number; windup: number; active: number; aimed?: string } | null;
}
export interface WarnHero { id: string; x: number; y: number; act: string }
/** Left, top, right, bottom. */
export type Box = [number, number, number, number];
export type Edge = 'left' | 'right' | 'foot' | 'top';
/** 0 coming, 1 winding up, 2 about to land or landing. */
export type Heat = 0 | 1 | 2;
export interface Warn { id: number; x: number; y: number; edge: Edge; heat: Heat }
/** The screen: its size, where your hero's feet are on it, what a mark keeps clear of, half a mark's size and the air round it. */
export interface Screen { W: number; H: number; hx: number; hy: number; boxes: readonly Box[]; half: number; gap: number }

/** `most` at once; `reach` tiles for one that is coming, `far` for one swinging or drawing on you; `soon` s before it lands it is at its strongest. */
export const WARN = { most: 4, reach: 22, far: 34, soon: 0.35 };

export function heatOf(a: WarnFoe['attack']): Heat {
  if (!a || a.t >= a.windup + a.active) return 0;
  return a.windup - a.t <= WARN.soon ? 2 : 1;
}

/** Whether a foe is after `me`: awake, coming or swinging, and at me: whoever it aimed at, was taunted by or was turned on, else whoever stands nearest it. */
export function after(e: WarnFoe, me: WarnHero, heroes: readonly WarnHero[], time: number): boolean {
  // (Nor one that has lost a Rogue it cannot see: sim/unseen.ts.)
  if ((e.act !== 'chase' && e.act !== 'attack') || e.dozing || e.alert === false || e.held || e.lost || me.act === 'down') return false;
  const d = Math.hypot(e.x - me.x, e.y - me.y);
  if (d > (heatOf(e.attack) ? WARN.far : WARN.reach)) return false;
  if (e.act === 'attack' && e.attack?.aimed) return e.attack.aimed === me.id;
  if (e.tauntBy && (e.tauntUntil ?? 0) > time) return e.tauntBy === me.id;
  if (e.quarry) return e.quarry === me.id;
  return !heroes.some((h) => h.id !== me.id && h.act !== 'down' && Math.hypot(e.x - h.x, e.y - h.y) < d);
}

const meets = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

/** The line for what is behind: over every button under your hero between x0 and x1 (the strip below them is palms), or the foot of the screen. With `top`, under what is docked there. */
export function clearLine(s: Screen, x0: number, x1: number, top = false): number {
  const r = s.half + s.gap, on = s.boxes.filter((b) => b[0] < x1 && b[2] > x0);
  return top ? Math.max(r, ...on.filter((b) => b[3] < s.H * 0.4).map((b) => b[3] + r)) : Math.min(s.H - r, ...on.filter((b) => b[1] > s.hy).map((b) => b[1] - r));
}

/**
 * Where a foe off the screen is marked: `p` where it is drawn, (dx, dy) tiles from your hero to it. At a side, the height it
 * stands at; behind you, on the lowest line clear of the thumbs, under your hero and a little toward it. Nothing for one on the screen.
 */
export function edgeAt(p: readonly [number, number], dx: number, dy: number, s: Screen): { edge: Edge; x: number; y: number } | null {
  const { W, H, hx, hy } = s, r = s.half + s.gap, low = Math.min(H - r, Math.max(hy + H * 0.12, H * 0.74));
  const side = (right: boolean, y: number) => ({ edge: right ? 'right' as const : 'left' as const, x: right ? W - r : r, y: Math.max(r, Math.min(low, y)) });
  if (p[1] <= H) {
    if (p[0] < 0 || p[0] > W) return side(p[0] > W, p[1]);
    return p[1] >= 0 ? null : { edge: 'top', x: Math.max(r, Math.min(W - r, p[0])), y: clearLine(s, p[0] - r, p[0] + r, true) };
  }
  if (Math.abs(dx) > Math.abs(dy) * 1.5) return side(dx > 0, low);
  const reach = Math.min(W * 0.12, 200);
  return { edge: 'foot', x: hx + Math.max(-1, Math.min(1, dx / (Math.abs(dy) || 1))) * (reach - s.half), y: clearLine(s, hx - reach, hx + reach) };
}

/** The marks to show: those about to strike, then the nearest, a few in all, each at its edge, none over a button or another mark. `at` says where a foe is drawn. */
export function warns(foes: readonly WarnFoe[], me: WarnHero, heroes: readonly WarnHero[], time: number, at: (e: WarnFoe) => readonly [number, number], s: Screen): Warn[] {
  const near = foes.filter((e) => after(e, me, heroes, time)).map((e) => ({ e, d: Math.hypot(e.x - me.x, e.y - me.y), to: edgeAt(at(e), e.x - me.x, e.y - me.y, s) }))
    .flatMap((q) => (q.to ? [{ id: q.e.id, d: q.d, heat: heatOf(q.e.attack), ...q.to }] : [])).sort((a, b) => +(b.heat > 0) - +(a.heat > 0) || a.d - b.d).slice(0, WARN.most);
  const r = s.half, step = r * 2 + s.gap, out: Warn[] = [];
  // Up a side: the lowest first, each clear of the buttons and over the one before it.
  for (const edge of ['left', 'right'] as const) {
    let top = Infinity;
    for (const w of near.filter((q) => q.edge === edge).sort((a, b) => b.y - a.y || a.id - b.id)) {
      let y = Math.min(w.y, top - step);
      for (const b of [...s.boxes].sort((p, q) => q[3] - p[3])) if (meets([w.x - r, y - r - s.gap / 2, w.x + r, y + r + s.gap / 2], b)) y = b[1] - r - s.gap / 2;
      if ((top = y) >= r) out.push({ id: w.id, x: w.x, y, edge, heat: w.heat });
    }
  }
  // Along the foot and the top: in the order they stand, left to right, and moved apart about their own middle.
  for (const edge of ['foot', 'top'] as const) {
    const row = near.filter((q) => q.edge === edge).sort((a, b) => a.x - b.x || a.id - b.id), xs = row.map((q) => q.x), mid = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
    for (let i = 1; i < xs.length; i++) xs[i] = Math.max(xs[i], xs[i - 1] + step);
    const back = row.length ? mid(xs) - mid(row.map((q) => q.x)) : 0;
    row.forEach((w, i) => out.push({ id: w.id, x: Math.max(r, Math.min(s.W - r, xs[i] - back)), y: w.y, edge, heat: w.heat }));
  }
  return out;
}
