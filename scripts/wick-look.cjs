// Wickhold remade, as a player sees it at any spots: the phone held upright first, then the laptop. Against a preview (or vite dev) of this folder.
// Usage: node scripts/wick-look.cjs '[["arrive",38.5,88.8],["board",31.6,68]]' [--port=4211] [--out=shots/wick] [--only=phone|laptop] [--day=0.5] [--world=new|mid|full] [--q=more&query]
// [["name",x,y,"s"]] walks a step south first, so the lens lifts. Prints what each picture cost, page errors, and kinds of thing nobody makes.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; }));
const spots = JSON.parse(process.argv.slice(2).find((a) => !a.startsWith('--')) ?? '[["arrive",0,0]]'), out = path.resolve(opt.out ?? 'shots/wick');
const SIZES = { phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, laptop: { viewport: { width: 1200, height: 750 } } };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let bad = 0;
  for (const [size, o] of Object.entries(SIZES)) {
    if (opt.only && opt.only !== size) continue;
    const p = await (await b.newContext(o)).newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(String(e.stack ?? e).slice(0, 400)));
    await p.goto(`http://127.0.0.1:${opt.port ?? 4211}/?pick=lead&look=3d&crisp&low${opt.q ? '&' + opt.q : ''}`, { timeout: 180000 });
    await p.waitForFunction(() => window.__game, null, { timeout: 180000 });
    await p.evaluate(([day, world, cls]) => {
      const g = window.__game;
      window.__setDay(day);
      g.create(cls, 'KYLE');
      if (g.mode === 'wood') g.skipWood();
      document.getElementById('title').hidden = true, (window.__title.open = false), (g.greeting = null);
      if (g.profile.errands) g.profile.errands.told = true;
      if (world !== 'new') { const w = g.world; w.rescued = world === 'full' ? 16 : 6; w.flags = { ...w.flags, 'north-fields': world === 'full' ? 'farm' : 'refugees' }; w.works = world === 'full' ? Object.fromEntries(['wash', 'dig', 'lanes', 'lanterns', 'shutters', 'stakes', 'timber', 'stone', 'watch', 'oldquarter', 'sewers', 'garden', 'benches'].map((k) => [k, 99999])) : { wash: 99999, watch: 400 }; if (world === 'full') w.dens = 99; g.enterTown(); }
    }, [+(opt.day ?? 0.46), opt.world ?? 'new', opt.hero ?? 'WARRIOR']);
    await p.waitForTimeout(3500);
    for (const [n, x, y, how] of spots) {
      await p.evaluate(([x, y]) => { const g = window.__game, at = x ? { x, y } : { x: g.room.map.hero.x, y: g.room.map.hero.y }; Object.assign(g.hero, at, { fx: 0, fy: -1 }); }, [x, y]);
      if (how === 's') await p.keyboard.down('s'), await p.waitForTimeout(900);
      await p.waitForTimeout(+(opt.wait ?? 2500));
      if (opt.hud === '0') await p.addStyleTag({ content: 'body > *:not(canvas) { visibility: hidden !important } canvas { visibility: visible !important }' });
      await p.screenshot({ path: path.join(out, `${n}-${size}.png`) });
      if (how === 's') await p.keyboard.up('s');
      console.log(n, size, JSON.stringify(await p.evaluate(() => { const s = window.__views.stats, h = window.__game.hero; return { at: [+h.x.toFixed(1), +h.y.toFixed(1)], draws: s.calls, triangles: s.tris, map: window.__game.room.map.name }; })));
    }
    // What the draws are, at the last spot: the scene's own groups, by how many meshes the lens could see.
    if (opt.count) console.log('meshes', size, JSON.stringify(await p.evaluate(() => { const v = window.__views.v3, cam = v.view.cam, out = {}, sees = (o) => { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const s = o.geometry.boundingSphere, c = s.center.clone().applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse); return c.z < s.radius && -c.z - s.radius < 260; }; v.scene.children.forEach((g, i) => { let n = 0, near = 0; g.traverseVisible((o) => { if (o.isMesh) n++, sees(o) && near++; }); if (n) out[i + ':' + (g.name || g.children[0]?.type || g.type) + ':' + g.children.length] = [n, near]; }); return out; })));
    if (errs.length) (bad = 1), console.log('PAGE ERRORS', size, errs.slice(0, 4).join('\n'));
  }
  await b.close();
  process.exit(bad);
})();
