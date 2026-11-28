/**
 * The 12 by 12 pixel pictures of the relic kinds (relicicons.ts) still draw on a grid: doubled onto 24, a dark ring
 * round them, and scaled up four times with hard edges so the smoothing the pack's images now get (cells.css) leaves
 * them crisp. (The gear icons are vector now, iconvec.ts.)
 */
type Px = (x: number, y: number, c: string) => void;
/** The painter type the relic pictures use: a pixel and a line on a 12 grid. */
export type Paint = (px: Px, line: (a: number, b: number, c: number, d: number, col: string) => void) => void;

const made = new Map<string, string>();
export function draw(key: string, paint: Paint): string {
  const hit = made.get(key);
  if (hit !== undefined) return hit;
  if (typeof document === 'undefined') return '';
  const N = 26, c = document.createElement('canvas'), big = document.createElement('canvas');
  c.width = c.height = N; big.width = big.height = N * 4;
  const x = c.getContext('2d'), y = big.getContext('2d');
  if (!x || !y) return '';
  const px: Px = (i, j, col) => { if (i >= 0 && j >= 0 && i < 12 && j < 12) { x.fillStyle = col; x.fillRect(i * 2 + 1, j * 2 + 1, 2, 2); } };
  paint(px, (a, b, cc, d, col) => { const n = Math.max(Math.abs(cc - a), Math.abs(d - b), 1); for (let i = 0; i <= n; i++) px(Math.round(a + ((cc - a) * i) / n), Math.round(b + ((d - b) * i) / n), col); });
  const d = x.getImageData(0, 0, N, N).data, solid = (i: number, j: number) => i >= 0 && j >= 0 && i < N && j < N && d[(j * N + i) * 4 + 3] > 0;
  x.fillStyle = '#14121a';
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (!solid(i, j) && (solid(i - 1, j) || solid(i + 1, j) || solid(i, j - 1) || solid(i, j + 1))) x.fillRect(i, j, 1, 1);
  y.imageSmoothingEnabled = false; y.drawImage(c, 0, 0, N * 4, N * 4);
  const url = big.toDataURL();
  made.set(key, url);
  return url;
}
