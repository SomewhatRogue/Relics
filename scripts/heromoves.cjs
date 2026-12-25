// The moments scripts/hero-sheet.cjs draws: what the room would say a hero is doing, beat by beat (herostage.ts Beat).
const mage = require('./heromage.cjs'), cleric = require('./herocleric.cjs'), rogue = require('./herorogue.cjs'), woes = require('./herowoes.cjs'), kennel = require('./herokennel.cjs');
const BACK = 0, FRONT = Math.PI, SIDE = -Math.PI / 2, V = 4.84;
const idle = (t, more = {}) => ({ t, h: { act: 'idle', ...more } });
const DRAW = { longbow: 1.52, shortbow: 0.32, crossbow: 0.54 };
/** Each key pose: its name, the beats up to it, the moment, whether it starts with the weapons put away. */
const poses = (w) => {
  const d = DRAW[w], X = w === 'crossbow', shot = d + 0.3, gone = X ? { xbowEmpty: true, xbowWind: 0 } : {};
  const shoot = [idle(0), { t: 0.5, h: { act: 'charge' } }, { t: 0.5 + shot, h: { act: 'attack', heavy: true, ...gone } }];
  const list = [
    ['ease', [idle(0)], 1.2], ['away', [idle(0)], 1.2, true], ['run', [{ t: 0, h: { act: 'idle' }, v: V }], 1.3], ['run 2', [{ t: 0, h: { act: 'idle' }, v: V }], 1.42], ['sprint', [{ t: 0, h: { act: 'idle' }, v: V }], 1.3, true], ['sprint 2', [{ t: 0, h: { act: 'idle' }, v: V }], 1.42, true],
    ['nock', shoot, 0.5 + 0.12], ['half', shoot, 0.5 + d * 0.5], ['full', shoot, 0.5 + d + 0.1], ['loose', shoot, 0.5 + shot + 0.07], ['after', shoot, 0.5 + shot + 0.24],
    ['on the move', [{ t: 0, h: { act: 'idle' }, v: V }, { t: 0.6, h: { act: 'charge' }, v: V * 0.7 }], 0.6 + d],
    ['jump', [idle(0), { t: 0.5, h: { act: 'roll', rollDx: 0, rollDy: 1 }, v: 10, way: Math.PI }], 0.6], ['roll', [idle(0), { t: 0.5, h: { act: 'roll', rollDx: 0, rollDy: -1 }, v: 9 }], 0.62],
    ['slide', [{ t: 0, h: { act: 'idle' }, v: V }, { t: 0.6, h: { act: 'attack', heavy: false, combo: 0, slide: true }, v: 6 }], 0.82], ['cut 1', [idle(0), { t: 0.5, h: { act: 'attack', heavy: false, combo: 0 } }], 0.64], ['cut 2', [idle(0), { t: 0.5, h: { act: 'attack', heavy: false, combo: 1 } }], 0.64],
    ['hurt', [idle(0), { t: 0.5, h: { act: 'hurt', actDur: 0.25 } }], 0.58], ['down', [idle(0), { t: 0.5, h: { act: 'down', actDur: 20 } }], 1.8], ['raised', [idle(0), { t: 0.5, h: { act: 'down', actDur: 20 } }, idle(1.8)], 2.05],
  ];
  if (X) {
    const wind = [...shoot, ...Array.from({ length: 60 }, (_, i) => ({ t: 0.5 + shot + 0.45 + i / 60, h: { ...(i ? {} : { act: 'idle' }), xbowEmpty: true, xbowWind: i / 60 } }))];
    list.splice(11, 0, ['crank', wind, 0.5 + shot + 0.45 + 0.5], ['crank 2', wind, 0.5 + shot + 0.45 + 0.7]);
  }
  return list;
};
const snap = (t) => Math.round(t * 60) / 60;
const fix = (b) => b.map((o) => ({ ...o, t: snap(o.t) }));
const MOVES = {
  draw: (w) => ({ beats: [idle(0), { t: 0.5, h: { act: 'charge' } }], from: 0.45, to: 0.5 + DRAW[w] + 0.2 }),
  loose: (w) => ({ beats: [idle(0), { t: 0.5, h: { act: 'charge' } }, { t: 1 + DRAW[w], h: { act: 'attack', heavy: true, ...(w === 'crossbow' ? { xbowEmpty: true, xbowWind: 0 } : {}) } }, idle(1.5 + DRAW[w])], from: 0.95 + DRAW[w], to: 1.9 + DRAW[w] }),
  run: () => ({ beats: [{ t: 0, h: { act: 'idle' }, v: V }], from: 1, to: 1.6 }),
  sprint: () => ({ beats: [{ t: 0, h: { act: 'idle' }, v: V }], from: 1, to: 1.6, stowed: true }),
  walk: () => ({ beats: [{ t: 0, h: { act: 'idle' }, v: 1.6 }], from: 1, to: 2 }),
  jump: () => ({ beats: [idle(0), { t: 0.5, h: { act: 'roll', rollDx: 0, rollDy: 1 }, v: 10, way: Math.PI }, { t: 0.55, h: { jumpShot: true }, v: 10, way: Math.PI }, idle(0.77)], from: 0.45, to: 1.05 }),
  roll: () => ({ beats: [idle(0), { t: 0.5, h: { act: 'roll', rollDx: 0, rollDy: -1 }, v: 9 }, idle(0.77)], from: 0.45, to: 1.05 }),
  slide: () => ({ beats: [{ t: 0, h: { act: 'idle' }, v: V }, { t: 0.6, h: { act: 'attack', heavy: false, combo: 0, slide: true }, v: 7 }, { t: 0.92, h: {} }, idle(1.7)], from: 0.55, to: 1.9 }),
  cuts: () => ({ beats: [idle(0), { t: 0.5, h: { act: 'attack', heavy: false, combo: 0 } }, { t: 0.82, h: { act: 'attack', heavy: false, combo: 1 } }, idle(1.32)], from: 0.45, to: 1.5 }),
  down: () => ({ beats: [idle(0), { t: 0.5, h: { act: 'down', actDur: 20 } }, idle(1.6)], from: 0.45, to: 2.3 }),
  hurt: () => ({ beats: [idle(0), { t: 0.5, h: { act: 'hurt', actDur: 0.25 } }, idle(0.75)], from: 0.45, to: 1.05 }),
  idle: () => ({ beats: [idle(0)], from: 1, to: 17 }),
  away: () => ({ beats: [idle(0)], from: 1, to: 17, stowed: true }),
  crank: () => ({ beats: [idle(0), { t: 0.3, h: { act: 'attack', heavy: true, xbowEmpty: true, xbowWind: 0 } }, ...Array.from({ length: 62 }, (_, i) => ({ t: 0.75 + i / 60, h: { ...(i ? {} : { act: 'idle' }), xbowEmpty: i < 60, xbowWind: i < 60 ? i / 60 : 0 } }))], from: 0.25, to: 2.1 }),
};
exports.sheetOf = (name, opt) => {
  const [what, weapon, move] = name.split(':'), cls = { sword: 'WARRIOR', greatsword: 'WARRIOR', spear: 'WARRIOR' }[weapon] ?? (mage.MAGE[weapon] ? 'MAGE' : cleric.CLERIC[weapon] ? 'HEALER' : rogue.ROGUE[weapon] ? 'ROGUE' : 'RANGER'), look = Number(opt.look ?? 0), dye = Number(opt.dye ?? 0), zoom = Number(opt.zoom ?? 3);
  const base = { w: Number(opt.w ?? 104), h: Number(opt.h ?? 150), zoom, tile: Number(opt.tile ?? 48), up: Number(opt.up ?? 0.98) };
  if (what === 'hound') return kennel(base, weapon, opt);
  if (woes[what]) return woes[what](base, { cls, weapon, look, dye }, opt);
  if (what === 'poses') {
    const views = [['', BACK], [' front', FRONT], [' side', SIDE]], only = opt.only?.split(',');
    return { ...base, cols: Number(opt.cols ?? 9), rows: (cls === 'MAGE' ? mage.poses : cls === 'HEALER' ? cleric.poses : cls === 'ROGUE' ? rogue.poses : poses)(weapon).filter(([n]) => !only || only.includes(n)).map(([n, beats, t, stowed]) => ({ cls, weapon, look, dye, stowed, beats: fix(beats), cells: views.map(([v, yaw]) => ({ label: n + v, t: snap(t), yaw })) })) };
  }
  if (what === 'strip') {
    const m = (cls === 'MAGE' ? mage.moves : cls === 'HEALER' ? cleric.moves : cls === 'ROGUE' ? rogue.moves : MOVES)[move](weapon), n = Number(opt.n ?? 12), yaw = { back: BACK, front: FRONT, side: SIDE, quarter: -0.7 }[opt.view ?? 'back'];
    return { ...base, cols: Number(opt.cols ?? 12), rows: [{ cls, weapon, look, dye, stowed: m.stowed, beats: fix(m.beats), cells: Array.from({ length: n }, (_, i) => { const t = snap(m.from + ((m.to - m.from) * i) / (n - 1)); return { label: t.toFixed(2), t, yaw }; }) }] };
  }
  if (what === 'pair') {
    const two = [['WARRIOR', 'sword'], ['RANGER', 'longbow']], run = [{ t: 0, h: { act: 'idle' }, v: V }];
    return { ...base, cols: 8, rows: [[[idle(0)], 1.2, false], [run, 1.3, true]].flatMap(([beats, t, stowed]) => [0, FRONT].flatMap((yaw) => two.map(([c, k]) => ({ cls: c, weapon: k, beats, stowed, cells: [{ label: k, t, yaw }] })))) };
  }
  if (what === 'trio') {
    const three = [['WARRIOR', 'sword'], ['RANGER', 'longbow'], ['MAGE', 'staff']], run = [{ t: 0, h: { act: 'idle' }, v: V * 0.8 }];
    return { ...base, cols: 6, rows: [[[idle(0)], 1.2, false], [run, 1.3, true]].flatMap(([beats, t, stowed]) => [0, FRONT].flatMap((yaw) => three.map(([c, k]) => ({ cls: c, weapon: k, beats, stowed, cells: [{ label: k, t, yaw }] })))) };
  }
  if (what === 'four') {
    const four = [['WARRIOR', 'sword'], ['RANGER', 'longbow'], ['MAGE', 'staff'], ['HEALER', weapon ?? 'mace']], run = [{ t: 0, h: { act: 'idle' }, v: V * 0.75 }];
    return { ...base, cols: 8, rows: [[[idle(0)], 1.2, false], [run, 1.3, false], [run, 1.3, true]].flatMap(([beats, t, stowed]) => [0, FRONT].flatMap((yaw) => four.map(([c, k]) => ({ cls: c, weapon: k, beats, stowed, cells: [{ label: k, t, yaw }] })))) };
  }
  // All five beside each other: standing, running, running with their weapons put by, from behind and in front.
  if (what === 'five') {
    const five = [['WARRIOR', 'sword'], ['RANGER', 'longbow'], ['ROGUE', 'daggers'], ['MAGE', 'staff'], ['HEALER', 'mace']], run = [{ t: 0, h: { act: 'idle' }, v: V * 0.75 }];
    return { ...base, cols: 5, rows: [[[idle(0)], 1.2, false], [run, 1.3, false]].flatMap(([beats, t, stowed]) => [0, FRONT].flatMap((yaw) => five.map(([c, k]) => ({ cls: c, weapon: k, beats, stowed, cells: [{ label: k, t, yaw }] })))) };
  }
  if (what === 'fourrogue') return rogue.four(base, weapon ?? 'daggers');
  if (what === 'looks') return { ...base, cols: 9, rows: [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2], [0, 5], [0, 6], [0, 10], [0, 13]].flatMap(([l, d]) => [{ cls: weapon ? cls : 'RANGER', weapon: weapon ?? 'longbow', look: l, dye: d, stowed: true, beats: [idle(0)], cells: [{ label: `look ${l + 1} dye ${d}`, t: 1.2, yaw: BACK }] }]).concat([[0, 0], [1, 0], [2, 0], [0, 1], [0, 2], [0, 5], [0, 6], [0, 10], [0, 13]].map(([l, d]) => ({ cls: weapon ? cls : 'RANGER', weapon: weapon ?? 'longbow', look: l, dye: d, beats: [idle(0)], cells: [{ label: 'front', t: 1.2, yaw: FRONT }] }))) };
  throw new Error('no such sheet: ' + name);
};
