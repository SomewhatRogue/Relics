// The Rogue's moments for scripts/hero-sheet.cjs (see heromoves.cjs): his key poses with the daggers, the claws (`rapier`) and the blowpipe
// (`poisoner`), his moves as strips, and `four`: the Warrior, Ranger, Mage and Rogue side by side.
const V = 4.84;
const idle = (t, more = {}) => ({ t, h: { act: 'idle', heavy: false, slide: false, signing: false, pounce: undefined, ...more } });
const go = (v = V) => ({ t: 0, h: { act: 'idle' }, v });
// (The room's own numbers: shared/weapons.ts, kits.ts, claws.ts. The draw less CHARGE.start.)
const FULL = { daggers: 0.72, rapier: 0.72, poisoner: 0.42 }, WIND = { daggers: [0.05, 0.05, 0.05, 0.1], rapier: [0.06, 0.06, 0.1], poisoner: [0.09, 0.09, 0.14] }, ACT = { daggers: 0.06, rapier: 0.06, poisoner: 0.08 };
const cut = (combo) => [idle(0), { t: 0.5, h: { act: 'attack', heavy: false, combo } }];
const chain = (w) => ({ daggers: [0.23, 0.23, 0.23, 0.47], rapier: [0.25, 0.25, 0.41], poisoner: [0.35, 0.35, 0.55] })[w];
const all = (w) => { let t = 0.5; const b = [idle(0)]; chain(w).forEach((d, combo) => (b.push({ t, h: { act: 'attack', heavy: false, combo } }), (t += d))); return [[...b, idle(t)], t]; };
const held = (w, on = 0.3) => [idle(0), { t: 0.5, h: { act: 'charge' } }, { t: 0.5 + FULL[w] + on, h: { act: 'attack', heavy: true } }];
const FLY = { x0: 0, y0: 0, x1: 0, y1: -4, id: 1, flash: true };
const pounce = [idle(0), { t: 0.5, h: { act: 'charge' } }, { t: 1.4, h: { act: 'roll', pounce: FLY, rollDx: 0, rollDy: -1 }, v: 12 }, { t: 1.7, h: { act: 'attack', heavy: true, pounce: undefined } }, idle(2.12)];
const skill = (relic) => [idle(0), { t: 0.5, h: { act: 'throw', relic } }];
const STEP = [idle(0), { t: 0.5, h: { act: 'throw', signing: true, relic: 'vanish' } }, { t: 0.68, h: { act: 'attack', signing: false, heavy: false, combo: 0 } }, idle(0.91)];
const dash = (x = 0, y = -1, way = 0) => [idle(0), { t: 0.5, h: { act: 'roll', rollDx: x, rollDy: y }, v: 19.5, way }, idle(0.72)];
exports.poses = (w) => {
  const f = FULL[w], out = 0.5 + f + 0.3, claws = w === 'rapier', list = [['ease', [idle(0)], 1.2], ['ease 2', [idle(0)], 2.4], ['fidget', [idle(0)], 3.95], ['away', [idle(0)], 1.2, true], ['guard', cut(0), 1.6], ['run', [go()], 1.3], ['run 2', [go()], 1.42], ['sprint', [go()], 1.3, true], ['sprint 2', [go()], 1.42, true], ['walk', [go(1.6)], 1.5]];
  WIND[w].forEach((d, i) => { const a = claws && i === 2 ? 0.07 : ACT[w], c = cut(i); list.push([`cut ${i + 1} back`, c, 0.5 + d - 0.017], [`cut ${i + 1}`, c, 0.5 + d + a * 0.6], [`cut ${i + 1} end`, c, 0.5 + d + a + 0.017]); });
  if (claws) list.push(['creep', pounce, 0.75], ['coiled', pounce, 1.35], ['spring', pounce, 1.45], ['flying', pounce, 1.55], ['wheel', pounce, 1.68], ['raking', pounce, 1.78], ['raked', pounce, 1.85]);
  if (w === 'daggers') list.push(['cocked', held(w), out - 0.1], ['throw', held(w), out + 0.09], ['thrown', held(w), out + 0.19], ['next', held(w), out + 0.32]);
  if (w === 'poisoner') list.push(['lift', held(w), 0.62], ['aim', held(w), 0.72], ['breath', held(w), out - 0.05], ['puff', held(w), out + 0.09], ['dropped', held(w), out + 0.33], ['find', [...held(w), idle(out + 0.39)], out + 0.6], ['feed', [...held(w), idle(out + 0.39)], out + 0.8]);
  list.push(['held moving', [{ ...go() }, { t: 0.6, h: { act: 'charge' }, v: V * 0.5 }], 0.6 + f + 0.1], ['dash', dash(), 0.517], ['skid', dash(), 0.75], ['fling', dash(0, 1, Math.PI), 0.55],
    ['slide', [go(), { t: 0.6, h: { act: 'attack', heavy: false, combo: 0, slide: true }, v: 6 }], 0.88],
    ['step sink', STEP, 0.55], ['step rise', STEP, 0.67], ['stab up', STEP, 0.717], ['stab', STEP, 0.8],
    ['vanish up', skill('vanish'), 0.54], ['vanish', skill('vanish'), 0.58], ['vanish end', skill('vanish'), 0.65], ['knives back', skill('knives'), 0.59], ['knives', skill('knives'), 0.64], ['smoke back', skill('smoke'), 0.6], ['smoke', skill('smoke'), 0.667], ['smoke end', skill('smoke'), 0.78],
    ['stunned', [idle(0), { t: 0.5, h: { act: 'stun', actDur: 3 } }], 1.1], ['carrying', [idle(0), { t: 0.5, h: { act: 'carry' } }], 1.1],
    ['hurt', [idle(0), { t: 0.5, h: { act: 'hurt', actDur: 0.25 } }], 0.58], ['wince', [idle(0), { t: 0.5, h: { act: 'hurt', actDur: 0.25 } }], 0.67], ['down', [idle(0), { t: 0.5, h: { act: 'down', actDur: 20 } }], 1.8], ['raised', [idle(0), { t: 0.5, h: { act: 'down', actDur: 20 } }, idle(1.8)], 2.03]);
  if (w === 'daggers') list.push(['long still', [idle(0), { t: 0.5, h: { act: 'cut' } }], 0.9], ['long through', [idle(0), { t: 0.5, h: { act: 'cut' } }], 1.17], ['long closed', [idle(0), { t: 0.5, h: { act: 'cut' } }], 1.85]);
  return list;
};
const from = (beats, a, b, more) => ({ beats, from: a, to: b, ...more });
exports.moves = {
  chain: (w) => { const [b, t] = all(w); return from(b, 0.48, t + 0.35); }, cut1: () => from([...cut(0), idle(0.75)], 0.48, 0.9), cut2: () => from([...cut(1), idle(0.75)], 0.48, 0.9), cut3: () => from([...cut(2), idle(0.91)], 0.48, 1.1), cut4: () => from([...cut(3), idle(0.97)], 0.48, 1.15),
  pounce: () => from(pounce, 1.3, 2.25), coil: () => from(pounce, 0.5, 1.4), throw: () => from([...held('daggers'), idle(0.5 + FULL.daggers + 0.69)], 0.45, 0.5 + FULL.daggers + 0.95), puff: () => from([...held('poisoner'), idle(0.5 + FULL.poisoner + 0.69)], 0.5, 0.5 + FULL.poisoner + 1.4),
  run: () => from([go()], 1, 1.6), sprint: () => from([go()], 1, 1.6, { stowed: true }), walk: () => from([go(1.6)], 1, 2.2), stop: () => from([go(), idle(1.2)], 1.1, 1.8), back: () => from([{ ...go(3.6), way: Math.PI }], 1, 1.7), side: () => from([{ ...go(), way: Math.PI / 2 }], 1, 1.6),
  dash: () => from(dash(), 0.48, 1.1), slide: () => from([go(), { t: 0.6, h: { act: 'attack', heavy: false, combo: 0, slide: true }, v: 6 }, { t: 0.95, h: {} }, idle(1.6)], 0.55, 1.9),
  step: () => from(STEP, 0.48, 1.2), vanish: () => from([...skill('vanish'), idle(0.66)], 0.48, 1), knives: () => from([...skill('knives'), idle(0.87)], 0.48, 1.1), smoke: () => from([...skill('smoke'), idle(0.85)], 0.48, 1.1), long: () => from([idle(0), { t: 0.5, h: { act: 'cut' } }, idle(1.94)], 0.48, 2.2),
  hurt: () => from([idle(0), { t: 0.5, h: { act: 'hurt', actDur: 0.25 } }, idle(0.75)], 0.45, 1.05), down: () => from([idle(0), { t: 0.5, h: { act: 'down', actDur: 20 } }, idle(1.6)], 0.45, 2.3), idle: () => from([idle(0)], 1, 9), guard: () => from([...cut(0), idle(0.73)], 1, 3), away: () => from([idle(0)], 1, 14, { stowed: true }), draw: () => from([idle(0), { t: 0.5, h: { act: 'attack', heavy: false, combo: 0 } }, idle(0.73)], 0.45, 0.9, { stowed: true }),
};
exports.ROGUE = { daggers: 1, rapier: 1, poisoner: 1 };
exports.four = (base, w) => {
  const who = [['WARRIOR', 'sword'], ['RANGER', 'longbow'], ['MAGE', 'staff'], ['ROGUE', w]], run = [go(V * 0.9)];
  return { ...base, cols: 8, rows: [[[idle(0)], 1.2, false], [run, 1.3, false], [run, 1.42, true]].flatMap(([beats, t, stowed]) => [0, Math.PI].flatMap((yaw) => who.map(([cls, weapon]) => ({ cls, weapon, beats, stowed, cells: [{ label: weapon, t, yaw }] })))) };
};
