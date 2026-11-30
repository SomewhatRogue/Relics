/**
 * The three looks of each class on the jointed figures (route1figs.ts): the first is the figure as built, the other two
 * swap its colours, after the flat view's looks (herolooks.ts, herolooks2.ts). A swap names a part's colour in the
 * figure's file and what it becomes. Drawing only.
 */
type Swaps = Record<number, number>;

const LOOKS: Record<string, [Swaps, Swaps]> = {
  WARRIOR: [
    // The sellsword: dented grey steel over old leather, a brown rag of a cape, dull brass.
    { 0x2a2a34: 0x4e5258, 0x5a5d70: 0x7e828a, 0x3a3c46: 0x46494e, 0xa81c22: 0x4a3626, 0x6a1218: 0x2a2018, 0x6a1219: 0x2a2018, 0xe0ae3e: 0xb8923a },
    // Blackiron: blacker plate, dull brass, a cape the colour of old blood.
    { 0x2a2a34: 0x141418, 0x5a5d70: 0x34363e, 0x3a3c46: 0x1e1e24, 0xa81c22: 0x4a1012, 0x6a1218: 0x26080a, 0x6a1219: 0x26080a, 0xe0ae3e: 0x8a6a2a },
  ],
  RANGER: [
    // A trapper: a brown hood, deep brown skin, a black beard, red fletching.
    { 0x1a3428: 0x3e2c1e, 0x10221c: 0x2a1e14, 0xd8a888: 0x7a5038, 0x8a3e1e: 0x141012, 0x3a2a1e: 0x4a3e2e, 0x281c14: 0x362c20, 0xc8c4b4: 0x8a2a22 },
    // A hill warden: a grey-blue hood, pale, a fair fringe, white fletching.
    { 0x1a3428: 0x2e3a46, 0x10221c: 0x1e2630, 0xd8a888: 0xf0d0b0, 0x8a3e1e: 0xc8a868, 0x3a2a1e: 0x3a3632, 0x281c14: 0x2a2622, 0xc8c4b4: 0xeeeae0 },
  ],
  ROGUE: [
    // The cutpurse: a brown hood and cloak, a red wrap, brown leather.
    { 0x1e1c26: 0x3a2c22, 0x14121a: 0x261c16, 0x1a1820: 0x2e2219, 0x111016: 0x221811, 0x3a1c3a: 0x6a1c16, 0x3a2a22: 0x221812 },
    // Night: black from hood to boot and a pale bone wrap.
    { 0x1e1c26: 0x16151a, 0x14121a: 0x0e0d12, 0x1a1820: 0x121116, 0x111016: 0x0a090c, 0x3a1c3a: 0xd8d0bc, 0x4a4652: 0x2a2830 },
  ],
  MAGE: [
    // The ember: a red robe, brass, a black beard.
    { 0x2e2248: 0x6a1a16, 0x1c1530: 0x3e0e0c, 0xc8962e: 0xa8802e, 0xd4d0c8: 0x1a1412 },
    // Frost: pale blue, silver, white hair.
    { 0x2e2248: 0x5a7a9a, 0x1c1530: 0x3a5068, 0xc8962e: 0xd0d8e0, 0xd4d0c8: 0xeeeae0, 0xb89070: 0xe0c0a8 },
  ],
  HEALER: [
    // The friar: a brown habit and cloak, a rope belt's brown.
    { 0xc8c2b0: 0x5a4630, 0x8e887a: 0x3e3020, 0x4a5060: 0x4a3a28, 0x30343e: 0x32281c, 0x3a3a42: 0x4a3a28 },
    // A red tabard over the mail.
    { 0xc8c2b0: 0x8a1e1c, 0x8e887a: 0x5a1210 },
  ],
};

const maps = new Map<string, ReadonlyMap<number, number>>();
/** The colour swap for a class's look (null for the first look, the figure as built). */
export function lookSwap(cls: string, look = 0): ReadonlyMap<number, number> | null {
  const s = LOOKS[cls]?.[look - 1];
  if (!s) return null;
  const k = cls + look;
  if (!maps.has(k)) maps.set(k, new Map(Object.entries(s).map(([a, b]) => [Number(a), b])));
  return maps.get(k)!;
}

/**
 * The tailor's dye (shared/clothlook.ts, clothlife.ts DYE: the cloth and its shadow) on a class's cloth: the
 * Warrior's cape (its lining the cloth darker), the Ranger's and the Rogue's hood and cloak, the Mage's robe and hat,
 * the Healer's tabard. Over the look's own swap. Edges, cuts and badges aren't on the jointed figures yet.
 */
const CLOTH: Record<string, [number, number]> = {
  WARRIOR: [0x121017, 0x6a1219], RANGER: [0x1a3428, 0x10221c], ROGUE: [0x1e1c26, 0x14121a], MAGE: [0x2e2248, 0x1c1530], HEALER: [0xc8c2b0, 0x8e887a],
};
const hexN = (c: string) => parseInt(c.slice(1), 16);
const dimN = (n: number, k: number) => (Math.round(((n >> 16) & 255) * k) << 16) | (Math.round(((n >> 8) & 255) * k) << 8) | Math.round((n & 255) * k);

/** The look's swap with the cloth's dye over it (null: nothing to swap). */
export function dressedSwap(cls: string, look: number, dye: [string, string] | null): ReadonlyMap<number, number> | null {
  const base = lookSwap(cls, look), c = CLOTH[cls];
  if (!dye || !c) return base;
  const m = new Map(base ?? []);
  // (The cape: its outside the cloth, its lining the cloth darker, as clothlife.ts lines it.)
  if (cls === 'WARRIOR') m.set(c[0], hexN(dye[1])), m.set(c[1], dimN(hexN(dye[0]), 0.85));
  else m.set(c[0], hexN(dye[0])), m.set(c[1], hexN(dye[1]));
  return m;
}
