// The marks under whoever you are aiming at, in the low view (docs/design/aiming.md): the three rings at 5, 15 and 25 tiles, soft and locked.
// Usage: node scripts/aim-look.cjs [--port=4202] [--out=shots/aim] [--only=phone|laptop] [--hero=RANGER] [--at=258,735] [--time=day|dusk|night] [--dists=5,15,25] [--marks=in,far,close] [--hard=0,1] [--zoom=1]
// The rings are forced for the picture (window.__aiming.show); needs a preview of this folder on the port.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const out = path.resolve(opt.out ?? 'shots/aim'), [X, Y] = (opt.at ?? '258,735').split(',').map(Number), dists = (opt.dists ?? '5,15,25').split(',').map(Number), marks = (opt.marks ?? 'in,far,close').split(','), hards = (opt.hard ?? '0,1').split(',').map(Number);
const SIZES = { phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, laptop: { viewport: { width: 1200, height: 750 } } };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [size, o] of Object.entries(SIZES)) {
    if ((opt.only ?? 'phone') !== size) continue;
    const p = await (await b.newContext(o)).newPage();
    p.on('pageerror', (e) => console.log('PAGE ERROR', String(e).slice(0, 300)));
    await p.goto(`http://127.0.0.1:${opt.port ?? 4202}/?hero=${opt.hero ?? 'RANGER'}&look=3d&crisp&low&land=valley`, { timeout: 120000 });
    await p.waitForFunction(() => window.__room && window.__aiming, null, { timeout: 120000 });
    if (opt.time) await p.evaluate((time) => window.__game.startJob({ ...window.__game.run.job, time, seed: window.__game.run.job.seed + 1 }), opt.time);
    await p.waitForTimeout(6000);
    for (const d of dists) {
      // (One goblin stands that far up the road; the rest are sent off.)
      await p.evaluate(([X, Y, d]) => {
        const r = window.__room, h = r.heroes[0];
        Object.assign(h, { x: X, y: Y, fx: 0, fy: -1, hp: h.maxHp, safeT: 9e9 });
        const e = (window.__one ??= r.enemies.find((q) => q.act !== 'dead'));
        for (const q of r.enemies) if (q !== e) Object.assign(q, { x: 20, y: 20, home: { x: 20, y: 20 } });
        clearInterval(window.__pin);
        window.__pin = setInterval(() => Object.assign(e, { x: X + 1, y: Y - d, home: { x: X + 1, y: Y - d }, fx: 0, fy: 1, act: 'idle', attack: null, hp: e.maxHp, cooldown: 9, alert: false, moving: false }), 5);
      }, [X, Y, d]);
      await p.waitForTimeout(d === dists[0] ? 5000 : 2500);
      for (const m of marks) for (const hard of hards) {
        await p.evaluate(([m, hard]) => { window.__aiming.show = { id: window.__one.id, hard: !!hard, reads: m }; }, [m, hard]);
        await p.waitForTimeout(700);
        const at = await p.evaluate(() => window.__views.tileScreen(window.__one.x, window.__one.y, 0.6));
        const w = 130, clip = { x: Math.max(0, at[0] - w / 2), y: Math.max(0, at[1] - w * 0.6), width: w, height: w * 0.9 };
        await p.screenshot({ path: path.join(out, `${size}-${opt.time ?? 'dusk'}-${d}-${m}-${hard ? 'hard' : 'soft'}.png`), clip });
        if (m === marks[0] && hard === hards[0]) await p.screenshot({ path: path.join(out, `${size}-${opt.time ?? 'dusk'}-${d}-whole.png`) });
      }
    }
  }
  await b.close();
})();
