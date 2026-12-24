/**
 * Can the valley be walked? Floods the ground from the gate the way a hero's body fits (half a tile a step) and says, for every
 * place (shared/vale/places/), how much of its open ground can be reached, and where the traps are: nooks a body can push into
 * and not see are too narrow (the thing Kyle felt as "getting stuck"). Usage: npx tsx scripts/vale-walk.ts [place name]
 */
import { landJob } from '../src/shared/territory';
import { VALLEY, valleyPlan } from '../src/shared/vale/valley';
import { PLACES } from '../src/shared/vale/places/index';

const BODY = 0.55, STEP = 0.5, { w, h } = VALLEY, W = w / STEP, H = h / STEP, map = valleyPlan(landJob('valley', 1)).map;
const shut = (grow: number) => {
  const g = new Uint8Array(W * H);
  for (const r of map.rounds) {
    const R = r.r + grow;
    for (let j = Math.max(0, Math.floor((r.y - R) / STEP)); j <= Math.min(H - 1, (r.y + R) / STEP); j++) for (let i = Math.max(0, Math.floor((r.x - R) / STEP)); i <= Math.min(W - 1, (r.x + R) / STEP); i++) if (Math.hypot(i * STEP - r.x, j * STEP - r.y) < R) g[j * W + i] = 1;
  }
  return g;
};
const flood = (g: Uint8Array) => {
  const seen = new Uint8Array(W * H), q = [Math.round(map.hero.y / STEP) * W + Math.round(map.hero.x / STEP)];
  seen[q[0]] = 1;
  while (q.length) {
    const c = q.pop()!, x = c % W;
    for (const n of [x > 0 ? c - 1 : -1, x < W - 1 ? c + 1 : -1, c - W, c + W]) if (n >= 0 && n < W * H && !seen[n] && !g[n]) (seen[n] = 1), q.push(n);
  }
  return seen;
};
const body = shut(BODY), got = flood(body), easy = flood(shut(BODY + 0.35));
const box = (name: string, bx: number, by: number, bw: number, bh: number) => {
  let open = 0, reach = 0;
  const lost: string[] = [], tight = new Map<string, number>();
  for (let j = by / STEP; j < (by + bh) / STEP; j++) for (let i = bx / STEP; i < (bx + bw) / STEP; i++) {
    const c = Math.floor(j) * W + Math.floor(i);
    if (body[c]) continue;
    open++;
    if (got[c]) { reach++; if (!easy[c]) { const k = `${Math.round((i * STEP) / 4) * 4},${Math.round((j * STEP) / 4) * 4}`; tight.set(k, (tight.get(k) ?? 0) + 1); } }
    else if (lost.length < 400) lost.push(`${Math.round((i * STEP) / 4) * 4},${Math.round((j * STEP) / 4) * 4}`);
  }
  const traps = [...tight].filter(([, n]) => n > 10).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k]) => k);
  console.log(`${name}: ${((100 * reach) / Math.max(1, open)).toFixed(1)}% of its open ground reached from the gate`, lost.length ? `| shut off near ${[...new Set(lost)].slice(0, 8).join(' ')}` : '', traps.length ? `| tight near ${traps.join(' ')}` : '');
};
for (const p of PLACES) if (!process.argv[2] || p.name.toLowerCase().includes(process.argv[2].toLowerCase())) for (const o of p.own) box(p.name, o.x, o.y, o.w, o.h);
if (!process.argv[2]) box('The whole valley', 0, 0, w, h);
