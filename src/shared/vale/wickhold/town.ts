/**
 * Wickhold remade, as a map (docs/design/wickhold.md): in the low view only (shared/town.ts LAYOUT.vale). The same people, doors,
 * spots and works as today's town, stood on new ground at true sizes: today's map for the same world comes in, this one goes out.
 * What is drawn (`vale.things`, by client/three/vale/wickhold/) is made from the very blocks and rounds the room walks into. Pure.
 */
import type { Block, GameMap, Mark, Round, Soil } from '../../arena.js';
import { gateTorches } from '../../gatehouse.js';
import type { WorldState } from '../../story.js';
import { workDone } from '../../works.js';
import type { Pave, Thing } from '../things.js';
import { ARRIVE, GRID, TH, TW, paving } from './ground.js';
import { SPOT_AT, moveNpc } from './people.js';
import { BREACH, GATE, TREES, bones, buildings, k } from './plan.js';
import { LIVES, PROP_AT, POND_AT, POND_WATER, plotRounds, streetBlocks, streetFires, streetMarks, streetRounds } from './things.js';

export { movePoint } from './people.js';
export const moveSpots = <T extends { id: string; x: number; y: number }>(spots: T[]): T[] => spots.map((s) => { const p = SPOT_AT[s.id]; return p ? { ...s, x: p[0], y: p[1] } : s; });
export const moveProps = <T extends { x: number; y: number }>(props: T[]): T[] => props.map((q, i) => { const p = PROP_AT[i % PROP_AT.length]; return { ...q, x: p[0], y: p[1] }; });

/** A drawn thing for something the room knows. (Trees are the valley's own, small ones.) */
const ofRound = (o: Round): Thing => (o.kind === 'tree' ? { k: 'ash', x: o.x, y: o.y, s: 0.62, seed: Math.round(o.x) } : o.kind === 'bush' ? { k: 'bush', x: o.x, y: o.y, s: 0.8, seed: Math.round(o.x) } : { k: k(o.kind), x: o.x, y: o.y, seed: Math.round(o.x * 7 + o.y * 13), ...(o.hero ? { more: { hero: o.hero } } : {}) });
const ofBlock = (b: Block): Thing => ({ k: k(b.kind), x: b.x + b.w / 2, y: b.y + b.h / 2, seed: Math.round(b.x * 5 + b.y * 3), more: { w: b.w, d: b.h, look: b.look, label: b.label } });
const ofMark = (m: Mark): Thing => ({ k: k('mark'), x: m.x + m.w / 2, y: m.y + m.h / 2, seed: Math.round(m.x * 3 + m.y * 11), more: { w: m.w, d: m.h, kind: m.kind } });

/** What today's painter lays for the same ground, for the flat view. */
const soilOf = (p: Pave): Soil => ({ mat: p.mat, x: p.x, y: p.y, w: p.w, h: p.h, ...(p.line ? { line: p.line } : {}), ...(p.round ? { round: true } : {}) });
function keyOf(a: unknown): string {
  const s = JSON.stringify(a);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) | 0;
  return `${s.length}.${h}`;
}

export function valeTown(w: WorldState, old: GameMap): GameMap {
  const homes = old.blocks.filter((b) => b.door?.startsWith('home:')).length, market = old.blocks.some((b) => b.label === 'TRADER'), breach = old.breach ?? { x: 0, w: 0, stage: 3 };
  const pieces = [...buildings(w, homes), ...bones()], street = streetBlocks(w, market), rounds = [...streetRounds(w), ...plotRounds(w), ...TREES], marks = streetMarks(w), braziers = streetFires(w), pave = paving(workDone(w, 'lanes'));
  const seen: Record<string, number> = {}, npcs = (old.npcs ?? []).map((n) => moveNpc(n, (seen[n.name] = (seen[n.name] ?? -1) + 1)));
  const things: Thing[] = [
    ...pieces.flatMap((p) => p.thing ?? []), ...street.map(ofBlock), ...rounds.map(ofRound), ...marks.map(ofMark), ...braziers.map((b): Thing => ({ k: k('brazier'), x: b.x, y: b.y, more: { wild: b.wild } })),
    { k: k('pond'), x: POND_AT.x, y: POND_AT.y }, { k: k('masons'), x: 66, y: 69.4 }, { k: k('breach'), x: BREACH.x0, y: 2.6, x2: GATE.x - GATE.reach, y2: 2.6, more: { stage: breach.stage } }, { k: k('breach'), x: GATE.x + GATE.reach, y: 2.6, x2: BREACH.x1, y2: 2.6, more: { stage: breach.stage } },
  ];
  return {
    ...old, w: TW, h: TH, hero: { ...ARRIVE }, gate: { x: GATE.x }, torches: gateTorches(GATE.x), breach: { x: BREACH.x0, w: BREACH.x1 - BREACH.x0, stage: breach.stage },
    blocks: [...pieces.flatMap((p) => p.block ?? []), ...street], rounds, marks, npcs, braziers, life: LIVES, soil: pave.map(soilOf), water: POND_WATER.map((q) => ({ ...q })),
    vale: { things, roads: [], fields: [], skirt: 40, relief: { hills: [], flats: [], roll: 0, grid: GRID }, town: { key: keyOf([things, pave]), pave } },
  };
}
