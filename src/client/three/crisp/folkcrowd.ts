/**
 * Everyone without a name of their own (passers-by, the freed, refugees, children, soldiers, whoever keeps a hut): dressed out of the same
 * chest as the rest by a number that is theirs for good (`crowdNumber`: their name and where the map puts them), so everyone online meets the
 * same person. Pure.
 */
import { CUTS, type Person } from './folkcuts';
import type { Beard, HairDo } from './folkhead';
import type { Hat } from './folkhats';
import type { StandName } from './folkkeys';
import type { BuildName } from './folkkit';
import type { Dye, Hair, Skin } from './folkpaint';
import type { SkirtCut, Wearing } from './folkwear';

/** A number out of a name and a place. */
export function crowdNumber(name: string, x: number, y: number): number {
  let h = 2166136261;
  for (const c of `${name}:${Math.round(x * 10)}:${Math.round(y * 10)}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
/** One after another, all from the one number. */
function picker(n: number): <T>(all: readonly T[]) => T {
  let s = n || 1;
  return (all) => { (s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0), (s = (s ^ (s >>> 13)) >>> 0 || 1); return all[s % all.length]; };
}
/** Who might be who, by the word the map uses for them (npcs.ts LOOKS): how old, how broad, what they do. */
type Sort = 'folk' | 'worker' | 'elder' | 'child' | 'watch' | 'soldier' | 'freed' | 'church' | 'hunter' | 'tower';
const SORT: Record<string, Sort> = { villager: 'folk', trader: 'folk', reeve: 'folk', tailor: 'folk', bard: 'folk', rogue: 'folk', farmer: 'worker', labourer: 'worker', labourer2: 'worker', digger: 'worker', foreman: 'worker', smith: 'worker', wright: 'worker', burner: 'worker', elder: 'elder', child: 'child', guard: 'watch', squire: 'watch', trainer: 'watch', soldier: 'soldier', soldier2: 'soldier', survivor: 'freed', priest: 'church', healer: 'church', ranger: 'hunter', mage: 'tower', keeper: 'elder' };
const SKIN: readonly Skin[] = ['fair', 'fair', 'ruddy', 'tan', 'tan', 'brown', 'dark'], HAIR: readonly Hair[] = ['black', 'brown', 'brown', 'chestnut', 'fair', 'red', 'iron'], GREY: readonly Hair[] = ['grey', 'white', 'iron'];
const PLAIN: readonly Dye[] = ['ash', 'slate', 'dusk', 'umber', 'bark', 'clay', 'dun', 'moss', 'olive', 'violet', 'wool'], DARK: readonly Dye[] = ['soot', 'umber', 'bark', 'slate', 'dusk', 'ash'], GAY: readonly Dye[] = ['rust', 'ochre', 'brick', 'madder', 'blue', 'fern', 'plum', 'teal'];

const made = new Map<string, Person>();
export function passerBy(look: string, n: number): Person {
  const key = look + ':' + n;
  let p = made.get(key);
  if (!p) made.set(key, (p = strawed(dress(SORT[look] ?? 'folk', picker(n ^ crowdNumber(look, 0, 0))))));
  return p;
}
/** (Straw is the colour of straw, whoever wears it.) */
const strawed = (p: Person): Person => (p.hat === 'straw' ? { ...p, colours: { ...p.colours, HAT: 'sand' } } : p);
function dress(sort: Sort, pick: ReturnType<typeof picker>): Person {
  const yes = (k: number) => pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) < k * 10, coat = pick(PLAIN), skirt = yes(0.4) ? coat : pick(DARK), bright = pick(GAY);
  const colours = { skin: pick(SKIN), hair: pick(HAIR), COAT: coat, SKIRT: skirt, OVER: pick(PLAIN), HAT: yes(0.3) ? bright : pick(DARK), BRIGHT: bright, APRON: pick(['dun', 'linen', 'ash', 'clay'] as const), HOSE: pick(DARK), PATCH: pick(['sand', 'dun', 'wool', 'brick'] as const), LINEN: pick(['linen', 'wool', 'sand'] as const) } as Person['colours'];
  const patches = yes(0.6) ? ([[0.45 + 0.1 * pick([0, 1, 2]), pick([0.5, -0.5, 2.6, -2.6])]] as const) : [];
  const as = (build: BuildName, o: Partial<Person> & { stand: StandName }): Person => ({ build, patches, colours, legs: pick(['boots', 'shoes', 'wraps'] as const), ...o });
  const cut = (s: SkirtCut): SkirtCut => (sort === 'freed' ? { ...s, torn: 0.08 } : s), worn = (...all: (Wearing | false)[]): Wearing[] => all.filter((w): w is Wearing => !!w);
  if (sort === 'child') return as(pick(['child', 'small'] as const), { face: { soft: true }, hair: pick(['mop', 'mop', 'crop', 'lank', 'plait'] as const), skirt: pick([CUTS.tunic, { ...CUTS.dress, to: 0.62 }]), wears: worn('belt', yes(0.4) && 'scarf', yes(0.3) && 'cape'), tools: ['hoop', 'switch'], stand: pick(['rest', 'hips'] as const), gait: 'scamper' });
  if (sort === 'elder') {
    const she = yes(0.5);
    return as(she ? 'crone' : 'bent', { colours: { ...colours, skin: 'old', hair: pick(GREY) }, face: { old: true }, hair: she ? 'bun' : pick(['ring', 'lank'] as const), beard: she ? undefined : pick(['long', 'full', 'chops'] as const), hat: she ? pick(['kerchief', undefined, 'wimple'] as const) : pick([undefined, 'floppy', 'skull'] as const), skirt: she ? CUTS.gown : CUTS.smock, wears: worn(she ? 'shawl' : 'belt', she && yes(0.5) && 'apron'), tools: ['cane'], stand: pick(['cane', 'cane', 'clasped'] as const), gait: 'old' });
  }
  if (sort === 'watch' || sort === 'soldier') return as(pick(['man', 'man', 'broad', 'thin', 'woman'] as const), { colours: { ...colours, COAT: sort === 'watch' ? 'soot' : pick(['slate', 'umber'] as const), SKIRT: sort === 'watch' ? 'soot' : 'umber', BRIGHT: sort === 'watch' ? 'blood' : pick(['slate', 'moss', 'blood'] as const), HOSE: 'umber' }, face: { big: yes(0.3) }, hair: 'crop', beard: pick([undefined, undefined, 'short', 'tash', 'full'] as const), hat: pick(['helm', 'kettle', 'helm'] as const), skirt: CUTS.smock, wears: worn('tabard', 'belt', yes(0.3) && 'cape', yes(0.4) && 'sword'), tools: ['spear'], legs: 'boots', stand: 'spear', gait: 'march' });
  if (sort === 'church') return as(pick(['man', 'woman', 'thin'] as const), { colours: { ...colours, COAT: 'wool', SKIRT: 'wool', OVER: 'slate', HAT: 'bleached', LINEN: 'bleached' }, hair: 'none', hat: pick(['veil', 'hood'] as const), sleeves: 'wide', skirt: CUTS.robe, wears: ['belt'], legs: 'shoes', stand: pick(['clasped', 'prays'] as const) });
  if (sort === 'hunter') return as(pick(['man', 'woman', 'thin'] as const), { colours: { ...colours, COAT: 'moss', SKIRT: 'moss', HAT: 'olive' }, hair: 'crop', hat: pick(['hood', undefined] as const), skirt: CUTS.tunic, wears: ['belt', 'quiver', 'bow'], legs: 'boots', stand: pick(['folded', 'hip'] as const) });
  if (sort === 'tower') return as('thin', { colours: { ...colours, COAT: 'dusk', SKIRT: 'dusk', OVER: 'blue' }, hair: pick(['lank', 'mop'] as const), sleeves: 'wide', skirt: CUTS.robe, wears: ['mantle', 'belt'], legs: 'shoes', stand: 'clasped' });
  const she = yes(0.5), hurt = sort === 'freed';
  // (Not everyone came back whole: a wooden leg here, an arm in a sling there.)
  const mark = pick(['', '', '', '', 'peg', 'sling', 'bandage', '']) as '' | 'peg' | 'sling' | 'bandage', sling = mark === 'sling';
  if (she) return as(pick(['woman', 'woman', 'matron', 'thin'] as const), { face: { soft: yes(0.6) }, hair: pick<HairDo>(['bun', 'plait', 'long', 'lank']), hat: mark === 'bandage' ? 'bandage' : pick<Hat | undefined>(hurt ? [undefined, 'kerchief'] : ['kerchief', 'wimple', undefined, undefined, 'hood']), sleeves: yes(0.4) ? 'rolled' : 'long', skirt: cut(pick([CUTS.dress, CUTS.gown, { ...CUTS.dress, out: 0.32 }])), wears: worn(yes(0.55) && 'apron', !sling && yes(0.4) && 'shawl', sling && 'sling', yes(0.3) && 'belt', hurt && yes(0.5) && 'rags'), stand: sling ? 'sling' : pick(['clasped', 'rest', 'hips', 'folded', 'huddled'] as const) });
  return as(pick(['man', 'man', 'broad', 'thin', 'stout', 'lad'] as const), { face: { big: yes(0.3), old: yes(0.25) }, hair: pick<HairDo>(['crop', 'crop', 'mop', 'lank', 'ring']), beard: pick<Beard | undefined>([undefined, undefined, 'short', 'tash', 'full', 'chops']), hat: mark === 'bandage' ? 'bandage' : pick<Hat | undefined>(sort === 'worker' ? ['flat', 'knit', 'straw', 'skull', undefined, 'hood'] : hurt ? [undefined, undefined, 'knit'] : ['flat', 'knit', undefined, undefined, 'floppy', 'hood']), sleeves: yes(sort === 'worker' ? 0.7 : 0.3) ? 'rolled' : 'long', skirt: cut(pick([CUTS.tunic, CUTS.smock, CUTS.coat])), wears: worn('belt', sort === 'worker' && yes(0.4) && 'jerkin', sort === 'worker' && yes(0.3) && 'apron', yes(0.25) && 'scarf', sling && 'sling', hurt && yes(0.5) && 'rags', !hurt && yes(0.2) && 'cape'), legs: mark === 'peg' ? 'peg' : pick(['boots', 'wraps', 'shoes'] as const), stand: sling ? 'sling' : pick(['rest', 'hips', 'hip', 'folded', 'clasped'] as const) });
}
