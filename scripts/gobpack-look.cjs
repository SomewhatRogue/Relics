// The goblin sorts stood in the valley as a player meets them: a mixed pack 8, 15 and 25 tiles ahead, archers drawing at 20 (toward
// you, across and away), and what thirty of them cost against today's figures. The room is stopped; they breathe and hold their poses.
// Usage: node scripts/gobpack-look.cjs [--port=4205] [--out=shots/pack] [--at=x,y] [--only=phone|laptop] [--cost] [--sorts=,bow,shield,...]
// Needs a preview of this folder on the port (npx vite build && npx vite preview --port N).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const opt = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), '1'] : [a.slice(2, i), a.slice(i + 1)]; }));
const out = path.resolve(opt.out ?? 'shots/pack'), SORTS = (opt.sorts ?? 'heavy,shield,,bow,lunger,looter').split(',');
const SIZES = { phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, laptop: { viewport: { width: 1200, height: 750 } } };

/** In the page: stop the room, put the hero somewhere open to the north, and stand goblins before him. */
const HELPERS = ([at]) => {
  const r = window.__room, h = r.heroes[0];
  r.advance = () => [], r.enemies.splice(0, r.enemies.length), r.prev.clear();
  window.__spot = () => {
    if (at) return at;
    const m = r.map, clear = (x, y) => !m.blocks.some((b) => b.x < x + 7 && b.x + b.w > x - 7 && b.y < y + 3 && b.y + b.h > y - 28);
    let best = null, bd = 1e9;
    for (let x = 20; x < m.w - 20; x += 3) for (let y = 60; y < m.h - 20; y += 3) { const d = Math.hypot(x - 256, y - 700); if (d < bd && clear(x, y)) (bd = d), (best = [x, y]); }
    return best;
  };
  window.__stand = (list) => {
    r.enemies.splice(0, r.enemies.length), r.prev.clear();
    for (const [sort, dx, dy, fx, fy, more] of list) {
      const f = { kind: 'scrapper', x: h.x + dx, y: h.y - dy, awake: true };
      if (sort === 'bow') f.bow = true; else if (sort) f.variant = sort;
      const id = r.wake([f])[0], e = r.enemies.find((q) => q.id === id);
      Object.assign(e, { x: h.x + dx, y: h.y - dy, fx, fy, alert: true, act: 'chase', attack: null, moving: false, cooldown: 99, elite: undefined, ...(more || {}) });
    }
  };
};
const shot = (t, windup = 1) => ({ act: 'attack', attack: { kind: 'shot', aimed: '', t, windup, active: 0.08, recover: 0.7, dmg: 1, knock: 0, unblockable: false, dx: 0, dy: 1, ox: 0, oy: 0, range: 12, arc: 7, cx: 0, cy: 0, radius: 0, done: false } });

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let bad = 0;
  const open = async (size, crisp) => {
    const p = await (await b.newContext(SIZES[size])).newPage();
    p.on('pageerror', (e) => ((bad = 1), console.log('PAGE ERROR', String(e).slice(0, 300))));
    await p.goto(`http://127.0.0.1:${opt.port ?? 4205}/?hero=WARRIOR&look=3d&crisp=${crisp}&low&land=valley&perf=1`, { timeout: 180000 });
    await p.waitForFunction(() => window.__room && window.__views, null, { timeout: 180000 });
    await p.waitForTimeout(8000);
    await p.evaluate(HELPERS, [opt.at ? opt.at.split(',').map(Number) : null]);
    const spot = await p.evaluate(() => { const s = window.__spot(), h = window.__room.heroes[0]; Object.assign(h, { x: s[0], y: s[1], fx: 0, fy: -1 }); return s; });
    await p.waitForTimeout(5000);
    return [p, spot];
  };
  if (!opt.cost) for (const size of Object.keys(SIZES)) {
    if (opt.only && opt.only !== size) continue;
    const [p, spot] = await open(size, 1), snap = async (n, list) => {
      await p.evaluate((l) => window.__stand(l), list);
      await p.waitForTimeout(3500);
      await p.screenshot({ path: path.join(out, `${n}-${size}.png`) });
      console.log(n, size, spot, JSON.stringify(await p.evaluate(() => { const s = window.__views.stats; return [s.calls, s.tris]; })));
    };
    for (const [d, w] of [[8, 1.5], [15, 2.1], [25, 2.9]]) await snap(`pack-${d}`, SORTS.map((s, i) => [s, (i - (SORTS.length - 1) / 2) * w, d + (i % 2) * 0.8, 0, 1]));
    await snap('draw-20', [['bow', -5, 20, 0, 1, shot(0.6)], ['bow', -3, 20, 1, 0, shot(0.6)], ['bow', -1, 20, 0, -1, shot(0.6)], ['bow', 1, 20, 0, 1], ['bow', 3, 20, 1, 0], ['bow', 5, 20, 0, -1]]);
    await snap('draw-10', [['bow', -3.4, 10, 0, 1, shot(0.6)], ['bow', -1.2, 10, 1, 0, shot(0.6)], ['bow', 1, 10, 0, -1, shot(0.6)], ['bow', 3.4, 10, 0, 1]]);
  }
  else for (let turn = 0; turn < 3; turn++) for (const crisp of [1, 0]) {
    const [p] = await open('phone', crisp), read = async (n) => {
      await p.evaluate(([n, sorts]) => window.__stand(Array.from({ length: n }, (_, i) => [sorts[i % sorts.length], ((i % 6) - 2.5) * 1.5, 7 + Math.floor(i / 6) * 2.6, 0, 1, { moving: i % 2 === 1 }])), [n, SORTS]);
      // (Long enough that the frames they were made in are out of the last sixty it averages.)
      await p.waitForTimeout(n ? 20000 : 9000);
      return p.evaluate(() => { const s = window.__views.stats; const v = Object.values(window.__views).find((o) => o && o.perf && o.perf.js), js = v ? [...v.perf.js].sort((a, b) => a - b) : [s.draw];
        // (A quick frame of the last sixty, not their middle: other jobs on this machine only ever add to it.)
        return { ms: +js[Math.floor(js.length / 4)].toFixed(1), calls: s.calls, tris: s.tris }; });
    };
    const none = await read(0), full = await read(30);
    console.log(crisp ? 'crisp' : 'today', JSON.stringify({ none, thirty: full, more: { ms: +(full.ms - none.ms).toFixed(1), calls: full.calls - none.calls, tris: full.tris - none.tris } }));
    await p.context().close();
  }
  await b.close();
  process.exit(bad);
})();
