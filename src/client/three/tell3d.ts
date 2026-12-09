/**
 * Route 1's goblin tells (Kyle, 2026-11-29: "maybe we don't give them cones but make them flash a little right before
 * they attack, but keep the big AoE danger for the bigger ones"). A small goblin's ordinary blow (a stab, a running
 * stab, a leap) shows no floor cone; the goblin itself flashes pale in the last moment of its wind-up. The heavies,
 * the butcher, anything round or striped (unblockable), and an archer's line keep their floor shapes.
 */
import * as THREE from 'three';
import { isRound, type Enemy } from '../../sim/types';
import { KV, KV_FLASH, KV_HIT } from './pixmat';

const BIG = new Set(['heavy', 'stoker']);

/** This blow is told by a flash, not a floor shape. (Never the Haulier's: an ironhide by kind, but its pick's wedge is a boss's blow to read off the floor.
 *  Never a champion's signature move, OLD TINES' lane and the rest; never a blow thrown blind, so you can stand clear: sim/confuse.ts.) */
export const quietTell = (e: Enemy) => !!e.attack && e.boss?.who !== 'haulier' && !e.champ && e.attack.aimed !== 'wild' && e.kind === 'scrapper' && !e.bow && !BIG.has(e.variant ?? '') && !e.attack.unblockable && !isRound(e.attack.kind);

/** The figure's fused meshes whitened (or back). */
export function flashFig(root: THREE.Object3D, on: boolean): void {
  const u = root.userData as { kv?: THREE.Mesh[]; lit?: boolean };
  if (!!u.lit === on) return;
  u.kv ??= (() => {
    const out: THREE.Mesh[] = [];
    // (A figure white from a hit this very frame is still one of these: rig.ts flash.)
    root.traverse((o) => ((o as THREE.Mesh).material === KV || (o as THREE.Mesh).material === KV_HIT) && out.push(o as THREE.Mesh));
    return out;
  })();
  for (const m of u.kv) m.material = on ? KV_FLASH : KV;
  u.lit = on;
}
