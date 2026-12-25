import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { across, asking, noteFallen } from '../src/client/three/crisp/fallen';
import { Walker } from '../src/client/three/crisp/gait';
import { V } from '../src/client/three/crisp/kit';
import { Borne } from '../src/client/three/crisp/borne';
import { CrispCleric } from '../src/client/three/crisp/crispcleric';
import { CrispKnight } from '../src/client/three/crisp/crispknightbody';
import { CrispMage } from '../src/client/three/crisp/crispmage';
import { CrispRanger } from '../src/client/three/crisp/crispranger';
import { CrispRogue } from '../src/client/three/crisp/crisprogue';
import { shieldBack, type KnightKit } from '../src/client/three/crisp/knightarms';
import { CHARGE_K, DAZED_K, DUG_K, STRUCK_K, WINCE_K } from '../src/client/three/crisp/knighthurt';
import { KNIGHT_KITS } from '../src/client/three/crisp/knightkits';
import { ownPose, type Now } from '../src/client/three/crisp/knightmoves';
import { KnightWoes } from '../src/client/three/crisp/knightwoes';
import { copyP, newPose, type KP } from '../src/client/three/crisp/pose';
import { FELL, beatDown } from '../src/client/three/vale/fell';
import { newHero } from '../src/sim/hero';
import type { Hero } from '../src/sim/types';

vi.mock('../src/client/three/crisp/crispon', () => ({ CRISP: true, CRISP_LAYER: 5, UNDRAWN_LAYER: 6, GRID: { ppu: 20, ox: 0, oy: 0 } }));
vi.mock('../src/client/three/camera3d', () => ({ PITCH: (36.87 * Math.PI) / 180 }));

// The crisp heroes when it goes badly (crisp/fallen.ts, knightwoes.ts, borne.ts): down, helped up, hit, charging, a goblin overhead, hung by the ankle.
type Kit = Hero['weapon'];
const KITS: Kit[] = ['sword', 'greatsword', 'spear', 'longbow', 'shortbow', 'crossbow', 'daggers', 'rapier', 'poisoner', 'wand', 'staff', 'spellblade', 'mace', 'censer', 'flail'];
const man = (w: Kit, o: Partial<Hero> = {}): Hero => Object.assign(newHero('one', 0, 0), { weapon: w, fx: 0, fy: -1 }, o);
/** A kit's body, and what poses it: his own moves first, then what is the same for all (as crispheroes.ts goes about it). */
function make(w: Kit) {
  const b = ['sword', 'greatsword', 'spear'].includes(w) ? new CrispKnight(w as KnightKit) : w === 'longbow' || w === 'shortbow' || w === 'crossbow' ? new CrispRanger(w) : w === 'daggers' || w === 'rapier' || w === 'poisoner' ? new CrispRogue(w) : w === 'wand' || w === 'staff' || w === 'spellblade' ? new CrispMage(w) : new CrispCleric(w as 'mace');
  const p = newPose(), woes = new KnightWoes(), borne = new Borne(), walk = new Walker();
  const at = (h: Hero, now: number): { key: string; p: KP } => {
    const n: Now = { h, u: {}, walk, full: 4, now, peace: true, swing: () => ({ windup: 0.1, active: 0.1, recover: 0.2 }), was: newPose(), woes }, key = borne.pose(p, b instanceof CrispKnight ? ownPose(p, n) : b.moves.pose(p, n), h, now, walk, 4);
    if (key) b.pose(p, Borne.full(h));
    return { key, p };
  };
  return { b, at };
}
const lowest = (b: { g: Record<string, THREE.Bone> }): number => Math.min(...['pel', 'ch', 'hd', 'ftR', 'ftL', 'uaL', 'uaR'].map((k) => b.g[k].position.y));
const sane = (p: KP): boolean => Object.values(p).every((a: number[]) => a.every(Number.isFinite));

describe('a crisp hero down', () => {
  it('has a pose of his own for all of it, whatever he fights with, and is never under the ground', () => {
    for (const w of KITS) {
      const { b, at } = make(w);
      at(man(w), 9.9);
      for (let t = 0; t < 8; t += 0.05) {
        const { key, p } = at(man(w, { act: 'down', actT: t, bleeding: true }), 10 + t);
        expect(key, `${w} at ${t}`).toBe('down');
        expect(sane(p), w).toBe(true);
        expect(lowest(b), `${w} at ${t.toFixed(2)}`).toBeGreaterThan(-0.02);
        if (t > 0.5) expect(b.g.ch.position.y, w).toBeLessThan(0.45);
      }
      // Up again: from where he lay, by way of a knee, and on his feet in well under a second.
      expect(at(man(w), 18.05).key, w).toBe('rise');
      expect(at(man(w), 18.9).key, w).not.toBe('rise');
      expect(b.g.ch.position.y, w).toBeGreaterThan(0.6);
    }
  });

  it('puts a hand up well over the grass while a friend can still lift him, and not once he is out', () => {
    expect(Math.max(...Array.from({ length: 40 }, (_, i) => asking(i / 10)))).toBe(1);
    for (const w of KITS) {
      const high = (o: Partial<Hero>): number[] => { const { b, at } = make(w); return Array.from({ length: 80 }, (_, i) => { at(man(w, { act: 'down', actT: i / 20, ...o }), 10 + i / 20); return V(0, -0.29, 0).applyMatrix4(b.g.faL.matrix).y; }); };
      expect(Math.max(...high({ bleeding: true }).slice(20)), w).toBeGreaterThan(0.8);
      const out = high({ bleeding: true, out: true }).slice(20);
      expect(Math.max(...out), w).toBeLessThan(0.7);
      expect(Math.max(...out) - Math.min(...out), w).toBeLessThan(1e-6);
    }
  });

  it('lies the length of him across the picture, whichever way he faced', () => {
    for (let a = -7; a < 7; a += 0.1) expect(Math.abs(Math.sin(across(a)))).toBeLessThan(0.3);
  });

  it('sits up by as much as his friend has done, who kneels to him', () => {
    for (const w of KITS) {
      const down = make(w), by = make(w), chest = (k: number): number => {
        const o = man(w, { id: 'two', act: 'down', actT: 5, bleeding: true, raiser: 'one', pickT: 2.5 * k, x: 1, y: 0 }), h = man(w);
        noteFallen([h, o], 20);
        expect(by.at(h, 20).key, w).toBe('help');
        expect(by.b.g.pel.position.y, w).toBeLessThan(0.62);
        return down.at(o, 20), down.b.g.ch.position.y;
      };
      const [a, b, c] = [chest(0), chest(0.5), chest(1)];
      expect(b, w).toBeGreaterThan(a), expect(c, w).toBeGreaterThan(b);
      noteFallen([], 21);
      expect(by.at(man(w), 21).key, w).not.toBe('help');
    }
  });

  it('beats the grass flat round each of them, and it springs up after', () => {
    const lies = [man('sword', { act: 'down', actT: 1, x: 5, y: 6 }), man('mace', { id: 'two', act: 'down', actT: 1, x: 9, y: 6 }), man('wand', { id: 'three', x: 1, y: 1 })];
    beatDown(lies, 0.016), beatDown(lies, 0.016);
    expect(FELL.uFell.value.filter((v) => v.z > 0.9).map((v) => [v.x, v.y]).sort()).toEqual([[5, 6], [9, 6]]);
    for (let i = 0; i < 120; i++) beatDown([], 0.016);
    expect(FELL.uFell.value.every((v) => v.z === 0)).toBe(true);
  });
});

describe('the crisp Warrior hit, and going in', () => {
  it('rocks back on one foot, and charges low with his legs driving, with every weapon', () => {
    for (const w of ['sword', 'greatsword', 'spear'] as const) {
      const { at } = make(w), hit = copyP(newPose(), at(man(w, { act: 'hurt', actT: 0.04, actDur: 0.25 }), 5).p);
      expect(hit.fL[1], w).toBeGreaterThan(0.1), expect(hit.fR[1], w).toBe(0), expect(hit.ch[0], w).toBeLessThan(-0.2);
      const { b } = make(w), woes = new KnightWoes(), walk = new Walker(), p = newPose(), apart: number[] = [];
      for (let i = 0; i < 24; i++) walk.move(0, i * 0.18, 0, 1, 1 / 60, 4, true), expect(woes.pose(p, man(w, { act: 'bash', actT: i / 60 }), 5 + i / 60, walk, 4, KNIGHT_KITS[w].guard)).toBe('charge'), b.pose(p), apart.push(Math.abs(p.fL[2] - p.fR[2]));
      expect(Math.max(...apart), w).toBeGreaterThan(0.5), expect(p.ch[0], w).toBeGreaterThan(0.5), expect(p.pel[1], w).toBeLessThan(0.8);
    }
  });

  it('keeps his fist behind the face of his shield in every pose with one', () => {
    for (const kit of ['sword', 'spear'] as const) {
      const b = new CrispKnight(kit), k = KNIGHT_KITS[kit], inv = new THREE.Matrix4(), bad: string[] = [];
      const all: [string, KP][] = [['guard', k.guard], ['ease', k.ease], ['struck', STRUCK_K[kit]], ['wince', WINCE_K[kit]], ['dazed', DAZED_K[kit]], ['charge', CHARGE_K[kit]], ['dug', DUG_K[kit]], ...k.blows.flatMap((q, i): [string, KP][] => [[`coil ${i}`, q.coil], [`settle ${i}`, q.settle], ...q.cut.map((c, j): [string, KP] => [`cut ${i}.${j}`, c[1]])])];
      for (const [say, p] of all) {
        b.pose(p), inv.copy(b.g.sh.matrix).invert();
        for (const y of [-0.27, -0.34]) { const v = V(0, y, 0).applyMatrix4(b.g.faL.matrix).applyMatrix4(inv); if (v.z + 0.07 > shieldBack(v.x, v.y) + 0.02) bad.push(`${kit} ${say} ${(v.z + 0.07 - shieldBack(v.x, v.y)).toFixed(3)}`); }
      }
      expect(bad).toEqual([]);
    }
  });
});

describe('any crisp hero, his hands full or his feet off the ground', () => {
  it('carries, slams and hangs in poses of his own', () => {
    for (const w of KITS) {
      const { b, at } = make(w), hand = (s: 'R' | 'L') => V(0, -0.29, 0).applyMatrix4(b.g['fa' + s].matrix).y;
      expect(at(man(w, { act: 'carry', actT: 1, carrying: 3 }), 5).key, w).toBe('carry');
      expect(Math.min(hand('R'), hand('L')), w).toBeGreaterThan(b.g.hd.position.y);
      expect(at(man(w, { act: 'slam', actT: 0.31 }), 6).key, w).toBe('slam');
      expect(Math.max(hand('R'), hand('L')), w).toBeLessThan(0.8);
      expect(at(man(w, { act: 'stun', actT: 1, hoisted: true, netUntil: 99 }), 7).key, w).toBe('hung');
      expect(b.g.hd.position.y, w).toBeLessThan(b.g.pel.position.y), expect(b.g.ftR.position.y, w).toBeGreaterThan(2);
      expect(at(man(w, { act: 'stun', actT: 1 }), 8).key, w).toBe('dazed');
    }
  });
});
