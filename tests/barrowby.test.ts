import { describe, expect, it } from 'vitest';
import { landJob } from '../src/shared/territory';
import { BARROWBY, CAPSTAN, GREEN, SETS } from '../src/shared/vale/places/barrowby';
import { offRoad } from '../src/shared/vale/things';
import { valleyPlan } from '../src/shared/vale/valley';

const plan = valleyPlan(landJob('valley', 3)), [ground] = BARROWBY.own, body = 0.55;
const inside = (p: { x: number; y: number }, b = ground) => p.x >= b.x && p.y >= b.y && p.x <= b.x + b.w && p.y <= b.y + b.h;
const near = plan.map.rounds.filter((r) => inside(r, { x: ground.x - 4, y: ground.y - 4, w: ground.w + 8, h: ground.h + 8 }));
const open = (x: number, y: number, by = body) => near.every((r) => Math.hypot(r.x - x, r.y - y) > r.r + by);

describe('Barrowby', () => {
  it('is laid the same twice', () => {
    const again = valleyPlan(landJob('valley', 3));
    expect(again.map.rounds).toEqual(plan.map.rounds);
    expect(again.foes).toEqual(plan.foes);
  });
  it('stands its hungry on open ground, each pack at some work', () => {
    const foes = plan.foes.filter((f) => inside(f));
    expect(foes.length).toBe(BARROWBY.packs!.reduce((n, p) => n + p.who.length, 0));
    for (const f of foes) expect(open(f.x, f.y), `${f.x.toFixed(1)},${f.y.toFixed(1)}`).toBe(true);
    // Wherever on its ring a pack is stood (cutkit.ts turns it by the pack's number, which moves as other places are laid).
    for (const p of BARROWBY.packs!) for (let a = 0; a < 6.3; a += 0.1) { const r = p.spread ?? 2.4, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.7; expect(open(x, y), `${x.toFixed(1)},${y.toFixed(1)}`).toBe(true); }
  });
  it('keeps the green open: three parts in four of it to stand on, and only things you can go round', () => {
    let all = 0, clear = 0;
    for (let y = GREEN.y; y < GREEN.y + GREEN.h; y += 0.5) for (let x = GREEN.x; x < GREEN.x + GREEN.w; x += 0.5) all++, (clear += open(x, y) ? 1 : 0);
    expect(clear / all).toBeGreaterThan(0.75);
    // Nothing on it, nor for sixteen tiles south of it (where the camera looks in from), stands in the way of the eye: no house.
    for (const o of BARROWBY.things) if (/\.(low|long|tall|ell|lean|ale|loft)$/.test(o.k)) expect(o.x > GREEN.x && o.x < GREEN.x + GREEN.w - 1 && o.y > GREEN.y && o.y < GREEN.y + GREEN.h + 16, o.k).toBe(false);
  });
  it('has its three ways onto the green, and two more to the church door, each wide enough for two', () => {
    const ways = [[[386, 565], [388.9, 561], [388.9, 557], [385, 554]], [[377.7, 563], [377.7, 556], [384, 554]], [[386.3, 610], [386.3, 603], [386, 594], [384.4, 582]], [[361.6, 592], [361.4, 584], [360.6, 573], [361.4, 570.6], [372, 570.6], [374.2, 570.6]], [[412.1, 594], [412.1, 584], [411.6, 572], [402, 570], [394, 569.4]]];
    for (const w of ways) for (let i = 1; i < w.length; i++) for (let k = 0; k <= 1; k += 0.05) {
      const x = w[i - 1][0] + (w[i][0] - w[i - 1][0]) * k, y = w[i - 1][1] + (w[i][1] - w[i - 1][1]) * k;
      expect(near.reduce((q, r) => Math.min(q, Math.hypot(r.x - x, r.y - y) - r.r), 9), `${x.toFixed(1)},${y.toFixed(1)}`).toBeGreaterThan(body * 2);
    }
  });
  it('leaves every road it lies on clear', () => {
    for (const q of plan.map.vale!.roads) for (const r of near) if (inside(r)) expect(offRoad(q.pts, r.x, r.y) - r.r, `${r.x.toFixed(1)},${r.y.toFixed(1)}`).toBeGreaterThan(0.55);
  });
  it('makes the rope fast to the capstan, and lists nothing it cannot draw or walk into', () => {
    const rope = BARROWBY.things.find((o) => o.k === 'barrowby.rope')!;
    expect([rope.x2, rope.y2]).toEqual([CAPSTAN.x, CAPSTAN.y]);
    expect(SETS.flat().some((o) => o.k === 'barrowby.capstan' && o.x === CAPSTAN.x)).toBe(true);
    expect(BARROWBY.things.filter((o) => o.far).map((o) => o.k)).toEqual(['barrowby.church', 'barrowby.bell']);
  });
});
