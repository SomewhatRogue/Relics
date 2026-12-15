// Opens one place in the game the way a player would and brings back evidence: phone and laptop
// screenshots in shots/, the fight state as text, and every page error. Fails if the page errors.
// Run against a preview (npm run build && npx vite preview --port 4173):
//   node scripts/verify.cjs "?hero=WARRIOR&land=tollan" [--do="window.__openSpot('smith', 0)"] [--wait=1500] [--name=tollan] [--only=phone]
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (k, d) => (args.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).slice(k.length + 3);
const query = args.find((a) => !a.startsWith('--')) ?? '?hero=WARRIOR';
const base = process.env.VERIFY_URL || 'http://localhost:4173/';
const doJs = opt('do', ''), wait = Number(opt('wait', '1500')), name = opt('name', 'verify'), only = opt('only', '');

const SIZES = [
  ['phone', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }],
  ['laptop', { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }],
].filter(([n]) => !only || n === only);

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let bad = 0;
  for (const [size, opts] of SIZES) {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(base + (query.startsWith('?') ? query : `?${query}`));
    await page.waitForFunction(() => typeof window.render_game_to_text === 'function', null, { timeout: 30000 });
    if (doJs) await page.evaluate(doJs);
    await page.waitForTimeout(wait);
    const shot = `shots/${name}-${size}.png`;
    await page.screenshot({ path: shot });
    const state = await page.evaluate(() => {
      const s = window.__GAME_STATE__();
      return { text: window.render_game_to_text(), mode: s.mode, inside: s.inside, level: s.profile?.level };
    });
    console.log(`${size}: ${shot}\n  ${state.text}\n  mode=${state.mode} inside=${state.inside} level=${state.level}`);
    console.log(`  errors: ${errors.length ? JSON.stringify(errors) : 'none'}`);
    bad += errors.length;
    await ctx.close();
  }
  await browser.close();
  if (bad) process.exitCode = 1;
})();
