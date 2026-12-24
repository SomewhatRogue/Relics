/**
 * What the low view shows past the land's far edge (../lowview.ts): a sky for the hour in flat bands with a few long
 * clouds, and three ranks of hills going into the haze. Painted once a map and hour onto one card far off, drawn by code
 * in the tile look: few tones, hard steps, no gradients. The haze on the land takes the far hills' colour.
 */
import * as THREE from 'three';
import { Rng } from '../../shared/rng';
import type { GameMap } from '../../shared/arena';
import { LOW_FAR, LOWU } from './lowcam3d';

/** Sky bands from the top down, clouds (lit, shade), hills from the farthest to the nearest. Muted: a beautiful but dark world. */
const HOURS: Record<string, { sky: string[]; cloud: [string, string]; hills: string[]; stars?: boolean }> = {
  dawn: { sky: ['#2b3047', '#3d3f56', '#5a4f62', '#7d5f64', '#a37a68', '#c09a76'], cloud: ['#c98f76', '#6e5a68'], hills: ['#76666c', '#4e4d58', '#333943'] },
  day: { sky: ['#3f5468', '#4d6477', '#5f7685', '#748992', '#8c9c9d', '#a3aea7'], cloud: ['#b6bdb4', '#7f8f95'], hills: ['#76878b', '#566a69', '#3b4f49'] },
  dusk: { sky: ['#1f2238', '#322c47', '#513652', '#7a4650', '#a4604a', '#c48650'], cloud: ['#b96a50', '#4a3650'], hills: ['#6a4a55', '#433747', '#2a2b38'] },
  night: { sky: ['#0a0d1a', '#0d1222', '#121a2c', '#182236', '#202c41', '#2a374b'], cloud: ['#2c384c', '#161f30'], hills: ['#253145', '#182232', '#101824'], stars: true },
};
const TW = 768, TH = 224, HORIZON = 176, DIST = LOW_FAR - 24, SPAN = 620;

function paint(hour: keyof typeof HOURS | string, seed: number): HTMLCanvasElement {
  const h = HOURS[hour] ?? HOURS.day, r = new Rng(seed), c = Object.assign(document.createElement('canvas'), { width: TW, height: TH }), g = c.getContext('2d')!;
  const dot = (x: number, y: number, w: number, k: number) => g.fillRect(((x % TW) + TW) % TW, y, w, k);
  // Bands, each edge broken into short steps so it reads as drawn.
  const n = h.sky.length, depth = [0, 44, 80, 110, 134, 156];
  h.sky.forEach((col, i) => {
    g.fillStyle = col;
    g.fillRect(0, depth[i], TW, TH);
    if (i) for (let x = 0; x < TW; ) { const w = 6 + r.int(26); if (r.next() < 0.5) g.fillRect(x, depth[i] - 2, w, 2); x += w; }
  });
  void n;
  if (h.stars) for (let i = 0; i < 130; i++) (g.fillStyle = r.next() < 0.25 ? '#c9d2df' : '#5c6b86'), g.fillRect(r.int(TW), r.int(118), 1, 1);
  // Long flat clouds: a lit top over a shaded belly.
  for (let i = 0; i < 15; i++) {
    const x = r.int(TW), y = 22 + r.int(104), w = 46 + r.int(110), rows = 3 + r.int(4);
    for (let k = 0; k < rows; k++) {
      const inset = Math.abs(k - rows * 0.45) * (6 + r.int(9));
      g.fillStyle = k < rows * 0.45 ? h.cloud[0] : h.cloud[1];
      dot(x + inset + r.int(5), y + k * 2, Math.max(8, w - inset * 2), 2);
    }
  }
  // Hills, far to near: each rank a walk of small steps, the nearest rough with trees.
  h.hills.forEach((col, i) => {
    g.fillStyle = col;
    const amp = [30, 21, 13][i], a = r.next() * 9, b = r.next() * 9;
    for (let x = 0; x < TW; x += 2) {
      const u = (x / TW) * Math.PI * 2, y = Math.sin(u * 2 + a) * 0.5 + Math.sin(u * 5 + b) * 0.3 + Math.sin(u * 11 + a * b) * 0.2;
      const top = Math.round((HORIZON - amp * (0.62 + y * 0.5) + i * 3) / 2) * 2 - (i === 2 ? r.int(2) * 2 : 0);
      g.fillRect(x, top, 2, TH - top);
    }
  });
  return c;
}

export class LowSky {
  readonly group = new THREE.Group();
  private mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private key = '';

  constructor() {
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(SPAN, (SPAN * TH) / TW), new THREE.MeshBasicMaterial({ fog: false }));
    this.mesh.frustumCulled = false;
    this.group.add(this.mesh);
    this.group.visible = false;
  }

  /** Each frame in the low view: the right hour's painting, held far off, sliding a little as you go sideways. */
  update(map: GameMap, eye: THREE.Vector3): void {
    this.group.visible = true;
    const hour = map.theme.time ?? (map.theme.day ? 'day' : 'night'), key = hour + map.name + map.w;
    if (key !== this.key) {
      this.key = key;
      this.mesh.material.map?.dispose();
      const t = new THREE.CanvasTexture(paint(hour, map.w * 31 + map.h));
      (t.magFilter = t.minFilter = THREE.NearestFilter), (t.generateMipmaps = false);
      (this.mesh.material.map = t), (this.mesh.material.needsUpdate = true);
      LOWU.uHaze.value.set((HOURS[hour] ?? HOURS.day).hills[0]);
    }
    const per = SPAN / TW;
    this.mesh.position.set(eye.x * 0.94 + map.w * 0.03, eye.y * 0.8 + (HORIZON - TH / 2) * per - 1, eye.z - DIST);
  }

  off(): void {
    this.group.visible = false;
  }
}
