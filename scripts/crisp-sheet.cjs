// Contact sheets of the crisp goblins, without the game: a sort in each key pose from the front, the side and behind, at the
// game's own pixels blown up, or a strip of one move. scripts/crispsheet/main.ts plays them.
// Usage: node scripts/crisp-sheet.cjs --sort=bow,shield,lunger,heavy,bow+plated,... [--out=shots/crisp] [--view=poses|strip|far] [--what=blow] [--from=0] [--to=1.8] [--n=16] [--yaws=0,90,180] [--ppt=48] [--zoom=4]
const { chromium } = require('playwright'), esbuild = require('esbuild'), fs = require('fs'), path = require('path');
const opt = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const sorts = (opt.sort || 'knife').split(','), out = path.resolve(opt.out ?? 'shots/crisp'), view = opt.view ?? 'poses', yaws = (opt.yaws ?? '0,35,90,180').split(',').map(Number);
const TIMES = { bow: [1, 0.08, 0.7], heavy: [1, 0.1, 0.9], lunger: [0.8, 0.1, 0.8], looter: [0.85, 0.08, 0.7] };
const poses = ([w, a, r]) => [['stand', 0.2], ['stand', 3.9], ['walk:1', 1], ['walk', 1.05], ['walk', 1.2], ['blow', w * 0.12], ['blow', w * 0.6], ['blow', w + a * 0.5], ['blow', w + a], ['blow', w + a + r * 0.35], ['blow', w + a + r * 0.75], ['tap:180', 0.04], ['hurt', 0.5], ['thrown', 0.2], ['thrown', 1]]
  // (--only=stand,blow: just those of them.)
  .filter(([k]) => !opt.only || opt.only.split(',').includes(k.split(':')[0]));
const strip = ([w, a, r]) => { const n = Number(opt.n ?? 16), f = Number(opt.from ?? 0), t = Number(opt.to ?? w + a + r); return Array.from({ length: n }, (_, i) => [opt.what ?? 'blow', +(f + ((t - f) * i) / Math.max(1, n - 1)).toFixed(3)]); };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const js = esbuild.buildSync({ entryPoints: [path.join(__dirname, 'crispsheet/main.ts')], bundle: true, write: false, format: 'iife', banner: { js: 'var __glob = () => ({});' }, define: { 'import.meta.env': '{}', 'import.meta.glob': '__glob' }, loader: { '.png': 'dataurl', '.woff2': 'dataurl' } }).outputFiles[0].text;
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  p.on('pageerror', (e) => console.log('ERROR', String(e).slice(0, 400)));
  p.on('console', (m) => m.type() === 'error' && console.log('ERROR', m.text().slice(0, 600)));
  await p.setContent('<body></body>');
  await p.addScriptTag({ content: js });
  for (const name of sorts) {
    const T = TIMES[name.split('+')[0]] ?? [0.55, 0.08, 0.5], list = view === 'strip' ? strip(T) : poses(T), ppt = Number(opt.ppt ?? 48), zoom = Number(opt.zoom ?? 3), big = name.startsWith('heavy') ? 1.25 : 1;
    const cells = yaws.flatMap((yaw) => list.map(([what, at]) => ({ sort: name, yaw, what, at, label: `${name} ${yaw} ${what} ${at.toFixed(2)}` })));
    const url = await p.evaluate((s) => window.__sheet(s), { cells, cols: Number(opt.cols ?? 8), ppt, zoom, w: Math.round(ppt * big * Number(opt.wide ?? 2.8)), h: Math.round(ppt * big * Number(opt.high ?? 2.4)), down: Number(opt.down ?? 14) });
    const file = path.join(out, `${opt.name ? opt.name + '-' : ''}${name}-${view}.png`);
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
    console.log(file);
  }
  await b.close();
})();
