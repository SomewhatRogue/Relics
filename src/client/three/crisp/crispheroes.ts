/**
 * The heroes drawn crisp (docs/design/crisp-figures.md): each one's body, stood and posed every frame from today's figure
 * (still made and posed, no longer drawn) and his own moves. actors3d.ts hands each hero over here once it has posed him.
 */
import * as THREE from 'three';
import type { Hero } from '../../../sim/types';
import { currentSwing } from '../../../sim/hero';
import { WEAPONS } from '../../../shared/weapons';
import { FISH3D } from '../fishing3d';
import type { KnightFig } from '../knight3d';
import { PEACE, fullPace } from '../rigpose3d';
import { onLayer } from '../xray3d';
import type { CrispBody } from './body';
import { CrispGobs } from './crispgobs';
import { CrispKnight } from './crispknightbody';
import { UNDRAWN_LAYER } from './crispon';
import { Walker } from './gait';
import { ARMS, type KnightKit } from './knightarms';
import { blowName, ownBlow, ownPose, type RigMarks } from './knightmoves';
import { light, newLit, type RoomLights } from './light';
import { FLASH } from './paint';
import { Shown, newPose } from './pose';
import { readRig } from './rigread';

/** The bodies that have been drawn crisp so far, by kit. */
const BODIES: Partial<Record<Hero['weapon'], () => CrispBody>> = { sword: () => new CrispKnight(), greatsword: () => new CrispKnight('greatsword'), spear: () => new CrispKnight('spear') };
/** Stood in one place (his cloth is stepped slower then: body.ts blow). */
const STILL = new Set(['guard', 'ease', 'empty']);

class CrispHero {
  readonly rig = newPose();
  readonly own = newPose();
  readonly shown = new Shown();
  readonly walk = new Walker();
  readonly lit = newLit();
  seen = 0;
  t = NaN;
  yaw = 0;
  constructor(readonly body: CrispBody, readonly weapon: string) {}
}

export class CrispHeroes {
  readonly group = new THREE.Group();
  /** The room's lights (layer.ts hands them over), and whether real shadows are on at this quality. */
  lights: RoomLights | null = null;
  shadows = true;
  /** The goblins (crispgobs.ts), in the same group under the same lights. */
  readonly gobs = new CrispGobs(this.group, this);
  private all = new Map<string, CrispHero>();
  private frame = 0;
  private spare = newPose();

  /** Any to draw? */
  get any(): boolean { return this.all.size > 0 || this.gobs.any; }
  begin(): void { this.frame++; }
  end(): void {
    for (const [id, c] of this.all) if (c.seen !== this.frame) this.group.remove(c.body.root), c.body.dispose(), this.all.delete(id);
  }

  /** Hero `h`, whose figure of today `f` stands posed at (x, y): drawn crisp if his kit has a body. `me`: your own hero. */
  hero(h: Hero, f: KnightFig, x: number, up: number, y: number, now: number, me: boolean): void {
    const make = BODIES[h.weapon];
    if (!make) return;
    let c = this.all.get(h.id);
    if (c && c.weapon !== h.weapon) this.group.remove(c.body.root), c.body.dispose(), (c = undefined);
    if (!c) this.all.set(h.id, (c = new CrispHero(make(), h.weapon))), this.group.add(c.body.root);
    c.seen = this.frame;
    const dt = Number.isNaN(c.t) ? 0 : Math.max(0, now - c.t), b = c.body, scale = f.root.scale.x;
    c.t = now;
    this.hide(f);
    b.root.visible = f.root.visible;

    // Turned the way he faces, on sixteen points, quickly but not at a snap; as today's figure when a move turns him itself.
    const face = Math.atan2(h.fx, h.fy), rig = f.root.rotation.y, off = Math.abs(Math.atan2(Math.sin(rig - face), Math.cos(rig - face)));
    const want = h.act === 'roll' && WEAPONS[h.weapon].dodge.kind === 'roll' ? Math.atan2(h.rollDx, h.rollDy) : off < 0.45 ? Math.round(face / (Math.PI / 8)) * (Math.PI / 8) : rig, da = Math.atan2(Math.sin(want - c.yaw), Math.cos(want - c.yaw));
    c.yaw += dt ? da * (1 - Math.exp(-dt / 0.045)) : da;

    // The pose: his own for the moves drawn for him, else today's.
    const full = fullPace(f, h), fishing = FISH3D.on && FISH3D.who === h.id, u = f.root.userData as RigMarks, p = c.shown;
    c.walk.move(x, y, c.yaw, scale, dt, full, h.moving);
    const cut = !fishing && ownBlow(h);
    if (cut) p.turn(blowName(h), now, true);
    const key = fishing ? '' : ownPose(c.own, { h, u, walk: c.walk, full, now, peace: PEACE.on, swing: () => currentSwing(h), was: p.was });
    if (!key) readRig(f, c.rig);
    if (!cut) p.turn(key || 'rig', now);
    p.show(key ? c.own : c.rig, now);
    b.stand(x, f.root.position.y, y, c.yaw, scale, me ? 1 : 2);
    b.pose(p.p, !!u.stowed && !fishing, !!h.chainOut);
    this.arc(c, h, cut);
    // (A leap or a climb lifts him off the ground his cloak must not go under.)
    b.blow(x, f.root.position.y, y, c.yaw, now, dt, h.moving ? c.walk.v : 0, c.walk.dx * (c.walk.back ? -1 : 1), c.walk.dz * (c.walk.back ? -1 : 1), (up - f.root.position.y) / scale, STILL.has(key));

    const w = b.wear;
    w.uFl.value = f.flashed ? FLASH.hit : FLASH.none;
    w.uFlBone.value = (u as { lit?: boolean }).lit ? b.shape.bones.indexOf(ARMS[h.weapon as KnightKit].shield ? 'sh' : 'sw') : -1;
    if (this.lights) light(w, c.lit, this.lights, x, f.root.position.y, y, dt);
  }

  /** The crescent behind the blade, or the streak behind a point: where it has been this last moment of the blow, by the same keys that pose it. */
  private arc(c: CrispHero, h: Hero, cut: boolean): void {
    const m = c.body.trail;
    m.mesh.visible = false;
    if (!cut || h.chainOut) return;
    const arms = ARMS[h.weapon as KnightKit], s = currentSwing(h), end = s.windup + s.active, t = Math.min(h.actT, end), a = Math.max(s.windup, h.actT - arms.trail);
    if (h.actT <= s.windup + 0.012 || h.actT > end + arms.hang || t - a < 0.012) return;
    m.draw((k, base, tip) => {
      const p = this.spare, at = a + (t - a) * k, hh = { ...h, actT: at } as Hero;
      ownPose(p, { h: hh, u: {}, walk: c.walk, full: 1, now: 0, peace: false, swing: () => s, was: c.shown.was });
      c.body.blade(p, base, tip);
      // (A thrust runs along itself: the streak is given its breadth, a leaf's, about the point's own path.)
      if (arms.thrust) base.copy(tip), (tip.y += 0.04 + 0.08 * Math.sin(Math.PI * k ** 0.7)), (base.y -= 0.06 + 0.16 * Math.sin(Math.PI * k ** 0.7));
    });
  }

  /** Today's figure left standing where it is, undrawn: its parts on a layer nothing draws, its dark pool kept only where there are no real shadows. */
  private hide(f: KnightFig): void {
    onLayer(f, UNDRAWN_LAYER);
    f.smear.visible = false;
    const pool = f.root.children.find((o) => (o as THREE.Mesh).isMesh && o.userData.keep && o !== f.smear);
    if (pool) pool.visible = !this.shadows;
  }
}
