/** Mail for the crisp figures: a loft in rows that stand out over one another, so it catches the light in lines a pixel or two deep, as rings do from a way off. No pattern, no noise. */
import { loft, type Part, type Ring } from './kit';
import type { Ramp } from './paint';

const ROW = 0.056, OUT = 0.013, IN = -0.006;
/** `rings` from the top down, as `loft` takes them. */
export function mail(p: Part, r: Ramp, rings: Ring[], seg = 12, o: Parameters<typeof loft>[3] = {}): void {
  const top = rings[0][0], end = rings[rings.length - 1][0], n = Math.max(1, Math.round((top - end) / ROW)), h = (top - end) / n, all: Ring[] = [];
  const at = (y: number, d: number): Ring => {
    let i = 0;
    while (i < rings.length - 2 && rings[i + 1][0] > y) i++;
    const [a, b] = [rings[i], rings[i + 1]], k = Math.min(1, Math.max(0, (a[0] - y) / Math.max(1e-6, a[0] - b[0]))), m = (j: 1 | 2 | 3 | 4) => (a[j] ?? 0) + ((b[j] ?? 0) - (a[j] ?? 0)) * k;
    return [y, m(1) + d, m(2) + d, m(3), m(4)];
  };
  for (let i = 0; i < n; i++) all.push(at(top - i * h, IN), at(top - (i + 0.78) * h, OUT));
  all.push(at(end, IN));
  loft(p, r, all, { seg, flat: true, ...o });
}
