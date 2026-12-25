import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { boardOut } from '../src/sim/board';
import type { Enemy, EnemyAttack } from '../src/sim/types';
import { KITS, sortOf, type GobSort } from '../src/client/three/crisp/gobarms';
import { gobShape } from '../src/client/three/crisp/crispgob';
import { CrispGoblin } from '../src/client/three/crisp/crispgobbody';
import { marksOf } from '../src/client/three/crisp/gobmarks';
import { newOdd } from '../src/client/three/crisp/gobheld';
import { odd } from '../src/client/three/crisp/gobodd';
import { WAYS, string } from '../src/client/three/crisp/gobways';
import { newPose, type KP } from '../src/client/three/crisp/pose';
import { ARCHER, SCRAPPER, VARIANTS } from '../src/shared/tuning';

// (Not the switch that asks the page whether the crisp figures are on, nor the camera: each brings the whole view with it.)
vi.mock('../src/client/three/camera3d', () => ({ PITCH: 0.64 }));
vi.mock('../src/client/three/crisp/crispon', () => ({ CRISP: true, CRISP_LAYER: 5, UNDRAWN_LAYER: 6, GRID: { ppu: 20, ox: 0, oy: 0 } }));

// The crisp goblin sorts (docs/design/crisp-figures.md, slice 9): what is drawn agrees with what the room says, and hands stay on weapons.
const SORTS = Object.keys(KITS) as GobSort[];
const swing: Partial<Record<GobSort, EnemyAttack>> = {
  bow: { ...ARCHER.shot, kind: 'shot' } as unknown as EnemyAttack,
  shield: { ...SCRAPPER.stab, kind: 'stab' } as unknown as EnemyAttack,
  lunger: { ...VARIANTS.lunger.stab, kind: 'stab' } as unknown as EnemyAttack,
  heavy: { ...VARIANTS.heavy.swing, kind: 'cleave' } as unknown as EnemyAttack,
};
const start = (s: GobSort): KP => WAYS[s].stand[0][1];
const at = (s: GobSort, t: number): KP => WAYS[s].blow(newPose(), t, swing[s]!, start(s));

describe('crisp goblin sorts', () => {
  it('gives each its own body, and none to those not drawn yet', () => {
    const e = (o: object) => ({ kind: 'scrapper', ...o }) as Enemy;
    expect(sortOf(e({}))).toBe('');
    expect(sortOf(e({ bow: true }))).toBe('bow');
    expect(sortOf(e({ bow: true, variant: 'roofer' }))).toBe('bow');
    expect(sortOf(e({ variant: 'shield' }))).toBe('shield');
    for (const v of ['netter', 'torch', 'hexer', 'drummer', 'banner', 'oiler', 'sapper', 'stoker', 'ironhide']) expect(sortOf(e({ variant: v }))).toBe(v);
    // (The valley's own three go by their part in the pack: shared/vale/foes.ts.)
    expect([sortOf(e({ variant: 'lunger', role: 'runner' })), sortOf(e({ role: 'blower' })), sortOf(e({ variant: 'shield', role: 'rank' })), sortOf(e({ bow: true, role: 'rankbow' }))]).toEqual(['runner', 'blower', 'rank', 'bow']);
    expect(sortOf(e({ kind: 'butcher', name: 'X' }))).toBe('butcher');
    // (Each named one keeps the weapon and the trophy today's figure gives its name.)
    expect(['SKARN', 'MAWL', 'OLD KNUCKLES'].map((name) => marksOf(e({ kind: 'butcher', name })))).toEqual(['named+hook+teeth', 'named+maul+teeth', 'named+cleaver+teeth']);
    for (const o of [{ kind: 'spider' }, { variant: 'planker' }, { boss: { who: 'latch' } }]) expect(sortOf(e(o))).toBe(null);
    expect([sortOf(e({ name: 'X', variant: 'heavy' })), marksOf(e({ name: 'X' }))]).toEqual(['heavy', 'named']);
    expect([marksOf(e({ role: 'blower', elite: ['horn'] })), marksOf(e({ variant: 'ironhide' })), marksOf(e({ variant: 'ironhide', cracked: true }))]).toEqual(['', '', 'bare']);
    expect([marksOf(e({ elite: ['quick'] })), marksOf(e({ elite: ['plated'] })), marksOf(e({ elite: ['plated'], cracked: true }))]).toEqual(['', 'plated', '']);
  });

  it('keeps them all light enough for a phone', () => {
    for (const s of SORTS) expect(gobShape(s).geo.index!.count / 3, s).toBeLessThan(4600);
    for (const m of ['plated', 'gorging', 'horn', 'ember']) expect(gobShape('', m).geo.index!.count / 3, m).toBeLessThan(4600);
    for (const m of ['skulls', 'ears', 'helm', 'teeth']) expect(gobShape('butcher', 'named+hook+' + m).geo.index!.count / 3, m).toBeLessThan(4600);
  });

  it('holds every threat dead still, and has the blow done by the end of the room\'s active time', () => {
    for (const s of Object.keys(swing) as GobSort[]) {
      const a = swing[s]!, hold = at(s, a.windup * 0.45), late = at(s, a.windup * 0.65), hit = at(s, a.windup + a.active);
      expect(late, s).toEqual(hold);
      expect(Math.hypot(...hit.hR.map((v, i) => v - hold.hR[i])), s).toBeGreaterThan(0.25);
      expect(at(s, a.windup + a.active + 1e-4).hR[2], s).toBeCloseTo(hit.hR[2], 2);
    }
  });

  it('puts every sort in every pose with nothing lost: no bone without a place, no foot under the ground', () => {
    for (const s of SORTS) {
      const b = new CrispGoblin(s), w = WAYS[s];
      for (const p of [...w.stand.map(([, k]) => k), w.hurt, w.glare, w.cower, ...(w.ease ? [w.ease] : [])]) {
        b.pose(p);
        for (const [n, o] of Object.entries(b.g)) expect(Number.isFinite(o.position.lengthSq() + o.quaternion.lengthSq()) && Math.abs(o.quaternion.length() - 1) < 1e-3, `${s} ${n}`).toBe(true);
        expect(Math.min(p.fL[1], p.fR[1]), s).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('lets go of what it throws when the room does, and has another by the time it is done', () => {
    for (const [s, kind] of [['netter', 'net'], ['oiler', 'lob']] as const) {
      const a = { kind, windup: 0.8, active: 0.1, recover: 0.8, t: 0 } as unknown as EnemyAttack, o = newOdd(), e = { attack: a } as Enemy, seen: [number, boolean][] = [];
      expect(WAYS[s].has(a), s).toBe(true);
      for (; a.t < 1.7; a.t += 1 / 60) odd(o, e, 'blow', a.t, 1 / 60, 0), seen.push([a.t, o.empty]);
      for (const [t, gone] of seen) if (t < 0.8 - 1e-6) expect(gone).toBe(false);
      expect(seen.find(([t]) => t >= 0.8)![1]).toBe(true), expect(seen.at(-1)![1]).toBe(false);
    }
  });

  it('has the archer\'s string in its fingers till the room looses, and another arrow on it by the end', () => {
    const b = { nock: 1, arrow: true, shiver: 9 }, a = { ...swing.bow!, t: 0 }, e = { attack: a } as Enemy;
    const seen: [number, number, boolean][] = [];
    for (a.t = 0; a.t < a.windup + a.active + a.recover; a.t += 1 / 60) string(b, e, 'blow', false, 1 / 60), seen.push([a.t, b.nock, b.arrow]);
    for (const [t, nock, arrow] of seen) if (t < a.windup) expect([nock, arrow]).toEqual([1, true]);
    expect(seen.find(([t]) => t >= a.windup)!.slice(1)).toEqual([0, false]);
    expect(seen.at(-1)!.slice(1)).toEqual([1, true]);
  });

  it('shows the board in front of it when the room has it stopping blows, and never when it is open', () => {
    const a = { ...swing.shield!, t: 0 }, e = { variant: 'shield', act: 'attack', attack: a } as unknown as Enemy, faces = (p: KP) => p.sh[2] / Math.hypot(...p.sh);
    expect(faces(start('shield'))).toBeGreaterThan(0.95);
    for (a.t = 0.2; a.t < a.windup + a.active + a.recover; a.t += 1 / 60) {
      const out = boardOut(e), f = faces(at('shield', a.t)), left = a.windup + a.active + VARIANTS.shield.after - a.t;
      if (out && left > 0.13) expect(f, `open at ${a.t}`).toBeLessThan(0.3);
      if (!out) expect(f, `shut at ${a.t}`).toBeGreaterThan(0.9);
    }
    for (const p of [WAYS.shield.hurt, WAYS.shield.ease!]) expect(faces(p)).toBeLessThan(0.6);
  });

  it('keeps both hands on a haft and both feet out of the ground through every blow', () => {
    const fist = new THREE.Vector3(), on = new THREE.Vector3(), line = new THREE.Vector3();
    for (const s of ['lunger', 'heavy'] as GobSort[]) {
      const b = new CrispGoblin(s), a = swing[s]!;
      b.grip = 1;
      for (let t = 0; t < a.windup + a.active + a.recover; t += 1 / 30) {
        const p = at(s, t);
        b.pose(p);
        line.fromArray(p.wR).normalize(), fist.copy(b.g.haL.position).sub(b.g.kn.position);
        const off = on.copy(fist).addScaledVector(line, -fist.dot(line)).length();
        expect(off, `${s} at ${t.toFixed(2)}`).toBeLessThan(0.075);
        expect(Math.min(p.fL[1], p.fR[1])).toBeGreaterThanOrEqual(0);
      }
    }
  });
});
