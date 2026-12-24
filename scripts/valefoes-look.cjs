// The valley's runner, horn blower and shield line as a phone held upright shows them, a strip each (and the laptop with --device=laptop).
// Usage: node scripts/valefoes-look.cjs [run,horn,line] [--port=4208] [--out=shots/valefoes] [--device=phone|laptop]
// Needs a preview of this folder on the port. The page's clock is stepped from here, so a slow machine still shows the real timing.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { sheets } = require('./watchsheet.cjs');
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const which = (process.argv.slice(2).find((a) => !a.startsWith('--')) ?? 'run,horn,line').split(','), out = path.resolve(opt.out ?? 'shots/valefoes'), laptop = opt.device === 'laptop';
/** Each: where the hero stands, the pack kept (by its middle), and the moments wanted: a name and what must be true (`e`, the one with the part; `t`, the room's time). */
const SCENES = {
  run: { hero: [256.5, 673], pack: [256, 650], only: 'runner', most: 14, keep: 0, at: [['far off', 'e.alert !== false'], ['lowers his spear', 'a && a.run && a.t > a.windup * 0.6'], ['coming', 'a && a.run && a.t > a.windup + 0.7'], ['the line is fixed', 'a && a.run && a.lock'], ['at you', 'a && a.lock && Math.hypot(e.x - h.x, e.y - h.y) < 3.4'], ['past, his back to you', 'a && a.run && a.t > a.windup + a.active + 0.3']] },
  horn: { hero: [262, 635], pack: [270, 612], only: 'blower', most: 40, keep: 80, at: [['he hangs back', 'e.alert !== false && e.horn'], ['the horn goes up', 'e.call && t > e.call.at + 0.25'], ['halfway', 'e.call && t > e.call.at + 1.1'], ['about to be answered', 'e.call && t > e.call.at + 1.85'], ['the camp comes', 'room.enemies.some((q) => q.pack !== e.pack && q.alert === true && !q.called && Math.hypot(q.x - h.x, q.y - h.y) < 17)'], ['and is here', 'room.enemies.some((q) => q.pack !== e.pack && Math.hypot(q.x - h.x, q.y - h.y) < 9)']] },
  line: { hero: [283.5, 562.5], pack: [280, 542], only: '', role: 'rank', most: 40, keep: 0, at: [['they have seen you', 'e.line'], ['on they come', 'Math.hypot(e.x - h.x, e.y - h.y) < 18'], ['in bowshot', 'Math.hypot(e.x - h.x, e.y - h.y) < 9.5'], ['at arm\'s length', 'Math.hypot(e.x - h.x, e.y - h.y) < 2.2'], ['fire under them', 'e.line && e.line.n === 0 && t > e.sprintAt + 0.4']] },
};
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const name of which) {
    const s = SCENES[name], p = await (await b.newContext(laptop ? { viewport: { width: 1200, height: 750 } } : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
    await p.addInitScript(() => {
      let now = 0, q = [];
      const t0 = Date.now();
      window.requestAnimationFrame = (cb) => (q.push(cb), q.length), (performance.now = () => now), (Date.now = () => t0 + now);
      window.__advance = (ms) => { now += ms; const run = q; q = []; for (const cb of run) cb(now); };
    });
    await p.goto(`http://127.0.0.1:${opt.port ?? 4208}/?hero=WARRIOR&look=3d&crisp&low&land=valley`, { timeout: 120000 });
    const step = async (n, ms = 50) => { for (let i = 0; i < n; i++) await p.evaluate((ms) => window.__advance(ms), ms); };
    for (let i = 0; i < 1200 && !(await p.evaluate(() => !!(window.__room && window.__room.map.vale && window.__views && window.__views.is3d))); i++) await step(1), await p.waitForTimeout(20);
    await p.evaluate((s) => {
      const r = window.__room, h = r.heroes[0], d = (e, q) => Math.hypot(e.x - q[0], e.y - q[1]), near = r.allEnemies.reduce((a, b) => (d(b, s.pack) < d(a, s.pack) ? b : a));
      r.enemies = r.enemies.filter((e) => (e.pack === near.pack ? !s.only || e.role === s.only : s.keep && d(e, s.pack) < s.keep && d(e, s.hero) > 30));
      Object.assign(h, { x: s.hero[0], y: s.hero[1], fx: 0, fy: -1, safeT: 0 });
      window.__mine = near.pack;
    }, s);
    await step(20);
    const frames = [];
    let i = 0;
    for (const [label, when] of s.at) {
      if (name === 'line' && label.startsWith('fire')) await p.evaluate(() => { const r = window.__room, e = r.enemies.find((q) => q.role === 'rank'); r.slicks.push({ id: 900, x: e.x, y: e.y, r: 1.6, until: r.time + 8, lit: r.time }); });
      for (; i < s.most * 20; i++) {
        const ok = await p.evaluate(([when, s, dodge]) => {
          const room = window.__room, h = room.heroes[0], e = room.enemies.find((q) => q.pack === window.__mine && (q.role === s.only || q.role === s.role)), a = e && e.attack, t = room.time;
          h.hp = h.maxHp;
          // (Stepping off the line once it is fixed.)
          if (dodge && a && a.lock && Math.hypot(e.x - h.x, e.y - h.y) < 4.5 && h.x > s.hero[0] - 1.6) h.x -= 0.24;
          return !!e && !!new Function('room', 'h', 'e', 'a', 't', `return ${when}`)(room, h, e, a, t);
        }, [when, s, name === 'run']);
        if (ok) break;
        await step(1);
      }
      const st = await p.evaluate(() => { const r = window.__room, h = r.heroes[0], e = r.enemies.find((q) => q.pack === window.__mine); return e ? `${r.time.toFixed(1)} s, ${Math.hypot(e.x - h.x, e.y - h.y).toFixed(0)} tiles off` : ''; });
      const img = await p.screenshot({ type: 'jpeg', quality: 88 });
      fs.writeFileSync(path.join(out, `${name}-${frames.length + 1}${laptop ? '-laptop' : ''}.jpg`), img);
      frames.push({ img, label, state: st });
      console.log(name, label, st);
    }
    console.log((await sheets(b, frames, { file: path.join(out, `${name}${laptop ? '-laptop' : ''}-strip`), cols: laptop ? 3 : frames.length, rows: laptop ? 2 : 1, title: name })).join(' '), errs.length ? 'PAGE ERRORS ' + errs.slice(0, 3).join(' | ') : '');
    await p.context().close();
  }
  await b.close();
})();
