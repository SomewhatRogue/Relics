// Route 1's figures held still for a look: the Warrior (sword and shield) and a knife goblin in a wood at night, each
// facing south, east, north and west, standing, walking and through a blow. Crops round the pair, 3x, into one sheet.
// Usage: node scripts/route1-look.cjs [url] [out.png] [switch]   (switch: &route1 by default; '' for today's cards)
const { chromium } = require('playwright');
const url = process.argv[2] || 'http://localhost:4173/';
const out = process.argv[3] || 'shots/route1-sheet.png';
const sw = process.argv[4] ?? '&route1';
const NOON = 2400000 * 700 + 1200000;
const WOOD = { name: 'Gallows Wood', kind: 'forest', region: 'Barrowfields', ruin: 1 };
// [label, hero fx, fy, act, actT, moving]
const SHOTS = [
  ['south', 0, 1, 'idle', 0, false], ['east', 1, 0, 'idle', 0, false], ['north', 0, -1, 'idle', 0, false], ['west', -1, 0, 'idle', 0, false],
  ['walk E', 1, 0, 'idle', 0, true], ['walk S', 0, 1, 'idle', 0, true],
  ['windup', 1, 0, 'attack', 0.04, false], ['swing', 1, 0, 'attack', 0.11, false], ['through', 1, 0, 'attack', 0.17, false], ['recover', 1, 0, 'attack', 0.32, false],
  ['block S', 0, 1, 'idle', 0, false, true], ['block E', 1, 0, 'idle', 0, false, true],
];
{
  const c = +(process.env.COMBO || 0), W = [0.1, 0.09, 0.16][c], A = [0.08, 0.08, 0.1][c];
  for (const s of SHOTS) if (s[0] === 'windup') s[4] = W * 0.6; else if (s[0] === 'swing') s[4] = W + A * 0.55; else if (s[0] === 'through') s[4] = W + A + 0.02; else if (s[0] === 'recover') s[4] = W + A + 0.2;
}
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
  await page.addInitScript((ms) => { const t0 = performance.now(); Date.now = () => ms + (performance.now() - t0); }, NOON);
  await page.goto(`${url}?hero=WARRIOR&look=3d${sw}`);
  await page.waitForFunction(() => window.__game && window.__game.room);
  await page.waitForTimeout(1200);
  await page.addStyleTag({ content: '#caption { display: none !important; }' });
  for (let i = 0; i < 4; i++) await page.evaluate(() => document.querySelector('#caption')?.click()), await page.waitForTimeout(200);
  await page.evaluate(async (WOOD) => {
    const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms));
    if (g.profile.errands) g.profile.errands.told = true;
    g.startJob({ ...g.jobs()[1], twist: 'none', time: 'night', place: WOOD, objective: 'hunt', rooms: 1, seed: 11 });
    await wait(500);
    const h = g.hero, m = g.room.map, room = g.room, X = m.w / 2, Y = m.h / 2;
    g.step = () => [];
    g.cutFocus = () => ({ x: X + 0.8, y: Y - 0.3, snap: true });
    const gob = room.enemies.find((e) => e.kind === 'scrapper' && (!e.variant || e.variant === 'lunger'));
    room.enemies.length = 0;
    room.enemies.push(gob);
    window.__hold = null;
    const t0 = performance.now();
    setInterval(() => {
      const s = window.__hold;
      if (!s) return;
      const [fx, fy, act, actT, moving, block] = s, k = ((performance.now() - t0) / 1000) % 1.2, d = moving ? (k < 0.6 ? k : 1.2 - k) * 1.4 : 0;
      Object.assign(h, { x: X + fx * d, y: Y + fy * d, fx, fy, act, actT, moving, blocking: !!block, heavy: false, combo: window.__combo || 0, hp: 9999, maxHp: 9999, hitstop: 0, z: 0 });
      room.prev?.set('h:' + h.id, [h.x, h.y]);
      const gx = X + 1.9, gy = Y;
      Object.assign(gob, { x: gx, y: gy, ...(window.__gobF ? { fx: window.__gobF[0], fy: window.__gobF[1] } : { fx: -fx || -1, fy: -fy }), act: act === 'attack' ? 'attack' : 'chase', moving, hp: 30, z: 0 });
      gob.attack = act === 'attack' ? { kind: 'stab', t: [0.1, 0.4, 0.55, 0.75][Math.min(3, Math.round(actT / 0.09))] ?? 0.1, windup: 0.5, active: 0.12, recover: 0.4, dmg: 0, knock: 0, unblockable: false, dx: -1, dy: 0, ox: gx, oy: gy, range: 1.2, arc: 1 } : null;
      room.prev?.set('e:' + gob.id, [gob.x, gob.y]);
    }, 16);
  }, WOOD);
  // (The job's intro card: wait it out, tapping it along.)
  for (let i = 0; i < 8; i++) await page.mouse.click(195, 700), await page.waitForTimeout(400);
  await page.evaluate((c) => (window.__combo = c), +(process.env.COMBO || 0));
  await page.evaluate((f) => (window.__gobF = f), process.env.GOBF ? process.env.GOBF.split(',').map(Number) : null);
  const crops = [];
  for (const s of SHOTS) {
    await page.evaluate((s) => (window.__hold = s.slice(1)), s);
    await page.waitForTimeout(s[5] ? 380 : 260);
    if (s === SHOTS[0]) await page.screenshot({ path: out.replace(/\.png$/, '-full.png') });
    crops.push(await page.screenshot({ clip: { x: 60, y: 220, width: 270, height: 240 } }));
  }
  await browser.close();
  // One sheet: 4 across, labelled.
  const { createCanvas, loadImage } = await import('canvas').catch(() => ({}));
  const fs = require('fs');
  if (!createCanvas) {
    crops.forEach((b, i) => fs.writeFileSync(out.replace(/\.png$/, `-${i}.png`), b));
    console.log('crops', crops.length, 'errors', JSON.stringify(errors));
    return;
  }
})();
