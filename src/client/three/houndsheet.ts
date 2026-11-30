/**
 * Test aid (`?route1` only, route1.ts): every breed's jointed hound in each pose on one sheet, game size and lit, for
 * checking by eye: `await window.__houndSheet()` gives a PNG data URL. Rows are breeds (coat and white varied), columns
 * poses. Drawing only.
 */
import * as THREE from 'three';
import { BREEDS, type HoundLook } from '../../shared/houndlook';
import type { Hound } from '../../sim/types';
import type { Mood } from '../hound';
import type { OwnIdle } from '../houndidle';
import { makeHoundR1 } from './hound3dr1';
import { poseHoundR1, type HoundDo } from './houndpose3dr1';

const CW = 48, CH = 34, TILT = (36.87 * Math.PI) / 180;
const POSES: [string, Partial<Hound>, HoundDo, number][] = [
  ['stand', {}, {}, 0], ['trot', { moving: true }, {}, 1.2], ['gallop', { state: 'run', moving: true }, {}, 1.9],
  ['sit', {}, { mood: { sit: true, wag: true } as Mood }, 0], ['lie', { down: true }, {}, 0], ['sniff', {}, { idle: { id: 'sniff' as OwnIdle, t: 1 } }, 0],
  ['scratch', {}, { idle: { id: 'scratch' as OwnIdle, t: 0.8 } }, 0], ['belly', {}, { mood: { belly: true } as Mood }, 0],
  ['bow', {}, { mood: { bow: true, wag: true } as Mood }, 0], ['stick', {}, { mood: { stick: true, happy: true } as Mood }, 0], ['fled', { state: 'fled', moving: true }, {}, 1.4],
];

export function houndSheet(): string {
  const looks: HoundLook[] = BREEDS.flatMap((breed, i) => [{ breed, coat: i % 3, mark: 'none', name: '' }, { breed, coat: (i + 2) % 3, mark: i % 2 ? 'both' : 'blaze', name: '' }] as HoundLook[]);
  const r = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1);
  r.setSize(CW, CH, false);
  r.setClearColor(0x2a2c33, 1);
  const out = document.createElement('canvas');
  (out.width = CW * POSES.length), (out.height = CH * looks.length);
  const x = out.getContext('2d')!;
  const half = (1.1 * Math.cos(TILT)) / 2, cam = new THREE.OrthographicCamera((-half * CW) / CH, (half * CW) / CH, half, -half, 0.1, 50);
  cam.position.set(0, 0.45 + Math.sin(TILT) * 10, Math.cos(TILT) * 10);
  cam.lookAt(0, 0.45, 0);
  looks.forEach((l, row) =>
    POSES.forEach(([, d, o, walked], col) => {
      const f = makeHoundR1(l), scene = new THREE.Scene(), sun = new THREE.DirectionalLight(0xfff0dc, 1.6);
      const hound = { x: 0, y: 0, fx: 1, fy: 0.35, state: 'heel', target: 0, t: 0.3, next: 0, back: 0, bites: 0, moving: false, ...d } as Hound;
      for (let k = 0; k < 4; k++) poseHoundR1(f, hound, walked * k, 2 + k * 0.1, o);
      sun.position.set(-2, 3, 2);
      scene.add(f.root, new THREE.AmbientLight(0xffffff, 1.1), sun);
      r.render(scene, cam);
      x.drawImage(r.domElement, col * CW, row * CH);
    }),
  );
  r.dispose();
  return out.toDataURL();
}
