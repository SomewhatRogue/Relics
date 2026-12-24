// Out of the town gate and back in on foot, in the low view: how long the longest frame is as you cross, and a strip of pictures.
// Usage: node scripts/gate-walk.cjs [--port=4207] [--out=shots/gate] [--laptop]   (against a preview of this folder)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const opt = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; }));
const out = path.resolve(opt.out ?? 'shots/gate');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext(opt.laptop ? { viewport: { width: 1200, height: 750 } } : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto(`http://127.0.0.1:${opt.port ?? 4207}/?pick=lead&look=3d&crisp&low`, { timeout: 120000 });
  await p.waitForFunction(() => window.__game, null, { timeout: 120000 });
  await p.evaluate(() => { window.__game.create('WARRIOR', 'KYLE'); if (window.__game.mode === 'wood') window.__game.skipWood(); document.getElementById('title').hidden = true; window.__title.open = false; window.__game.greeting = null; });
  await p.waitForTimeout(3000);
  // (A new hero is met in the street first: talked through to its end.)
  for (let i = 0; i < 60 && (await p.evaluate(() => document.body.classList.contains('cutscene'))); i++) await p.keyboard.press('e'), await p.waitForTimeout(500);
  await p.keyboard.press('Escape'), await p.evaluate(() => window.__panel?.hide()), await p.waitForTimeout(500);
  const at = () => p.evaluate(() => { const g = window.__game; return [g.mode, g.room.map.name, +g.hero.x.toFixed(1), +g.hero.y.toFixed(1)]; });
  console.log('in town', JSON.stringify(await at()));
  await p.evaluate(() => { const g = window.__game; Object.assign(g.hero, { x: g.room.map.vale ? g.room.map.gate.x : g.hero.x, y: 9 }); window.__long = []; let l = performance.now(); const f = () => { const n = performance.now(); window.__long.push([Math.round(n - l), g.room.map.name]); l = n; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await p.waitForTimeout(12000);
  const longest = async (what) => { const r = await p.evaluate(() => { const a = window.__long.map((x) => x[0]).sort((x, y) => y - x); window.__long.length = 0; return { frames: a.length, middle: a[a.length >> 1], longest: a.slice(0, 4) }; }); console.log(what, JSON.stringify(r)); };
  await longest('standing in town while it is made (ms a frame)');
  let n = 0;
  const shoot = (name) => p.screenshot({ path: path.join(out, `${String(n++).padStart(2, '0')}-${name}.png`) });
  await shoot('town');
  await p.keyboard.down('w');
  await p.waitForTimeout(800), console.log('walking', JSON.stringify(await p.evaluate(() => ({ stick: window.__game.stick, panel: window.__panel?.open, cut: document.body.className, act: window.__game.hero.act, over: window.__game.walkOverride }))));
  for (let i = 0; i < 40 && (await at())[1] === 'WICKHOLD'; i++) await p.waitForTimeout(250);
  await shoot('out');
  await p.waitForTimeout(3000), await shoot('road');
  console.log('out', JSON.stringify(await at()));
  await longest('walking out');
  await p.keyboard.up('w'), await p.keyboard.down('s');
  for (let i = 0; i < 60 && (await at())[1] !== 'WICKHOLD'; i++) await p.waitForTimeout(250);
  await p.keyboard.up('s'), await p.waitForTimeout(1500), await shoot('back');
  const end = await at();
  console.log('back in', JSON.stringify(end));
  await longest('walking in');
  console.log(errs.length ? 'PAGE ERRORS ' + errs.slice(0, 4).join(' | ') : 'no page errors');
  await b.close();
  process.exit(errs.length || end[1] !== 'WICKHOLD' ? 1 : 0);
})();
