import { NO_INTENT as NONE } from '../../src/sim/types';
import { begin } from '../../src/sim/enemies';
import { POT, STONE } from '../../src/shared/foepatterns';
import { NETTER, OIL, TICK } from '../../src/shared/tuning';
const FAR = [5, 12, 25];
import { throwNet, shoot, smite } from '../../src/sim/bolts';
import { throwJavelin } from '../../src/sim/javelin';
import { WEAPONS } from '../../src/shared/tuning';
export const intent = (room: any, o: any) => room.intents.set('me', { ...(room.intents.get('me') ?? NONE), ...o });
const near = (t: number, a: number) => Math.abs(t - a) < TICK / 2;
/** Hold attack from a to b. */
export const hold = (a: number, b: number) => (room: any, _h: any, t: number) => { if (near(t, a)) intent(room, { attackSeq: (room.intents.get('me')?.attackSeq ?? 0) + 1, attack: true }); if (near(t, b)) intent(room, { attack: false }); };
const relic = (id: string, a = 0.1) => (room: any, h: any, t: number) => { if (near(t, a)) (h.relic = id), (h.relicReady[id] = 0), intent(room, { relicSeq: (room.intents.get('me')?.relicSeq ?? 0) + 1 }); };
/** The swing's own bolt, loosed at `a` without the wind-up. */
const loose = (a: number, more: any = {}) => (room: any, h: any, t: number) => { if (near(t, a)) { const s: any = (WEAPONS as any)[h.weapon].heavy; room.bolts.push({ ...shoot(h, s, more.el ?? '', 1), ...more }); } };
const foe = (kind: string, spec: any, extra: any, a = 0.1) => (room: any, h: any, t: number) => { if (near(t, a)) { const e = room.enemies[0], ev: any[] = []; const d = Math.hypot(h.x - e.x, h.y - e.y); (e.fx = (h.x - e.x) / d), (e.fy = (h.y - e.y) / d); begin(e, kind as any, spec, h, ev); if (e.attack) Object.assign(e.attack, extra(h, e)); } };
const at = (n: number, a: number, b: number) => Array.from({ length: n }, (_, i) => Math.round((a + ((b - a) * i) / (n - 1)) * 60) / 60);
const G = { x: 40.4, y: 53 };
export const SCENES: Record<string, any> = {
  arrow: { weapon: 'shortbow', foes: [{ x: 40.4, y: 53 }], drive: loose(0.1), at: at(6, 0.1, 0.6), look: () => [40, 55.5, 0.9], size: [120, 170] },
  knife: { weapon: 'daggers', foes: [G], drive: loose(0.1), at: [0.1, 0.133, 0.2, 0.267, 0.35, 0.4, 0.45, 0.6, 1.5, 2.1, 2.4, 2.8], look: () => [40, 55.5, 0.9], size: [110, 170] },
  knifeside: { weapon: 'daggers', side: 1.2, foes: [{ x: 40, y: 53 }], drive: loose(0.1), at: [0.1, 0.133, 0.167, 0.2, 0.233, 0.267, 0.3, 0.4, 0.45, 0.6, 1.5, 2.1], look: () => [40, 56.5, 0.9], size: [150, 80], cols: 4 },
  knifeground: { weapon: 'daggers', drive: loose(0.1), at: [0.2, 0.3, 0.4, 0.45, 0.5, 0.7], look: () => [40, 54, 0.7], size: [110, 170] },
  knifeshield: { weapon: 'daggers', foes: [{ ...G, variant: 'shield', alert: true }], drive: loose(0.1), at: [0.3, 0.367, 0.4, 0.433, 0.467, 0.5, 0.55, 0.6, 0.7, 0.8, 1.0, 1.4], look: () => [40, 54.5, 0.9], size: [110, 130] },
  knifewall: { weapon: 'daggers', map: (m: any) => m.blocks.push({ x: 36, y: 53, w: 8, h: 1.2, kind: 'stone' }), drive: loose(0.1), at: [0.3, 0.367, 0.4, 0.433, 0.5, 0.8], look: () => [40, 54.5, 0.9], size: [110, 130] },
  knives: { weapon: 'daggers', foes: [G, { x: 38.6, y: 54.5 }, { x: 41.8, y: 55 }], drive: relic('knives'), at: [0.1, 0.2, 0.25, 0.3, 0.333, 0.367, 0.4, 0.45, 0.5, 0.6, 1.0, 1.6], look: () => [40, 56, 0.9], size: [150, 150] },
  dart: { weapon: 'poisoner', foes: [G], drive: loose(0.1, { poison: 1 }), at: [0.1, 0.133, 0.2, 0.3, 0.4, 0.8], look: () => [40, 55.5, 0.9], size: [110, 170] },
  bolt: { weapon: 'crossbow', foes: [G, { x: 40.2, y: 50 }], drive: loose(0.1), at: [0.1, 0.133, 0.2, 0.267, 0.333, 0.8], look: () => [40, 54.5, 0.9], size: [110, 180] },
  boltside: { weapon: 'crossbow', side: 1.2, drive: loose(0.1), at: [0.133, 0.167, 0.2, 0.25], look: () => [40, 56, 0.9], size: [170, 80] },
  heart: { weapon: 'longbow', foes: [{ ...G, variant: 'shield', alert: true }], drive: relic('sic'), at: [0.6, 0.9, 0.917, 0.933, 0.967, 1.0, 1.033, 1.067, 1.1, 1.2, 1.5, 2.6], look: () => [40, 55.5, 0.9], size: [120, 180] },
  jav: { weapon: 'sword', foes: [G], drive: relic('javelin'), at: [0.2, 0.317, 0.35, 0.4, 0.5, 0.6, 0.7, 0.85, 1.0, 1.05, 1.2, 2], look: () => [40, 54, 0.9], size: [110, 200] },
  javside: { weapon: 'sword', side: 1.2, drive: relic('javelin'), setup: (r: any, h: any) => (h.augments.javelin = 'fire'), at: [0.317, 0.35, 0.4, 0.45], look: () => [40, 56, 0.9], size: [170, 90] },
  javwall: { weapon: 'sword', map: (m: any) => m.blocks.push({ x: 36, y: 53, w: 8, h: 1.2, kind: 'stone' }), drive: relic('javelin'), at: [0.6, 0.65, 0.7, 0.75, 0.8, 1.2], look: () => [40, 54.5, 0.9], size: [120, 140] },
  net: { weapon: 'longbow', foes: [G, { x: 39.4, y: 52.6 }], drive: relic('net'), at: [0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.65, 0.7, 0.8, 1.5, 3.1], look: () => [40, 55.5, 0.9], size: [130, 170] },
  netground: { weapon: 'longbow', drive: relic('net'), at: [0.5, 0.7, 0.85, 0.9, 1.1, 2.2], look: () => [40, 54, 0.7], size: [130, 170] },
  rain: { weapon: 'longbow', foes: [{ x: 40.4, y: 54.5 }, { x: 39.2, y: 55.5 }], drive: relic('volley'), at: [0.4, 0.5, 0.7, 0.95, 1.05, 1.1, 1.3, 1.7, 2.2, 3, 3.6, 4.1], look: () => [40, 56, 1.8], size: [170, 250], zoom: 2 },
  smite: { weapon: 'mace', foes: [{ x: 40.2, y: 56 }, { x: 41, y: 55.5 }], drive: (r: any, h: any, t: number) => { if (near(t, 0.1)) r.bolts.push({ ...smite(h, (WEAPONS as any).mace.heavy, 4, 1, [], 0.35), heal: 1, holy: true }); }, at: [0.117, 0.167, 0.233, 0.333, 0.4, 0.467, 0.5, 0.567, 0.65, 0.75, 0.9, 1.3], look: () => [40, 57, 2.4], size: [150, 260], zoom: 2 },
  smoke: { weapon: 'daggers', foes: [{ x: 40.2, y: 56 }, { x: 41, y: 55.5 }], drive: relic('smoke'), at: [0.25, 0.333, 0.45, 0.6, 0.7, 0.733, 0.8, 0.95, 1.5, 3, 5, 5.5], look: () => [40, 57, 1.2], size: [180, 190], zoom: 2 },
  stone: { foes: [{ x: 40.6, y: 54 }], drive: foe('shot', STONE.spec, () => ({ stone: true })), at: [0.3, 0.5, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 1.0, 1.2, 1.5, 2], look: () => [40.3, 57, 0.9], size: [120, 170] },
  stonemiss: { hero: { x: 42.5 }, foes: [{ x: 40.6, y: 54 }], drive: (r: any, h: any, t: number) => { if (near(t, 0.1)) { const e = r.enemies[0]; e.fx = 0, e.fy = 1; begin(e, 'shot', STONE.spec, { ...h, x: 40.6, y: 60 }, []); e.attack.stone = true; } }, at: [0.7, 0.8, 0.85, 0.9, 1.0, 1.3], look: () => [41, 58.5, 0.9], size: [120, 170] },
  pot: { foes: [{ x: 40.6, y: 54.4 }], drive: (r: any, h: any, t: number) => { foe('lob', POT.spec, (q: any) => ({ cx: q.x, cy: q.y, pot: true }))(r, h, t); if (near(t, 0.6)) h.x = 38; }, at: [0.3, 0.5, 0.6, 0.7, 0.8, 0.95, 1.0, 1.05, 1.15, 1.5, 2.2, 2.35, 2.5, 3], look: () => [39.6, 57.3, 1.2], size: [170, 200], zoom: 2, cols: 7 },
  gobnet: { foes: [{ x: 40.6, y: 54.4 }], drive: foe('net', NETTER.net, (q: any) => ({ cx: q.x, cy: q.y })), at: [0.4, 0.6, 0.7, 0.8, 0.9, 1.0, 1.05, 1.1, 1.2, 2, 4, 5], look: () => [40, 57.3, 1.1], size: [150, 190] },
  bomb: { weapon: 'sword', foes: [{ x: 40.2, y: 56 }], drive: relic('bomb'), at: [0.25, 0.35, 0.5, 0.65, 0.75, 0.8, 0.85, 0.95, 1.05, 1.3, 1.7, 3], look: () => [40, 57, 1.2], size: [180, 190], zoom: 2 },
  staff: { weapon: 'staff', foes: [{ x: 40.5, y: 52 }], drive: hold(0.1, 1.15), at: [0.2, 0.5, 0.8, 1.0, 1.1, 1.2, 1.25, 1.35, 1.5, 1.6, 1.65, 1.75], look: () => [40, 57, 1.5], size: [150, 210], zoom: 2 },
  wandstorm: { weapon: 'wand', foes: [{ x: 40.9, y: 55.4 }, { x: 42.4, y: 54.4 }], setup: (r: any, h: any) => { h.augments.channel = 'storm'; h.magic = 999; r.enemies.forEach((e: any) => (e.act = 'pinned', e.actDur = 99)); }, drive: (r: any, h: any, t: number) => { if (Math.abs((t % 0.5) - 0.1) < TICK / 2) intent(r, { attackSeq: (r.intents.get('me')?.attackSeq ?? 0) + 1 }); }, at: [0.3, 0.45, 0.6, 0.7, 0.85, 1.0, 1.4, 1.45, 1.5, 1.9, 2.4, 2.45], look: () => [41, 56, 1.2], size: [150, 190], zoom: 2 },
  chain: { weapon: 'spear', foes: [{ x: 40.6, y: 48.5 }], drive: hold(0.1, 1.2), at: [1.267, 1.35, 1.4, 1.45, 1.5, 1.55, 1.6, 1.65, 1.75, 1.85, 2, 2.2], look: () => [40.4, 56, 1.2], size: [130, 230], log: 0 },
  post: { extra: { k: 'shoot', x: 38, y: 60, dx: 0.2, dy: -0.98, kind: 'bolt', el: '', far: 9, t: 0.1 }, at: [0.15, 0.25, 0.35, 0.45, 0.6, 0.7], look: () => [39.5, 56, 1], size: [130, 160] },
  lode: { weapon: 'sword', foes: [{ x: 41.2, y: 56 }, { x: 38, y: 55 }], drive: relic('lodestone'), at: [0.3, 0.45, 0.6, 0.8, 1.0, 1.6, 1.95, 2.0, 2.1, 2.4], look: () => [40, 57, 1.2], size: [180, 190], zoom: 2, cols: 5 },
};
// Everything in the air and landed, at 5, 12 and 25 tiles, through the phone's own lens.
for (const d of FAR) {
  const F = (o: any) => ({ foes: [{ x: 40.5, y: 60 - d }], look: () => [40.4, 60 - d, 0.9], size: [90, 90], zoom: 4, cols: 6, ...o }), fly = (kind: string, more: any = {}) => (r: any, h: any, t: number) => { if (near(t, 0.1)) { const w: any = (WEAPONS as any)[h.weapon].heavy, b: any = { ...shoot(h, w, '', 1), ...more }; b.range = 40; const bx = b.x, by = b.y; b.travelled = d - 3.4; b.x = bx + b.dx * b.travelled + 0.5 * 0, b.y = by + b.dy * b.travelled; r.bolts.push(b); } };
  for (const [n, w, more] of [['knife', 'daggers', {}], ['dart', 'poisoner', {}], ['bolt', 'crossbow', {}], ['heart', 'longbow', { speed: 40, charged: true, pierce: false }]] as const) SCENES[`far-${n}-${d}`] = F({ weapon: w, drive: fly(n, more), at: [0.1, 0.133, 0.167, 0.2, 0.3, 0.9] });
  SCENES[`far-net-${d}`] = F({ weapon: 'longbow', drive: (r: any, h: any, t: number) => { if (near(t, 0.1)) { const b: any = throwNet(h, ''); b.range = 40, b.travelled = d - 4, b.y -= b.travelled; r.bolts.push(b); } }, at: [0.1, 0.2, 0.25, 0.3, 0.4, 0.9] });
  SCENES[`far-jav-${d}`] = F({ weapon: 'sword', drive: (r: any, h: any, t: number) => { if (near(t, 0.1)) { const j: any = throwJavelin(h); j.y -= d - 4.5; r.javelins.push(j); } }, at: [0.1, 0.2, 0.25, 0.3, 0.45, 0.8] });
  SCENES[`far-stone-${d}`] = { ...F({}), foes: [{ x: 40.6, y: 60 - d }], look: () => [40.4, 62 - d, 0.9], drive: (r: any, h: any, t: number) => { if (near(t, 0.1)) { const e = r.enemies[0]; (e.fx = 0), (e.fy = 1); begin(e, 'shot', STONE.spec, { ...h, x: e.x, y: e.y + 6 }, []); e.attack.stone = true; } }, at: [0.5, 0.7, 0.75, 0.8, 0.9, 1.1] };
  SCENES[`far-pot-${d}`] = { ...F({}), look: () => [40.4, 62 - d, 0.9], drive: (r: any, h: any, t: number) => { if (near(t, 0.1)) { const e = r.enemies[0]; (e.fx = 0), (e.fy = 1); begin(e, 'lob', POT.spec, h, []); Object.assign(e.attack, { cx: 40, cy: 64.5 - d, pot: true }); } }, at: [0.4, 0.7, 0.85, 1.0, 1.15, 2.4] };
}
SCENES.torch = { foes: [{ x: 40.6, y: 54.4 }], drive: foe('torch', { windup: 0.9, active: 0.1, recover: 0.8, dmg: 0, knock: 0, radius: 1, unblockable: true }, (q: any) => ({ cx: q.x - 1.4, cy: q.y - 1.4 })), at: [0.4, 0.6, 0.75, 0.9, 1.0, 1.2], look: () => [39.8, 56.5, 1], size: [150, 190], zoom: 2 };
SCENES.oiler = { foes: [{ x: 40.6, y: 54.4 }], drive: foe('lob', OIL.lob, (q: any) => ({ cx: q.x - 1.4, cy: q.y - 1.4 })), at: [0.4, 0.7, 0.9, 1.1, 1.2, 1.5], look: () => [39.4, 57, 1], size: [150, 190], zoom: 2 };
SCENES.water = { weapon: 'daggers', map: (m: any) => m.water.push({ x: 30, y: 44, w: 20, h: 12, deep: true }), drive: (r: any, h: any, t: number) => { loose(0.1)(r, h, t); if (near(t, 0.1)) for (const b of r.bolts) b.range = 7; }, at: [0.3, 0.4, 0.45, 0.5, 0.6, 0.9], look: () => [40, 53, 0.4], size: [110, 110] };
for (const [n, x, y] of [['steam', 40, 55], ['flare', 40, 55], ['shatter', 40, 55]] as const) SCENES[n] = { foes: [{ x, y }], drive: (r: any, _h: any, t: number) => { if (near(t, 0.1)) r.enemies[0].hp = 9999; }, extra: { k: n, x, y, t: 0.1 }, at: [0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.65, 0.9, 1.1, 1.5], look: () => [x, y, 1], size: [150, 140], cols: 5 };
for (const [n, r] of [['fire08', 0.8], ['fire12', 1.2], ['fire24', 2.4], ['fire32', 3.2]] as const) SCENES[n] = { foes: [{ x: 40, y: 54 }], extra: { k: 'burst', x: 40, y: 54, r, el: 'fire', t: 0.1 }, at: [0.1, 0.183, 0.267, 0.35, 0.433, 0.6, 0.9, 2], look: () => [40, 54, 1.4], size: [220, 170], cols: 4, zoom: 2 };
