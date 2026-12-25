/**
 * The heroes drawn crisp (docs/design/crisp-figures.md): each one's body, stood and posed every frame from today's figure
 * (still made and posed, no longer drawn) and his own moves. actors3d.ts hands each hero over here once it has posed him.
 */
import * as THREE from 'three';
import type { Hero } from '../../../sim/types';
import { castElement } from '../../../sim/channel';
import { currentSwing } from '../../../sim/hero';
import type { MageKit } from '../../../shared/spellbook';
import { WEAPONS } from '../../../shared/weapons';
import { goneK } from '../../hidden';
import { FISH3D } from '../fishing3d';
import type { KnightFig } from '../knight3d';
import type { RangerFig } from '../ranger3d';
import { PEACE, fullPace } from '../rigpose3d';
import { onLayer } from '../xray3d';
import type { CrispBody } from './body';
import { Borne, Rope } from './borne';
import type { BowKind } from './bowshape';
import type { ClericKit } from './clericarms';
import { clericPaints } from './clericpaint';
import { CrispCleric } from './crispcleric';
import { CrispFolks } from './crispfolk';
import { CrispGobs } from './crispgobs';
import { CrispHounds } from './crisphounds';
import { CrispImages } from './crispimage';
import { CrispKnight } from './crispknightbody';
import { CrispMage } from './crispmage';
import { CrispRanger } from './crispranger';
import { CrispRogue } from './crisprogue';
import { Dizzy } from './dizzy';
import { UNDRAWN_LAYER } from './crispon';
import { across, noteFallen } from './fallen';
import { Walker } from './gait';
import { ARMS, type KnightArms, type KnightKit } from './knightarms';
import { blowName, ownBlow, ownPose, type Now, type RigMarks } from './knightmoves';
import { KnightWoes, charging } from './knightwoes';
import { light, newLit, type RoomLights } from './light';
import { magePaints } from './magepaint';
import { FLASH, TAG } from './paint';
import { Shown, newPose } from './pose';
import { rangerPaints } from './rangerpaint';
import { readRig } from './rigread';
import type { RogueKit } from './roguearms';
import { roguePaints } from './roguepaint';

/** The bodies that have been drawn crisp so far, by kit. */
const BODIES: Partial<Record<Hero['weapon'], (h: Hero) => CrispBody>> = {
  sword: () => new CrispKnight(), greatsword: () => new CrispKnight('greatsword'), spear: () => new CrispKnight('spear'),
  longbow: (h) => ranger(h, 'longbow'), shortbow: (h) => ranger(h, 'shortbow'), crossbow: (h) => ranger(h, 'crossbow'),
  wand: (h) => mage(h, 'wand'), staff: (h) => mage(h, 'staff'), spellblade: (h) => mage(h, 'spellblade'),
  mace: (h) => cleric(h, 'mace'), censer: (h) => cleric(h, 'censer'), flail: (h) => cleric(h, 'flail'),
  daggers: (h) => rogue(h, 'daggers'), rapier: (h) => rogue(h, 'rapier'), poisoner: (h) => rogue(h, 'poisoner'),
};
/** (The trapper, her second look, is the one with a beard: looks3d.ts.) */
const ranger = (h: Hero, kind: BowKind) => new CrispRanger(kind, rangerPaints(h.look, h.clothLook), h.look === 1);
const mage = (h: Hero, kit: MageKit) => new CrispMage(kit, (el) => magePaints(h.look, h.clothLook, el), h.look ?? 0);
const cleric = (h: Hero, kit: ClericKit) => new CrispCleric(kit, clericPaints(h.look, h.clothLook), h.look ?? 0);
/** (Night, his third look, wears a mask.) */
const rogue = (h: Hero, kit: RogueKit) => new CrispRogue(kit, roguePaints(h.look, h.clothLook), h.look === 2);
/** What a body is made for: another weapon, look or dye is another body. */
const sortOf = (h: Hero) => `${h.weapon}:${h.look ?? 0}:${h.clothLook?.dye ?? 0}`;
/** The Ranger's short sword, for its trail. */
const SHORT: Pick<KnightArms, 'trail' | 'hang' | 'thrust'> = { trail: 0.07, hang: 0.03 };
/** The Mage's: the staff's wide sweep, the blade's cuts and, last, its thrust. */
const magic = (h: Hero): typeof SHORT => (h.weapon === 'staff' ? { trail: 0.09, hang: 0.05 } : { trail: 0.07, hang: 0.03, thrust: h.combo === 2 });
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
  /** How much of him is gone from sight, 0 to 1 (../../hidden.ts), eased. */
  gone = 0;
  /** When he was last down: he turns out of it slowly. */
  downAt = -9;
  readonly woes = new KnightWoes();
  readonly borne = new Borne();
  rope: Rope | null = null;
  stars: Dizzy | null = null;
  constructor(readonly body: CrispBody, readonly sort: string) {}
}

export class CrispHeroes {
  readonly group = new THREE.Group();
  /** The room's lights (layer.ts hands them over), and whether real shadows are on at this quality. */
  lights: RoomLights | null = null;
  shadows = true;
  /** The goblins (crispgobs.ts), in the same group under the same lights. */
  readonly gobs = new CrispGobs(this.group, this);
  /** The townsfolk and the freed (crispfolk.ts), in the same group; and where your own hero is, for them to mind. */
  readonly folk = new CrispFolks(this.group, this);
  mine: { x: number; y: number } | null = null;
  /** The hounds (crisphounds.ts), as the goblins are. */
  readonly hounds = new CrispHounds(this.group, this);
  /** Images left standing where a hero was (crispimage.ts). */
  private images = new CrispImages(this.group, (h) => BODIES[h.weapon]?.(h));
  private all = new Map<string, CrispHero>();
  private frame = 0;
  private time = 0;
  private spare = newPose();

  /** Any to draw? */
  get any(): boolean { return this.all.size > 0 || this.gobs.any || this.folk.any || this.hounds.any; }
  /** `all`: the room's heroes, for who is getting whom up; `t` its clock. */
  begin(all: readonly Hero[] = [], t = 0): void { this.frame++, (this.time = t), this.hounds.begin(), noteFallen(all, t); }
  /** Once everyone has been handed over: the room's own (actors3d.ts) and whoever else is about (people3d.ts). */
  end(): void {
    this.hounds.end();
    this.images.end((id) => this.all.has(id));
    for (const [id, c] of this.all) if (c.seen !== this.frame) this.group.remove(c.body.root), c.body.dispose(), c.rope?.dispose(), c.stars?.dispose(), this.all.delete(id);
  }

  /** Hero `h`, whose figure of today `f` stands posed at (x, y): drawn crisp if his kit has a body. `me`: your own hero. */
  hero(h: Hero, f: KnightFig, x: number, up: number, y: number, now: number, me: boolean): void {
    if (me) this.mine = { x, y };
    const make = BODIES[h.weapon];
    if (!make) return;
    let c = this.all.get(h.id);
    const sort = sortOf(h);
    if (c && c.sort !== sort) this.group.remove(c.body.root), c.body.dispose(), (c = undefined);
    if (!c) this.all.set(h.id, (c = new CrispHero(make(h), sort))), this.group.add(c.body.root);
    c.seen = this.frame;
    const dt = Number.isNaN(c.t) ? 0 : Math.max(0, now - c.t), b = c.body, scale = f.root.scale.x, him = b instanceof CrispMage ? b : null, she = him ? him.moves : b instanceof CrispRanger || b instanceof CrispCleric || b instanceof CrispRogue ? b.moves : null;
    c.t = now;
    this.hide(f);
    b.root.visible = f.root.visible;

    // Turned the way he faces, on sixteen points, quickly but not at a snap; as today's figure when a move turns him itself.
    const face = Math.atan2(h.fx, h.fy), rig = f.root.rotation.y, off = Math.abs(Math.atan2(Math.sin(rig - face), Math.cos(rig - face)));
    const want = h.act === 'down' ? across(face) : h.act === 'roll' && WEAPONS[h.weapon].dodge.kind === 'roll' ? Math.atan2(h.rollDx, h.rollDy) : she?.aims(h) ? face : off < 0.45 ? Math.round(face / (Math.PI / 8)) * (Math.PI / 8) : rig, da = Math.atan2(Math.sin(want - c.yaw), Math.cos(want - c.yaw));
    if (h.act === 'down') c.downAt = now;
    c.yaw += dt ? da * (1 - Math.exp(-dt / (now - c.downAt < 0.6 ? 0.13 : 0.045))) : da;

    // The pose: his own for the moves drawn for him, else today's.
    const full = fullPace(f, h), fishing = FISH3D.on && FISH3D.who === h.id, u = f.root.userData as RigMarks, p = c.shown;
    c.walk.move(x, y, c.yaw, scale, dt, full, h.moving || (!she && charging(h)));
    const cut = !fishing && (she ? she.strikes(h) : ownBlow(h));
    if (cut) p.turn(blowName(h), now, true);
    const at: Now = { h, u, walk: c.walk, full, now, peace: PEACE.on, swing: () => currentSwing(h), was: p.was, woes: she ? undefined : c.woes }, own = fishing ? '' : she ? she.pose(c.own, at) : ownPose(c.own, at), key = fishing ? '' : c.borne.pose(c.own, own, h, now, c.walk, full);
    if (fishing) she?.empty(now);
    if (!key) readRig(f, c.rig);
    if (!cut) p.turn(key || 'rig', now);
    p.show(key ? c.own : c.rig, now);
    b.stand(x, f.root.position.y, y, c.yaw, scale, me ? 1 : 2);
    him?.light(castElement(h));
    b.pose(p.p, (!!u.stowed && !fishing) || Borne.full(h) || key === 'help', !!h.chainOut);
    if (key === 'hung') b.root.add((c.rope ??= new Rope(b.wear)).mesh), c.rope.set(p.p);
    else c.rope?.mesh.removeFromParent();
    if (key === 'hung' || key === 'dazed') b.root.add((c.stars ??= new Dizzy(b.wear)).mesh), c.stars.set(b.g.hd, now, key === 'hung');
    else c.stars?.mesh.removeFromParent();
    this.arc(c, h, cut);
    // (A leap or a climb lifts him off the ground his cloak must not go under.)
    b.blow(x, f.root.position.y, y, c.yaw, now, dt, h.moving ? c.walk.v : 0, c.walk.dx * (c.walk.back ? -1 : 1), c.walk.dz * (c.walk.back ? -1 : 1), (up - f.root.position.y) / scale, STILL.has(key));
    // (Where his spells leave from: the mark on today's figure, put at the end of the wand he is drawn with.)
    him?.lead(f), b instanceof CrispCleric && b.lead(f);
    if (b instanceof CrispRogue) b.lend(f);

    const w = b.wear;
    w.uFl.value = f.flashed ? FLASH.hit : FLASH.none;
    w.uFlBone.value = (u as { lit?: boolean }).lit ? b.shape.bones.indexOf(ARMS[h.weapon as KnightKit]?.shield ? 'sh' : 'sw') : -1;
    c.gone += (goneK(h, this.time) - c.gone) * (dt ? 1 - Math.exp(-dt * 9) : 1);
    w.uTag.value = TAG.hero - TAG.gone * c.gone;
    if (this.lights) light(w, c.lit, this.lights, x, f.root.position.y, y, dt);
  }

  /** The image `h` leaves standing at (x, y) where he dashed from, for `left` more seconds (crispimage.ts). */
  image(h: Hero, x: number, up: number, y: number, now: number, left: number): void {
    const him = this.all.get(h.id);
    if (him) this.images.put(h, sortOf(h), x, up, y, now, left, { p: him.shown.p, yaw: him.yaw }, this.lights);
  }

  /** The crescent behind the blade, or the streak behind a point: where it has been this last moment of the blow, by the same keys that pose it. */
  private arc(c: CrispHero, h: Hero, cut: boolean): void {
    const m = c.body.trail;
    m.mesh.visible = false;
    if (c.body instanceof CrispRogue) return c.body.arc(h, currentSwing(h));
    const him = c.body instanceof CrispMage ? c.body.moves : null, she = him ?? (c.body instanceof CrispRanger ? c.body.moves : null);
    // (The Cleric's he draws himself, by where it has been: clericstreak.ts.)
    if (!cut || c.body instanceof CrispCleric || h.chainOut || (she && h.heavy) || (him && !him.trails(h))) return;
    const arms = him ? magic(h) : she ? SHORT : ARMS[h.weapon as KnightKit], s = currentSwing(h), end = s.windup + s.active, t = Math.min(h.actT, end), a = Math.max(s.windup, h.actT - arms.trail);
    if (h.actT <= s.windup + 0.012 || h.actT > end + arms.hang || t - a < 0.012) return;
    m.draw((k, base, tip) => {
      const p = this.spare, at = a + (t - a) * k, hh = { ...h, actT: at } as Hero;
      she ? she.swing(p, hh, s, c.shown.was) : ownPose(p, { h: hh, u: {}, walk: c.walk, full: 1, now: 0, peace: false, swing: () => s, was: c.shown.was });
      c.body.blade(p, base, tip);
      // (A thrust runs along itself: the streak is given its breadth, a leaf's, about the point's own path.)
      if (arms.thrust) base.copy(tip), (tip.y += 0.04 + 0.08 * Math.sin(Math.PI * k ** 0.7)), (base.y -= 0.06 + 0.16 * Math.sin(Math.PI * k ** 0.7));
    });
  }

  /** Today's figure left standing where it is, undrawn: its parts on a layer nothing draws, its dark pool kept only where there are no real shadows. */
  private hide(f: KnightFig): void {
    onLayer(f, UNDRAWN_LAYER);
    f.smear.visible = f.stars.visible = false;
    // (Today's Ranger's bowstring and nocked arrow are never put on that layer, `keep`: drawn, the string stood up out of the crisp hood like an aerial.)
    const { string, arrow } = f as Partial<RangerFig>;
    if (string) string.visible = false;
    if (arrow) arrow.visible = false;
    const pool = f.root.children.find((o) => (o as THREE.Mesh).isMesh && o.userData.keep && o !== f.smear);
    if (pool) pool.visible = !this.shadows;
  }
}
