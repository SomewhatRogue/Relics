// The Cleric's moments for scripts/hero-sheet.cjs (see heromoves.cjs): his key poses with each of the mace, the sword and the flail, and his moves as strips.
const V = 3.55, idle = (t, more = {}) => ({ t, h: { act: 'idle', heavy: false, slide: false, blocking: false, raises: null, ...more } });
const go = (more = {}) => ({ t: 0, h: { act: 'idle', ...more }, v: V });
// (The room's own numbers: shared/weapons.ts, kits.ts. The draw less CHARGE.start.)
const FULL = { mace: 1.02, censer: 0.92, flail: 0.82 }, LET = { mace: 0.15, censer: 0.12, flail: 0.1 };
const CUT = { mace: [[0.12, 0.08], [0.12, 0.08], [0.2, 0.1]], censer: [[0.17, 0.12], [0.16, 0.12], [0.3, 0.15]], flail: [[0.22, 0.12], [0.24, 0.12]] };
const tap = (combo) => [idle(0), { t: 0.5, h: { act: 'attack', heavy: false, combo } }];
const held = (w) => [idle(0), { t: 0.5, h: { act: 'charge' } }, { t: 0.5 + FULL[w] + 0.3, h: { act: 'attack', heavy: true } }];
const skill = (relic) => [idle(0), { t: 0.5, h: { act: 'throw', relic } }];
const LIT = [idle(0), { t: 0.5, h: { blocking: true, stamina: 100 } }, { t: 1.2, h: { stamina: 80 } }], KNEEL = [idle(0), { t: 0.4, h: { raises: [0.75, -0.7] } }];
const ROLL = [idle(0), { t: 0.5, h: { act: 'roll', rollDx: 0, rollDy: -1 }, v: 5.6 }, idle(0.86)], DOWN = { t: 0.5, h: { act: 'down', actDur: 20 } };
exports.poses = (w) => {
  const let_ = 0.5 + FULL[w] + 0.3, out = let_ + LET[w];
  const list = [['ease', [idle(0)], 1.2], ['fidget', [idle(0)], 3.4], ['prayer', [idle(0)], 12.2, true], ['away', [idle(0)], 1.2, true], ['run', [go()], 1.3], ['run 2', [go()], 1.47], ['sprint', [go()], 1.3, true], ['sprint 2', [go()], 1.47, true], ['walk', [{ ...go(), v: 1.4 }], 1.5]];
  CUT[w].forEach(([up, on], c) => list.push([`blow ${c + 1} back`, tap(c), 0.5 + up - 0.017], [`blow ${c + 1}`, tap(c), 0.5 + up + on * 0.6], [`blow ${c + 1} end`, tap(c), 0.5 + up + on + 0.03]));
  list.push(['held half', held(w), 0.5 + FULL[w] * 0.35], ['held full', held(w), 0.5 + FULL[w] + 0.12], ['let go', held(w), out + 0.05], ['let go 2', held(w), out + 0.12], ['held walking', [go(), { t: 0.6, h: { act: 'charge' }, v: V * 0.5 }], 0.6 + FULL[w]]);
  list.push(['light up', LIT, 1.1], ['struck', LIT, 1.26], ['light walking', [go(), { t: 0.6, h: { blocking: true }, v: V * 0.45 }], 1.3]);
  for (const [r, at] of [['sanctuary', 0.25], ['chain', 0.15], ['light', 0.3]]) list.push([(r === 'light' ? 'open' : r) + ' up', skill(r), 0.5 + at - 0.07], [r === 'light' ? 'open' : r, skill(r), 0.5 + at + 0.04], [(r === 'light' ? 'open' : r) + ' end', skill(r), 0.5 + at + 0.16]);
  list.push(['raise', KNEEL, 2.2], ['roll', ROLL, 0.62], ['roll out', ROLL, 0.8], ['slide', [go(), { t: 0.6, h: { act: 'attack', heavy: false, combo: 0, slide: true }, v: 5 }], 0.95],
    ['hurt', [idle(0), { t: 0.5, h: { act: 'hurt', actDur: 0.25 } }], 0.58], ['down', [idle(0), DOWN], 1.8], ['raised', [idle(0), DOWN, idle(1.8)], 2.05]);
  return list;
};
const from = (beats, a, b, more) => ({ beats, from: a, to: b, ...more });
exports.moves = {
  blows: (w) => { let t = 0.5; const b = [idle(0)]; CUT[w].forEach(([u, a], c) => (b.push({ t, h: { act: 'attack', heavy: false, combo: c } }), (t += u + a + 0.2))); return from([...b, idle(t + 0.2)], 0.45, t + 0.45); },
  hold: (w) => from([...held(w), idle(0.5 + FULL[w] + 0.3 + LET[w] + 0.6)], 0.45, 0.5 + FULL[w] + 1.4), let: (w) => from([...held(w), idle(0.5 + FULL[w] + 0.3 + LET[w] + 0.6)], 0.5 + FULL[w] + 0.2, 0.5 + FULL[w] + 1),
  walkhold: (w) => from([go(), { t: 0.6, h: { act: 'charge' }, v: V * 0.55 }], 0.6, 0.6 + FULL[w] + 0.4),
  light: () => from([...LIT, { t: 1.8, h: { blocking: false } }], 0.45, 2.1), sanctuary: () => from([...skill('sanctuary'), idle(1.05)], 0.45, 1.4), chain: () => from([...skill('chain'), idle(0.9)], 0.45, 1.3), open: () => from([...skill('light'), idle(1.15)], 0.45, 1.5),
  raise: () => from([...KNEEL, { t: 4.4, h: { raises: null } }], 0.35, 5), run: () => from([go()], 1, 1.7), sprint: () => from([go()], 1, 1.7, { stowed: true }), stop: () => from([go(), idle(1.2)], 1.1, 2.4), walk: () => from([{ ...go(), v: 1.4 }], 1, 2.4),
  roll: () => from(ROLL, 0.45, 1.3), slide: () => from([go(), { t: 0.6, h: { act: 'attack', heavy: false, combo: 0, slide: true }, v: 6 }, { t: 0.95, h: {} }, idle(1.6)], 0.55, 1.9),
  down: () => from([idle(0), DOWN, idle(1.6)], 0.45, 2.4), hurt: () => from([idle(0), { t: 0.5, h: { act: 'hurt', actDur: 0.25 } }, idle(0.75)], 0.45, 1.25), idle: () => from([idle(0)], 1, 17), away: () => from([idle(0)], 1, 17, { stowed: true }),
};
exports.CLERIC = { mace: 1, censer: 1, flail: 1 };
