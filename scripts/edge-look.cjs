// The low view's edge warnings (src/client/edgewarn.ts) as a player sees them: foes held to the left, right and behind, off the
// screen, one of them winding up and one about to land; then your hero walking back south with foes at their back (the lifted view);
// then three ahead, one at 10 tiles and two at 20, for how big they read.
// Usage: node scripts/edge-look.cjs [--port=4201] [--out=shots/edges] [--only=phone|laptop|sideways] [--hero=WARRIOR]. Needs a preview.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const out = path.resolve(opt.out ?? 'shots/edges'), touch = { deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const SIZES = { phone: { viewport: { width: 390, height: 844 }, ...touch }, sideways: { viewport: { width: 844, height: 390 }, ...touch }, laptop: { viewport: { width: 1200, height: 750 } } };
// Tiles from your hero, and how far through its blow (seconds of a one-second wind-up; none: only coming).
const AROUND = { phone: [[-9, -1], [10, -3, 0.4], [1, 15], [-4, 16, 0.8]], laptop: [[-20, -1], [21, -3, 0.4], [1, 15], [-4, 16, 0.8]], sideways: [[-22, -1], [24, -3, 0.4], [1, 15], [-4, 16, 0.8]] };
const BACK = [[-2, 5], [2, 8, 0.4], [0, 19]], AHEAD = [[-2.4, -10], [0, -20], [2.6, -20]];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let bad = 0;
  for (const [size, o] of Object.entries(SIZES)) {
    if (opt.only && opt.only !== size) continue;
    const p = await (await b.newContext(o)).newPage();
    p.on('pageerror', (e) => ((bad = 1), console.log('PAGE ERROR', size, String(e).slice(0, 200))));
    await p.goto(`http://127.0.0.1:${opt.port ?? 4201}/?hero=${opt.hero ?? 'WARRIOR'}&look=3d&crisp&low&land=valley`, { timeout: 120000 });
    await p.waitForFunction(() => window.__room, null, { timeout: 120000 });
    await p.waitForTimeout(6000);
    for (const [name, set, walk] of [['around', AROUND[size], false], ['back', BACK, true], ['ahead', AHEAD, false]]) {
      await p.evaluate(([set, walk]) => {
        clearInterval(window.__hold);
        const h = window.__room.heroes[0], S = { x: 256, y: 712 }, foes = window.__room.enemies.filter((e) => e.act !== 'dead').slice(0, set.length);
        Object.assign(h, S);
        window.__hold = setInterval(() => {
          if (!walk) Object.assign(h, S);
          h.hp = h.maxHp;
          for (const e of window.__room.enemies) if (!foes.includes(e)) Object.assign(e, { alert: false, act: 'idle' });
          foes.forEach((e, i) => { const [dx, dy, t] = set[i]; Object.assign(e, { x: h.x + dx, y: h.y + dy, alert: true, task: undefined, hp: e.maxHp, act: t ? 'attack' : 'chase', actT: 0, cooldown: 9, attack: t ? { kind: 'shot', aimed: h.id, t, windup: 1, active: 0.1, recover: 0.5, dmg: 0, knock: 0, unblockable: false, dx: -dx, dy: -dy, ox: e.x, oy: e.y, range: 1, arc: 0, cx: 0, cy: 0, radius: 0, done: false } : null }); });
        }, 8);
      }, [set, walk]);
      if (walk) await p.keyboard.down('s');
      await p.waitForTimeout(walk ? 3500 : 4500);
      await p.screenshot({ path: path.join(out, `${name}-${size}.png`) });
      if (walk) await p.keyboard.up('s');
      console.log(name, size, await p.evaluate(() => JSON.stringify([window.__room.heroes[0].x, window.__room.heroes[0].y].map(Math.round))));
    }
    await p.close();
  }
  await b.close();
  process.exit(bad);
})();
