// The forge on the beat on a phone (docs/design/forge-on-the-beat.md): an upgrade at Halvard's anvil played
// by a bot in the page that strikes each blow owed on its time, shots through each part, the end card, and
// a contact sheet of them. node scripts/forgebeat-look.cjs [url] [outdir] [kit or armour] [long]
// (`long`: a piece with a long name, WATCHFUL ... OF THE WHETSTONE +2, to see the top bar keep its way out.)
// A fresh page has no lag kept, so the bot taps the lag check ("tap with the bellows") a little late first.
const { chromium } = require('playwright');
const fs = require('fs');
const url = process.argv[2] || 'http://localhost:4173/';
const out = process.argv[3] || 'shots/forgebeat';
const kit = process.argv[4] || '', long = process.argv[5] === 'long';
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`${url}?hero=WARRIOR`);
  await page.waitForFunction(() => typeof window.render_game_to_text === 'function', null, { timeout: 180000 });
  await page.waitForTimeout(600);
  await page.evaluate(([kit, long]) => {
    const g = window.__game, p = g.profile, w = { slot: 'weapon', kit: kit || p.weapon, quality: 'forged', traits: [], mods: [{ id: 'quick', v: 0.08 }], level: 1 };
    if (long) Object.assign(w, { quality: 'touched', mods: [{ id: 'sight', v: 0.1 }, { id: 'damage', v: 0.1 }], level: 1 });
    window.__panel.hide();
    Object.assign(p, { gold: 5000, steel: 200 });
    if (kit === 'armour') delete p.arms[p.weapon], delete g.hero.arms[p.weapon], (p.armor = { slot: 'armor', armor: 'heavy', quality: 'forged', traits: [], mods: [], level: 1 });
    else p.arms[p.weapon] = w, g.hero.arms[p.weapon] = w;
    window.__pastime.anvil();
  }, [kit, long]);
  // The bot: a press a frame before each blow owed, a few blows missed on purpose to show the marks.
  await page.evaluate(() => {
    const a = window.__anvil, tried = new Set(), tune = [1, 2].map((k) => a.s.start + k * a.s.beat + 0.06);
    const press = () => a.hud.el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    const loop = () => {
      const s = a.s;
      if (s.over) return;
      while (s.check && tune.length && s.t >= tune[0] - 0.017) tune.shift(), press();
      s.blows.forEach((b, i) => {
        if (b.mark || tried.has(i) || s.t < b.at - 0.017) return;
        tried.add(i);
        if (i % 7 !== 3) press();
      });
      requestAnimationFrame(loop);
    };
    loop();
  });
  const plan = await page.evaluate(() => { const s = window.__anvil.s; return { start: s.start, check: s.check && s.check.t1, ph: s.phrases.map((p) => [p.t0, p.t1, p.call]), q: s.blows[s.blows.length - 1].at, end: s.end, parts: s.parts }; });
  const at = plan.check ? [['lag-check', plan.start + 1.6], ['count-in', plan.check + 1]] : [['count-in', plan.start + 1]];
  const names = plan.parts;
  plan.ph.forEach(([t0, t1, call], i) => at.push([`${names[i >> 1]}-${call ? 'call' : 'answer'}`, t0 + (t1 - t0) * 0.7]));
  at.splice(at.length - 1, 1, ['quench-answer', plan.q - 0.15], ['quenched', plan.q + 0.5]);
  const shots = [];
  for (const [n, t] of at) {
    await page.waitForFunction((t) => window.__anvil.s.t >= t || window.__anvil.s.over, t, { timeout: 90000 });
    const f = `${out}/phone-${String(shots.length).padStart(2, '0')}-${n}.png`;
    await page.screenshot({ path: f });
    shots.push([n, f]);
  }
  await page.waitForFunction(() => window.__anvil.s.over, null, { timeout: 30000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/phone-99-card.png` });
  shots.push(['card', `${out}/phone-99-card.png`]);
  const marks = await page.evaluate(() => window.__anvil.s.blows.map((b) => b.mark));
  console.log('marks', JSON.stringify(marks), 'lag', await page.evaluate(() => window.__anvil.s.lag));
  // The contact sheet: every shot side by side, five to a row.
  const imgs = shots.map(([n, f]) => `<figure><img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}"><figcaption>${n}</figcaption></figure>`).join('');
  const sheet = await browser.newPage({ viewport: { width: 1300, height: 1200 } });
  await sheet.setContent(`<style>body{margin:0;background:#111;display:flex;flex-wrap:wrap;gap:6px;padding:6px;font:14px sans-serif;color:#ddd}figure{margin:0;width:250px}img{width:250px}</style>${imgs}`);
  await sheet.screenshot({ path: `${out}/sheet.png`, fullPage: true });
  console.log('errors', JSON.stringify(errors));
  await browser.close();
})();
