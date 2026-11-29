/**
 * The sprite test's characters (behind `?sprites`): generated pixel art, cleaned to a true grid, loaded as kits. A kit
 * has three still views (facing you, side-on facing right, walking away) and side-on frames for the walk and the
 * blow. Each frame knows where its feet are (the bottom row, under the middle of its torso) so frames of different
 * widths stand in the same place; glowing pixels (a goblin's eyes) are kept apart to be drawn unlit. Only draws.
 */
const PICS = import.meta.glob('./spritekit/*.png', { eager: true, import: 'default' }) as Record<string, string>;

export interface Frame { lit: HTMLCanvasElement; glow: HTMLCanvasElement | null; w: number; h: number; ax: number; ay: number }
export interface Kit {
  front: Frame; side: Frame; back: Frame;
  /** The walk side-on, facing you, walking away; the blow side-on; the block for each facing (any may be missing). */
  walk: Frame[]; walkf: Frame[]; walkb: Frame[]; blow: Frame[]; block: Partial<Record<'front' | 'side' | 'back', Frame>>;
  tall: number; ready: boolean;
}

const blank = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h });

/** A frame from a picture: its feet, and its glowing pixels lifted out (when `glows` says which). */
function frame(img: HTMLImageElement, tall: number, glows?: (r: number, g: number, b: number) => boolean): Frame {
  const w = img.width, h = img.height, lit = blank(w, h), g = lit.getContext('2d')!;
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, w, h), px = d.data;
  let ay = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3]) ay = y;
  // The torso's middle: the opaque pixels in the band from three quarters to half way up a standing body.
  let sx = 0, n = 0;
  for (let y = Math.max(0, ay - Math.round(tall * 0.75)); y <= Math.max(0, ay - Math.round(tall * 0.45)); y++)
    for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3]) (sx += x), n++;
  let glow: HTMLCanvasElement | null = null;
  if (glows) {
    const gd = new ImageData(w, h);
    let any = false;
    for (let i = 0; i < px.length; i += 4) if (px[i + 3] && glows(px[i], px[i + 1], px[i + 2])) (gd.data.set(px.subarray(i, i + 4), i)), (any = true);
    if (any) (glow = blank(w, h)).getContext('2d')!.putImageData(gd, 0, 0);
  }
  return { lit, glow, w, h, ax: n ? Math.round(sx / n) : w >> 1, ay: ay + 1 };
}

/** A character's kit from its files (`<name>-front.png` and so on, `<name>-walk0.png`..., `<name>-walkf0.png`, `<name>-walkb0.png`,
 *  `<name>-blow0.png`..., `<name>-blockfront.png`...). */
export function loadKit(name: string, glows?: (r: number, g: number, b: number) => boolean): Kit {
  const kit = { ready: false, walk: [], walkf: [], walkb: [], blow: [], block: {}, tall: 1 } as unknown as Kit;
  const files = Object.keys(PICS).filter((k) => k.startsWith(`./spritekit/${name}-`)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const imgs = new Map<string, HTMLImageElement>();
  let left = files.length;
  for (const f of files) {
    const im = new Image();
    im.onload = () => {
      imgs.set(f, im);
      if (--left) return;
      const get = (part: string) => imgs.get(`./spritekit/${name}-${part}.png`)!;
      kit.tall = get('front').height;
      kit.front = frame(get('front'), kit.tall, glows);
      kit.side = frame(get('side'), kit.tall, glows);
      kit.back = frame(get('back'), kit.tall, glows);
      for (const [f2, im2] of imgs) {
        const m = /-(walkf|walkb|walk|blow)(\d+)\.png$/.exec(f2), b = /-block(front|side|back)\.png$/.exec(f2);
        if (m) kit[m[1] as 'walk' | 'walkf' | 'walkb' | 'blow'][+m[2]] = frame(im2, kit.tall, glows);
        if (b) kit.block[b[1] as 'front' | 'side' | 'back'] = frame(im2, kit.tall, glows);
      }
      kit.ready = true;
    };
    im.src = PICS[f];
  }
  return kit;
}
