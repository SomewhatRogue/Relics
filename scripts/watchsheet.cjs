// Contact sheets for scripts/watch.cjs (docs/selfplay.md): frames laid out in a grid about 1600 pixels wide, the time
// (and a line of the fight's state) stamped on each, so one sheet stays readable when a chat opens it. More frames
// than a sheet holds go on to the next sheet. Drawn by a blank page in the same browser, so nothing more is needed.
const WIDE = 1600;

/** `frames`: [{ img: Buffer (jpeg), label, state }]. Writes <file>-1.png, <file>-2.png..; returns the paths. */
async function sheets(browser, frames, { file, cols, rows, title }) {
  const per = cols * rows, out = [], ctx = await browser.newContext({ viewport: { width: WIDE, height: 120 }, deviceScaleFactor: 1 }), page = await ctx.newPage();
  for (let s = 0; s * per < frames.length; s++) {
    const part = frames.slice(s * per, (s + 1) * per), n = Math.ceil(frames.length / per);
    const cells = part.map((f) => `<figure><img src="data:image/jpeg;base64,${f.img.toString('base64')}"><b>${f.label}</b>${f.state ? `<i>${f.state.replace(/[<&]/g, '')}</i>` : ''}</figure>`).join('');
    await page.setContent(`<style>
      body{margin:0;background:#101014;font:600 15px/1.2 ui-monospace,Menlo,monospace;color:#fff;width:${WIDE}px}
      h1{font-size:16px;margin:0;padding:6px 10px;background:#000}
      main{display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px;padding:4px}
      figure{margin:0;position:relative;background:#000}
      img{display:block;width:100%;image-rendering:pixelated}
      b{position:absolute;left:0;top:0;background:#000c;color:#ffe27a;padding:2px 6px;font-size:17px}
      i{position:absolute;left:0;right:0;bottom:0;background:#000c;color:#fff;padding:2px 5px;font:600 11px/1.25 ui-monospace,Menlo,monospace;font-style:normal}
    </style><h1>${title} : sheet ${s + 1} of ${n}</h1><main>${cells}</main>`);
    await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
    const to = `${file}-${s + 1}.png`;
    await page.screenshot({ path: to, fullPage: true });
    out.push(to);
  }
  await ctx.close();
  return out;
}

module.exports = { sheets };
