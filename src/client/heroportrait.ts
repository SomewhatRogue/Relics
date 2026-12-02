/**
 * A hero's portrait, styled (Kyle, 2026-12-01: "I want the character portraits to look stylized and much cooler, not
 * just zoomed in versions of them"): the jointed hero's head and shoulders (three/portrait3d.ts bustBig) painted the way
 * a pixel artist paints a portrait: a glow of the class's colour behind the head in stepped, dithered rings, the
 * class's sign faint in it, a one-pixel rim of the class's light along the figure's top and right edges as if lit from
 * behind, the corners sunk in shadow, and an iron frame with rivets and a line of the class's colour inside. 48 pixels
 * square, shown at whole multiples. The title's saved heroes (ringcard.ts portrait). Drawing only.
 */
import type { HeroClass } from '../shared/weapons';
import { bustBig } from './three/portrait3d';

const S = 48, IN = 4;
/** Each class's backdrop (darkest to the glow's heart), its rim light, its frame line. */
const PAL: Record<HeroClass, { bg: string[]; rim: [number, number, number]; line: string }> = {
  WARRIOR: { bg: ['#0e0708', '#24100e', '#3e1812', '#5c2416', '#7c3418'], rim: [255, 150, 96], line: '#a8482a' },
  RANGER: { bg: ['#060b08', '#0f1c12', '#183018', '#24481e', '#36602a'], rim: [186, 240, 120], line: '#5a8a38' },
  ROGUE: { bg: ['#08060c', '#160f20', '#241634', '#34204c', '#462c64'], rim: [204, 150, 255], line: '#6c48a0' },
  HEALER: { bg: ['#0c0a06', '#221a0c', '#3a2c12', '#564018', '#765820'], rim: [255, 226, 140], line: '#a88438' },
  MAGE: { bg: ['#05080e', '#0c1424', '#14223c', '#1c3258', '#284878'], rim: [130, 200, 255], line: '#3c6aa8' },
};

/** The class's sign, faint behind the head: rows of a 15 by 15 picture ('#' filled). */
const SIGN: Record<HeroClass, string[]> = {
  WARRIOR: ['.#############.', '.#############.', '.##.........##.', '.##....#....##.', '.##....#....##.', '.##..#####..##.', '.##....#....##.', '.##....#....##.', '..##...#...##..', '..##.......##..', '...##.....##...', '....##...##....', '.....##.##.....', '......###......', '.......#.......'],
  RANGER: ['.......#.......', '......###......', '.....#####.....', '....#######....', '.......#.......', '.......#.......', '.......#.......', '.......#.......', '.......#.......', '.......#.......', '.....#.#.#.....', '....#..#..#....', '...#...#...#...', '.......#.......', '.......#.......'],
  ROGUE: ['.....#####.....', '...####........', '..###..........', '.###...........', '.##............', '###............', '###............', '###............', '###............', '###............', '.##............', '.###...........', '..###..........', '...####........', '.....#####.....'],
  HEALER: ['.......#.......', '...#...#...#...', '....#.....#....', '.....#####.....', '....#######....', '...#########...', '#.###########.#', '..###########..', '#.###########.#', '...#########...', '....#######....', '.....#####.....', '....#.....#....', '...#...#...#...', '.......#.......'],
  MAGE: ['.......#.......', '.......#.......', '......###......', '......###......', '.....#####.....', '..###########..', '###############', '..###########..', '.....#####.....', '......###......', '......###......', '.......#.......', '.......#.......', '...............', '...............'],
};

const made = new Map<string, HTMLCanvasElement>();
/** 4 by 4 ordered dither: a pixel takes the next ring out where its threshold says. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** The class's portrait in look `look`, or null where there's no WebGL (the plain picture stands in). */
export function styledPortrait(cls: HeroClass, look = 0): HTMLCanvasElement | null {
  const key = `${cls}${look}`, have = made.get(key);
  if (have) return have;
  const fig = bustBig(cls, look);
  if (!fig) return null;
  const pal = PAL[cls], c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  // The glow behind the head, in rings stepped and dithered at their edges.
  const cx = S / 2 + 3, cy = S * 0.38;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.hypot(x - cx, (y - cy) * 1.1) / (S * 0.62), t = BAYER[(y % 4) * 4 + (x % 4)] / 16;
    const ring = Math.max(0, Math.min(pal.bg.length - 1, Math.floor((1 - d) * pal.bg.length + t - 0.5)));
    g.fillStyle = pal.bg[ring];
    g.fillRect(x, y, 1, 1);
  }
  // The sign, faint, a ring lighter than what's under it, doubled up behind the head.
  g.globalAlpha = 0.4;
  g.fillStyle = pal.bg[pal.bg.length - 1];
  SIGN[cls].forEach((row, j) => [...row].forEach((ch, i) => ch === '#' && g.fillRect(9 + i * 2, 4 + j * 2, 2, 2)));
  g.globalAlpha = 1;
  // The figure, its top and right edges caught by the class's light from behind.
  g.drawImage(rimLit(fig, pal.rim), IN, IN + 4);
  // The corners sunk in shadow, stepped.
  const img = g.getImageData(0, 0, S, S), px = img.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.hypot((x - S / 2) / (S / 2), (y - S / 2) / (S / 2)), k = d > 1.18 ? 0.45 : d > 1.02 ? 0.65 : d > 0.9 ? 0.82 : 1;
    if (k < 1) for (let ch = 0; ch < 3; ch++) px[(y * S + x) * 4 + ch] *= k;
  }
  g.putImageData(img, 0, 0);
  frame(g, pal.line);
  made.set(key, c);
  return c;
}

/**
 * The figure with a one-pixel rim of light along its top and right edges (its outline's pixels left dark): a pixel of
 * the figure whose neighbour up, right or up-right is outline or empty takes the light, half its own colour.
 */
function rimLit(src: HTMLCanvasElement, rim: [number, number, number]): HTMLCanvasElement {
  const w = src.width, h = src.height, c = document.createElement('canvas');
  (c.width = w), (c.height = h);
  const g = c.getContext('2d')!;
  g.drawImage(src, 0, 0);
  const img = g.getImageData(0, 0, w, h), d = img.data, out = new Uint8ClampedArray(d);
  const at = (i: number, j: number) => (i < 0 || j < 0 || i >= w || j >= h ? -1 : (j * w + i) * 4);
  const edge = (k: number) => k < 0 || d[k + 3] < 40 || (d[k] === 12 && d[k + 1] === 10 && d[k + 2] === 14);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = at(i, j);
    if (edge(k)) continue;
    if (edge(at(i, j - 1)) || edge(at(i + 1, j)) || edge(at(i + 1, j - 1)))
      for (let ch = 0; ch < 3; ch++) out[k + ch] = Math.round(d[k + ch] * 0.35 + rim[ch] * 0.65);
  }
  img.data.set(out);
  g.putImageData(img, 0, 0);
  return c;
}

/** An iron frame: a black edge, the iron lit from the upper left, a line of the class's colour inside, rivets. */
function frame(g: CanvasRenderingContext2D, line: string): void {
  const box = (i: number, c: string) => ((g.strokeStyle = c), g.strokeRect(i + 0.5, i + 0.5, S - 1 - i * 2, S - 1 - i * 2));
  g.lineWidth = 1;
  box(0, '#050407'), box(1, '#3c3a46'), box(2, '#2a2832'), box(3, line);
  g.fillStyle = '#6e6c7c', g.fillRect(1, 1, S - 2, 1), g.fillRect(1, 1, 1, S - 2);
  g.fillStyle = '#18161e', g.fillRect(1, S - 2, S - 2, 1), g.fillRect(S - 2, 1, 1, S - 2);
  for (const [x, y] of [[1, 1], [S - 4, 1], [1, S - 4], [S - 4, S - 4]]) {
    g.fillStyle = '#1a1820', g.fillRect(x, y, 3, 3);
    g.fillStyle = '#9a98a8', g.fillRect(x, y, 2, 2);
    g.fillStyle = '#c8c6d4', g.fillRect(x, y, 1, 1);
  }
}
