// The smooth characters pilot (docs/design/smooth-characters.md): the Warrior in the 2.5D view, today's look and
// `&smooth` side by side, in Wickhold's square at night and by day. Each scene holds the hero where it says (the
// room's step is stopped), walking it back and forth for the walks.
// Usage: node scripts/smooth-look.cjs [url] [outdir] [devs]   writes <dev>-<scene>-<old|smooth>.png
const fs = require('fs');
const { chromium } = require('playwright');
const url = process.argv[2] || 'http://localhost:4173/';
const out = process.argv[3] || 'shots/smooth';
const devs = (process.argv[4] || 'phone').split(',');
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const DEV = { laptop: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }, phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } };
const NOON = 2400000 * 700 + 1200000;
const SQUARE = [31.6, 30.4];
// fx, fy: the way the hero faces; walk: tiles walked back and forth along it (0 stands still); act and t: a pose held.
const SCENES = {
  front: { day: 0.9, at: SQUARE, fx: 0, fy: 1 },
  side: { day: 0.9, at: SQUARE, fx: 1, fy: 0, walk: 1.6 },
  back: { day: 0.9, at: SQUARE, fx: 0, fy: -1, walk: 1.6 },
  walkfront: { day: 0.9, at: SQUARE, fx: 0, fy: 1, walk: 1.6 },
  dayside: { day: 0.5, at: SQUARE, fx: -1, fy: 0, walk: 1.6 },
  dayfront: { day: 0.5, at: SQUARE, fx: 0.7, fy: 0.7 },
};

function stage(s) {
  const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  if (g.profile.errands) g.profile.errands.told = true;
  return (async () => {
    g.enter(g.room.map.blocks.find((b) => b.door === 'tavern')), await wait(300), g.leave();
    await wait(400);
    const h = g.hero;
    g.cutFocus = () => ({ x: s.at[0], y: s.at[1] - 0.4, snap: true });
    g.step = () => [];
    const t0 = performance.now();
    setInterval(() => {
      const r = window.__room, sec = (performance.now() - t0) / 1000, d = s.walk ? ((sec * 3.2) % (2 * s.walk)) : 0, k = d > s.walk ? 2 * s.walk - d : d;
      const dir = d > s.walk ? -1 : 1, x = s.at[0] + s.fx * (k - (s.walk || 0) / 2), y = s.at[1] + s.fy * (k - (s.walk || 0) / 2);
      Object.assign(h, { x, y, fx: s.walk ? s.fx * dir : s.fx, fy: s.walk ? s.fy * dir : s.fy, moving: !!s.walk, hp: 999, act: 'idle', z: 0 });
      r.prev?.set('h:' + h.id, [x, y]);
    }, 16);
  })();
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errors = [];
  for (const dev of devs) for (const [name, s] of Object.entries(SCENES)) for (const mode of ['old', 'smooth']) {
    if (only && !only.includes(name)) continue;
    const ctx = await browser.newContext(DEV[dev]), page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${name} ${mode}: ${String(e).slice(0, 300)}`));
    page.on('console', (m) => m.type() === 'error' && errors.push(`${name} ${mode}: ${m.text().slice(0, 300)}`));
    await page.addInitScript((ms) => { const t0 = performance.now(); Date.now = () => ms + (performance.now() - t0); }, NOON);
    await page.goto(`${url}?hero=WARRIOR&look=3d&day=${s.day}${mode === 'smooth' ? '&smooth' + (process.env.SMOOTH ? '=' + process.env.SMOOTH : '') : ''}`);
    await page.waitForFunction(() => window.__game && window.__game.room);
    await page.waitForTimeout(1200);
    await page.addStyleTag({ content: '#caption { display: none !important; }' });
    for (let i = 0; i < 4; i++) await page.evaluate(() => document.querySelector('#caption')?.click()), await page.waitForTimeout(200);
    await page.evaluate(stage, s);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${out}/${dev}-${name}-${mode}.png` });
    if (name === 'side' || name === 'back' || name === 'walkfront') for (let n = 1; n < 4; n++) await page.waitForTimeout(110), await page.screenshot({ path: `${out}/${dev}-${name}-${mode}-${n}.png` });
    if (process.env.DEBUG) console.log(name, mode, await page.evaluate(() => JSON.stringify(window.__smooth?.() ?? null)));
    await ctx.close();
  }
  await browser.close();
  console.log('errors', JSON.stringify(errors));
})();
