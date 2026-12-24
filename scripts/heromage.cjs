// The Mage's moments for scripts/hero-sheet.cjs (see heromoves.cjs): his key poses with each of the wand, the staff and the spellblade, and his moves as strips.
const V = 3.4, EL = { f: 'fire', i: 'frost', s: 'storm' };
const idle = (t, more = {}) => ({ t, h: { act: 'idle', heavy: false, slide: false, rush: undefined, ...more } });
const el = (e) => ({ augments: { channel: EL[e] } });
const go = (more = {}) => ({ t: 0, h: { act: 'idle', ...more }, v: V });
// (The room's own numbers: shared/weapons.ts, mage.ts. The draw less CHARGE.start.)
const FULL = { wand: 0.32, staff: 0.72, spellblade: 0.32 }, TAP = { wand: 0.3, staff: 0.18, spellblade: 0.1 }, LET = { wand: 0.06, staff: 0.1, spellblade: 0.08 };
const held = (w, e = 'f') => [idle(0, el(e)), { t: 0.5, h: { act: 'charge' } }, { t: 0.5 + FULL[w] + 0.3, h: { act: 'attack', heavy: true } }];
const tap = (e, combo = 0) => [idle(0, el(e)), { t: 0.5, h: { act: 'attack', heavy: false, combo } }];
const skill = (relic) => [idle(0), { t: 0.5, h: { act: 'throw', relic } }];
const BLINK = [idle(0), { t: 0.5, h: { act: 'roll', rollDx: 0, rollDy: -1 }, v: 31.7 }, idle(0.62)];
exports.poses = (w) => {
  const f = FULL[w], let_ = 0.5 + f + 0.3, out = let_ + LET[w], hit = 0.5 + TAP[w];
  const list = [['ease', [idle(0)], 1.2], ['look', [idle(0)], 3.2], ['hat', [idle(0)], 12, true], ['away', [idle(0)], 1.2, true], ['run', [go()], 1.3], ['run 2', [go()], 1.5], ['sprint', [go()], 1.3, true], ['sprint 2', [go()], 1.5, true], ['walk', [{ ...go(), v: 1.4 }], 1.5]];
  if (w === 'wand') for (const e of ['f', 'i', 's']) { const at = e === 's' ? 0.58 : hit; list.push([EL[e] + ' back', tap(e), 0.5 + (at - 0.5) * 0.66], [EL[e] + ' goes', tap(e), at + 0.017], [EL[e] + ' after', tap(e), at + 0.13]); }
  if (w === 'staff') list.push(['sweep back', tap('f'), hit - 0.02], ['sweep', tap('f'), hit + 0.06], ['sweep end', tap('f'), hit + 0.14]);
  if (w === 'spellblade') for (const c of [0, 1, 2]) { const up = c === 2 ? 0.15 : c ? 0.09 : 0.1; list.push([`cut ${c + 1} back`, tap('f', c), 0.5 + up - 0.017], [`cut ${c + 1}`, tap('f', c), 0.5 + up + 0.06], [`cut ${c + 1} end`, tap('f', c), 0.5 + up + 0.14]); }
  for (const e of w === 'staff' ? ['f', 'i', 's'] : w === 'spellblade' ? ['i'] : ['f']) list.push([`${EL[e]} half`, held(w, e), 0.5 + f * 0.4], [`${EL[e]} full`, held(w, e), 0.5 + f + 0.12], [`${EL[e]} loose`, held(w, e), out + 0.017], [`${EL[e]} done`, held(w, e), out + 0.2]);
  if (w === 'spellblade') list.push(['rush', [idle(0, el('s')), { t: 0.5, h: { act: 'bash', rush: { el: 'storm' } }, v: 14 }], 0.6], ['ward', [idle(0), { t: 0.4, h: { act: 'attack', combo: 0 } }, idle(0.75), { t: 1.2, h: { wardAt: 1 } }], 1.32]);
  if (w !== 'spellblade') list.push(['cast moving', [{ ...go(), h: { act: 'idle', ...el('f') } }, { t: 0.6, h: { act: 'attack', heavy: false, combo: 0 }, v: V * 0.9 }], 0.6 + TAP[w] + 0.017]);
  for (const [r, at] of [['grasp', 0.2], ['firering', 0.2], ['tether', 0.15]]) list.push([r + ' up', skill(r), 0.5 + at - 0.05], [r, skill(r), 0.5 + at + 0.05], [r + ' end', skill(r), 0.5 + at + 0.17]);
  list.push(['blink out', BLINK, 0.53], ['blink in', BLINK, 0.65], ['slide', [go(), { t: 0.6, h: { act: 'attack', heavy: false, combo: 0, slide: true }, v: 5 }], 0.95],
    ['hurt', [idle(0), { t: 0.5, h: { act: 'hurt', actDur: 0.25 } }], 0.58], ['down', [idle(0), { t: 0.5, h: { act: 'down', actDur: 20 } }], 1.8], ['raised', [idle(0), { t: 0.5, h: { act: 'down', actDur: 20 } }, idle(1.8)], 2.05]);
  return list;
};
const from = (beats, a, b, more) => ({ beats, from: a, to: b, ...more });
exports.moves = {
  fire: (w) => from([...tap('f'), idle(0.5 + TAP[w] + 0.3)], 0.45, 1.3), frost: () => from([...tap('i'), idle(1.04)], 0.45, 1.3), storm: () => from([...tap('s'), idle(0.74, { stream: { step: 1 } })], 0.45, 1.3),
  hold: (w) => from([...held(w), idle(0.5 + FULL[w] + 0.3 + LET[w] + 0.45)], 0.45, 0.5 + FULL[w] + 1.2), dome: (w) => from([...held(w, 'i'), idle(0.5 + FULL[w] + 0.3 + LET[w] + 0.45)], 0.45, 0.5 + FULL[w] + 1.2), sky: (w) => from([...held(w, 's'), idle(0.5 + FULL[w] + 0.3 + LET[w] + 0.45)], 0.45, 0.5 + FULL[w] + 1.2),
  cuts: () => from([idle(0), { t: 0.5, h: { act: 'attack', heavy: false, combo: 0 } }, { t: 0.82, h: { act: 'attack', combo: 1 } }, { t: 1.14, h: { act: 'attack', combo: 2 } }, idle(1.74)], 0.45, 1.95),
  rush: () => from([idle(0, el('s')), { t: 0.5, h: { act: 'charge' } }, { t: 1, h: { act: 'attack', heavy: true } }, { t: 1.08, h: { act: 'bash', rush: { el: 'storm' } }, v: 25 }, idle(1.25)], 0.9, 1.6),
  grasp: () => from([...skill('grasp'), idle(0.95)], 0.45, 1.2), firering: () => from([...skill('firering'), idle(1)], 0.45, 1.25), tether: () => from([...skill('tether'), idle(0.85)], 0.45, 1.1),
  blink: () => from([...BLINK], 0.45, 1.1), run: () => from([go()], 1, 1.8), sprint: () => from([go()], 1, 1.8, { stowed: true }), stop: () => from([go(), idle(1.2)], 1.1, 2), walk: () => from([{ ...go(), v: 1.4 }], 1, 2.4),
  slide: (w) => from([go(), { t: 0.6, h: { act: 'attack', heavy: false, combo: 0, slide: true }, v: 6 }, { t: 0.95, h: {} }, idle(1.6)], 0.55, 1.9),
  down: () => from([idle(0), { t: 0.5, h: { act: 'down', actDur: 20 } }, idle(1.6)], 0.45, 2.4), hurt: () => from([idle(0), { t: 0.5, h: { act: 'hurt', actDur: 0.25 } }, idle(0.75)], 0.45, 1.05),
  idle: () => from([idle(0)], 1, 17), away: () => from([idle(0)], 1, 17, { stowed: true }), ward: () => from([idle(0), { t: 0.3, h: { act: 'attack', combo: 0 } }, idle(0.65), { t: 1, h: { wardAt: 1 } }], 0.95, 1.5),
};
exports.MAGE = { wand: 1, staff: 1, spellblade: 1 };
