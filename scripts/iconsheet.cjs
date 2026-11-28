// Lays out every pack icon at every tier (window.__iconSheet) at 4x into one PNG. Run against a preview:
//   npm run build && npx vite preview --port 4173 &   then   node scripts/iconsheet.cjs [out.png] [px per icon] [url] [weapons|armour]
const { chromium } = require('playwright');
const out = process.argv[2] || 'shots/iconsvec.png', size = Number(process.argv[3] || 96), url = process.argv[4] || 'http://localhost:4173/?hero=WARRIOR', part = process.argv[5] || 'all';
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url);
  await page.waitForFunction(() => typeof window.__iconSheet === 'function');
  const sheet = await page.evaluate(() => window.__iconSheet());
  const keep = (i) => part === 'all' || (part === 'weapons' ? i < 15 : i >= 15);
  sheet.cols = sheet.cols.filter((_, i) => keep(i));
  sheet.rows.forEach((r) => { if (r.label !== 'extras') r.urls = r.urls.filter((_, i) => keep(i)); });
  const cell = size + 4;
  await page.setContent(`<body style="margin:0;background:#2a2c34;font:11px monospace;color:#bbb"><table style="border-collapse:collapse">
    <tr><td></td>${sheet.cols.map((c) => `<td style="width:${cell}px;font-size:9px;text-align:center">${c}</td>`).join('')}</tr>
    ${sheet.rows.map((r) => `<tr><td style="padding:0 6px;white-space:nowrap">${r.label}</td>${r.urls.map((u) => `<td><img src="${u}" style="width:${size}px;height:${size}px;display:block;margin:2px"></td>`).join('')}</tr>`).join('')}
  </table></body>`);
  const w = await page.evaluate(() => document.body.scrollWidth), h = await page.evaluate(() => document.body.scrollHeight);
  await page.setViewportSize({ width: w, height: h });
  await page.screenshot({ path: out, fullPage: true });
  console.log('saved', out, w, h, 'errors', JSON.stringify(errors));
  await browser.close();
})();
