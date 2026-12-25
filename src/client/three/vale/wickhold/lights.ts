/** What burns in Wickhold: the Lantern whatever the hour; lamp posts, braziers, the lamps by the doors and the forge's fire. What each lights is where its own maker draws it. */
import type { GameMap } from '../../../../shared/arena';
import type { Thing } from '../../../../shared/vale/things';
import type { Ground } from '../../ground';

type Out = Pick<Ground, 'fires' | 'lights' | 'lamps'>;
type Glow = (o: Thing, at: number, out: Out) => void;
const WARM: [number, number, number] = [1, 0.72, 0.42], FIRE: [number, number, number] = [1, 0.6, 0.3];
/** A lamp hung somewhere on a thing: no flame of its own (its glass is painted), a light at dusk. Low, as the valley's are: two or three stand together at every door, and the wall is a step behind them. */
const lamp = (dx: number, y: number, dz: number, r = 7, i = 0.5): Glow => (o, at, out) => void out.lamps.push({ x: o.x + dx, y: o.y + dz, fires: [], light: { x: o.x + dx, y: at + y, z: o.y + dz, r, i, c: WARM, f: 4 } });
const all = (...g: Glow[]): Glow => (o, at, out) => g.forEach((f) => f(o, at, out));

/** The Lantern's fire, how high over its dais. */
export const LANTERN_UP = 6.9;
const GLOWS: Record<string, Glow> = {
  dais: (o, at, out) => void out.lamps.push({ x: o.x, y: o.y, always: true, fires: [[o.x, at + LANTERN_UP, o.y, 1.5]], light: { x: o.x, y: at + LANTERN_UP + 0.3, z: o.y + 0.6, r: 17, i: 1.5, c: [1, 0.78, 0.45], f: 3 } }),
  post: (o, at, out) => void out.lamps.push({ x: o.x, y: o.y, fires: [], light: { x: o.x, y: at + 3.6, z: o.y + 0.4, r: 8, i: 0.55, c: WARM, f: 5 } }),
  brazier: (o, at, out) => void out.lamps.push({ x: o.x, y: o.y, always: !!o.more?.wild, fires: [[o.x, at + 1.25, o.y, 0.95]], light: { x: o.x, y: at + 2, z: o.y + 0.3, r: 9, i: 0.7, c: FIRE, f: 11 } }),
  forge: (o, at, out) => void out.lamps.push({ x: o.x, y: o.y, always: true, fires: [[o.x - 2.7, at + 1.25, o.y - 2.6, 1.3]], light: { x: o.x - 2.2, y: at + 2.2, z: o.y + 0.6, r: 10, i: 0.9, c: FIRE, f: 9 } }),
  church: lamp(0, 3.4, 1.8, 10, 0.6), hall: lamp(1.8, 3.4, 1.6, 8), infirmary: lamp(-1.7, 3.2, 1.6, 8), lodge: lamp(1.8, 3, 1.2, 7), rat: all(lamp(-1.9, 3, 1.6, 8, 0.6), lamp(3.4, 2.2, 1.8, 6)), barracks: lamp(1.7, 3.2, 1.2), bank: lamp(1.6, 3.2, 1.2), tower: lamp(0, 4, 1.4, 8), gatehouse: all(lamp(-3, 3.4, 1.6, 9, 0.6), lamp(3, 3.4, 1.6, 9, 0.6)), home: lamp(0, 2.2, 1.2, 4.5, 0.4),
  house: (o, at, out) => { if (o.more?.lit) { const t = o.t ?? 0, d = (o.more.d as number) / 2 + 0.9; out.lamps.push({ x: o.x + Math.sin(t) * d, y: o.y + Math.cos(t) * d, fires: [], light: { x: o.x + Math.sin(t) * d, y: at + 2.6, z: o.y + Math.cos(t) * d, r: 5.5, i: 0.45, c: WARM, f: 5 } }); } },
};
export function glowsOf(m: GameMap, up: (x: number, z: number) => number): Out {
  const out: Out = { fires: [], lights: [], lamps: [] };
  for (const o of m.vale!.things) if (o.k.startsWith('wick.')) GLOWS[o.k.slice(5)]?.(o, up(o.x, o.y + 0.05), out);
  return out;
}
