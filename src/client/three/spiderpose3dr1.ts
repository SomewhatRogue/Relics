/**
 * Route 1's spiders posed (on top of foepose3d.ts, which still does the dead, the flash and the stun stars).
 *  - Walking: the tetrapod gait, L1 R2 L3 R4 against R1 L2 R3 L4; each leg lifts at the knee, swings forward, plants,
 *    then drags back under the body, driven by the distance walked so the feet keep to the floor. The body bobs.
 *  - Idle: legs settled, a slow twitch. Pounce and bite: rear back with the front pair raised, then lunge low.
 *    Spit: the abdomen tipped up and forward. The nest only breathes.
 */
import type { Enemy } from '../../sim/types';
import type { FoeFig } from './goblins3d';
import { poseFoe } from './foepose3d';
import type { SpiderLeg } from './spider3dr1';

const clamp = (k: number) => Math.min(1, Math.max(0, k));
const ease = (k: number) => 1 - (1 - clamp(k)) ** 2;

export function poseSpiderR1(f: FoeFig, e: Enemy, t: number, now: number, walked: number): boolean {
  if (!poseFoe(f, e, t, now, walked)) return false;
  // (Dead: death3d.ts has it, through poseFoe.)
  if (e.act === 'dead') return true;
  const u = f.root.userData as { spiderLegs?: SpiderLeg[]; baseScale?: number };
  const legs = u.spiderLegs ?? [], base = u.baseScale ?? 1;
  if (e.kind === 'nest') {
    // A slow swell, the eggs inside working.
    const b = 1 + 0.04 * Math.sin(now * 1.6);
    f.root.scale.set(base * b, base * (1 + 0.06 * Math.sin(now * 1.6)), base * b);
    return true;
  }
  f.root.scale.setScalar(base);
  f.tor.rotation.set(0, 0, 0);
  if (e.act === 'stunned' || e.act === 'pinned' || (e.air ?? 0) > 0) {
    for (const L of legs) (L.hip.rotation.x = L.hip.rotation.x * 0, L.knee.rotation.x = -0.5);
    return true;
  }
  const a = e.attack, attacking = !!a && e.act === 'attack';
  const id = e.id * 1.7;
  for (const [i, L] of legs.entries()) {
    const j = i % 4, setA = (j % 2 === 0) === (L.side > 0);
    const yaw = L.side * (Math.PI / 2 - L.fwd);
    let swing = 0, lift = 0;
    if (e.moving && e.act === 'chase' && !attacking) {
      const ph = walked * 11 + (setA ? 0 : Math.PI);
      swing = Math.sin(ph) * 0.38;
      lift = Math.max(0, Math.cos(ph));
    } else {
      // Settled, one leg at a time giving a small twitch.
      const tw = Math.max(0, Math.sin(now * 1.3 + id + i * 2.1) - 0.93) * 6;
      swing = 0.04 * Math.sin(now * 0.9 + i + id);
      lift = tw * 0.5;
    }
    L.hip.rotation.y = yaw - L.side * swing;
    L.hip.rotation.x = -0.35 * lift;
    L.knee.rotation.x = -0.9 * lift;
  }
  if (e.moving && e.act === 'chase' && !attacking) {
    f.mid.position.y += 0.025 * Math.abs(Math.sin(walked * 22));
    f.mid.rotation.z = 0.04 * Math.sin(walked * 11);
  } else f.mid.position.y += 0.008 * Math.sin(now * 1.8 + id);
  if (a && attacking) attack(f, legs, a.kind, a.t, a.windup, a.active);
  return true;
}

function attack(f: FoeFig, legs: SpiderLeg[], kind: string, at: number, windup: number, active: number): void {
  const wk = clamp(at / windup), winding = at < windup;
  if (kind === 'spit') {
    // The abdomen tipped up and forward over the thorax, held, then let down.
    const k = winding ? ease(wk) : 1 - ease((at - windup) / Math.max(0.05, active + 0.2));
    f.tor.rotation.x = 0.9 * k;
    f.mid.rotation.x = -0.25 * k;
    f.mid.position.y += 0.06 * k;
    return;
  }
  if (kind !== 'pounce' && kind !== 'bite') return;
  const hit = clamp((at - windup) / Math.max(0.05, active));
  // Rearing back with the front pair raised over the wind-up, then a low lunge with them reaching out.
  const rear = winding ? ease(wk) : 0, lunge = winding ? 0 : 1 - 0.4 * hit;
  f.mid.rotation.x = -0.45 * rear + 0.3 * lunge;
  f.mid.position.z = -0.12 * rear + 0.3 * lunge;
  f.mid.position.y += 0.1 * rear - 0.06 * lunge;
  f.tor.rotation.x = 0.2 * rear;
  for (const [i, L] of legs.entries()) {
    if (i % 4 !== 0) continue;
    L.hip.rotation.x = -1.1 * rear - 0.3 * lunge;
    L.knee.rotation.x = -0.5 * rear;
    L.hip.rotation.y -= L.side * 0.3 * lunge;
  }
}
