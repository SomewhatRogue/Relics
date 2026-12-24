// Two players on a piece of the valley, end to end: Kyle (laptop) and Sam (phone) gather, set out, and the leader takes the
// party onto the land (LAND: drove, the default, or valley, the whole of it). Checks both stand on the same ground, see each other and
// the same goblins, can part and fight in different places, and that one's hits land for the other. Then the traffic.
// Usage: node scripts/vale-online.cjs   (builds with VITE_ONLINE unless NOBUILD=1; pictures into shots/vale-*.png; JSON report)
const { execSync, spawn } = require('child_process');
const http = require('http');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), PORT = Number(process.env.EXPED_PORT || process.env.ONLINE_PORT) || 8931;

// (In the whole valley the drove is set down by the gate, so its spots are that much further on; there the two part for real.)
const LAND = process.env.LAND || 'drove', WHOLE = LAND === 'valley', DX = WHOLE ? 219 : 0, DY = WHOLE ? 656 : 0, OUT = path.join(ROOT, 'shots/vale-');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Every page counts what comes in over its sockets and how big each message is, and its frame gaps.
const COUNT = () => {
  window.__net = { bytes: 0, msgs: 0, biggest: 0, sent: 0, sentBiggest: 0 };
  window.__gaps = [];
  let last = 0;
  const f = (t) => { if (last) { window.__gaps.push(t - last); if (t - last > 1000) (window.__froze = window.__froze || []).push([Math.round(last), Math.round(t - last), window.__game?.room?.map?.name]); } last = t; requestAnimationFrame(f); };
  requestAnimationFrame(f);
  const WS = window.WebSocket;
  window.WebSocket = class extends WS {
    constructor(u, p) {
      super(u, p);
      this.addEventListener('message', (e) => { const n = String(e.data).length; window.__net.bytes += n; window.__net.msgs++; window.__net.biggest = Math.max(window.__net.biggest, n); });
    }
    send(d) { const n = String(d).length; if (n > 4000) { try { const o = JSON.parse(String(d)), b = o.d ?? o.m ?? o.body ?? o, sizes = Object.entries(b && typeof b === 'object' ? b : o).map(([k, v]) => [k, JSON.stringify(v)?.length ?? 0]).sort((p, q) => q[1] - p[1]).slice(0, 5); (window.__big ??= []).push([Math.round(performance.now()), n, Object.keys(o).join(','), sizes]); } catch (e) { (window.__big ??= []).push([n, String(d).slice(0, 80)]); } } window.__net.sent += n; window.__net.sentBiggest = Math.max(window.__net.sentBiggest, n); super.send(d); }
  };
};

(async () => {
  const report = { ok: false, steps: [], numbers: {}, errors: [] };
  if (!process.env.NOBUILD) execSync('npx vite build', { cwd: ROOT, env: { ...process.env, VITE_ONLINE: '1' }, stdio: 'ignore' });
  const srv = spawn(path.join(ROOT, 'node_modules/.bin/tsx'), ['scripts/online-server.ts'], { cwd: ROOT, env: { LAG_MS: '120', ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
  for (let i = 0; i < 100; i++) {
    if (await new Promise((r) => http.get(`http://127.0.0.1:${PORT}/`, (res) => (res.resume(), r(true))).on('error', () => r(false)))) break;
    await wait(200);
  }
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async (name, cls, opts) => {
    const ctx = await browser.newContext(opts);
    await ctx.addInitScript(COUNT);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => report.errors.push(`${name}: ${e}` + (process.env.DEBUG ? e.stack : '')));
    await page.goto(`http://127.0.0.1:${PORT}/?pick=lead&look=3d&crisp&low`);
    await page.waitForFunction(() => window.__game);
    await page.evaluate(([cls, name]) => { window.__game.create(cls, name); if (window.__game.mode === 'wood') window.__game.skipWood(); document.getElementById('title').hidden = true; window.__title.open = false; }, [cls, name]);
    return { name, ctx, page };
  };
  const step = (s, ok, got) => (report.steps.push({ s, ok: !!ok, ...(got !== undefined ? { got } : {}) }), ok);
  const until = (p, fn, arg, ms = 10000) => p.page.waitForFunction(fn, arg, { timeout: ms, polling: 100 }).then(() => true, () => false);
  const stats = (g) => { const s = [...g].sort((a, b) => a - b), m = s.reduce((a, b) => a + b, 0) / Math.max(1, s.length); return { fps: +(1000 / m).toFixed(1), mean: +m.toFixed(1), p95: +(s[Math.floor(s.length * 0.95)] ?? 0).toFixed(1) }; };
  try {
    const kyle = await open('KYLE', 'WARRIOR', { viewport: { width: 1200, height: 750 } });
    const sam = await open('SAM', 'RANGER', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    step('they see each other in town', await until(sam, () => window.__town().here.some((h) => h.name === 'KYLE')));
    // A party for the board's first posting, then the leader takes it over onto the land (game.ts crossLand, as walking off a land's end does).
    await kyle.page.evaluate(() => window.__openSpot('board'));
    const at = 0;
    await kyle.page.click(`#panel [data-open="${at}"]`);
    await kyle.page.click(`#panel [data-gather="${at}"]`);
    await sam.page.evaluate(() => window.__openSpot('board'));
    await until(sam, () => !!document.querySelector('#panel [data-joinparty]'));
    await sam.page.click('#panel [data-joinparty]');
    await sam.page.evaluate(() => window.__panel.hide());
    step('Sam is in the party', await until(kyle, () => /SAM/.test(document.querySelector('#partycard ul')?.textContent)));
    await kyle.page.evaluate(() => document.querySelector('#partycard.shut .pc-line')?.click());
    await kyle.page.click('#partycard [data-setout]');
    await until(sam, () => window.__game.mode === 'run' && window.__game.room.heroes.some((h) => h.id === '@lead'), null, 40000);
    const cdp = process.env.PROFILE ? await kyle.ctx.newCDPSession(kyle.page) : null;
    if (cdp) await cdp.send('Profiler.enable'), await cdp.send('Profiler.setSamplingInterval', { interval: 5000 }), await cdp.send('Profiler.start');
    await kyle.page.evaluate((l) => { const g = window.__game; Object.assign(g.run.job, { roam: true, land: 'drove' }); g.crossLand(l); }, LAND);
    const on = (n) => window.__game.room?.map?.name === n && window.__game.room.heroes.length === 2;
    const name = WHOLE ? 'THE VALLEY' : 'THE DROVE';
    step('both are on the land', (await until(kyle, on, name, 40000)) && (await until(sam, on, name, 40000)));
    if (cdp) {
      await wait(4000);
      const { profile } = await cdp.send('Profiler.stop'), by = new Map(profile.nodes.map((n) => [n.id, n])), self = new Map();
      const up = new Map(); for (const n of profile.nodes) for (const c of n.children || []) up.set(c, n.id);
      profile.samples.forEach((id, i) => { const seen = new Set(); for (let x = id; x; x = up.get(x)) { const n = by.get(x), k = n.callFrame.functionName + ' ' + n.callFrame.url.split('/').pop() + ':' + n.callFrame.columnNumber; if (!seen.has(k)) seen.add(k), self.set(k, (self.get(k) || 0) + profile.timeDeltas[i] / 1000); } });
      console.log([...self].sort((a, z) => z[1] - a[1]).slice(0, 40).map(([k, v]) => v.toFixed(0) + ' ms ' + k).join('\n'));
    }
    const same = await Promise.all([kyle, sam].map((p) => p.page.evaluate(() => { const m = window.__game.room.map; return [m.w, m.h, m.rounds.length, m.vale?.things.length, m.rounds.reduce((a, r) => a + r.x * 3 + r.y, 0).toFixed(2)].join(','); })));
    step(`the same ground on both screens (${same[0]})`, same[0] === same[1], same);
    await wait(6000);
    const put = (who, x, y, raw) => kyle.page.evaluate(([who, x, y]) => { const g = window.__game, h = who === 'kyle' ? g.hero : g.room.heroes.find((q) => q.id !== 'me'); Object.assign(h, { x, y, hp: 900, maxHp: 900 }); }, [who, x + (raw ? 0 : DX), y + (raw ? 0 : DY)]);
    // Side by side on the road.
    await put('kyle', 35.6, 74), await put('sam', 37.4, 71);
    await wait(3500);
    await kyle.page.screenshot({ path: OUT + 'together-laptop.png' }), await sam.page.screenshot({ path: OUT + 'together-phone.png' });
    const see = await sam.page.evaluate(() => { const k = window.__game.room.heroes.find((h) => h.id === '@lead'); return [k.x.toFixed(1), k.y.toFixed(1)]; });
    step(`Sam sees Kyle where he stands (${see})`, Math.abs(see[0] - 35.6 - DX) < 1.2 && Math.abs(see[1] - 74 - DY) < 1.2);
    // Sam walks: does Kyle see it?
    const was = await kyle.page.evaluate(() => window.__game.room.heroes.find((h) => h.id !== 'me').y);
    await sam.page.keyboard.down('w'), await wait(1500), await sam.page.keyboard.up('w'), await wait(700);
    const now = await kyle.page.evaluate(() => window.__game.room.heroes.find((h) => h.id !== 'me').y);
    step(`Kyle sees Sam walk (${(was - now).toFixed(1)} tiles)`, was - now > 1);
    // How far off Sam is told of goblins, against how far the low view shows.
    await put('sam', 37, 66), await wait(1500);
    const far = await Promise.all([kyle, sam].map((p) => p.page.evaluate(([DX, DY]) => { const g = window.__game, me = { x: 37 + DX, y: 66 + DY }; return g.room.enemies.filter((e) => e.act !== 'dead').map((e) => Math.round(Math.hypot(e.x - me.x, e.y - me.y))).sort((a, b) => a - b); }, [DX, DY])));
    step(`every goblin within 46 tiles of Sam is on his screen (${far[1]})`, far[0].filter((d) => d < 46).join() === far[1].filter((d) => d < 46).join(), far);
    // Apart: Kyle at the stones, Sam at the far rocks, each in their own fight.
    await put('kyle', 24.6, 35), WHOLE ? await put('sam', 384, 112, true) : await put('sam', 50, 25);
    await Promise.all([kyle, sam].map((p) => p.page.evaluate(() => { Object.assign(window.__net, { bytes: 0, msgs: 0, biggest: 0, sent: 0, sentBiggest: 0 }); window.__gaps.length = 0; window.__t0 = performance.now(); })));
    await wait(5000);
    await kyle.page.screenshot({ path: OUT + 'apart-laptop.png' }), await sam.page.screenshot({ path: OUT + 'apart-phone.png' });
    const hp = (p) => p.page.evaluate(() => window.__game.room.enemies.reduce((a, e) => a + Math.max(0, e.hp), 0));
    // (Sam at bow range of one, which holds still for it.)
    await kyle.page.evaluate(() => { const g = window.__game, e = g.room.enemies.filter((q) => q.act !== 'dead').sort((a, b) => Math.hypot(a.x - g.room.heroes.find((q) => q.id !== 'me').x, a.y - g.room.heroes.find((q) => q.id !== 'me').y) - Math.hypot(b.x - g.room.heroes.find((q) => q.id !== 'me').x, b.y - g.room.heroes.find((q) => q.id !== 'me').y))[0], s = g.room.heroes.find((q) => q.id !== 'me'); Object.assign(e, { act: 'stunned', actT: 0, actDur: 99, attack: null }); Object.assign(s, { x: e.x, y: e.y + 3.5, fx: 0, fy: -1 }); });
    await wait(1200);
    const h0 = await hp(kyle);
    const shot = [];
    for (let i = 0; i < 8; i++) { await sam.page.keyboard.down('j'), await wait(900); shot.push(await kyle.page.evaluate(() => { const g = window.__game, s = g.room.heroes.find((q) => q.id !== 'me'), e = g.room.enemies.filter((q) => q.act !== 'dead').sort((a, b) => b.x - a.x)[0]; return [s.act, s.weapon, s.x.toFixed(1), s.y.toFixed(1), s.fx.toFixed(1), s.fy.toFixed(1), 'foe', e.x.toFixed(1), e.y.toFixed(1), e.act, e.hp, g.room.arrows?.length].join(' '); })); await sam.page.keyboard.up('j'), await wait(500); }
    if (process.env.DEBUG) console.log(shot.join('\n'));
    await wait(800);
    const apart = await Promise.all([kyle, sam].map((p) => p.page.evaluate(() => { const g = window.__game, a = g.hero, b = g.room.heroes.find((q) => q !== a && q.id !== a.id); return { d: Math.hypot(a.x - b.x, a.y - b.y), foes: g.room.enemies.filter((e) => e.act !== 'dead').length, alive: a.hp > 0, secs: (performance.now() - window.__t0) / 1000, net: window.__net }; })));
    step(`far apart (${apart[0].d.toFixed(0)} tiles), both still in it`, apart[0].d > 15 && apart.every((a) => a.alive), apart.map((a) => a.foes));
    step(`Sam's hits land on Kyle's screen (${h0} to ${await hp(kyle)})`, (await hp(kyle)) < h0);
    report.numbers = { samInKBs: +(apart[1].net.bytes / 1024 / apart[1].secs).toFixed(1), kyleOutKBs: +(apart[0].net.sent / 1024 / apart[0].secs).toFixed(1), biggestKB: +(apart[0].net.sentBiggest / 1024).toFixed(1) };
    report.ok = report.steps.every((s) => s.ok) && !report.errors.length;
  } catch (e) {
    report.errors.push(String(e).slice(0, 400));
  }
  if (process.env.DEBUG) for (const c of browser.contexts()) for (const p of c.pages()) console.log(JSON.stringify(await p.evaluate(() => [window.__game?.room?.map?.name, window.__game?.room?.heroes?.map((h) => h.id), (window.__big ?? []).slice(-7), window.__froze]).catch(() => null)));
  console.log(JSON.stringify(report, null, 1));
  await browser.close();
  srv.kill();
  process.exit(report.ok ? 0 : 1);
})();
