/**
 * What THE LEECHMAN throws or whirls, placed each frame in the root's space (the card's version is client/leechline.ts, the
 * pose it reads is client/leechpose.ts): THE LINE whirled overhead as a loop of cord with the hook leading, flying out along
 * its lane (the room's aim and length) to the hook, hauled in taut to where its hero was put; the slab of peat held high and
 * heaved down its lane; a fistful of leeches plucked and flung at the red circle; and the ring of foam round its legs in the
 * water. Parts built by leechgear3d.ts. Drawing only.
 */
import * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import { LEECHMAN } from '../../shared/leechtune';
import type { LeechPose } from '../leechpose';
import { LEECH, wetAt } from '../leechstate';
import type { FoeFig } from './goblins3d';
import { FLUNG, FOAM, LINKS, SEGS } from './leechgear3d';
import { LEECH_SCALE, U, type LeechParts } from './leechman3d';

/** The hook's roll in the whirl. */
const HOOKROLL = 0.4;
const clamp = (k: number) => Math.min(1, Math.max(0, k));
const UP = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), V = new THREE.Vector3();

/** A tube mesh stretched from `a` to `b`. */
function span(m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3): void {
  V.subVectors(b, a);
  const len = Math.max(0.001, V.length());
  m.position.addVectors(a, b).multiplyScalar(0.5), m.scale.set(1, len, 1), m.quaternion.setFromUnitVectors(UP, V.divideScalar(len));
}

/** The room's world offset (tiles) turned into the root's own space (a unit is 1 / LEECH_SCALE tile). */
function local(f: FoeFig, dx: number, dz: number, out: THREE.Vector3): THREE.Vector3 {
  const yaw = f.root.rotation.y, c = Math.cos(yaw), s = Math.sin(yaw);
  return out.set((dx * c - dz * s) / LEECH_SCALE, 0, (dx * s + dz * c) / LEECH_SCALE);
}

/** A cord from `a` to `b`, sagging `sag` between, laid along the cord's segments. */
function cord(u: LeechParts, a: THREE.Vector3, b: THREE.Vector3, sag: number): void {
  let prev = A.copy(a);
  const next = new THREE.Vector3();
  for (let i = 0; i < SEGS; i++) {
    const k = (i + 1) / SEGS;
    next.lerpVectors(a, b, k), next.y -= Math.sin(k * Math.PI) * sag;
    u.fx.segs[i].visible = true, span(u.fx.segs[i], prev, next);
    prev = B.copy(next);
  }
}

export function poseFx(f: FoeFig, e: Enemy, u: LeechParts, p: LeechPose, now: number): void {
  const x = u.fx, a = e.attack;
  x.segs.forEach((s) => (s.visible = false)), x.links.forEach((l) => (l.visible = false));
  x.hook.visible = false, x.slab.visible = false, x.pluck.visible = p.pluck > 0, x.flung.forEach((g) => (g.visible = false));
  const live = e.act !== 'dead' && p.mode === 'stand';
  const hand = new THREE.Vector3(), far = new THREE.Vector3();
  if (live && (p.whirl > 0 || p.cast || p.haul > 0 || p.slab || p.fling !== null)) {
    f.root.updateMatrixWorld(true);
    f.wpn.getWorldPosition(hand), f.root.worldToLocal(hand), f.off.getWorldPosition(far), f.root.worldToLocal(far);
  }
  if (live && p.pluck > 0) x.pluck.children.forEach((c, i) => ((c.scale.setScalar(0.6 + p.pluck * 0.4)), (c.rotation.z = Math.sin(now * 14 + i * 2) * 0.5)));
  if (live && p.whirl > 0) {
    // A loop of line whirled over its head, widening, the hook leading.
    const R = (5 + 13 * p.whirl) * U, spin = now * 17, cy = hand.y + 0.1;
    x.links.forEach((l, i) => {
      const an = spin - (i / LINKS) * 3.8;
      l.visible = true, l.position.set(hand.x + Math.cos(an) * R, cy, hand.z + Math.sin(an) * R), l.scale.setScalar(0.014 * (1 - i / (LINKS * 1.5)));
    });
    x.hook.visible = true, x.hook.position.copy(x.links[0].position), x.hook.rotation.set(0, 0, HOOKROLL + Math.sin(spin) * 0.3);
  } else if (live && p.cast && a) {
    // Out along the lane: a line with a little sag, the hook at the end.
    const d = p.cast.d / LEECH_SCALE, rng = (a.range ?? LEECHMAN.line.range!) / LEECH_SCALE, k = clamp(d / rng);
    local(f, a.dx, a.dy, V);
    const end = new THREE.Vector3(V.x * d, 0.22 + (hand.y - 0.22) * (1 - k), V.z * d).add(hand.clone().setY(0));
    cord(u, hand, end, 0.02 + p.cast.slack * 0.25), x.hook.visible = true, x.hook.position.copy(end);
    x.hook.rotation.set(0, Math.atan2(V.x, V.z), 2.6);
  } else if (live && p.haul > 0 && !a) {
    // Hand over hand: the line comes in taut to where the hero was put.
    const end = local(f, LEECH.hookTo.x - e.x, LEECH.hookTo.y - e.y, new THREE.Vector3());
    end.y = 0.25, cord(u, hand, end, 0.02);
  }
  if (live && p.slab) {
    const s = p.slab;
    if (s.held !== undefined) {
      x.slab.visible = true, x.slab.position.addVectors(hand, far).multiplyScalar(0.5).add(V.set(0, 0.1, 0.04)), x.slab.rotation.set(0, 0, Math.sin(now * 9) * 0.03), x.slab.scale.setScalar(0.85 + 0.15 * s.held);
    } else if (s.fly !== undefined && a) {
      local(f, a.dx, a.dy, V);
      const d = ((a.range ?? LEECHMAN.peat.range!) * s.fly) / LEECH_SCALE, h0 = Math.max(hand.y, 0.4);
      x.slab.visible = true, x.slab.position.set(V.x * d, h0 * (1 - s.fly) + 0.1 * s.fly + Math.sin(s.fly * Math.PI) * 0.45, V.z * d + 0.1), x.slab.rotation.set(s.fly * 3, 0, 0), x.slab.scale.setScalar(1 + s.fly * 0.6);
    }
  }
  if (live && p.fling !== null && p.fling < 1 && a) {
    // A handful flung at the red circle: each its own arc, tumbling.
    local(f, a.cx - e.x, a.cy - e.y, V);
    for (let i = 0; i < FLUNG; i++) {
      const k = clamp(p.fling * 1.12 - i * 0.035), g = x.flung[i];
      g.visible = k > 0, g.position.set(hand.x + (V.x + (i - 2.5) * 0.03 - hand.x) * k, hand.y + (0.03 - hand.y) * k + Math.sin(k * Math.PI) * 0.3, hand.z + (V.z + ((i * 5) % 7) * 0.012 - hand.z) * k);
      g.rotation.set(now * 20 + i, now * 14, now * 9);
    }
  }
  ring(f, e, u, p, now);
}

/** Foam round its legs in the water: knee-high in the shallows, chest-high in the deep, a few dots dropping out as it turns. */
function ring(f: FoeFig, e: Enemy, u: LeechParts, p: LeechPose, now: number): void {
  const m = LEECH.map, lv = m ? wetAt(m, e.x, e.y) : 0, wet = lv > 0 && e.act !== 'dead' && p.mode !== 'down' && p.mode !== 'crawl';
  u.fx.ring.visible = wet, u.muds.forEach((g) => (g.visible = !wet));
  if (!wet) return;
  const deep = lv === 2, y = (deep ? (p.mode === 'haulout' ? 14 : 23) : 7) * U, r = (deep ? 14 : 11) * U * 1.3, spin = Math.floor(now * 4);
  u.fx.foam.forEach((d, i) => {
    const an = (i / FOAM) * Math.PI * 2 + now * 0.3;
    d.visible = (i + spin) % 3 !== 0, d.position.set(Math.cos(an) * r, y, Math.sin(an) * r);
  });
  void f;
}
