// Contact sheets of a crisp hero (docs/design/crisp-figures.md) in a second or two, with no build: the game's own posing and
// drawing on a bare stage (scripts/crispstudio.ts), through the low view's phone lens, at the game's own pixels.
// Usage: scripts/heavy.sh node scripts/crisp-sheet.cjs <sheet...> [--out=shots/crisp] [--zoom=3] [--look=0] [--dye=0] [--tile=48]
//   sheets: poses:<weapon> (every key pose from behind, in front, from the side), strip:<weapon>:<move> (a move, frame by frame: --n= frames, --view=back|front|side|quarter),
//   pair (Warrior and Ranger side by side), looks (every look and some dyes). Moves are in scripts/crispmoves.cjs.
const { chromium } = require('playwright');
const esbuild = require('esbuild'), fs = require('fs'), path = require('path');
const { sheetOf } = require('./crispmoves.cjs');
const argv = process.argv.slice(2), opt = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), '1'] : [a.slice(2, i), a.slice(i + 1)]; }));
const names = argv.filter((a) => !a.startsWith('--')), out = path.resolve(opt.out ?? 'shots/crisp');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const js = (await esbuild.build({ entryPoints: [path.join(__dirname, 'crispstudio.ts')], bundle: true, write: false, format: 'iife', define: { 'import.meta.env': '{}', 'import.meta.glob': '__glob' }, banner: { js: 'var __glob = () => ({});' }, loader: { '.css': 'empty', '.png': 'dataurl' }, logLevel: 'error' })).outputFiles[0].text;
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  p.on('pageerror', (e) => (console.log('PAGE ERROR', String(e).slice(0, 400)), (process.exitCode = 1)));
  p.on('console', (m) => /error|crispstudio/i.test(m.type() + m.text()) && console.log(m.text().slice(0, 600)));
  await p.route('**/*', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }));
  await p.goto('http://studio.local/');
  await p.addScriptTag({ content: js });
  for (const n of names) {
    const url = await p.evaluate((s) => window.__sheet(s), sheetOf(n, opt)), to = path.join(out, `${n.replace(/[^a-z0-9]+/gi, '-')}${opt.tag ? '-' + opt.tag : ''}.png`);
    fs.writeFileSync(to, Buffer.from(url.split(',')[1], 'base64'));
    console.log(to);
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
