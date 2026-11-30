/**
 * Test aid (`?route1` only, route1.ts): every class dressed in each weight of armour (and bare), the tiers varied, on
 * one sheet, game size and lit: `await window.__armourSheet()` gives a PNG data URL. Rows are classes; columns bare,
 * then light, medium, heavy in plain, fine, forged, hungry. Drawing only.
 */
import * as THREE from 'three';
import type { ArmourLook } from '../../shared/gearlook';
import type { Tier } from '../../shared/loot';
import { CLASS_KITS, CLASS_ORDER } from '../../shared/tuning';
import { newHero } from '../../sim/hero';
import { dress, type Worn } from './armour3d';
import type { KnightFig } from './knight3d';
import { makeR1, poseR1 } from './route1figs';

const CW = 34, CH = 52, TILT = (36.87 * Math.PI) / 180;
const COLS: [ArmourLook['weight'], Tier][] = [['light', 'plain'], ['medium', 'fine'], ['heavy', 'forged'], ['light', 'forged'], ['medium', 'turning'], ['heavy', 'hungry']];

export function armourSheet(): string {
  const r = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1);
  r.setSize(CW, CH, false);
  r.setClearColor(0x2a2c33, 1);
  const out = document.createElement('canvas');
  (out.width = CW * (COLS.length + 1)), (out.height = CH * CLASS_ORDER.length);
  const x = out.getContext('2d')!;
  // (Glow parts write a clear alpha for the bloom pass: an opaque ground under them so they show as drawn.)
  (x.fillStyle = '#2a2c33'), x.fillRect(0, 0, out.width, out.height);
  const half = (2.9 * Math.cos(TILT)) / 2, cam = new THREE.OrthographicCamera((-half * CW) / CH, (half * CW) / CH, half, -half, 0.1, 50);
  cam.position.set(0, 1.25 + Math.sin(TILT) * 10, Math.cos(TILT) * 10);
  cam.lookAt(0, 1.25, 0);
  CLASS_ORDER.forEach((cls, row) =>
    [null, ...COLS].forEach((c, col) => {
      const weapon = CLASS_KITS[cls][0], a: ArmourLook | null = c ? { weight: c[0], tier: c[1] } : null;
      const w: Worn = { a, l: a, h: a, g: a, f: a, r: a ? { tier: a.tier } : null };
      const f = dress(makeR1(weapon, cls) as KnightFig, w), h = newHero('sheet', 0, 0), scene = new THREE.Scene(), sun = new THREE.DirectionalLight(0xfff0dc, 1.6);
      Object.assign(h, { weapon, fx: 0, fy: 1 });
      poseR1(f, h, 0.4, 0);
      f.root.rotation.y = 0.4;
      sun.position.set(-2, 3, 2);
      scene.add(f.root, new THREE.AmbientLight(0xffffff, 1.1), sun);
      r.render(scene, cam);
      x.drawImage(r.domElement, col * CW, row * CH);
    }),
  );
  r.dispose();
  return out.toDataURL();
}
