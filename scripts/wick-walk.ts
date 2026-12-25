// Walk the town remade from where it puts you down to every spot, door and person, on foot, and open each: what you would get if you went and tried them all.
// Usage: npx tsx scripts/wick-walk.ts [--port=4211] [--world=mid|full|new] [--only=text]   (against a preview of this folder; npx vite build first)
// The ways are worked out here, on the room's own rules; the page then steers the real hero along them. Prints one line each, and what could not be opened.
import { chromium } from 'playwright';
import { collide, doorAt, useMap, type GameMap } from '../src/shared/arena';
import { CHAPTER_1, newWorld } from '../src/shared/story';
import { LAYOUT, townMap, townSpots } from '../src/shared/town';
import { WORKS } from '../src/shared/works';

const opt = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? '1']; }));
LAYOUT.vale = LAYOUT.town = true;
const STATE = {
  new: {}, mid: { rescued: 6, flags: { 'north-fields': 'refugees' }, works: { watch: 400 }, storyDone: [CHAPTER_1.goals.story] },
  full: { rescued: 16, flags: { 'north-fields': 'farm' }, works: Object.fromEntries(Object.keys(WORKS).map((k) => [k, 9999])), dens: 99, storyDone: [CHAPTER_1.goals.story] },
}[opt.world ?? 'mid'] as object;
const world = Object.assign(newWorld(), STATE), m = townMap(world);

/** Every quarter tile you can stand on, and a way between two of them, cut straight wherever it is clear. */
const C = 0.25, cols = Math.ceil(m.w / C), rows = Math.ceil(m.h / C), open = new Uint8Array(cols * rows);
function survey(map: GameMap): void {
  useMap(map);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = (i + 0.5) * C, y = (j + 0.5) * C, p = { x, y, z: 0 }; collide(p, 0.45); if (Math.hypot(p.x - x, p.y - y) < 0.02) open[j * cols + i] = 1; }
}
survey(m);
type P = [number, number];
const cell = (x: number, y: number) => Math.floor(y / C) * cols + Math.floor(x / C), at = (k: number): P => [((k % cols) + 0.5) * C, (Math.floor(k / cols) + 0.5) * C];
const clear = (a: P, b: P): boolean => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.12); for (let i = 0; i <= n; i++) if (!open[cell(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)]) return false; return true; };
/** The nearest open spot to a point. */
function stand(x: number, y: number): P { let best: P = [x, y], d = 9; for (let j = Math.floor((y - 2.5) / C); j < (y + 2.5) / C; j++) for (let i = Math.floor((x - 2.5) / C); i < (x + 2.5) / C; i++) if (open[j * cols + i]) { const q = at(j * cols + i), e = Math.hypot(q[0] - x, q[1] - y); if (e < d) (d = e), (best = q); } return best; }
function way(a: P, b: P): P[] | null {
  const s = cell(...stand(...a)), e = cell(...stand(...b)), from = new Int32Array(cols * rows).fill(-1), q = [s];
  from[s] = s;
  for (let h = 0; h < q.length && from[e] < 0; h++) for (const d of [1, -1, cols, -cols, cols + 1, cols - 1, 1 - cols, -1 - cols]) { const k = q[h] + d; if (open[k] && from[k] < 0) (from[k] = q[h]), q.push(k); }
  if (from[e] < 0) return null;
  const all: P[] = [];
  for (let k = e; k !== s; k = from[k]) all.unshift(at(k));
  const out: P[] = [];
  for (let i = 0, p: P = at(s); i < all.length; ) { let j = all.length - 1; while (j > i && !clear(p, all[j])) j--; out.push((p = all[j])), (i = j + 1); }
  return out;
}

interface Target { kind: 'spot' | 'door' | 'person'; name: string; x: number; y: number; want: string }
const targets: Target[] = [
  ...townSpots(world).filter((s) => s.id !== 'gate').map((s): Target => ({ kind: 'spot', name: s.label, x: s.x, y: s.y, want: s.label })),
  ...m.blocks.filter((b) => b.door).map((b): Target => ({ kind: 'door', name: b.door! + (b.locked ? ' (barred)' : ''), ...doorAt(b), want: b.locked ? '(BARRED)' : 'ENTER' })),
  ...(m.npcs ?? []).filter((n) => !n.mute).map((n): Target => ({ kind: 'person', name: n.name, x: n.x, y: n.y, want: n.name })),
].filter((t) => !opt.only || t.name.toLowerCase().includes(opt.only.toLowerCase()));

const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 320, height: 420 } })).newPage(), errs: string[] = [];
p.on('pageerror', (e) => errs.push(String(e.stack ?? e).slice(0, 300)));
// (tsx names the functions it hands the page, with a helper the page has not got.)
await p.addInitScript('globalThis.__name = (f) => f');
await p.goto(`http://127.0.0.1:${opt.port ?? 4211}/?pick=lead&look=3d&q=low&crisp&low`, { timeout: 180000 });
await p.waitForFunction(() => !!(window as any).__game, null, { timeout: 180000 });
await p.evaluate((state) => {
  const w = window as any, g = w.__game;
  g.create('WARRIOR', 'KYLE');
  if (g.mode === 'wood') g.skipWood();
  document.getElementById('title')!.hidden = true, (w.__title.open = false), (g.greeting = null);
  if (g.profile.errands) g.profile.errands.told = true;
  Object.assign(g.world, state), g.enterTown();
  // The hero's stick, ours: along the way, or straight at someone who walks.
  w.__way = [], (w.__push = null);
  const person = (name: string) => { const n = (g.room.map.npcs ?? []).find((q: any) => q.name === name); if (!n) return null; if (!n.path || n.path.length < 2) return [n.x, n.y]; const seg = n.path.map((a: number[], i: number) => { const e = n.path[(i + 1) % n.path.length]; return { a, e, l: Math.hypot(e[0] - a[0], e[1] - a[1]) }; }), all = seg.reduce((s: number, q: any) => s + q.l, 0); let d = (((n.heldAt ?? g.room.time) - (n.lag ?? 0)) * (n.speed ?? 1.1)) % all; for (const q of seg) { if (d <= q.l) return [q.a[0] + ((q.e[0] - q.a[0]) * d) / q.l, q.a[1] + ((q.e[1] - q.a[1]) * d) / q.l]; d -= q.l; } return n.path[0]; };
  Object.defineProperty(g, 'walkOverride', { configurable: true, set() {}, get() {
    const h = g.hero;
    if (w.__push) return { mx: w.__push[0], my: w.__push[1] };
    const to = w.__way[0] ?? (w.__chase ? person(w.__chase) : null);
    if (!to) return { mx: 0, my: 0 };
    const dx = to[0] - h.x, dy = to[1] - h.y, d = Math.hypot(dx, dy);
    if (w.__way.length ? d < 0.3 : d < 1) { w.__way.shift(); return { mx: 0, my: 0 }; }
    return { mx: dx / d, my: dy / d };
  } });
}, STATE);
await p.waitForTimeout(2500);
const say = () => p.evaluate(() => { const w = window as any, g = w.__game, h = g.hero, n = g.near(); return { x: h.x, y: h.y, near: n?.label ?? '', left: w.__way.length, map: g.room.map.name, mode: g.mode, out: !!g.outside || g.mode === 'yard', panel: !!w.__panel.open, title: (document.querySelector('#panel h2, #panel .title, #panel h1')?.textContent ?? '').trim().slice(0, 50) }; });
let here: P = [m.hero.x, m.hero.y], bad = 0, walked = 0;
const start = await say();
console.log(`put down at ${start.x.toFixed(1)}, ${start.y.toFixed(1)} on ${start.map}`);
const todo = [...targets];
while (todo.length) {
  todo.sort((s, t) => Math.hypot(s.x - here[0], s.y - here[1]) - Math.hypot(t.x - here[0], t.y - here[1]));
  const t = todo.shift()!, w = way(here, [t.x, t.y]);
  if (!w) { bad++, console.log('NO WAY  ', t.kind, t.name); continue; }
  walked += w.reduce((n, q, i) => n + Math.hypot(q[0] - (i ? w[i - 1][0] : here[0]), q[1] - (i ? w[i - 1][1] : here[1])), 0);
  await p.evaluate(([w2, chase]) => { const q = window as any; (q.__way = w2), (q.__chase = chase), (q.__push = null); }, [w, t.kind === 'person' ? t.name : null] as const);
  let s = await say(), won = '';
  for (let i = 0; i < 260 && !s.out && (s.left || (!s.near.includes(t.want) && i < 200)); i++) { await p.waitForTimeout(150); s = await say(); }
  // (The way to a door can end by going in at it.)
  if (!s.near.includes(t.want) && !s.out) won = `NOT OFFERED (near: ${s.near || 'nothing'} at ${s.x.toFixed(1)},${s.y.toFixed(1)})`;
  else if (t.kind === 'door' && !t.name.includes('barred')) {
    // Walk into it, see the room, walk out of it again.
    await p.evaluate(() => { const q = window as any; (q.__way = []), (q.__chase = null), (q.__push = [0, -1]); });
    for (let i = 0; i < 60 && !s.out; i++) await p.waitForTimeout(150), (s = await say());
    const room = s.map;
    if (!s.out) won = 'WOULD NOT OPEN';
    else {
      await p.evaluate(() => { (window as any).__push = null; }), await p.waitForTimeout(500);
      await p.evaluate(() => { const q = window as any, e = q.__game.room.map.exit; q.__way = [[e.x + e.w / 2, e.y - 0.4]]; });
      for (let i = 0; i < 40 && (await say()).left; i++) await p.waitForTimeout(150);
      await p.evaluate(() => { const q = window as any; (q.__way = []), (q.__push = [0, 1]); });
      for (let i = 0; i < 80 && s.out; i++) await p.waitForTimeout(150), (s = await say());
      await p.evaluate(() => { (window as any).__push = null; });
      won = s.out ? `IN (${room}) AND NOT OUT` : Math.hypot(s.x - t.x, s.y - t.y) > 2.2 ? `OUT ELSEWHERE ${s.x.toFixed(1)},${s.y.toFixed(1)}` : `ok: ${room}, and out at the same door`;
      if (s.out) await p.evaluate(() => (window as any).__game.leave());
    }
  } else {
    await p.evaluate(() => { const q = window as any; (q.__way = []), (q.__chase = null); });
    await p.keyboard.press('e'), await p.waitForTimeout(450);
    s = await say();
    won = s.panel || s.mode !== 'town' ? `ok: ${s.title || s.mode}` : (await p.evaluate(() => (window as any).__game.near()?.npc?.heldAt !== undefined || !!document.querySelector('.bubble, #say:not([hidden])'))) ? 'ok: speaks' : 'NOTHING OPENED';
    for (let i = 0; i < 6 && (await say()).panel; i++) await p.evaluate(() => (window as any).__panel.hide()), await p.waitForTimeout(150);
    if ((await say()).mode !== 'town') await p.evaluate(() => { const g = (window as any).__game; g.leavePastime?.(), g.leaveWatch?.(); if (g.mode !== 'town') g.enterTown(); });
  }
  if (!won.startsWith('ok')) bad++;
  console.log((won.startsWith('ok') ? 'opened   ' : 'FAILED   ') + `${t.kind} ${t.name}: ${won}`);
  if ((await say()).out) await p.evaluate(() => (window as any).__game.enterTown()), await p.waitForTimeout(400);
  s = await say(), (here = [s.x, s.y]);
}
console.log(`${targets.length - bad} of ${targets.length} opened, ${Math.round(walked)} tiles walked`);
if (errs.length) console.log('PAGE ERRORS', errs.slice(0, 5).join('\n'));
await b.close();
process.exit(bad || errs.length ? 1 : 0);
