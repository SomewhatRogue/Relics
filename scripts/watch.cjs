// The self-play watcher (docs/selfplay.md): the real page in a headless browser, a bot at the stick, and pictures of
// how it went that a chat can open. It builds nothing: start `npx vite preview --port 4173` on a fresh `npm run build`.
//   node scripts/watch.cjs <scenario> [--class=WARRIOR] [--kit=] [--skill=] [--party=1] [--level=1] [--seed=1] [--undying]
//     [--secs=60] [--every=2] [--view=3d|flat] [--device=phone|laptop] [--follow=hero|boss|none] [--out=shots/selfplay] [--full]
//     [--pose=leap|counter|pounce|rupture|claws|<a boss move>|flail|lane (a champion's)] [--url=http://localhost:4173] [--fps=20] [--night] [--crisp] [--name=]
//     [--from=champion] [--wait=150]   (a job's sheets from the moment its champion is called; how long to wait for it or for a pose)
// Saves <out>/<name>-sheet-N.png (frames every --every seconds, the time and the fight's state stamped on each),
// <name>-<follow>-N.png (the same frames cropped round the hero or the boss), <name>-report.json (the same report
// scripts/selfplay.ts prints, read from the room, with page errors and the frame cost), and prints a summary.
// The page's clock is stepped from here (1/fps of game time a frame), so a slow machine still shows the real timing.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { sheets } = require('./watchsheet.cjs');

const argv = process.argv.slice(2), flag = (k, d = '') => (argv.find((a) => a.startsWith(`--${k}=`)) || '').split('=').slice(1).join('=') || d, has = (k) => argv.includes('--' + k);
const HERO_POSE = { leap: ['WARRIOR', 'sword', 'horn'], counter: ['WARRIOR', 'sword', 'stamp'], pounce: ['ROGUE', 'rapier', ''], rupture: ['ROGUE', 'rapier', ''], claws: ['ROGUE', 'rapier', ''] };
// (A goblin's own strip, src/client/selfplaygob.ts: --pose=gob-idle|walk|windup|tap|heavy|stagger|knock|die|dieheavy --foe=butcher|scrapper:heavy|scrapper::quick [--way=ne|nw|e|w|n|s] [--crop=96] [--text].)
const pose = flag('pose'), gobPose = pose.startsWith('gob-'), heroPose = HERO_POSE[pose] || (gobPose ? ['WARRIOR', 'sword', ''] : undefined);
const scenario = argv.find((a) => !a.startsWith('--')) || (heroPose ? 'job:short' : '');
if (!scenario) {
  console.error('usage: node scripts/watch.cjs <scenario> [--class=] [--kit=] [--skill=] [--party=] [--level=] [--gear=] [--seed=] [--undying] [--secs=60] [--every=2] [--view=3d|flat] [--device=phone|laptop] [--follow=hero|boss] [--pose=] [--out=]\nscenarios: doorkeepers, haulier, hempen, listener, leechman, job:short|medium|long, deep:<floor>, land[:<id>]');
  process.exit(2);
}
const cls = flag('class', heroPose ? heroPose[0] : 'WARRIOR').toUpperCase(), kit = flag('kit', heroPose ? heroPose[1] : ''), skill = flag('skill', heroPose ? heroPose[2] : '');
const fps = Number(flag('fps', pose ? '30' : '20')), secs = Number(flag('secs', pose ? '2' : '60')), every = Number(flag('every', pose ? String(2 / 30) : '2'));
const view = flag('view', '3d'), device = flag('device', 'phone'), follow = flag('follow', pose && (!heroPose || gobPose) ? 'boss' : 'hero'), out = flag('out', 'shots/selfplay');
const name = flag('name', (gobPose ? `${pose}-${flag('foe', 'scrapper').replace(/[^a-z0-9]+/gi, '-')}` : pose ? `pose-${pose}` : scenario.replace(/[^a-z0-9]+/gi, '-')) + `-${cls.toLowerCase()}${kit ? '-' + kit : ''}${skill ? '-' + skill : ''}`);
const base = flag('url', 'http://localhost:4173').replace(/\/$/, '');
const q = new URLSearchParams({ hero: cls, selfplay: scenario, look: view === 'flat' ? 'flat' : '3d', seed: flag('seed', '1'), level: flag('level', '1'), party: flag('party', '1'), most: String(secs + 600) });
if (kit) q.set('kit', kit);
if (skill) q.set('skill', skill);
if (pose) q.set('pose', pose);
if (gobPose) q.set('foe', flag('foe', 'scrapper')), q.set('way', flag('way', 'ne'));
if (has('undying')) q.set('undying', '1');
if (flag('gear', '')) q.set('gear', flag('gear', ''));
if (!has('night')) q.set('daylight', '1');
// (--crisp: the characters at twice the pixels, docs/design/crisp-figures.md.)
if (has('crisp')) q.set('crisp', '1');
const DEVICES = { phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, laptop: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 } };
/** A close-up's size round the figure, in CSS pixels. */
const CROP = Number(flag('crop', gobPose ? '96' : heroPose ? '110' : pose ? '170' : '230'));

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // (A pose is looked at closely: three device pixels to one, so a close-up keeps its pixels.)
  const dev = { ...(DEVICES[device] || DEVICES.phone), ...(pose ? { deviceScaleFactor: 3 } : {}) }, ctx = await browser.newContext(dev), page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  // The page's frames and clocks driven from here (as scripts/chars-play.cjs does): __advance(ms) moves the clocks on
  // and runs the frames waiting.
  await page.addInitScript(() => {
    let now = 0, q = [];
    const t0 = Date.now();
    window.requestAnimationFrame = (cb) => (q.push(cb), q.length);
    performance.now = () => now;
    Date.now = () => t0 + now;
    window.__advance = (ms) => { now += ms; const run = q; q = []; for (const cb of run) cb(now); };
  });
  await page.goto(`${base}/?${q}`);
  const step = 1000 / fps, cost = [];
  const advance = async () => { const t = Date.now(); await page.evaluate((ms) => window.__advance(ms), step); cost.push(Date.now() - t); };
  // In: the hero made, the scenario started, the loading page down, the view asked for showing.
  let inAt = -1;
  for (let i = 0; i < 1500 && inAt < 0; i++) {
    await advance();
    await page.waitForTimeout(15);
    if (await page.evaluate((v3) => !!(window.__selfplay && window.__selfplay.ready() && (!v3 || window.__views.is3d)), view !== 'flat')) inAt = i;
    if (errors.some((e) => /is not a|no scenario|no board job|no land|no Deep/.test(e))) break;
  }
  if (inAt < 0) {
    console.log(JSON.stringify({ error: 'the scenario never started', errors: errors.slice(0, 6) }));
    await browser.close();
    process.exit(1);
  }
  // A pose waits for its move (a boss's own may be a while coming).
  for (let i = 0; pose && i < fps * Number(flag('wait', '150')) && !(await page.evaluate(() => window.__selfplay.acting())); i++) await advance();
  // --from=champion: a job's sheets start as its champion is called into the last room (--wait seconds at most).
  for (let i = 0; flag('from') === 'champion' && i < fps * Number(flag('wait', '400')) && !(await page.evaluate(() => window.__selfplay.champ() || window.__selfplay.done())); i++) await advance();
  const frames = [], per = Math.max(1, Math.round(every * fps)), total = Math.round(secs * fps), t0 = await page.evaluate(() => window.__selfplay.time());
  cost.length = 0;
  for (let n = 0; pose ? n < total : n <= total; n++) {
    if (n % per === 0) {
      // (A goblin's strip is looked at for the figure: the words and numbers over it are left out unless --text.)
      if (gobPose && !has('text')) await page.evaluate(() => window.__fx && (window.__fx.texts.length = 0));
      const info = await page.evaluate((who) => ({ t: window.__selfplay.time(), state: window.__selfplay.state(), at: who !== 'none' ? window.__selfplay.at(who) : null }), follow);
      const f = { label: `${(info.t - t0).toFixed(pose ? 2 : 1)} s`, state: info.state, full: await page.screenshot({ type: 'jpeg', quality: 82 }) };
      if (info.at) {
        const w = dev.viewport.width, h = dev.viewport.height, x = Math.max(0, Math.min(w - CROP, info.at[0] - CROP / 2)), y = Math.max(0, Math.min(h - CROP, info.at[1] - CROP * (pose ? 0.72 : 0.62)));
        f.crop = await page.screenshot({ type: 'jpeg', quality: 88, clip: { x, y, width: CROP, height: CROP } });
      }
      frames.push(f);
    }
    if (!pose && (await page.evaluate(() => window.__selfplay.done()))) break;
    await advance();
  }
  const report = await page.evaluate(() => window.__selfplay.report());
  const sorted = cost.slice().sort((a, b) => a - b), mid = sorted[Math.floor(sorted.length / 2)] || 0;
  Object.assign(report, { how: report.how || 'still going when the watch ended', view, device, frames: frames.length, frameMs: { median: mid, p90: sorted[Math.floor(sorted.length * 0.9)] || 0, note: 'one frame of the page on this machine (software GL), sim and drawing: for comparing runs, not a phone\'s rate' }, errors: [...new Set(errors)].slice(0, 12) });
  const files = [];
  // A pose is judged from its close-ups; a fight from whole frames (and close-ups too with --follow).
  if (!pose || has('full')) files.push(...(await sheets(browser, frames.map((f) => ({ img: f.full, label: f.label, state: f.state })), { file: path.join(out, `${name}-sheet`), cols: device === 'laptop' ? 3 : 6, rows: device === 'laptop' ? 4 : 2, title: `${scenario} ${cls} ${kit} ${skill} (${view}, ${device})` })));
  if (follow !== 'none' && frames.some((f) => f.crop)) files.push(...(await sheets(browser, frames.filter((f) => f.crop).map((f) => ({ img: f.crop, label: f.label, state: f.state })), { file: path.join(out, `${name}-${follow}`), cols: pose ? 6 : 8, rows: 5, title: `${pose ? 'pose ' + pose : scenario} ${cls} ${kit} ${skill}: round the ${follow}` })));
  if (pose) fs.writeFileSync(path.join(out, `${name}-first.jpg`), frames[0].full), files.push(path.join(out, `${name}-first.jpg`));
  fs.writeFileSync(path.join(out, `${name}-report.json`), JSON.stringify(report, null, 1));
  await browser.close();
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${v}`).join(', ') || 'none';
  console.log(heroPose ? `pose ${pose}${gobPose ? ' ' + flag('foe', 'scrapper') : ''}: ${frames.length} frames from the moment it begins` : `${scenario}${pose ? ' pose ' + pose : ''}: ${report.cleared ? 'CLEARED' : report.how} at ${report.secs} s, downs ${report.downs}${report.undying ? ' (undying)' : ''}`);
  if (!heroPose) console.log(`  taken ${report.taken.total}: ${top(report.taken.by)}`);
  if (!heroPose) console.log(`  dealt ${report.dealt.total}: taps ${report.dealt.taps}, held ${report.dealt.held}, counter ${report.dealt.counter}, skill ${report.dealt.skill}, bleed ${report.dealt.bleed}; blocked ${report.blocked}, dodged ${report.dodged}, countered ${report.countered}; used: ${top(report.skills)}`);
  console.log(`  frames ${frames.length}, a frame costs ${mid} ms here (p90 ${report.frameMs.p90}); page errors: ${report.errors.length ? report.errors.join(' | ').slice(0, 400) : 'none'}`);
  console.log('  files:\n    ' + [...files, path.join(out, `${name}-report.json`)].join('\n    '));
})().catch((e) => { console.error(e); process.exit(1); });
