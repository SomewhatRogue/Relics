/**
 * The goblins in the scenes past the prologue wood's trees (../vignettes.ts), as jointed goblins (Kyle, 2026-12-07:
 * "in the tutorial some of the off screen goblins are still old school pixels"): each scene's goblin is an enemy
 * record already (../vigkit.ts `gob`), so the real goblins' figure and poses play it: feeding, stabbing, struck,
 * dead. cards3d.ts hands them over (`VIG_FOES`) instead of drawing their cards; the rest of a scene (the ox, the
 * fire, the bodies) stays as it is drawn. Drawing only.
 */
import * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import { makeGob } from './gob3d';
import { poseGob } from './gobpose3d';
import { Pool } from './pool3d';
import type { FoeFig } from './goblins3d';

/** This frame's scene goblins: where, and the record to play. */
export const VIG_FOES: { key: string; x: number; y: number; foe: Enemy; hit?: number }[] = [];

export class VigGobs {
  readonly group = new THREE.Group();
  private pool = new Pool<FoeFig>(this.group);
  private last = new Map<string, [number, number, number]>();

  /** Once a frame, after the cards are put (cards3d.ts fills VIG_FOES): each goblin posed where its scene has it. */
  update(t: number, now: number): void {
    this.pool.begin();
    for (const g of VIG_FOES) {
      const e = g.foe, f = this.pool.get(g.key, 'gob' + (e.variant ?? ''), () => makeGob(e));
      if (g.hit !== undefined && g.hit >= 0 && g.hit < 0.3) e.hitAt = t - g.hit;
      // (How far it has walked, for the stride: from where it was last frame.)
      const was = this.last.get(g.key), walked = (was ? was[2] + Math.hypot(g.x - was[0], g.y - was[1]) : 0);
      this.last.set(g.key, [g.x, g.y, walked]);
      if (!poseGob(f, e, t, now, walked)) { f.root.visible = false; continue; }
      f.root.position.set(g.x, f.root.position.y, g.y);
    }
    this.pool.end();
    if (this.last.size > 64) this.last.clear();
  }
}
