/**
 * Route 1's posing engine (`?route1`), shared by every jointed figure (knight3d.ts, rogue3d.ts): a whole-body pose
 * set by numbers, feet planted (the knees solve to them) and lifted when they move, blows on the room's own clock
 * (sim/hero.ts currentSwing) as coil, cut, held impact and recovery, each starting from wherever the last left off;
 * poses held on a 20-a-second step like pixel art; a tapered trail along the blade's real path; facing in 8 directions.
 * A figure's moves are its MoveSet (knightpose3d.ts, roguepose3d.ts). Drawing only.
 */
import { stanceView } from '../counterview';
import * as THREE from 'three';
import type { Hero } from '../../sim/types';
import { HERO, SLIDE, STOW, WEAPONS } from '../../shared/tuning';
import { currentSwing } from '../../sim/hero';
import type { KnightFig } from './knight3d';
import { runPose, type Gait } from './knightrun3d';
import { reach } from './armik3d';
import { answerMove, catchFlash, isAnswer, skillPose } from './skillrig3d';

/**
 * A whole-body pose. Arms: upper arm x/y/z, forearm x (elbows fold forward: 0 or less); the weapon hand's tilt and
 * roll, the off hand's tilt (a shield ignores it: kept upright). Body: the shoulders' turn, the lean, the hips forward
 * (lunge) and down (crouch), and their own turn. Feet: where the left (front) and right are planted, forward of the
 * hips' rest spot, and how far each is off the ground.
 */
export interface Pose {
  rx: number; ry: number; rz: number; rf: number; hx: number; hz: number;
  lx: number; ly: number; lz: number; lf: number; ox: number;
  yaw: number; lean: number; lunge: number; crouch: number; hips: number;
  legF: number; legB: number; liftF: number; liftB: number;
  /** Stance width (each foot out from under its hip) and how far the rear foot turns out: a fighting stance's base. */
  wide: number; turn: number;
  /** The hips dipping to one side (a run's landing leg), the shoulders tilting the other way. */
  roll: number;
}
export const P = (o: Partial<Pose>): Pose => ({ rx: 0, ry: 0, rz: 0, rf: 0, hx: 0, hz: 0, lx: 0, ly: 0, lz: 0, lf: 0, ox: 0, yaw: 0, lean: 0, lunge: 0, crouch: 0, hips: 0, legF: 0, legB: 0, liftF: 0, liftB: 0, wide: 0, turn: 0, roll: 0, ...o });

/** A blow: coil (anticipation) and strike (impact). `step`: the coil moves the feet too. `hand`: whose blade trails. */
export interface Move {
  coil: Pose; strike: Pose; step?: boolean; hand?: 'R' | 'L'; width?: number; trail?: boolean;
  /** The trail drawn this much wider than the blade (a short claw's rake), and kept this long after the cut (s). */
  fat?: number; linger?: number;
  /** Poses the blow passes through between coil and strike (a big arc: up over the head and down through), evenly. */
  via?: Pose[];
}
export interface MoveSet {
  guard: Pose; block: Pose;
  /** Running, the arms carried this way instead of the guard's. */
  carry: Partial<Pose>;
  /** Its own run: the arms at a sprint and how hard each pumps (knightrun3d.ts RunStyle); `gait`, its sprint's gait. */
  sprint?: Partial<Pose>; pump?: [number, number];
  /**
   * Where the weapons go when he sprints (Kyle, 2026-11-29: "put it away as you start sprinting and take it out at the
   * finish, or when you dash attack"): the right hand's and the left's, each [x, y, z, rx, ry, rz] on the body (a
   * hip, the back), and how the empty arms then run (a sprinter's, unless given: a shield stays on its arm).
   */
  stow?: { R?: number[]; L?: number[]; sprint?: Partial<Pose>; pump?: [number, number] };
  gait?: Partial<Gait>;
  /** The kit's own jog gait, over the common one (knightrun3d.ts RunStyle.jog). */
  jog?: Partial<Gait>;
  /**
   * How far the legs swing and lift (1 as they are): a long robe keeps them in (Kyle, 2026-11-30, the Mage running:
   * "seeing some feet under is okay but it's coming out from the robe, which looks weird").
   */
  reach?: number;
  cuts: Move[];
  /** The held attack: what it looks like held (`now`, the hero) and let go. */
  charge: (h: Hero, now: number) => Pose;
  heavy: Move;
  /** The off arm carries a shield: kept upright, face forward. */
  shield?: boolean;
}

/** Walking while an attack is held: short, careful steps, feet low, no bounce (any speed: never the run). */
const HELD_WALK = { cycle: 1.2, down: 0.62, lift: 0.06, bob: 0.008, lean: 0, drop: 0.06 };

/** Pose steps a second; how long the impact holds, seconds; the model's scale. */
const STEP = 20, HOLD = 0.1, EIGHTH = Math.PI / 4;
const clamp = (k: number) => Math.min(1, Math.max(0, k));
export const easeOut = (k: number) => 1 - (1 - clamp(k)) ** 3;
const step = (t: number) => Math.floor(t * STEP) / STEP;
export function mix(a: Pose, b: Pose, k: number): Pose {
  const o = { ...a };
  for (const key of Object.keys(a) as (keyof Pose)[]) o[key] = a[key] + (b[key] - a[key]) * k;
  return o;
}
/** `t` (0 to 1) of the way along a path of poses, each leg of it an equal share, eased within (a blade keeps its speed). */
function along(path: Pose[], t: number): Pose {
  const n = path.length - 1, x = clamp(t) * n, i = Math.min(n - 1, Math.floor(x));
  return mix(path[i], path[i + 1], x - i);
}

/** As mix, with a foot that has somewhere to go lifted on the way (a step, not a slide). */
function stepTo(a: Pose, b: Pose, k: number): Pose {
  const o = mix(a, b, k), arc = Math.sin(Math.PI * clamp(k));
  o.liftF += arc * Math.min(0.14, Math.abs(b.legF - a.legF) * 0.45);
  o.liftB += arc * Math.min(0.14, Math.abs(b.legB - a.legB) * 0.45);
  return o;
}

function apply(f: KnightFig, p: Pose, base: THREE.Vector3, shield: boolean): void {
  f.aR.rotation.set(p.rx, p.ry, p.rz);
  f.foreR.rotation.set(Math.min(0, p.rf), 0, 0);
  f.held.rotation.set(p.hx, 0, p.hz);
  f.aL.rotation.set(p.lx, p.ly, p.lz);
  f.foreL.rotation.set(Math.min(0, p.lf), 0, 0);
  // A shield kept upright, its face forward, whatever the arm does (its rim a little forward); a blade as the hand turns.
  f.off.rotation.set(shield ? -(p.lx + Math.min(0, p.lf)) - 0.12 : p.ox, 0, 0);
  f.body.rotation.y = p.yaw;
  f.mid.rotation.set(p.lean, 0, -p.roll * 0.5);
  // The head kept upright and looking where he goes: against most of the body's twist, lean and tilt.
  f.head.rotation.set(-p.lean * 0.5, -p.yaw * 0.5, p.roll * 0.5);
  f.mid.position.set(base.x, base.y - p.crouch, base.z + p.lunge);
  // The hips go where the middle goes but don't lean; they turn with the leading leg.
  f.pelvis.position.copy(f.mid.position);
  f.pelvis.rotation.set(0, p.hips + p.yaw * 0.3, p.roll);
  ik(f, 0, p.legF - p.lunge, HIP - p.crouch - p.liftF, 0.06 + p.wide);
  ik(f, 1, p.legB - p.lunge, HIP - p.crouch - p.liftB, -0.06 - p.wide);
  // The rear foot (whichever is behind; a passing step hands it over smoothly) turned out, its knee with it: the
  // fighting stance's base (lead foot at the foe, rear foot out about 45 degrees, feet about shoulder width).
  const behind = (d: number) => Math.min(1, Math.max(0, d / 0.2)) * p.turn;
  f.legs[0].rotation.y = behind(p.legB - p.legF);
  f.legs[1].rotation.y = -behind(p.legF - p.legB);
  f.root.userData.last = p;
}

/**
 * The sprint slide (sim/slide.ts) made from a kit's first blow: dropped low into it with the lead leg shot out ahead and
 * the back knee folded under, skidding in; the cut from there; and held low after, as the room holds him.
 */
function slideMove(m: Move): Move {
  const low = { crouch: 0.3, legF: 0.52, legB: -0.3, liftF: 0, liftB: 0, wide: 0.04, turn: 0 };
  return { ...m, coil: { ...m.coil, ...low, crouch: 0.26, lean: m.coil.lean - 0.06, lunge: 0 }, strike: { ...m.strike, ...low, lean: m.strike.lean + 0.06, lunge: 0.08 }, step: true };
}

/** Standing with the weapons away: hands hanging easy (a hand that still holds something, a shield, keeps its guard). */
function easy(set: MoveSet): Pose {
  const g = set.guard, R = { rx: 0.08, ry: 0, rz: -0.1, rf: -0.3, hx: 0, hz: 0 }, L = { lx: 0.08, ly: 0, lz: 0.1, lf: -0.3, ox: 0 };
  return { ...g, ...R, ...(set.stow?.L ? L : {}), yaw: g.yaw * 0.4, crouch: 0.02, lean: 0.03 };
}

/**
 * A sprinter's empty arms: elbows near square, pumping from the shoulder (the stowed run's). The swing centred a little
 * behind the body, so a forward hand comes up to the chest and no further (Kyle, 2026-12-06: "arms pump too much").
 */
const SPRINTER: Partial<Pose> = { rx: -0.12, rz: -0.1, rf: -1.5, hx: 0, lx: -0.12, lz: 0.1, lf: -1.5, ox: 0 };
/** A jogger's empty arms: elbows bent a little past square, hands carried low at the waist, not hanging straight. */
const JOGGER: Partial<Pose> = { rx: 0.05, rz: -0.08, rf: -1.15, hx: 0, lx: 0.05, lz: 0.08, lf: -1.15, ox: 0 };
/** How hard empty arms pump when a kit doesn't say (was 0.7: the Rogue's and Ranger's arms flailed). */
const STOWED_PUMP: [number, number] = [0.36, 0.36];
/** The jog's arms with the weapons away: the jogger's, the left only when it is empty too (not a shield or a coil). */
function jogArms(set: MoveSet): Partial<Pose> {
  if (set.stow?.sprint) return {};
  const { lx, lz, lf, ...right } = JOGGER;
  return set.stow?.L ? right : JOGGER;
}
/** Sprinting this long at full pace puts the weapons away; the put-away and the draw take this long (s). */
const STOW_TIME = 0.3, DRAW_TIME = 0.14;

type Stow = { stowT?: number; stillT?: number; stowAt?: number; drawAt?: number; fightAt?: number; stowed?: boolean; stowR?: THREE.Object3D; stowL?: THREE.Object3D };

/**
 * Weapons away while he sprints, and kept away (Kyle, 2026-11-29: "it can stay away until you attack next") until he
 * attacks, holds or guards. Put away: the hand reaches to the hip or back, the weapon goes onto it halfway, the hand
 * comes back (STOW_TIME). Drawn: in the hand at once, the arm starting from where it hung and swinging into the blow
 * (DRAW_TIME), so the draw is the start of the cut. The stowed copies are the hand's own meshes, cloned once onto the
 * body where the kit carries them. True while stowed (or going).
 */
/**
 * In town, where nothing fights (view3d.ts sets it each frame): weapons go away as soon as you're at ease, walking or
 * standing (Kyle, 2026-11-30: "not certain wizard etc are putting their things away while in town"); out on a job, after
 * a while still or at a sprint as before.
 */
export const PEACE = { on: false };

function stowing(f: KnightFig, h: Hero, now: number, v: number, set: MoveSet): boolean {
  const u = f.root.userData as Stow;
  // (A sprint is near the kit's own top pace: the Mage's wand and the greatsword are slower than the rest.)
  const sprinting = !!set.stow && h.moving && h.act === 'idle' && !h.blocking && v > 0.8 * fullPace(f, h);
  // Put away after a while at a sprint, or standing at ease a while (STOW in tuning.ts; Kyle 2026-11-29).
  const still = !!set.stow && !h.moving && h.act === 'idle' && !h.blocking;
  if (sprinting && !u.stowed && u.stowAt === undefined) (u.stowT ??= now);
  else if (!sprinting) u.stowT = undefined;
  if (still && !u.stowed && u.stowAt === undefined) (u.stillT ??= now);
  else if (!still) u.stillT = undefined;
  const due = (PEACE.on && !!set.stow && h.act === 'idle' && !h.blocking && now - (u.fightAt ?? -9) > 2) || (u.stowT !== undefined && now - u.stowT >= STOW.sprint) || (u.stillT !== undefined && now - u.stillT >= STOW.still);
  if (due && u.stowAt === undefined && !u.stowed) u.stowAt = now;
  if (u.stowAt !== undefined && now - u.stowAt >= STOW_TIME / 2) (u.stowed = true);
  if (u.stowAt !== undefined && now - u.stowAt >= STOW_TIME) u.stowAt = undefined;
  // Fighting draws it at once.
  if ((h.act !== 'idle' && h.act !== 'carry') || h.blocking) {
    u.fightAt = now;
    if (u.stowed || u.stowAt !== undefined) u.drawAt = now;
    Object.assign(u, { stowed: false, stowAt: undefined, stowT: undefined, stillT: undefined });
  }
  const place = (hand: THREE.Object3D, at: number[] | undefined, key: 'stowR' | 'stowL') => {
    if (!at) return;
    if (!u[key]) {
      const c = hand.clone(true);
      c.position.set(at[0], at[1], at[2]);
      c.rotation.set(at[3], at[4], at[5]);
      f.body.add(c);
      u[key] = c;
    }
    u[key]!.visible = !!u.stowed;
    hand.visible = !u.stowed;
  };
  f.held.visible = f.off.visible = true;
  place(f.held, set.stow?.R, 'stowR');
  place(f.off, set.stow?.L, 'stowL');
  return !!u.stowed || u.stowAt !== undefined;
}

/** The kit's top pace in the model's own units a second (the room's: HERO.speed times the kit's). */
export const fullPace = (f: KnightFig, h: Hero) => (HERO.speed * (WEAPONS[h.weapon]?.speed ?? 1)) / f.root.scale.x;

const SPOT = new THREE.Vector3(), Q0 = new THREE.Quaternion();
/** The hands' reach to the stow spots, `k` of the way from the pose (0) to the spot (1), after the pose is applied. */
function toStow(f: KnightFig, set: MoveSet, k: number): void {
  if (k <= 0) return;
  f.root.updateMatrixWorld(true);
  for (const [arm, fore, at, out] of [[f.aR, f.foreR, set.stow?.R, -1], [f.aL, f.foreL, set.stow?.L, 1]] as const) {
    if (!at) continue;
    Q0.copy(arm.quaternion);
    const bend = fore.rotation.x;
    reach(arm, fore, f.body.localToWorld(SPOT.set(at[0], at[1], at[2])), out);
    arm.quaternion.slerpQuaternions(Q0, arm.quaternion.clone(), k);
    fore.rotation.x = bend + (fore.rotation.x - bend) * k;
  }
}
/** How far the hands are toward the stow spots now: out and back on a put-away, back from them on a draw. */
function stowReach(f: KnightFig, now: number): number {
  const u = f.root.userData as Stow;
  if (u.stowAt !== undefined) {
    const t = (now - u.stowAt) / STOW_TIME;
    return Math.sin(Math.PI * Math.min(1, t));
  }
  if (u.drawAt !== undefined && now - u.drawAt < DRAW_TIME) return 1 - easeOut((now - u.drawAt) / DRAW_TIME);
  return 0;
}

/** How fast a carried-over difference dies away (seconds to about a third). */
const FADE = 0.09;
/** `p` plus what was left over at the switch (`was` shown then, `to` the new pose then), `k` of it still remaining. */
function carryOver(p: Pose, was: Pose, to: Pose, k: number): Pose {
  const o = { ...p };
  for (const key of Object.keys(p) as (keyof Pose)[]) o[key] = p[key] + ((was[key] ?? 0) - (to[key] ?? 0)) * k;
  return o;
}

/** Thigh and shin, hip down to sole, and the hips' height off the ground at rest (the model's own units). */
const THIGH = 0.42, SHIN = 0.44, HIP = 0.86;
/** One leg's knee solved so its foot sits `hip` below the hip and `z` forward of it; `splay` turns it out a little. */
function ik(f: Pick<KnightFig, 'legs' | 'shins'>, i: number, z: number, hip: number, splay: number): void {
  const D = Math.min(THIGH + SHIN - 1e-3, Math.hypot(z, hip)), at = Math.atan2(z, hip);
  const bend = Math.acos(Math.min(1, (THIGH * THIGH + D * D - SHIN * SHIN) / (2 * THIGH * D)));
  const knee = Math.PI - Math.acos(Math.max(-1, Math.min(1, (THIGH * THIGH + SHIN * SHIN - D * D) / (2 * THIGH * SHIN))));
  f.legs[i].rotation.set(-(at + bend), 0, splay);
  f.shins[i].rotation.set(knee, 0, 0);
}

/**
 * Legs only, for figures with no move set (the townsfolk): the same distance-driven walk the heroes use, so a planted
 * foot slides back exactly as far as the ground goes by. `dist` and `v` in the model's own units; always a walk.
 */
export function walkLegs(f: Pick<KnightFig, 'mid' | 'pelvis' | 'legs' | 'shins'>, dist: number, v: number): void {
  const w = runPose(P({}), dist, Math.min(v, 1.6), false, {});
  f.mid.position.y -= w.crouch;
  f.pelvis.position.copy(f.mid.position);
  f.pelvis.rotation.set(0, f.mid.rotation.y + w.hips, 0);
  ik(f, 0, w.legF, HIP - w.crouch - w.liftF, 0.05);
  ik(f, 1, w.legB, HIP - w.crouch - w.liftB, -0.05);
}

/** For whatever the engine doesn't pose (rolls, falls): the hips copy the middle, as the legs did before. */
function follow(f: KnightFig): void {
  f.pelvis.position.copy(f.mid.position);
  f.pelvis.rotation.copy(f.mid.rotation);
  for (const s of f.shins) s.rotation.set(0, 0, 0);
}

// The trail: the blade's path from the coil to now, sampled through the poses, as a ribbon tapering to nothing behind.
const N = 10, V = new THREE.Vector3(), W = new THREE.Vector3();
function trail(f: KnightFig, path: Pose[], q: number, base: THREE.Vector3, width: number, shield: boolean, hand: 'R' | 'L', fat = 1): void {
  const m = f.smear, tip = hand === 'L' ? f.offTip ?? f.bladeTip : f.bladeTip, bottom = hand === 'L' ? f.offBase ?? f.bladeBase : f.bladeBase;
  if (!m.userData.ribbon) {
    m.geometry.dispose();
    const g = (m.geometry = new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3));
    const idx: number[] = [];
    for (let i = 0; i < N; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(idx);
    m.userData.ribbon = true;
  }
  const pos = m.geometry.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i <= N; i++) {
    const k = i / N;
    apply(f, along(path, q * k), base, shield);
    f.root.updateMatrixWorld(true);
    f.root.worldToLocal(tip.getWorldPosition(V));
    f.root.worldToLocal(bottom.getWorldPosition(W));
    if (fat !== 1) W.sub(V).multiplyScalar(fat).add(V);
    W.lerp(V, 1 - width * k * k);
    pos.setXYZ(i * 2, W.x, W.y, W.z);
    pos.setXYZ(i * 2 + 1, V.x, V.y, V.z);
  }
  pos.needsUpdate = true;
  m.visible = q > 0.15;
}

/** Ground speed (the model's units a second) and whether it's backwards against the facing, eased frame to frame. */
function motion(f: KnightFig, h: Hero, now: number, walked: number, scale: number): { v: number; back: boolean } {
  const u = f.root.userData as { w?: number; t?: number; v?: number; x?: number; y?: number; back?: boolean };
  const dt = u.t === undefined ? 0 : now - u.t, dw = u.w === undefined ? 0 : walked - u.w;
  if (dt > 0 && dt < 0.25) u.v = (u.v ?? 0) * 0.8 + (dw / dt / scale) * 0.2;
  if (u.x !== undefined && dw > 1e-3) u.back = (h.x - u.x) * h.fx + (h.y - (u.y ?? h.y)) * h.fy < -0.3 * dw;
  Object.assign(u, { w: walked, t: now, x: h.x, y: h.y });
  // (scripts/anim-sheet.cjs holds the speed still for its frames.)
  const held = (globalThis as { __animV?: number }).__animV;
  return { v: held ?? u.v ?? 0, back: !!u.back };
}

export function poseRig(f: KnightFig, hero: Hero, now: number, walked: number, set: MoveSet): void {
  // The COUNTER stance is drawn as the block (client/counterview.ts).
  const h = stanceView(hero);
  f.smear.visible = false;
  // Facing in 8 directions, as a sprite sheet would.
  f.root.rotation.y = Math.round(f.root.rotation.y / EIGHTH) * EIGHTH;
  const scale = f.root.scale.x, base = f.mid.position.clone(), { v, back } = motion(f, h, now, walked, scale), u = f.root.userData, sh = !!set.shield;
  const lastShown = u.last as Pose | undefined;
  follow(f);
  const stowed = stowing(f, h, now, v, set);
  // Inertialization (Bollo, Gears of War 4): when what he's doing changes (a run into a blow, a blow back to the guard,
  // a stop), the difference from the pose last shown carries over and dies away, so nothing snaps; the new motion
  // takes over at once underneath it.
  // (A skill's pose (skillrig3d.ts) is its own state, so the way into it and out of it both blend.)
  const sp = skillPose(f, hero, now, set);
  catchFlash(f, hero, now);
  const state = `${h.act}${h.moving ? 'm' : ''}${h.blocking ? 'b' : ''}${h.combo}${h.heavy}${sp ? 's' + hero.act : ''}`;
  const out = (p: Pose): void => {
    if (u.state !== state) Object.assign(u, { state, off: lastShown ? lastShown : null, offP: p, offT: now });
    const k = Math.exp(-(now - u.offT) / FADE);
    const r = set.reach;
    if (r !== undefined) p = { ...p, legF: p.legF * r, legB: p.legB * r, liftF: p.liftF * r, liftB: p.liftB * r };
    apply(f, u.off && k > 0.01 ? carryOver(p, u.off, u.offP, k) : p, base, sh);
    toStow(f, set, stowReach(f, now));
  };
  if (h.act !== 'attack') u.atk = null;
  if (sp) return base.set(0, f.mid.userData.y, 0), out(sp);
  // Held, he can still walk (slowly, the kit's chargeSpeed): the held pose on top, the feet walking under it.
  if (h.act === 'charge') {
    const held = set.charge(h, now);
    return out(h.moving ? { ...runPose(held, walked / scale, v, back, {}, HELD_WALK), lean: held.lean + 0.04, yaw: held.yaw } : held);
  }
  if (h.act === 'idle' || h.act === 'carry') {
    // (Weapons away and standing, or walking: the hands empty, hanging easy at his sides.)
    const g = h.blocking ? set.block : stowed && !(f.root.userData as Stow).stowAt ? easy(set) : set.guard;
    const full = fullPace(f, h);
    const style = stowed ? { sprint: set.stow?.sprint ?? SPRINTER, pump: set.stow?.pump ?? STOWED_PUMP, gait: set.gait, jog: set.jog, full, calm: PEACE.on } : { sprint: set.sprint ?? set.carry, pump: set.pump ?? ([0.15, 0.35] as [number, number]), gait: set.gait, jog: set.jog, full, calm: PEACE.on };
    return out(h.moving ? runPose(g, walked / scale, v, back, h.blocking ? {} : stowed ? jogArms(set) : set.carry, {}, h.blocking ? undefined : style) : g);
  }
  if (h.act !== 'attack') return;
  const s = currentSwing(h), T = step(h.actT), w = s.windup, a = s.active;
  // A new blow starts from wherever the last pose left him (so a combo walks him on, and nothing pops).
  const key = `${h.combo}${h.heavy}${h.slide ? 's' : ''}`;
  if (!u.atk || u.atk.key !== key || h.actT < u.atk.t) u.atk = { key, from: lastShown ?? set.guard, v0: v };
  u.atk.t = h.actT;
  // (Moving through a blow, a Mage's cast on the move: the feet walk under it, short steps.)
  // Out of a run, the run's momentum carried into the blow: leaning on, the lunge longer, fading as he recovers (the body's
  // path stays smooth while the blade snaps: the Shadow Fight animators' rule).
  const m = clamp(((u.atk.v0 ?? 0) - 1.2) / 1.2) * (1 - clamp((T - w - a) / Math.max(0.01, s.recover)));
  const go = (p0: Pose): Pose => {
    const p = m > 0 ? { ...p0, lean: p0.lean + 0.1 * m, lunge: p0.lunge + 0.16 * m } : p0;
    if (!h.moving) return p;
    const w = runPose(p, walked / scale, v, back, {}, HELD_WALK);
    return { ...p, legF: w.legF + p.lunge, legB: w.legB + p.lunge, liftF: w.liftF, liftB: w.liftB, wide: p.wide * 0.5, turn: 0 };
  };
  const from: Pose = u.atk.from, mv: Move = h.heavy ? (f.cls === 'WARRIOR' && isAnswer(f, hero, now) ? answerMove(set) : set.heavy) : h.slide ? slideMove(set.cuts[0]) : set.cuts[Math.min(set.cuts.length - 1, h.combo)];
  const coil = mv.step ? mv.coil : { ...mv.coil, legF: from.legF, legB: from.legB };
  // Anticipation: most of the way into the coil fast, then on past it, slowly winding tighter, till the cut.
  if (T < w) {
    // (Counted from the end of this step, so even a one-step wind-up, a dagger's, shows its coil.)
    const k = clamp((T + 1 / STEP) / Math.max(0.01, w)), over = mix(set.guard, coil, 1.18);
    return out(go(k < 0.4 ? stepTo(from, coil, easeOut(k / 0.4)) : mix(coil, over, (k - 0.4) / 0.6)));
  }
  const width = mv.width ?? 0.4, trails = mv.trail !== false, hand = mv.hand ?? 'R';
  if (T < w + a) {
    const q = clamp((T - w + 1 / STEP) / Math.max(0.01, a));
    const path = [coil, ...(mv.via ?? []), mv.strike];
    if (trails) trail(f, path, q, base, width, sh, hand, mv.fat);
    // (The feet step from the coil to the strike; everything else follows the blow's path through its keys.)
    const feet = stepTo(coil, mv.strike, q);
    return out(go(mv.via ? { ...along(path, q), legF: feet.legF, legB: feet.legB, liftF: feet.liftF, liftB: feet.liftB } : feet));
  }
  // The impact held (shaking while the room's hitstop holds the blow), the trail one step on; then back to guard.
  if (trails && T < w + a + (mv.linger ?? 1 / STEP)) trail(f, [coil, ...(mv.via ?? []), mv.strike], 1, base, width, sh, hand, mv.fat);
  // (A slide holds low on the far side for its pause before he rises: SLIDE.pause.)
  const hold = HOLD + (h.slide && !h.heavy ? SLIDE.pause * 0.85 : 0);
  const r = easeOut((T - w - a - hold) / Math.max(0.01, s.recover - hold)), p = stepTo(mv.strike, set.guard, r);
  if (h.hitstop > 0) p.lunge += Math.sin(now * 90) * 0.025;
  if (T < w + a + HOLD) p.crouch += 0.03;
  out(go(p));
}
