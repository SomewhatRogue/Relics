// Panel audit: opens every panel state the game can show (phone 390x844) and lists the buttons that leave it,
// by label and by what they do (CLOSE = shuts everything, UP = goes to another screen, STAY = nothing changes).
// A state breaks the rule when it does not have exactly one leave control. Usage:
//   node scripts/panel-audit.cjs [url] [outPrefix]   (default http://localhost:4177/?hero=WARRIOR, shots to $SHOTS or panels/)
const { chromium } = require('playwright');
const fs = require('fs');
const base = process.argv[2] || 'http://localhost:4177/';
const prefix = process.argv[3] || 'before';
const dir = process.env.SHOTS || '/tmp/claude-0/-home-claude/dc6b6704-ec99-524c-841c-2ec87f5ded13/scratchpad/panels';
fs.mkdirSync(dir, { recursive: true });
const LEAVE = /^(CLOSE|BACK|LEAVE|DONE|NEVER MIND|NOT NOW|OK|CANCEL|GO BACK|NO|LET GO|EXIT|SKIP|NO THANKS|LATER)$/i;
// Buttons never pressed while exploring (they leave town, spend the run, or start a job).
const SKIP_PRESS = /^(SET OUT|GO IN|GO DEEPER|LEAVE JOB|TAKE THE JOB|ACCEPT|DELETE|ERASE|RESET|SIGN)/i;
const SPOTS = ['keeping', 'board', 'council', 'church', 'smith', 'wright', 'market', 'infirmary', 'granary', 'home', 'chat', 'merren', 'yard', 'gate', 'hew', 'orla', 'works', 'roll', 'well', 'bard', 'dice', 'tavern', 'sewer', 'locked', 'bank', 'merchant', 'advocate', 'tailor', 'practice', 'watch', 'fish', 'range', 'arm', 'knives', 'best', 'map'];
const roots = [];
for (const s of SPOTS) roots.push({ name: s, js: `window.__openSpot(${JSON.stringify(s)}, 0)` });
for (let i = 0; i < 5; i++) roots.push({ name: `trainer${i}`, js: `window.__openSpot('trainer', ${i})` }, { name: `vendor${i}`, js: `window.__openSpot('vendor', ${i})` });
roots.push({ name: 'trainer-news', js: `(()=>{const p=window.__game.profile;p.level=6;p.picks=2;return window.__openSpot('trainer',${process.env.CLS_I || 0})})()` });
roots.push({ name: 'merren-mage', js: `(()=>{const p=window.__game.profile;p.cls='MAGE';p.level=8;p.gold=99999;return window.__openSpot('merren',0)})()` });
roots.push({ name: 'church-hungry', js: `(()=>{window.__game.profile.gold=99999;return window.__openSpot('church',0)})()` });
roots.push({ name: 'pack', js: `window.__pack && (window.__pack.open ? 0 : window.__pack.toggle?.())` });
roots.push({ name: 'tree', js: `window.__openTree && window.__openTree()` });
roots.push({ name: 'death-card', js: `window.__recap && window.__recap('dead')` });

const snap = () => {
  const el = document.getElementById('panel');
  const open = !!el && !el.hidden;
  return { open, title: open ? (el.querySelector('h2')?.textContent || '') : '', buttons: open ? [...el.querySelectorAll('.buttons button, .choices button')].map((b) => ({ label: b.textContent.trim().replace(/\s+/g, ' ').slice(0, 40), disabled: b.disabled, i: b.dataset.i })) : [] };
};
const press = (i) => { const b = document.querySelector(`#panel button[data-i="${i}"]`); if (b) b.click(); };

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  let page;
  const fresh = async () => {
    if (page) await page.close();
    page = await ctx.newPage();
    page.on('pageerror', (e) => process.stderr.write('pageerror ' + e + '\n'));
    await page.goto(base + (base.includes('?') ? '' : '?hero=WARRIOR'));
    await page.waitForFunction(() => typeof window.__openSpot === 'function');
    await page.evaluate(() => { const p = window.__game.profile; p.gold = 99999; p.level = Math.max(p.level || 1, 4); });
  };
  await fresh();
  const rows = []; let shot = 0;
  const open = async (path) => {
    await page.evaluate(() => window.__panel && window.__panel.hide());
    await page.evaluate(path.root.js);
    await page.waitForTimeout(60);
    for (const idx of path.steps) { await page.evaluate(press, idx); await page.waitForTimeout(60); }
  };
  for (const root of roots) {
    const queue = [{ root, steps: [], desc: root.name }];
    let n = 0;
    while (queue.length && n++ < 30) {
      const path = queue.shift();
      try { await open(path); } catch (e) { rows.push({ state: path.desc, err: String(e).slice(0, 80) }); continue; }
      const s = await page.evaluate(snap);
      if (!s.open) { if (!path.steps.length) rows.push({ state: path.desc, none: true }); continue; }
      // What does each leave-ish button do?
      const leaves = [];
      for (const b of s.buttons.filter((b) => LEAVE.test(b.label) || /\b(LEAVE|CLOSE|BACK|NEVER MIND|NOT NOW)\b/.test(b.label) && !/JOB/.test(b.label))) {
        await open(path);
        await page.evaluate(press, b.i); await page.waitForTimeout(80);
        const t = await page.evaluate(snap);
        leaves.push({ label: b.label, does: !t.open ? 'CLOSE' : (t.title !== s.title || t.buttons.map((x) => x.label).join() !== s.buttons.map((x) => x.label).join()) ? 'UP' : 'STAY' });
      }
      const bad = leaves.length !== 1 && !(s.buttons.length === 0);
      const row = { state: path.desc + (s.title ? ` [${s.title}]` : ''), buttons: s.buttons.map((b) => b.label).join(' | '), leaves: leaves.map((l) => `${l.label}=${l.does}`).join(', '), count: leaves.length, bad, sub: path.steps.length > 0 };
      rows.push(row);
      if (bad || leaves.length > 1) { await open(path); await page.screenshot({ path: `${dir}/${prefix}-${String(++shot).padStart(2, '0')}-${path.desc.replace(/[^a-z0-9]+/gi, '_').slice(0, 40)}.png` }); }
      if (path.steps.length < 2) {
        for (const b of s.buttons) {
          if (b.disabled || LEAVE.test(b.label) || SKIP_PRESS.test(b.label)) continue;
          queue.push({ root, steps: [...path.steps, b.i], desc: path.desc + ' > ' + b.label });
        }
      }
      const mode = await page.evaluate(() => window.__game.mode);
      if (mode !== 'town') await fresh();
    }
  }
  console.log('state | leave controls | count');
  for (const r of rows) console.log(r.err ? `ERR ${r.state} ${r.err}` : r.none ? `-- ${r.state} (no panel)` : `${r.bad ? 'BAD' : 'ok '} ${r.state} | ${r.leaves || '(none)'} | ${r.count}`);
  const real = rows.filter((r) => r.buttons !== undefined);
  console.log(`\nopened ${real.length} states, ${real.filter((r) => r.bad).length} break the rule`);
  fs.writeFileSync(`${dir}/${prefix}-table.json`, JSON.stringify(rows, null, 1));
  await browser.close();
})();
