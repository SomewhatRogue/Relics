/**
 * The 3D view: the same room the pixel scene draws (scene.ts), as low-res 3D that reads as pixel art.
 * Painted small (a quality knob sets how small), outlined and banded in one post pass, scaled up by a
 * whole number with nearest-pixel sampling; the flat layer of words and marks goes over it at the same
 * size. Only draws; the room decides everything. Built the first time it's wanted (main.ts).
 */
import { TownBeasts3d } from './townbeasts3d';
import { Remains } from './remains3d';
import { Captives } from './captives3d';
import { VigGobs } from './vig3d';
import { LootCards } from './lootcards';
import { camScale } from '../camwide';
import { drawCuts } from '../cutdraw';
import { mistFrame } from '../fenmistdraw';
import { feetBand, topPush } from '../phoneband';
import * as THREE from 'three';
import { patchWith } from './texpatch';
import type { ArenaRoom } from '../../sim/room';
import type { Hero } from '../../sim/types';
import type { GameMap } from '../../shared/arena';
import type { Fx } from '../fx';
import { paintMap } from '../world';
import { Actors, XRAY_LAYER, type Lerp } from './actors3d';
import { XRAY } from './mats';
import { HD, HD_AREA } from './hdlook';
import { HOLE, STREET, STREET_PPU, streetScale } from './streetkit';
import { StreetSky } from './streetsky';
import { Buildings } from './buildings3d';
import { Cam, FAR, NEAR, PITCH } from './camera3d';
import { Fires } from './fire3d';
import { burningAt } from '../../shared/blaze';
import { buildGround, LEDGE_H, type Ground } from './ground';
import { bodyLv, groundLv } from '../../shared/heights';
import { levelAt } from '../../shared/arena';
import { disposeInside, insideKit } from './insidekit';
import { townInside } from './insidedress';
import { lampsNow } from './lamps3d';
import { Lights, type L3 } from './lights3d';
import { BOXFIGS, QUALITY, brightGamma, perfOn, quality, type Quality } from './look';
import { Figs } from './figs3d';
import { putCards } from './cards3d';
import { CHARS, Chars } from './chars3d';
import { SPRITES, Sprites } from './sprite3d';
import { ROUTE1, emptyCards } from './route1';
import { footfalls } from '../stepfx';
import { drawSeeThrough } from './xray3d';
import { FISH3D, FishGear, fishFacing } from './fishing3d';
import { PondSigns } from './pondsigns3d';
import { LockMark } from './lockmark3d';
import { PEACE } from './rigpose3d';
import { Overlay, type Marks } from './overlay3d';
import { People } from './people3d';
import { Grim3D } from './grim3d';
import { drawExtras, drawMist3 } from './extras3d';
import { drawTags } from './tags3d';
import { drawSkills3 } from './skills3d';
import { drawSpellGround3 } from '../spellground';
import { drawDoorsteps } from '../doorsteps';
import { drawDoorSigns } from '../doorsigns';
import { drawHuntMarks } from '../signdraw';
import { drawMendMark } from '../mendmark';
import { skyFlash } from '../skystrikedraw';
import { drawFound3 } from './found3d';
import { Perf } from './perf3d';
import { EDGE, VALE_EDGE, makeRT, postMaterial } from './post';
import { VALE_COST } from './vale/valeground';
import { takeVale, warmVale } from './vale/warm';
import { CrispLayer } from './crisp/layer';
import { placeAir } from './air3d';
import { roomLights } from './roomlights';
import type { Spot } from './rounds3d';
import { WitchFires } from './witch3d';
import { FX_LAYER, Hazards } from './hazards3d';
import { Beacon3D } from './beacon3d';
import { drawFlues } from './smoke3d';
import { drawBolts3, strikeLights3 } from './storm3d';
import { flashTheme, fogLook } from '../skyfx';
import { flashOf } from '../../sim/stormshape';
import { drawChalkMarks } from '../chalkdraw';
import { PITCH_TODAY, REDRAW, REDRAW_PPU, TILES } from '../tilelook';
import { setMovers } from './wind3d';
import { LENS, LOW, easing, lowFits, lowMarks, wantLift } from '../lowview';
import { LOWU, farHidden } from './lowcam3d';
import { lookFrom, shadesBack, townHidden, unseen } from './vale/wickhold/behind';
import { watching } from '../../sim/longdraw';
import { LONG_DRAW } from '../../shared/ranger';
import { closeOver } from '../hidden';
import { LowSky } from './lowsky3d';
import { EdgeWarns } from '../edgewarndraw';
import { FriendIcons } from '../friendmarkdraw';
import { LowWords } from '../lowwordsdraw';
import { MARK } from '../targetlock';
import { lowHud } from '../lowhud';

/** How much of the flat view's floor the 2.5D view shows: on a phone held upright a little closer in. */
const ZOOM = { tall: 0.8, wide: 1 };

/** How far above its feet the middle of a body is (world units): the mouse's aim is measured from there. */
const AIM_UP = 0.5;

/** What town's ground is made from: the same, and the ground is. */
const townKey = (m: GameMap): string => JSON.stringify([m.blocks, m.rounds, m.marks, m.soil, m.water, m.torches, m.braziers, m.breach, m.theme.floor, m.theme.back]);

export class View3D {
  readonly canvas: HTMLCanvasElement;
  private gl: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private view = new Cam();
  private rt: THREE.WebGLRenderTarget | null = null;
  private post = postMaterial(NEAR, FAR);
  private postScene = new THREE.Scene();
  private quad = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private q = QUALITY[quality()];
  private lights = new Lights(this.q.lights, this.q.shadow);
  private fires = new Fires();
  private actors = new Actors();
  /** The crisp figures' layer and the last pass at twice the pixels (crisp/layer.ts, under `?crisp`), or null. */
  private crisp = this.actors.crisp ? new CrispLayer(this.actors.crisp, this.post.uniforms) : null;
  private figs = new Figs();
  // The new look's characters (chars3d.ts, under `?street`).
  private chars = CHARS ? new Chars() : null;
  // The sprite test (sprite3d.ts, under `?sprites`): the Warrior and knife goblins as finer pixel art over the view.
  private sprites = SPRITES ? new Sprites() : null;
  private buildings = new Buildings();
  /** The new look's tall inside walls (insidekit.ts). */
  private inside: THREE.Group | null = null;
  private people = new People(this.actors.crisp);
  private grim = new Grim3D();
  private witch = new WitchFires();
  private beacon = new Beacon3D();
  private hazards = new Hazards();
  private ground: Ground | null = null;
  /** The new look's sky and the land past the walls (streetsky.ts, `?hd&street`). */
  private sky = STREET ? new StreetSky() : null;
  /** The low view's sky and far hills (lowsky3d.ts, `?low`). */
  private lowSky = LOW ? new LowSky() : null;
  /** Foes after your hero from off the screen, marked at its edge in the low view (../edgewarndraw.ts). */
  private edges = new EdgeWarns();
  /** Friends off the screen, an icon at its edge toward each (../friendmarkdraw.ts); quick words, one at a time over whose they are (../lowwordsdraw.ts). Both the low view's. */
  private friends = new FriendIcons();
  private words = LOW ? new LowWords() : null;
  private map: GameMap | null = null;
  private overlay = new Overlay();
  /** Loot on the floor as the pack's smooth icons, at full resolution (lootcards.ts). */
  private loot = new LootCards();
  private perf = new Perf(perfOn());
  private dpr = 1;
  private S = 1;
  /** Fishing in 2.5D (fishing3d.ts): the line, float and fish; the camera a whole step closer while it's on. */
  private fishGear = new FishGear();
  private pondSigns = new PondSigns();
  private lockMark = new LockMark();
  /** The prologue wood's scene goblins, jointed (vig3d.ts). */
  private vigGobs = new VigGobs();
  /** The caged, the hauled dead, Hew in the gibbet: jointed (captives3d.ts). */
  private captives = new Captives();
  /** Eaten, burned to ash, a nest gone: what's left (remains3d.ts). */
  private remains = new Remains();
  /** The town's hens, ducks, cat and pigeons (townbeasts3d.ts). */
  private beasts = new TownBeasts3d();
  /** Pixels drawn for each of the view's own: 2 in the valley (vale/), where the world is as fine as the crisp figures. */
  private fine: 1 | 2 = 1;
  private closer = false;
  /** In town (the new look zooms closer there: streetkit.ts `streetScale`). */
  private town = false;
  private heroAt: [number, number] | null = null;
  /** How high my hero stands (world units): the level under them, on a map with raised ground. */
  private heroUp = 0;
  private calls = 0;
  private tris = 0;

  constructor() {
    this.gl = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
    this.gl.setPixelRatio(1);
    patchWith(this.gl);
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.gl.setClearColor(0x05060a, 1);
    this.gl.shadowMap.enabled = this.q.shadow > 0;
    this.gl.shadowMap.type = THREE.BasicShadowMap;
    this.canvas = this.gl.domElement;
    Object.assign(this.canvas.style, { position: 'fixed', left: '0', top: '0', imageRendering: 'pixelated', display: 'none' });
    this.canvas.id = 'game3d';
    // Just over the pixel scene's canvas, under the bubbles, the HUD and the buttons.
    const game = document.getElementById('game');
    game?.after(this.canvas, ...(this.sprites ? [this.sprites.canvas] : []), this.overlay.canvas, ...(this.words ? [this.words.canvas] : []), this.loot.host);
    this.overlay.canvas.style.display = 'none';
    this.postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post));
    this.scene.add(this.fishGear.group, this.pondSigns.group, this.actors.wands.group, this.actors.dashes.group, ...(this.actors.fxs ? [this.actors.fxs.group] : []), this.lockMark.group, this.vigGobs.group, this.captives.group, this.remains.group, this.beasts.group);
    if (this.actors.crisp) this.scene.add(this.actors.crisp.group);
    this.scene.add(this.lights.group, this.fires.group, this.actors.group, this.buildings.group, this.people.group, this.grim.group, this.witch.group, this.beacon.group, this.figs.group, this.hazards.group);
    if (this.sky) this.scene.add(this.sky.group);
    if (this.lowSky) this.scene.add(this.lowSky.group);
    if (this.chars) this.scene.add(this.chars.group);
    this.resize();
    addEventListener('resize', () => this.resize());
  }

  /** LOW, MID or HIGH, live: the light pool and the moon's shadow are rebuilt, the scene repainted at its new size. */
  setQuality(name: Quality): void {
    this.q = QUALITY[name];
    this.scene.remove(this.lights.group);
    this.lights = new Lights(this.q.lights, this.q.shadow);
    this.scene.add(this.lights.group);
    this.gl.shadowMap.enabled = this.q.shadow > 0;
    this.scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      for (const x of Array.isArray(m) ? m : m ? [m] : []) x.needsUpdate = true;
    });
    this.resize();
  }

  /** BRIGHT's step: a gamma in the post pass. */
  setBright(n: number): void {
    this.post.uniforms.uGamma.value = 1 / brightGamma(n);
  }

  /** Swap which canvas shows: this one, or the pixel scene's. */
  show(on: boolean): void {
    const d = on ? '' : 'none';
    this.canvas.style.display = this.overlay.canvas.style.display = d;
    this.words?.show(on);
    this.loot.show(on);
    this.sprites?.show(on);
    const game = document.getElementById('game');
    if (game) game.style.visibility = on ? 'hidden' : '';
    this.perf.show(on);
    lowHud(on && this.view.lowOn);
  }

  resize(): void {
    this.dpr = Math.min(devicePixelRatio || 1, 3);
    const Dw = innerWidth * this.dpr, Dh = innerHeight * this.dpr;
    // (The new look: a tile 32 render pixels, each a whole number of screen pixels: streetkit.ts `streetScale`.)
    let S = (this.S = STREET ? streetScale(this.dpr, innerWidth, innerHeight, this.town) : Math.max(1, Math.round(Math.sqrt((Dw * Dh) / (HD ? HD_AREA : this.q.area)))));
    let W = Math.ceil(Dw / S), H = Math.ceil(Dh / S);
    // As much floor as the pixel scene shows (its tiles across times down, scene.ts), so a figure stands
    // about as big as there: tilted, the view takes in more rows and fewer columns than the flat one.
    // `__zoom3` (a share of that floor) is for screenshots.
    const s2 = camScale(Dw, Dh), floor = ((Dw / s2 / 16) * (Dh / s2 / 16)) * ((globalThis as { __zoom3?: number }).__zoom3 ?? (Dh > Dw ? ZOOM.tall : ZOOM.wide));
    // (Sized as at today's 36 degrees, whatever the pitch, so the tiles across stay as they are.)
    let ppu = STREET ? STREET_PPU : Math.sqrt((W * H) / (Math.sin((PITCH_TODAY * Math.PI) / 180) * floor));
    // The tile look (../tilelook.ts): a tile exactly 16 render pixels across, so the floor's art pixels are one render
    // pixel each and every one the same width; the render scale picked to keep about as many tiles on screen.
    // (Only with `even` since 2026-11-19: figures keep their size, so this makes them bigger against the floor.)
    // (The redraw, ../tilelook.ts REDRAW: 20 a tile, which is today's scale, so figures keep their size against the floor.)
    const fix = REDRAW.on ? REDRAW_PPU : TILES.on && TILES.even ? 16 : 0;
    if (fix && !STREET && !HD) {
      const across = W / ppu;
      S = this.S = Math.max(1, Math.round(Dw / (fix * across)));
      (W = Math.ceil(Dw / S)), (H = Math.ceil(Dh / S)), (ppu = fix);
    }
    // Fishing: a whole step closer (fishing3d.ts), the pixels still whole, the pond all in view.
    if (this.closer && !this.view.lowOn) (S = this.S = S + 1), (W = Math.ceil(Dw / S)), (H = Math.ceil(Dh / S));
    this.view.size(W, H, ppu);
    const F = this.fine;
    this.crisp ? this.crisp.resize(this.gl, W, H, ppu, F) : this.gl.setSize(W * F, H * F, false);
    const css: [string, string] = [(W * S) / this.dpr + 'px', (H * S) / this.dpr + 'px'];
    [this.canvas.style.width, this.canvas.style.height] = css;
    this.overlay.resize(W, H, css);
    this.words?.resize(W, H, css);
    this.sprites?.resize(W, H, S, css);
    this.rt?.depthTexture?.dispose();
    this.rt?.dispose();
    this.rt = makeRT(W * F, H * F, true);
    this.post.uniforms.uRes.value.set(W * F, H * F);
    this.post.uniforms.uEdge.value.set(...(F > 1 ? VALE_EDGE : EDGE));
    if (this.view.low) this.view.low.fine = F;
    const ext = Math.max(W, H) / this.view.ppu / Math.sin(PITCH) / 2 + 4, sc = this.lights.sky.shadow.camera;
    Object.assign(sc, { left: -ext, right: ext, top: ext, bottom: -ext });
    sc.updateProjectionMatrix();
  }

  // (AIM_UP, below: how far above their feet a body's middle is, for the mouse's aim.)
  /** Tiles further up the screen a spot is drawn for each level it stands above another (views.ts levelShift). */
  readonly levelShift = LEDGE_H / Math.tan(PITCH);

  /** My hero on screen (CSS pixels), and CSS pixels per tile across and down the floor (for aiming with the mouse). */
  heroScreen(): [number, number, number, number] | null {
    if (!this.heroAt) return null;
    // (At the height they stand at: on a raised level the hero is drawn that much higher, and so is whoever is up
    // there with them, so a click on a goblin beside you aims at it. Taken at level 0 it aimed north of it.)
    // And at the middle of their body, not their feet, as the flat view does (scene.ts, 8 pixels up): you click on a
    // goblin's body, and measured from the hero's feet that aimed north of it too.
    const [x, y] = this.view.px(this.heroAt[0], this.heroUp + AIM_UP, this.heroAt[1]), k = this.S / this.dpr, ppu = this.view.ppu;
    return [x * k, y * k, ppu * k, ppu * Math.sin(PITCH) * k];
  }

  /**
   * A CSS pixel back to the floor (tiles) at height `up` (world units): the view looks straight on, so it's the inverse of
   * `px` on two steps from the hero. Aiming a cast at the millpond (fishmode.ts).
   */
  toFloor(cx: number, cy: number, up = 0): [number, number] | null {
    if (!this.heroAt) return null;
    if (this.view.lowOn) return this.view.low!.floor(cx / this.cssW(), cy / this.cssH(), up);
    const [hx, hy] = this.heroAt, k = this.S / this.dpr, o = this.view.px(hx, up, hy), a = this.view.px(hx + 1, up, hy), b = this.view.px(hx, up, hy + 1);
    const ax = (a[0] - o[0]) * k, ay = (a[1] - o[1]) * k, bx = (b[0] - o[0]) * k, by = (b[1] - o[1]) * k, dx = cx - o[0] * k, dy = cy - o[1] * k, det = ax * by - ay * bx;
    return det ? [hx + (dx * by - dy * bx) / det, hy + (ax * dy - ay * dx) / det] : null;
  }

  private cssW = (): number => (this.view.W * this.S) / this.dpr;
  private cssH = (): number => (this.view.H * this.S) / this.dpr;

  /** In the low view, the mouse's aim (tiles from your hero): the ground under the pointer; over the horizon, far off that way. Else nothing. */
  lowAim(cx: number, cy: number): [number, number] | null {
    if (!this.view.lowOn || !this.heroAt) return null;
    const [hx, hy] = this.heroAt, at = this.toFloor(cx, cy, this.heroUp + AIM_UP), hs = this.heroScreen()!;
    if (at) return [at[0] - hx, at[1] - hy];
    return [((cx - hs[0]) / this.cssH()) * 40, -20];
  }

  /** How much your hero is walking back toward the low camera, eased: 0 still or away, 1 straight at it. */
  private down = 0;
  private lastHero: [string, number] | null = null;
  /** How long yet (s) a blow's shove counts as no walk of theirs. */
  private shoved = 0;
  /** (`push`: how fast a blow is throwing them toward the lens. That is not turning back: the view stays down for it.) */
  private goingDown(id: string, y: number, dt: number, push = 0): number {
    this.shoved = push > 0.5 ? 0.2 : Math.max(0, this.shoved - dt);
    const v = this.lastHero?.[0] === id && dt > 0 && !this.shoved ? (y - this.lastHero[1]) / dt : 0;
    this.lastHero = [id, y];
    return (this.down += (Math.max(0, Math.min(1, v / 3)) - this.down) * easing(8, dt));
  }

  /**
   * A spot on the floor (tiles) in CSS pixels, `up` flat-view tiles above it (speech bubbles over
   * heads): a 3D figure stands taller on screen than the flat sprite, so up is raised to match.
   */
  tileScreen(x: number, y: number, up = 0): [number, number] {
    const [px, py] = this.view.px(x, up * 0.95, y), k = this.S / this.dpr;
    return [px * k, py * k];
  }

  render(room: ArenaRoom, meId: string, fx: Fx, now: number, dt: number, marks: Marks, others: Hero[] = [], _job = true): void {
    const t0 = performance.now(), map = room.map, a = room.alpha;
    if (this.map !== map) this.setMap(map);
    fx.low = this.view.lowOn;
    // (A tree felled since last frame: its mesh alone is rebuilt. ground.ts.)
    this.ground?.trees();
    if (map.vale) closeOver(room.heroes.find((h) => h.id === meId), room.time, dt);
    if (this.heroAt) this.ground?.near?.(this.heroAt[0], this.heroAt[1], now);
    const lerp: Lerp = (key, x, y) => {
      const p = room.prev.get(key);
      return p ? [p[0] + (x - p[0]) * a, p[1] + (y - p[1]) * a] : [x, y];
    };
    const me = room.heroes.find((h) => h.id === meId), f = marks.focus;
    if (me) {
      const [hx, hy] = lerp('h:' + me.id, me.x, me.y), portrait = this.view.H > this.view.W * 1.2;
      this.heroAt = [hx, hy];
      this.heroUp = bodyLv(room.map, hx, hy, me.z) * LEDGE_H;
      // The new look's test street: the see-through hole round your hero in a building that hides them (streetkit.ts).
      if (STREET) {
        const [sx, sy] = this.view.px(hx, 0.9, hy);
        HOLE.value.set(sx, this.view.H - sy, this.view.ppu * 5.5);
      }
      this.view.low?.long.aim(this.view.lowOn && !f && watching(me, room.time), me.fx, me.fy);
      // A cutscene's point of interest (the Stoker coming): the camera eases there instead.
      if (this.view.lowOn) f ? this.view.lowFollow(f.x, map.vale ? groundLv(map, f.x, f.y) * LEDGE_H : 0, f.y, 0.6, f.snap ? 99 : dt * 0.36, fx.shake, map.vale ? (x, z) => groundLv(map, x, z) * LEDGE_H : undefined) : this.view.lowFollow(hx, this.heroUp, hy, wantLift(this.goingDown(me.id, hy, dt, me.kvy), { x: hx, y: hy }, room.enemies), dt, fx.shake, map.vale ? (x, z) => groundLv(map, x, z) * LEDGE_H : undefined);
      else if (f) this.view.follow(map, f.x, f.y, f.snap ? 99 : dt * 0.36, fx.shake);
      else {
        // Upright: the hero's feet kept between the top HUD and the touch cluster (phoneband.ts).
        const band = portrait ? feetBand(this.view.H, this.S / this.dpr) : null;
        // (Fishing: the camera frames the pond, fishmode.ts says where.)
        const out = 0.6, look = FISH3D.on ? FISH3D.look : null;
        this.view.follow(map, look ? look[0] : hx + me.fx * out, (look ? look[1] : hy + me.fy * (out - 0.1) + (portrait ? (this.view.H / this.view.ppu) * 0.1 : 0)), dt, fx.shake, band && !look ? { z: hy, top: band[0], bottom: band[1] } : undefined, topPush() / (this.S / this.dpr), [hx, this.heroUp, hy]);
      }
    }
    const at = this.view.at, fires: Spot[] = [...this.ground!.fires], ls: L3[] = [...this.ground!.lights];
    lampsNow(map.theme, this.ground!.lamps, fires, ls);
    // (The fixed lamps and fires lit this hour, before the frame's spells and flashes join them: their haze, air3d.ts.)
    const steady = ls.length;
    // (Live foes near your hero, for the new look's fade: a building hiding one of them fades.)
    const ha = this.heroAt, near = STREET && ha ? room.enemies.filter((e) => e.act !== 'dead' && Math.hypot(e.x - ha[0], e.y - ha[1]) < 10).map((e) => [e.x, e.y] as [number, number]) : [];
    // (The valley's and the remade town's buildings are their ground's own: vale/.)
    if (!map.vale) this.buildings.update(map, this.heroAt, fires, near);
    // (Who the grass and wheat part round: the nearest heroes and live foes to yours, wind3d.ts.)
    if (ha) setMovers([...room.heroes.map((h) => lerp('h:' + h.id, h.x, h.y)), ...others.map((h) => [h.x, h.y] as [number, number]),
      ...room.enemies.filter((e) => e.act !== 'dead').map((e) => lerp('e:' + e.id, e.x, e.y))]
      .filter((p) => Math.abs(p[0] - ha[0]) < 12 && Math.abs(p[1] - ha[1]) < 10).sort((p, q) => Math.hypot(p[0] - ha[0], p[1] - ha[1]) - Math.hypot(q[0] - ha[0], q[1] - ha[1])));
    for (const e of room.enemies) if (e.act !== 'dead' && e.burnUntil > room.time) {
      const [x, y] = lerp('e:' + e.id, e.x, e.y);
      fires.push([x, 0.5, y, e.kind === 'butcher' || e.ashAt ? 1.3 : 0.8]);
    }
    // A house on fire inside: flames over every patch alight (shared/blaze.ts), as the flat view draws them.
    if (map.blaze) for (const a of burningAt(map.blaze, room.time)) for (let fx0 = a.x + 0.3; fx0 < a.x + a.w; fx0 += 0.55) fires.push([fx0, 0.05, a.y + a.h / 2, 0.9]);
    const own = ls.length;
    roomLights(room, fx, lerp, ls, this.view.lowOn);
    strikeLights3(room, ls);
    // (On the valley's hills each stands over its own ground: at a fixed height your lantern was inside the hill.)
    if (map.vale) for (let i = own; i < ls.length; i++) ls[i].y += groundLv(map, ls[i].x, ls[i].z) * LEDGE_H;
    this.witch.update(now, ls);
    this.grim.update(now, fires, ls);
    this.beacon.update(room, fires, ls);
    // A lightning flash lifts the sky's light a beat (../skyfx.ts).
    this.lights.setSky(flashTheme(map.theme, Math.max(flashOf(room.strikes, room.time), skyFlash(room))), at.x, at.z);
    this.lights.place(ls, at.x, at.z, now);
    // Oil alight, on the floor or the water (hazards3d.ts), with the rest of the fires.
    this.hazards.fires(room, now, fires);
    this.fires.draw(fires, now);
    this.hazards.update(room, now);
    this.crisp?.begin(this.lights, this.view.cam);
    this.actors.fxs?.begin(room, now, this.view.cam, this.view.H * this.fine, this.lights, at);
    this.actors.update(room, meId, now, lerp);
    this.actors.fxs?.streams(lerp), this.actors.fxs?.finish();
    // Footfalls: puffs of whatever's underfoot, by pace (../stepfx.ts).
    if (ROUTE1) footfalls(fx, room, others.length ? [...room.heroes, ...others] : room.heroes);
    // Fishing: the line, the float and the fish, from the rod's tip (fishing3d.ts); the camera in a step.
    if (FISH3D.on !== this.closer) (this.closer = FISH3D.on), this.resize();
    const fisher = FISH3D.on ? room.heroes.find((h) => h.id === FISH3D.who) : undefined;
    const fface = fisher ? fishFacing(fisher.x, fisher.y, fisher.fx, fisher.fy) : [1, 0];
    // (The remade town's pond lies on its ground, not under it: vale/wickhold/pond.ts.)
    const wet = map.vale?.town ? 0.045 : -0.06;
    this.fishGear.update(fisher ? this.actors.fishTip : null, fisher?.x ?? 0, fisher?.y ?? 0, fface[0], fface[1], wet, now);
    this.pondSigns.update(wet);
    // (Who you are aiming at, ringed: targetlock.ts.)
    this.lockMark.update(room.enemies, (x, y) => bodyLv(room.map, x, y, levelAt(room.map, x, y)) * LEDGE_H, now, (e) => lerp('e:' + e.id, e.x, e.y), this.view.lowOn ? this.view.cam.position : null);
    this.actors.wands.step(now);
    this.actors.dashes.step(now);
    this.people.update(room, map, others, now, this.actors.crisp?.folk ?? null);
    this.actors.crisp?.end();
    const P = (x: number, y: number, z: number) => this.view.px(x, y, z);
    if (!BOXFIGS) {
      this.figs.begin(this.view.ppu, P, this.view.W, this.view.H, now, room.time);
      putCards(this.figs, room, meId, others, lerp);
      this.vigGobs.update(room.time, now);
      if (ROUTE1) this.captives.update(room, now), this.remains.update(room, now), this.beasts.update((x, y) => bodyLv(room.map, x, y, levelAt(room.map, x, y)) * LEDGE_H, now);
      this.chars?.put(this.figs, room, meId, others, lerp, now);
      this.sprites?.put(this.figs, room, lerp, now);
      if (ROUTE1) emptyCards(this.figs, room, lerp, this.actors.crisp?.gobs.has);
      this.figs.end();
    }
    this.ground!.decals(fx);
    this.ground!.wet(fx.wet, now);
    // Everything but the heroes; then the heroes as a silhouette where something nearer hides them;
    // then the heroes themselves over that, so only the hidden parts stay a silhouette.
    const cam = this.view.cam, gl = this.gl;
    this.sky?.update(map.theme);
    if (this.lowSky && this.view.lowOn) this.lowSky.update(map, cam.position);
    const town = this.view.lowOn && map.vale?.town, unseenOf: typeof townHidden = town ? (lookFrom(map, cam.position), townHidden) : (groups, hero) => farHidden(groups, hero, me && watching(me, room.time) ? LONG_DRAW.wake : undefined);
    const hidden = this.view.lowOn ? unseenOf([this.actors.group, this.people.group, this.grim.group, ...(this.actors.crisp ? [this.actors.crisp.group] : [])], this.heroAt, town ? this.people.group : undefined) : null;
    gl.setRenderTarget(this.rt);
    cam.layers.set(0);
    gl.render(this.scene, cam);
    let calls = gl.info.render.calls, tris = gl.info.render.triangles;
    // Nothing moves between the passes: the first updated every matrix, so the rest skip the walk.
    const auto = this.scene.matrixWorldAutoUpdate;
    this.scene.matrixWorldAutoUpdate = false;
    try {
      cam.layers.set(XRAY_LAYER);
      gl.autoClear = false;
      gl.shadowMap.autoUpdate = false;
      // Box figures take the silhouette as an override; cards swap to theirs (cut to the figure's shape).
      if (BOXFIGS) this.scene.overrideMaterial = XRAY;
      else this.figs.xray(true);
      gl.render(this.scene, cam);
      this.scene.overrideMaterial = null;
      this.figs.xray(false);
      gl.render(this.scene, cam);
      // The jointed figures the same way, each on its own layer (xray3d.ts).
      if (ROUTE1 && !BOXFIGS) drawSeeThrough(gl, this.scene, cam), this.actors.dashes.drawAfterimages(gl, cam, now);
      calls += gl.info.render.calls * 2;
      tris += gl.info.render.triangles * 2;
      // Last, smoke and steam, then the telegraphs over them (hazards3d.ts): depth-tested against everything,
      // writing none for the smoke, so a cloud never hides a telegraph and bodies in front of it stay in front.
      cam.layers.set(FX_LAYER);
      gl.render(this.scene, cam);
      calls += gl.info.render.calls;
      tris += gl.info.render.triangles;
      if (this.crisp) this.crisp.draw(gl, this.scene, cam), (calls += this.crisp.calls), (tris += this.crisp.tris);
    } finally {
      this.scene.matrixWorldAutoUpdate = auto;
      hidden?.forEach((o) => (o.visible = true)), shadesBack();
    }
    this.calls = calls;
    this.tris = tris;
    gl.shadowMap.autoUpdate = true;
    gl.autoClear = true;
    cam.layers.set(0);
    this.post.uniforms.tCol.value = this.rt!.texture;
    // Fog thickening away from your hero, in the post pass (post.ts).
    const fl = fogLook(map.theme), u = this.post.uniforms;
    // (In the low view fog is a matter of how far off a thing is: the haze comes in close, in the fog's colour.)
    if (this.view.lowOn) (u.uFog.value.z = 0), LOWU.uLow.value.setZ(fl ? 14 : 34).setW(fl ? 70 : 150);
    else if (fl && this.heroAt) {
      const [hx, hy] = this.view.px(this.heroAt[0], 0, this.heroAt[1]);
      u.uFog.value.set(hx, this.view.H - hy, fl.k, this.view.ppu);
      u.uFogC.value.set(...fl.c);
      u.uFogY.value = Math.sin(PITCH);
    } else u.uFog.value.z = 0;
    // Fenmere's mist banks (../fenmistdraw.ts), in the post pass's pixels (y up).
    const V = this.view, mat = (x: number, y: number): [number, number] => { const [sx, sy] = V.px(x, 0, y); return [sx, V.H - sy]; };
    const mist = !this.view.lowOn && (map.fen || map.mist) ? mistFrame(map, room.time, mat, V.ppu, Math.sin(PITCH), this.heroAt ? mat(this.heroAt[0], this.heroAt[1]) : null, [V.W, V.H]) : null;
    u.uMN.value = mist?.n ?? 0;
    if (mist) {
      (u.uMist.value as THREE.Vector4[]).forEach((v, i) => v.fromArray(mist.banks, i * 4));
      u.uMY.value = mist.yr, u.uMH.value.set(...mist.hero), u.uMC.value.set(...mist.c);
    }
    // The vignette, and the haze round lit lamps and windows (air3d.ts).
    const panes: THREE.Vector3[] = [];
    this.buildings.panes(panes);
    placeAir(u, cam, V.W * this.fine, V.H * this.fine, V.ppu * this.fine, NEAR, FAR, ls.slice(0, steady), panes, !!map.theme.day, at);
    this.post.uniforms.tDep.value = this.rt!.depthTexture;
    this.gl.setRenderTarget(this.crisp?.under ?? null);
    this.gl.render(this.postScene, this.quad);
    this.crisp?.finish(this.gl, this.rt!);
    this.sprites?.draw(P, this.view.ppu, this.lights, now);
    const og = this.overlay.g;
    // (The overlay's little life is drawn one size whatever the distance, so in the low view only what is near is drawn: far smoke stood in the sky.)
    const PN: typeof P = this.view.lowOn && ha ? (x, y, z) => (Math.hypot(x - ha[0], z - ha[1]) > 24 ? [-1e4, -1e4] : P(x, y, z)) : P;
    const ex = { room, meId, lerp, P: PN, now, W: this.view.W, H: this.view.H, fanfare: !!marks.fanfare, stains: fx.decals, others, mist: [at.x * this.view.ppu, at.z * this.view.ppu * Math.sin(PITCH)] as [number, number] };
    if (this.view.lowOn && ha) {
      // (Its middle, not its feet: one whose head and shoulders show is on the screen.)
      const warned = this.edges.update(room, meId, ha, (x, y) => P(x, bodyLv(map, x, y) * LEDGE_H + 1.1, y), lerp, now, this.view.W, this.view.H, this.S / this.dpr);
      // (Every friend off the screen, clear of all that and of the warnings.)
      const pals = this.friends.update(room, meId, (h) => { const [x, y] = lerp('h:' + h.id, h.x, h.y); return P(x, bodyLv(map, x, y) * LEDGE_H + 1.1, y); }, this.edges.screen, this.edges.over);
      marks = { ...marks, low: { screen: this.edges.screen, keep: [...this.edges.over, ...pals.map((q) => q.box)] }, marks: lowMarks(marks.marks, { x: ha[0], y: ha[1] }, MARK.id).filter((m) => !warned.some((w) => w.id === m.id)) };
      this.words?.frame(room, meId, fx.texts, P, lerp, (x, y, z) => bodyLv(map, x, y, z) * LEDGE_H, new Set(marks.marks.flatMap((q) => (q.id === undefined ? [] : [q.id]))));
    } else this.words?.draw([], () => null);
    this.overlay.draw(room, meId, fx, marks, P, lerp, now, this.view.ppu);
    if (this.view.lowOn) this.edges.draw(og, now), this.friends.draw(og, now);
    this.loot.draw(room, meId, P, this.S / this.dpr, this.view.ppu, now);
    drawSkills3(og, room, P, lerp, this.view.ppu, now);
    drawSpellGround3(og, room, P, this.view.ppu, lerp);
    drawDoorsteps(og, room, meId, P, this.view.ppu, town ? unseen : undefined);
    drawDoorSigns(og, room, meId, P, this.view.ppu);
    drawHuntMarks(og, room, P, lerp, this.view.ppu);
    drawCuts(og, room, P, lerp, this.view.ppu);
    drawMendMark(og, room, meId, P, lerp, this.view.ppu);
    drawChalkMarks(og, room, P, lerp, this.view.ppu);
    drawFound3(og, room, P, lerp, this.view.ppu, now);
    drawBolts3(og, room, P, this.view.ppu);
    drawExtras(og, ex);
    drawFlues(og, map, PN, now, this.view.W, this.view.H);
    drawTags(og, map, room.time, this.heroAt ? { x: this.heroAt[0], y: this.heroAt[1] } : null, others, P, now);
    drawMist3(og, map.theme, ex);
    this.perf.frame(performance.now() - t0, performance.now(), `${this.view.W}x${this.view.H} x${this.S}` + (BOXFIGS ? '' : `, ${this.figs.count} figs ${this.figs.ms.toFixed(1)} ms`), calls, tris);
  }

  get stats() {
    return { land: VALE_COST.worst, ...this.perf.stats, W: this.view.W, H: this.view.H, S: this.S, calls: this.calls, tris: this.tris, figs: this.figs.ms, cards: this.figs.count };
  }

  /** Make the land outside the gate while you are still in town, a little a frame. True once it is ready. */
  warm(map: GameMap, ms: number): boolean {
    return warmVale(map, ms);
  }

  /** Town's ground while you are out in the valley: coming home built it again each time, a second or more. Only if nothing in town has changed. */
  private town3: { key: string; ground: Ground } | null = null;
  private putBy(to: GameMap): void {
    const was = this.map;
    if (was?.vale) return;
    if (was?.name === 'WICKHOLD' && to.vale) return this.town3?.ground.dispose(), void (this.town3 = { key: townKey(was), ground: this.ground! });
    this.ground!.dispose();
  }
  private streets(map: GameMap): Ground | null {
    const kept = this.town3;
    if (!kept) return null;
    this.town3 = null;
    if (map.name === 'WICKHOLD' && townKey(map) === kept.key) return kept.ground;
    return kept.ground.dispose(), null;
  }

  private setMap(map: GameMap): void {
    this.sky?.build(map);
    // (Wickhold's halls in the new look take the town's zoom; a house on a job keeps the job's: insidedress.ts.)
    const town = map.name === 'WICKHOLD' || townInside(map);
    if (STREET && town !== this.town) (this.town = town), this.resize();
    // (Weapons away in town: rigpose3d.ts PEACE.)
    PEACE.on = map.name === 'WICKHOLD' || !!(globalThis as { __peace?: boolean }).__peace;
    // (The valley's is put by, not thrown away: vale/warm.ts. Town's too, as long as you are only out in the valley.)
    if (this.ground) this.scene.remove(this.ground.group), this.putBy(map);
    if (this.inside) this.scene.remove(this.inside), disposeInside(this.inside), (this.inside = null);
    this.buildings.clear();
    this.people.clear();
    this.grim.build(map);
    this.witch.build(map);
    // (The valley, vale/valeground.ts: the world itself at the crisp figures' pixels, so its map sets the size drawn at.)
    if ((map.vale ? 2 : 1) !== this.fine) (this.fine = map.vale ? 2 : 1), this.resize();
    const ground = (this.ground = map.vale ? takeVale(map) : this.streets(map) ?? buildGround(map, paintMap(map, false)));
    this.scene.add(ground.group);
    if ((this.inside = insideKit(map))) this.scene.add(this.inside);
    this.map = map;
    this.view.lowOn = !!this.view.low && lowFits(map);
    LENS.town = !!map.vale?.town;
    if (!this.view.lowOn) this.view.low?.off(), this.lowSky?.off();
    lowHud(this.view.lowOn);
    this.view.reset();
  }
}
