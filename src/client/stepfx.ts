/**
 * Footfalls (Kyle, 2026-11-29: "effects as they run, little puffs of smoke or terrain depending on speed"): a puff at
 * each step of a moving hero, by what's underfoot (stone dust, kicked earth, bits of grass, mud clods, straw, a splash
 * in the shallows) and by pace (nothing walking on stone, a little at a jog, a kick of it at a sprint, a spray when
 * they slide in). Steps come by ground covered, not time, so they keep to the stride. Drawing only: through the
 * effects (fx.ts) both views draw.
 */
import type { ArenaRoom } from '../sim/room';
import type { Hero } from '../sim/types';
import { inShallows, wadeAt, type GameMap, type SoilMat } from '../shared/arena';
import { HERO, WEAPONS } from '../shared/tuning';
import type { Fx } from './fx';
import { OX, OY, PX } from './world';

type Under = 'stone' | 'earth' | 'grass' | 'mud' | 'straw' | 'wood' | 'water';
const COLS: Record<Under, string[]> = {
  stone: ['#6a647a', '#8a8494', '#57525e'], earth: ['#7a5e3a', '#5a4428', '#8e7048'], grass: ['#4a6a2a', '#6a8a3a', '#5a4428'],
  mud: ['#3a2a1c', '#4a3826', '#2a1e14'], straw: ['#b8984e', '#8a6e34'], wood: ['#5a4a3a', '#6e5c48'], water: ['#9ab8c8', '#c8dce0', '#e8f2f2'],
};
/** How much each ground gives up: stone and wood only a little dust. */
const GIVE: Record<Under, number> = { stone: 0.5, wood: 0.4, earth: 1, grass: 0.8, mud: 1.1, straw: 0.9, water: 1.3 };
const FLOOR: Record<string, Under> = { flagstone: 'stone', cobble: 'stone', rock: 'stone', grass: 'grass', wheat: 'grass', dirt: 'earth', planks: 'wood', mud: 'mud' };
const SOIL: Partial<Record<SoilMat, Under>> = { cobble: 'stone', flags: 'stone', swept: 'stone', earth: 'earth', ash: 'earth', mud: 'mud', wet: 'mud', straw: 'straw', grass: 'grass', furrow: 'earth', crop: 'grass' };

function under(map: GameMap, x: number, y: number): Under {
  if (inShallows(x, y)) return 'water';
  if (wadeAt(x, y) < 1) return 'mud';
  let u: Under | undefined;
  for (const s of map.soil ?? []) {
    const inside = s.line ? false : s.round ? ((x - s.x - s.w / 2) / (s.w / 2)) ** 2 + ((y - s.y - s.h / 2) / (s.h / 2)) ** 2 <= 1 : x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
    if (inside && SOIL[s.mat]) u = SOIL[s.mat];
  }
  return u ?? FLOOR[map.theme?.floor ?? 'flagstone'] ?? 'stone';
}

/** Each hero's last place and ground covered since their last step. */
const track = new Map<string, { x: number; y: number; left: number; slid: boolean }>();

export function footfalls(fx: Fx, room: ArenaRoom, heroes: Hero[]): void {
  for (const h of heroes) {
    let t = track.get(h.id);
    if (!t) track.set(h.id, (t = { x: h.x, y: h.y, left: 0, slid: false }));
    const d = Math.hypot(h.x - t.x, h.y - t.y);
    (t.x = h.x), (t.y = h.y);
    if (d > 2 || (h.z ?? 0) > 0 || h.hoisted) continue;
    const full = HERO.speed * WEAPONS[h.weapon].speed, pace = Math.min(1.3, d * 30 / Math.max(0.1, full));
    const gx = OX + h.x * PX, gy = OY + h.y * PX, u = under(room.map, h.x, h.y), cols = COLS[u], give = GIVE[u];
    // A slide in (sim/slide.ts): a spray as it starts.
    const sliding = !!h.slide;
    if (sliding && !t.slid) fx.burst(gx, gy, Math.round(14 * give), cols, 55, false, 140);
    t.slid = sliding;
    if (!h.moving || d === 0) continue;
    t.left += d;
    // A step about every 0.9 tiles at a run, 0.6 at a walk.
    const step = pace > 0.66 ? 0.9 : 0.6;
    if (t.left < step) continue;
    t.left -= step;
    // Walking on stone or boards leaves nothing; else more and further the faster they go.
    const n = Math.round((pace < 0.66 ? 1 : pace < 0.95 ? 2.5 : 4.5) * give * (u === 'water' ? 1.6 : 1));
    if (n < 1) continue;
    const side = (Math.random() - 0.5) * 4;
    fx.burst(gx + side, gy, n, cols, (pace < 0.66 ? 14 : pace < 0.95 ? 22 : 34) * (u === 'water' ? 1.3 : 1), false, u === 'water' ? 160 : 90);
  }
}
