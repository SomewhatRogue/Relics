// Aiming in the low view, on the real page with real fingers, keys and mouse (docs/design/aiming.md): a tap, a flick, a drag off ATTACK on the phone; the mouse, Tab and the wheel button on a laptop; and the old way with ?low=0.
// Usage: node scripts/aim-play.cjs [--port=4202]   Needs a preview of this folder on the port. Prints what each did, with a picture of each screen in shots/aim; exits 1 if any is wrong.
const { chromium } = require('playwright'), fs = require('fs');
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const X = 258, Y = 735;
let bad = 0;
const say = (what, ok, more = '') => { if (!ok) bad = 1; console.log(ok ? 'ok  ' : 'BAD ', what, more); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async (o, q, at = [[-2.5, -20], [1, -18], [3, -12]]) => {
    const p = await (await b.newContext(o)).newPage();
    p.on('pageerror', (e) => ((bad = 1), console.log('PAGE ERROR', String(e).slice(0, 300))));
    await p.goto(`http://127.0.0.1:${opt.port ?? 4202}/?look=3d&crisp&land=valley&${q}`, { timeout: 120000 });
    await p.waitForFunction(() => window.__room && window.__aiming, null, { timeout: 120000 });
    await p.waitForTimeout(6000);
    // Three goblins standing 20, 18 and 12 tiles up the road, the rest sent off.
    await p.evaluate(([X, Y, at]) => {
      const r = window.__room, live = r.enemies.filter((q) => q.act !== 'dead').slice(0, 3);
      window.__three = live;
      for (const q of r.enemies) if (!live.includes(q)) Object.assign(q, { x: 20, y: 20, home: { x: 20, y: 20 } });
      setInterval(() => { const h = r.heroes[0]; Object.assign(h, { x: X, y: Y, hp: h.maxHp }); live.forEach((e, i) => Object.assign(e, { x: X + at[i][0], y: Y + at[i][1], home: { x: X, y: Y }, act: 'idle', attack: null, cooldown: 9, alert: false, hp: e.maxHp })); }, 4);
    }, [X, Y, at]);
    await p.waitForTimeout(3500);
    return p;
  };
  const on = (p, i) => p.evaluate((i) => { const e = window.__three[i]; const b = window.__aiming.bars.find((b) => b.id === e.id); return b ? [b.x, (b.top + b.foot) / 2] : window.__views.tileScreen(e.x, e.y, 0.6); }, i);
  const state = (p) => p.evaluate(() => { const l = window.__aiming.locked(), ids = window.__three.map((e) => e.id); return { lock: ids.indexOf(l.lock), mark: ids.indexOf(l.mark), hard: l.hard, reads: l.reads, facing: [window.__room.heroes[0].fx, window.__room.heroes[0].fy].map((v) => +v.toFixed(2)) }; });
  // (Sent on time without waiting for the page to answer: it draws a frame a second here, and a tap would come out as a press.)
  const hand = async (p, touch, steps) => { const all = []; for (const [t, pts] of steps) all.push(touch(t, pts)), await new Promise((r) => setTimeout(r, 25)); await Promise.all(all), await p.waitForTimeout(700); };
  const finger = async (p) => { const c = await p.context().newCDPSession(p); return (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id = 1]) => ({ x, y, id })) }); };
  {
    const p = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, 'hero=RANGER&low'), touch = await finger(p);
    const tap = (x, y) => hand(p, touch, [['touchStart', [[x, y]]], ['touchEnd', []]]);
    let s = await state(p);
    say('phone: one is marked with nothing touched', s.mark >= 0 && !s.hard, JSON.stringify(s));
    fs.mkdirSync('shots/aim', { recursive: true }), await p.screenshot({ path: 'shots/aim/play-phone.png' });
    let hits = 0;
    for (let n = 0; n < 20; n++) { const i = n % 2, [x, y] = await on(p, i); await tap(x + Math.cos(n * 2.4) * 9, y + Math.sin(n * 2.4) * 9 + 4); s = await state(p); if (s.lock === i) hits++; if (s.lock >= 0) { const [u, v] = await on(p, s.lock); await tap(u, v); } }
    say('phone: taps 9 pixels wide of a goblin at 18 and 20 tiles lock on', hits >= 18, hits + ' of 20');
    if ((await state(p)).lock >= 0) { const [u, v] = await on(p, (await state(p)).lock); await tap(u, v); }
    await tap(...(await on(p, 0)));
    const flick = (dx) => hand(p, touch, [['touchStart', [[300, 420]]], ...[1, 2, 3, 4].map((k) => ['touchMove', [[300 + (dx * k) / 4, 421]]]), ['touchEnd', []]]);
    await flick(60), (s = await state(p)), say('phone: a flick right goes to the next', s.lock === 1, JSON.stringify(s));
    await flick(60), (s = await state(p)), say('phone: and the next', s.lock === 2, JSON.stringify(s));
    await flick(-60), (s = await state(p)), say('phone: a flick left comes back', s.lock === 1, JSON.stringify(s));
    const atk = await p.evaluate(() => { const r = document.querySelector('.tb.attack').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await touch('touchStart', [atk]); for (let k = 1; k <= 5; k++) await touch('touchMove', [[atk[0] - k * 14, atk[1]]]);
    await p.waitForTimeout(900), (s = await state(p)), say('phone: a drag off ATTACK to the left aims west, over the lock', s.facing[0] < -0.95 && !s.hard, JSON.stringify(s));
    await touch('touchEnd', []);
    // (The bow has to finish its shot first, in the page's own slow time.)
    for (let n = 0; n < 20 && (await state(p)).facing[1] > -0.9; n++) await p.waitForTimeout(500);
    (s = await state(p)), say('phone: let go, the lock is back', s.lock === 1 && s.hard && s.facing[1] < -0.9, JSON.stringify(s));
    await p.context().close();
  }
  {
    const p = await open({ viewport: { width: 1200, height: 750 } }, 'hero=RANGER&low');
    let [x, y] = await on(p, 1);
    await p.mouse.move(x, y), await p.waitForTimeout(300);
    let s = await state(p);
    say('laptop: the one under the mouse is marked, and faced', s.mark === 1 && !s.hard, JSON.stringify(s));
    await p.screenshot({ path: 'shots/aim/play-laptop.png' });
    await p.mouse.move(150, 500), await p.waitForTimeout(500), (s = await state(p));
    say('laptop: the mouse off to the side aims there, at nobody', s.facing[0] < -0.8 && s.mark === -1, JSON.stringify(s));
    [x, y] = await on(p, 0), await p.mouse.move(x, y), await p.waitForTimeout(200), await p.keyboard.press('Tab'), await p.waitForTimeout(200), (s = await state(p));
    say('laptop: Tab locks on to it', s.lock === 0 && s.hard, JSON.stringify(s));
    await p.keyboard.press('Tab'), await p.waitForTimeout(200), (s = await state(p)), say('laptop: Tab again, the next over', s.lock === 1, JSON.stringify(s));
    await p.keyboard.press('Shift+Tab'), await p.waitForTimeout(200), (s = await state(p)), say('laptop: Shift and Tab, back', s.lock === 0, JSON.stringify(s));
    [x, y] = await on(p, 2), await p.mouse.move(x, y, { steps: 8 }), await p.waitForTimeout(300), (s = await state(p)), say('laptop: the mouse moved on to another takes the lock', s.lock === 2, JSON.stringify(s));
    await p.mouse.down({ button: 'middle' }), await p.mouse.up({ button: 'middle' }), await p.waitForTimeout(200), (s = await state(p)), say('laptop: the wheel button lets go', s.lock === -1, JSON.stringify(s));
    await p.mouse.down({ button: 'middle' }), await p.mouse.up({ button: 'middle' }), await p.waitForTimeout(200), (s = await state(p)), say('laptop: and locks on', s.lock === 2, JSON.stringify(s));
    await p.context().close();
  }
  for (const hero of ['RANGER', 'MAGE']) {
    const p = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, `hero=${hero}&low=0`, [[-2, -4], [1, -5], [3, -3]]), touch = await finger(p);
    let s = await state(p);
    say(`?low=0 ${hero}: nobody is marked for you`, s.mark === -1, JSON.stringify(s));
    const [x, y] = await p.evaluate(() => { const e = window.__three[0]; return window.__views.tileScreen(e.x, e.y, 0); });
    await hand(p, touch, [['touchStart', [[x, y]]], ['touchEnd', []]]), (s = await state(p));
    say(`?low=0 ${hero}: a tap chooses a foe for a Mage alone`, (s.lock === 0) === (hero === 'MAGE'), JSON.stringify(s));
    await p.context().close();
  }
  await b.close();
  process.exit(bad);
})();
