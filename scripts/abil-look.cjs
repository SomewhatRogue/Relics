// The long draw and a Rogue unseen, as a player sees them in the low view (docs/design/far-and-near.md): the phone held upright, then the laptop.
// Usage: node scripts/abil-look.cjs <draw|hide> [--port=4243] [--out=shots/abil] [--only=phone|laptop] [--at=x,y] [--deg=0] [--ks=0,0.5,1.05] [--foes=8,20,34,46] [--time=day|night]
// draw: ATTACK is really held; the draw is stopped at each share of the long shot (`ks`; over 1, ready) and `deg` turns the arrow off north.
// hide: a Rogue at `at`, the count at each share, then gone, then walked out, then the frames of the moment it takes and it breaks.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const what = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? 'draw', out = path.resolve(opt.out ?? 'shots/abil'), nums = (s) => s.split(',').map(Number);
const SIZES = { phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, laptop: { viewport: { width: 1200, height: 750 } } };
const press = (p, size, on) => size === 'phone' ? p.evaluate((on) => {
  const el = document.querySelector('#touch .attack'), r = el.getBoundingClientRect(), t = new Touch({ identifier: 77, target: el, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 });
  el.dispatchEvent(new TouchEvent(on ? 'touchstart' : 'touchend', { bubbles: true, cancelable: true, changedTouches: [t], touches: on ? [t] : [] }));
}, on) : on ? p.mouse.down() : p.mouse.up();
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [size, o] of Object.entries(SIZES)) {
    if (opt.only && opt.only !== size) continue;
    const p = await (await b.newContext(o)).newPage(), errs = [], shot = (n) => p.screenshot({ path: path.join(out, `${n}-${size}.png`) });
    // (The 3D picture kept after it is shown, so its frames can be read back: grab, below.)
    await p.addInitScript(() => { const was = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return was.call(this, k, k === 'webgl2' ? { ...o, preserveDrawingBuffer: true } : o); };
      // (And a clock that can be slowed, so a moment under half a second long is drawn in more than one frame here.)
      const real = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window), c = { rate: 1, at: real(), was: real() };
      performance.now = () => c.was + (real() - c.at) * c.rate;
      window.requestAnimationFrame = (f) => raf(() => f(performance.now()));
      window.__rate = (r) => { const n = performance.now(); (c.was = n), (c.at = real()), (c.rate = r); };
    });
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
    await p.goto(`http://127.0.0.1:${opt.port ?? 4243}/?hero=${what === 'draw' ? 'RANGER' : 'ROGUE'}&pick=lead&look=3d&crisp&low&land=valley`, { timeout: 120000 });
    await p.waitForFunction(() => window.__room, null, { timeout: 120000 });
    if (opt.time) await p.evaluate((time) => window.__game.startJob({ ...window.__game.run.job, time, seed: window.__game.run.job.seed + 1 }), opt.time);
    await p.waitForTimeout(6000);
    const [X, Y] = nums(opt.at ?? (what === 'draw' ? '258,735' : '238,719')), deg = Number(opt.deg ?? 0), foes = nums(opt.foes ?? (what === 'draw' ? '8,20,34,46' : '12'));
    await p.evaluate(([X, Y, deg, foes]) => {
      const r = window.__room, h = r.heroes[0], a = (deg * Math.PI) / 180, fx = Math.sin(a), fy = -Math.cos(a);
      Object.assign(h, { x: X, y: Y, fx, fy, hp: h.maxHp, safeT: 9e9 });
      const es = r.enemies.filter((q) => q.act !== 'dead');
      es.forEach((e, i) => { const d = foes[i], s = (i % 2 ? 1 : -1) * (0.6 + i * 0.5), x = d ? X + fx * d - fy * s : 20, y = d ? Y + fy * d + fx * s : 20; Object.assign(e, { x, y, home: { x, y }, alert: false, feeding: true, task: undefined, dozing: false }); });
      window.__pins = { k: null, h: {} };
      setInterval(() => {
        const q = window.__pins;
        if (q.k !== null && h.act === 'charge' && typeof h.sight === 'number' && h.actT > h.sight + 1.65 * q.k) h.actT = h.sight + 1.65 * q.k;
        if (q.turn) Object.assign(h, { fx, fy });
        for (const [i, d] of foes.entries()) if (es[i]) es[i].feeding = true, es[i].alert = false;
        if (typeof q.h.cover === 'number') h.coverAt = r.time - 2 * q.h.cover, h.unseen = false;
        if (q.h.gone) h.unseen = true;
      }, 4);
    }, [X, Y, deg, foes]);
    if (size === 'laptop') await p.mouse.move(600, 260);
    await p.waitForTimeout(5000);
    if (what === 'draw') {
      await shot('draw-before');
      await p.evaluate((d) => { window.__pins.turn = !!d; }, deg);
      const ks = nums(opt.ks ?? '0,0.5,1.05,1.6');
      await p.evaluate((k) => { window.__pins.k = k; }, ks[0]);
      await press(p, size, true);
      await p.waitForFunction(() => typeof window.__room.heroes[0].sight === 'number', null, { timeout: 60000 });
      for (const k of ks) {
        await p.evaluate((k) => { window.__pins.k = k; }, k);
        await p.waitForTimeout(6000);
        await shot(`draw-${k}`);
        console.log(size, k, JSON.stringify(await p.evaluate(() => { const h = window.__room.heroes[0], s = window.__views.stats; return { act: h.act, k: +((h.actT - h.sight) / 1.65).toFixed(2), f: [+h.fx.toFixed(2), +h.fy.toFixed(2)], draws: s.calls, tris: s.tris }; })));
      }
      await p.evaluate(() => { window.__pins.k = null; window.__got = []; });
      await grab(p, 8, () => press(p, size, false), out, `loose-${size}`);
    } else {
      if (opt.ks !== 'none') for (const k of nums(opt.ks ?? '0.3,0.7')) { await p.evaluate((k) => { window.__pins.h = { cover: k }; }, k); await p.waitForTimeout(3500); await shot(`hide-${k}`); }
      await p.evaluate(() => { window.__pins.h = { gone: true }; });
      await p.waitForTimeout(4000), await shot('hide-gone');
      await p.evaluate(([x, y]) => { Object.assign(window.__room.heroes[0], { x, y, fx: 1, fy: 0 }); }, nums(opt.out2 ?? '256,722'));
      await p.waitForTimeout(6000), await shot('hide-out');
      await p.evaluate(([X, Y]) => { window.__pins.h = {}; Object.assign(window.__room.heroes[0], { x: X, y: Y, unseen: false, coverAt: null }); }, [X, Y]);
      await p.waitForTimeout(3000);
      await grab(p, 7, () => p.evaluate(() => { Object.assign(window.__room.heroes[0], { unseen: true, coverAt: null }); }), out, `take-${size}`);
      await p.waitForTimeout(1500);
      await grab(p, 7, () => p.evaluate(() => { Object.assign(window.__room.heroes[0], { unseen: false, coverAt: null }); }), out, `break-${size}`);
    }
    if (errs.length) console.log('PAGE ERRORS', size, errs.slice(0, 5));
  }
  await b.close();
})();
/** The next `n` frames of the 3D picture after `go`, each as it was drawn. */
async function grab(p, n, go, out, name) {
  await p.evaluate((n) => {
    window.__got = [], window.__said = [], window.__rate(0.12);
    const c = [...document.querySelectorAll('canvas')].filter((q) => q.getBoundingClientRect().width > 50 && getComputedStyle(q).display !== 'none' && q.getContext('webgl2')).pop(), step = () => { window.__got.push(c.toDataURL('image/png')); { const h = window.__room.heroes[0]; window.__said.push([+window.__room.time.toFixed(2), h.act, h.unseen ?? null, h.coverAt ?? null, h.sight ?? null, window.__room.bolts.length]); } if (window.__got.length < n) requestAnimationFrame(step); };
    window.__go = () => requestAnimationFrame(step);
  }, n);
  await go(), await p.evaluate(() => window.__go());
  await p.waitForFunction((n) => window.__got.length >= n, n, { timeout: 60000 });
  console.log(name, JSON.stringify(await p.evaluate(() => (window.__rate(1), window.__said))));
  (await p.evaluate(() => window.__got)).forEach((d, i) => fs.writeFileSync(path.join(out, `${name}-${i}.png`), Buffer.from(d.split(',')[1], 'base64')));
}
