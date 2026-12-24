// The valley as a player sees it at any spots: the phone held upright first (390 by 844, touch), then the laptop.
// Usage: node scripts/vale-look.cjs '[["bell",384,610],["lane",256,700]]' [--port=4182] [--out=shots/vale] [--hero=WARRIOR] [--only=phone|laptop] [--land=valley] [--q=more&query]
// Needs a preview of this folder on the port (npx vite build && npx vite preview --port N). Prints what each picture cost and any page error.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const spots = JSON.parse(process.argv.slice(2).find((a) => !a.startsWith('--')) ?? '[["gate",0,0]]'), out = path.resolve(opt.out ?? 'shots/vale');
const SIZES = { phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, laptop: { viewport: { width: 1200, height: 750 } } };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let bad = 0;
  for (const [size, o] of Object.entries(SIZES)) {
    if (opt.only && opt.only !== size) continue;
    const p = await (await b.newContext(o)).newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
    await p.goto(`http://127.0.0.1:${opt.port ?? 4182}/?hero=${opt.hero ?? 'WARRIOR'}&look=3d&crisp&low&land=${opt.land ?? 'valley'}${opt.q ? '&' + opt.q : ''}`, { timeout: 120000 });
    await p.waitForFunction(() => window.__room, null, { timeout: 120000 });
    await p.waitForTimeout(8000);
    for (const [n, x, y] of spots) {
      await p.evaluate(([x, y]) => { const h = window.__room.heroes[0]; if (x) Object.assign(h, { x, y, fx: 0, fy: -1, hp: h.maxHp }); }, [x, y]);
      await p.waitForTimeout(4500);
      await p.screenshot({ path: path.join(out, `${n}-${size}.png`) });
      console.log(n, size, JSON.stringify(await p.evaluate(() => { const s = window.__views.stats, h = window.__room.heroes[0]; return { at: [+h.x.toFixed(1), +h.y.toFixed(1)], draws: s.calls, triangles: s.tris }; })));
    }
    if (errs.length) (bad = 1), console.log('PAGE ERRORS', size, errs.slice(0, 5));
  }
  await b.close();
  process.exit(bad);
})();
