// The animation review loop for route 1's knight (`?route1`): every move rendered from the game camera, frame by frame,
// at the game's own pixels, into one labelled sheet, so each pass can be judged against the references before Kyle sees
// it (docs: the run cycle's contact, down, push, peak; sword cuts stepping with the sword side).
// Usage: node scripts/anim-sheet.cjs [url] [out dir]   then: python3 scripts/anim-sheet.py <out dir>
const { chromium } = require('playwright');
const fs = require('fs');
const url = process.argv[2] || 'http://localhost:4173/';
const dir = process.argv[3] || 'shots/anim';
const NOON = 2400000 * 700 + 1200000;
const WOOD = { name: 'Gallows Wood', kind: 'forest', region: 'Barrowfields', ruin: 1 };
// Rows of frames: [row label, facing x, facing y, frames]. A frame: { t: label, ...hero fields, d: distance along the facing, v: speed }.
const RUNC = 2.1 * 1.4, WALKC = 1.3 * 1.4;
const cycle = (n, len, v, extra = {}) => Array.from({ length: n }, (_, i) => ({ t: `${i + 1}/${n}`, act: 'idle', moving: true, d: (len * i) / n, v, ...extra }));
const cut = (combo, w, a) => [0.25 * w, 0.7 * w, w + 0.4 * a, w + a + 0.03, w + a + 0.12, w + a + 0.22].map((actT, i) => ({ t: `c${combo + 1} ${['coil', 'held', 'cut', 'hit', 'hold', 'back'][i]}`, act: 'attack', combo, actT }));
const HERO = process.env.HERO || 'WARRIOR', KIT = process.env.KIT || 'sword';
const KITROWS = {
  daggers: () => [
    ['run east', 1, 0, cycle(8, 2.4 * 1.3, 3.7)],
    ['run south', 0, 1, cycle(8, 2.4 * 1.3, 3.7)],
    ['daggers east', 1, 0, [...cut(0, 0.05, 0.06), ...cut(1, 0.05, 0.06), ...cut(2, 0.05, 0.06), ...cut(3, 0.1, 0.07)]],
    ['daggers south', 0, 1, [...cut(0, 0.05, 0.06), ...cut(1, 0.05, 0.06), ...cut(2, 0.05, 0.06), ...cut(3, 0.1, 0.07)]],
    ['guard, throw', 1, 0, [{ t: 'guard', act: 'idle' }, { t: 'block', act: 'idle', blocking: true }, { t: 'held', act: 'charge' }, ...[0.02, 0.07, 0.12, 0.25].map((actT, i) => ({ t: `throw ${i + 1}`, act: 'attack', heavy: true, actT }))]],
  ],
  rapier: () => [
    ['run east', 1, 0, cycle(8, 2.4 * 1.3, 3.7)],
    ['sickle east', 1, 0, [...cut(0, 0.09, 0.07), ...cut(1, 0.09, 0.07), ...cut(2, 0.14, 0.08)]],
    ['sickle south', 0, 1, [...cut(0, 0.09, 0.07), ...cut(1, 0.09, 0.07), ...cut(2, 0.14, 0.08)]],
    ['guard, whirl, throw', 1, 0, [{ t: 'guard', act: 'idle' }, ...[0.2, 0.5, 0.9, 1.3].map((actT) => ({ t: `whirl ${actT}`, act: 'charge', actT })), ...[0.03, 0.08, 0.2].map((actT, i) => ({ t: `throw ${i + 1}`, act: 'attack', heavy: true, actT }))]],
  ],
};
// The Mage's and Cleric's kits: [windup, active] a blow, and the held attack's let-go.
const BLOWS = { wand: [[0.3, 0.04]], staff: [[0.18, 0.1]], spellblade: [[0.1, 0.08], [0.09, 0.08], [0.15, 0.1]], mace: [[0.12, 0.08], [0.12, 0.08], [0.2, 0.1]], censer: [[0.09, 0.08], [0.09, 0.08], [0.2, 0.12]], flail: [[0.22, 0.12], [0.24, 0.12]] };
const HEAVY = { wand: [0.06, 0.04], staff: [0.1, 0.04], spellblade: [0.08, 0.1], mace: [0.15, 0.05], censer: [0.12, 0.14], flail: [0.1, 0.14] };
for (const k of Object.keys(BLOWS)) {
  const [hw, ha] = HEAVY[k];
  KITROWS[k] = () => [
    ['run east', 1, 0, cycle(6, 2.1 * 1.35, 2.4)],
    [k + ' east', 1, 0, BLOWS[k].flatMap(([w, a], i) => cut(i, w, a))],
    [k + ' south', 0, 1, BLOWS[k].flatMap(([w, a], i) => cut(i, w, a))],
    ['guard, held, let go', 1, 0, [{ t: 'guard', act: 'idle' }, { t: 'block', act: 'idle', blocking: true }, { t: 'held', act: 'charge', actT: 0.6 }, { t: 'held 2', act: 'charge', actT: 0.9 }, ...[hw * 0.5, hw + ha * 0.6, hw + ha + 0.05, hw + ha + 0.25].map((actT, i) => ({ t: `go ${i + 1}`, act: 'attack', heavy: true, actT }))]],
  ];
}
// The greatsword: each blow's arc frame by frame (its sweep 0.24 s in the route 1 test), and the overhead.
const arc = (combo, w, a = 0.24) => [0.5 * w, w, ...[0.25, 0.5, 0.75].map((k) => w + a * k), w + a + 0.05, w + a + 0.3].map((actT, i) => ({ t: `c${combo + 1} ${i}`, act: 'attack', combo, actT }));
KITROWS.greatsword = () => [
  ['zornhau east', 1, 0, arc(0, 0.48)],
  ['unterhau east', 1, 0, arc(1, 0.44)],
  ['zornhau south', 0, 1, arc(0, 0.48)],
  ['held, scheitel', 1, 0, [{ t: 'held', act: 'charge', actT: 0.5 }, ...[0.05, 0.1, 0.16, 0.22, 0.32, 0.6].map((actT, i) => ({ t: `down ${i + 1}`, act: 'attack', heavy: true, actT }))]],
];
// The Ranger's kits: the short sword's two cuts, then the bow drawn and loosed (the crossbow aimed, loosed, wound).
for (const k of ['longbow', 'shortbow', 'crossbow']) {
  const shoot = (fx, fy) => [{ t: 'guard', act: 'idle', xbowEmpty: false }, ...[0.15, 0.5, 1.0, 1.8].map((actT, i) => ({ t: `draw ${i + 1}`, act: 'charge', actT, xbowEmpty: false })), ...[0.02, 0.06, 0.2].map((actT, i) => ({ t: `loose ${i + 1}`, act: 'attack', heavy: true, actT, xbowEmpty: false }))];
  KITROWS[k] = () => [
    ['run east', 1, 0, cycle(6, 2.1 * 1.35, 2.4)],
    ['blade east', 1, 0, [...cut(0, 0.08, 0.1), ...cut(1, 0.08, 0.1)].map((f) => ({ ...f, xbowEmpty: false }))],
    ['shoot east', 1, 0, shoot(1, 0)],
    ['shoot south', 0, 1, shoot(0, 1)],
    ...(k === 'crossbow' ? [['winding', 1, 0, [0, 1, 2, 3].map((i) => ({ t: `wind ${i + 1}`, act: 'idle', xbowEmpty: true, xbowWind: i / 4 }))]] : []),
  ];
}
const ROWS = KITROWS[KIT] ? KITROWS[KIT]() : [
  ['run east', 1, 0, cycle(8, RUNC, 2.5)],
  ['run south', 0, 1, cycle(8, RUNC, 2.5)],
  ['walk east, guard up', 1, 0, cycle(8, WALKC, 1.1, { blocking: true })],
  ['combo east', 1, 0, [...cut(0, 0.18, 0.12), ...cut(1, 0.16, 0.12), ...cut(2, 0.28, 0.15)]],
  ['combo south', 0, 1, [...cut(0, 0.18, 0.12), ...cut(1, 0.16, 0.12), ...cut(2, 0.28, 0.15)]],
  ['bash, guard', 1, 0, [{ t: 'guard', act: 'idle' }, { t: 'block', act: 'idle', blocking: true }, { t: 'held', act: 'charge' }, ...[0.03, 0.1, 0.17, 0.26, 0.4].map((actT, i) => ({ t: `bash ${i + 1}`, act: 'attack', heavy: true, actT }))]],
];
// Every kit's jog (a half push: about a creep's pace) and sprint (full pace), one cycle each (knightrun3d.ts JOG, SPRINT).
ROWS.push(['slide west', -1, 0, [0.05, 0.14, 0.22, 0.3, 0.45, 0.7, 0.95].map((actT, i) => ({ t: `slide ${i + 1}`, act: 'attack', combo: 0, slide: true, actT }))]);
ROWS.push(['walk west', -1, 0, cycle(6, 1.2, 1.5)], ['jog west', -1, 0, cycle(6, 2.0 * 1.16, 2.1)], ['run west', -1, 0, cycle(6, 2.4 * 1.3, 3.2)], ['sprint west', -1, 0, cycle(6, 2.8 * 1.16, 4.2)]);
const ONLY = process.env.ONLY;
if (ONLY) ROWS.splice(0, ROWS.length, ...ROWS.filter((r) => r[0].includes(ONLY)));
(async () => {
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
  await page.addInitScript((ms) => { const t0 = performance.now(); Date.now = () => ms + (performance.now() - t0); }, NOON);
  await page.goto(`${url}?hero=${HERO}&look=3d&route1`);
  await page.waitForFunction(() => window.__game && window.__game.room);
  await page.waitForTimeout(1200);
  await page.addStyleTag({ content: '#caption { display: none !important; }' });
  await page.evaluate((k) => (window.__kit = k), KIT);
  await page.evaluate((c) => (window.__camlock = c), !!process.env.CAMLOCK);
  // (Weapons away, as in town: PEACE=1.)
  await page.evaluate((p) => (window.__peace = p), !!process.env.PEACE);
  await page.evaluate(async (WOOD) => {
    const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms));
    if (g.profile.errands) g.profile.errands.told = true;
    g.startJob({ ...g.jobs()[1], twist: 'none', time: 'night', place: WOOD, objective: 'hunt', rooms: 1, seed: 11 });
    await wait(500);
    const h = g.hero, room = g.room, X = room.map.w / 2, Y = room.map.h / 2;
    g.step = () => [];
    room.enemies.length = 0;
    window.__frame = null;
    setInterval(() => {
      const s = window.__frame;
      if (!s) return;
      const fx = s.fx, fy = s.fy, d = s.d ?? 0;
      Object.assign(h, { act: 'idle', actT: 0, moving: false, blocking: false, heavy: false, combo: 0, slide: false, ...s.hero, weapon: window.__kit || h.weapon, x: X + fx * d, y: Y + fy * d, fx, fy, hp: 9999, maxHp: 9999, hitstop: 0, z: 0 });
      globalThis.__animV = s.v ?? 0;
      // (The camera held on him, so a long run stays in frame: CAMLOCK=1.)
      if (window.__camlock) g.cutFocus = () => ({ x: h.x, y: h.y, snap: true });
    }, 8);
    if (window.__kit) h.weapon = window.__kit;
  }, WOOD);
  for (let i = 0; i < 8; i++) await page.mouse.click(195, 700), await page.waitForTimeout(300);
  const index = [];
  for (const [label, fx, fy, frames] of ROWS) {
    const row = [];
    for (const [i, fr] of frames.entries()) {
      const { t, d, v, ...hero } = fr;
      // (Walk the distance in small steps so the stride counter sees it all, then hold.)
      await page.evaluate(async ({ fx, fy, d, v, hero }) => {
        const prev = window.__frame?.d ?? 0, same = window.__frame && window.__frame.fx === fx && window.__frame.fy === fy;
        const from = same && d >= prev ? prev : d, n = Math.max(1, Math.ceil((d - from) / 0.05));
        for (let k = 1; k <= n; k++) (window.__frame = { fx, fy, d: from + ((d - from) * k) / n, v, hero }), await new Promise((r) => requestAnimationFrame(r));
      }, { fx, fy, d: d ?? 0, v, hero });
      await page.waitForTimeout(140);
      const file = `${dir}/${index.length}-${row.length}.png`;
      await page.screenshot({ path: file, clip: { x: 95, y: 250, width: 140, height: 190 } });
      row.push([t, file]);
    }
    index.push([label, row]);
  }
  fs.writeFileSync(`${dir}/index.json`, JSON.stringify(index));
  await browser.close();
  console.log('rows', index.length, 'errors', JSON.stringify(errors));
})();
