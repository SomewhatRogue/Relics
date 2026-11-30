/**
 * Fishing at the millpond, run only in this browser (shared/fishing.ts has the rules). Taking a rod
 * sits your hero down on the bank (Game.enterPastime), which the town hears once (townpresence.ts);
 * the rest is here: one button (a finger anywhere, the mouse, or Space) to swing the cast, strike and
 * reel. A landed fish shows on a card, goes on your record if it's a best, and back in the pond. PUT THE
 * ROD BACK (or Escape) stands you up again, and the town hears that once too.
 */
import { WEAPONS } from '../shared/weapons';
import { FishView3D } from './fishview3d';
import { FISH3D, fishFloor, fishIn3d } from './three/fishing3d';
import { PondWater } from './fishwater';
import { bestRod } from '../shared/rods';
import { BAITS, type BaitId } from '../shared/bait';
import { MAT_NAME } from './matwords';
import { mealGives, mealJobs, newMeal } from '../shared/fishmeal';
import { creelHolds, keepFish } from '../shared/creel';
import { newFishRecord, newFishing, recordCatch, seedOf, stepFish, type CastGo, type FishPhase, type FishState } from '../shared/fishing';
import { speciesOf, weighs } from '../shared/fishtune';
import type { Game } from './game';
import type { Panel } from './panels';
import { sfx } from './sfx';
import { FishView } from './fishview';
import { PastimeHud } from './pastimehud';
import { fishCard } from './fishart';
import { FISHW } from './pastimewords';

const p = (s: string) => `<p>${s}</p>`;

export class FishSit {
  s: FishState = newFishing();
  private view: FishView | FishView3D;
  private hud: PastimeHud;
  private held = false;
  private presses = 0;
  /** Which of the hero's casts is out (its seed), for the town's board. */
  private castN = 0;
  private last = performance.now();
  private raf = 0;
  private was: FishPhase = 'ready';
  private caught = 0;
  private touch = matchMedia('(pointer: coarse)').matches;
  private off: (() => void)[] = [];
  /** The pond read, in 2.5D (fishwater.ts): you aim at it and it says what's where. */
  private pond: PondWater | null = null;

  constructor(private g: Game, private panel: Panel) {
    g.enterPastime('fish');
    // In 2.5D the pond is the town's own, drawn by the game under a clear overlay (three/fishing3d.ts); else the painted bank.
    const world = fishIn3d();
    this.view = world ? new FishView3D() : new FishView(g.hero);
    this.hud = new PastimeHud(this.view.out, [FISHW.caught, FISHW.biggest], FISHW.leave, () => this.close());
    if (world) (this.hud.el.classList.add('world'), document.body.classList.add('fishing-world'), Object.assign(FISH3D, { on: true, s: this.s, who: g.hero.id }));
    if (world) this.readPond();
    this.view.resize();
    const on = <K extends keyof WindowEventMap>(t: K, f: (e: WindowEventMap[K]) => void, el: EventTarget = this.hud.el, o: AddEventListenerOptions = { passive: false }) => {
      el.addEventListener(t, f as EventListener, o);
      this.off.push(() => el.removeEventListener(t, f as EventListener, o));
    };
    const down = (e: Event) => (this.point(e), (this.held = true), this.presses++, e.preventDefault());
    const up = () => (this.held = false);
    on('pointerdown', down);
    on('pointermove', (e) => (!this.touch || this.held) && this.point(e));
    on('pointerup', up, window);
    on('pointercancel', up, window);
    on('keydown', (e) => {
      if (e.key === 'Escape') return e.stopImmediatePropagation(), this.close();
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.stopImmediatePropagation();
      if (!e.repeat && !this.panel.open) down(e);
    }, window, { capture: true });
    on('keyup', (e) => (e.key === ' ' || e.key === 'Enter') && up(), window, { capture: true });
    on('resize', () => this.view.resize(), window);
    this.raf = requestAnimationFrame(this.frame);
    this.chooseBait();
  }

  /** What's on the hook: chosen once and kept, cast after cast, till it runs out (null: nothing). */
  private bait: BaitId | null = null;
  /** Holding any bait: what goes on the hook (and again when the one chosen runs out). */
  private chooseBait(): void {
    const mats = this.g.profile.mats ?? {}, have = BAITS.filter((b) => (mats[b] ?? 0) > 0);
    if (!have.length) return void (this.bait = null);
    this.panel.show(FISHW.baitTitle, `<p>${FISHW.baitAsk}</p>`, [
      ...have.map((b) => ({ label: `${MAT_NAME[b]} (${mats[b]})`, primary: b === this.bait, act: () => ((this.bait = b), this.panel.hide()) })),
      { label: FISHW.baitNone, act: () => ((this.bait = null), this.panel.hide()) },
    ], true);
  }

  /**
   * The pond read for aiming (fishwater.ts): its water by the seat, its signs from a seed of the hero's own, and the camera
   * on a spot between the seat and the middle of the water, so all of it is in view.
   */
  private readPond(): void {
    const pr = this.g.profile, seat: [number, number] = [this.g.hero.x, this.g.hero.y];
    const p = new PondWater(this.g.room.map, seat, seedOf(pr.id + ':signs', pr.fishing?.casts ?? 0));
    if (!p.water.length) return;
    let ax = 0, ay = 0, n = 0;
    for (const w of p.water) (ax += (w.x + w.w / 2) * w.w * w.h), (ay += (w.y + w.h / 2) * w.w * w.h), (n += w.w * w.h);
    const mid: [number, number] = [ax / n, ay / n];
    this.pond = p;
    Object.assign(FISH3D, { pond: p, aim: p.aim(...mid), land: null, look: [seat[0] + (mid[0] - seat[0]) * 0.6, seat[1] + (mid[1] - seat[1]) * 0.6] });
  }

  /** The finger or the mouse over the water: that's where the next cast goes (on the line out from the seat). */
  private point(e: Event): void {
    if (!this.pond || !('clientX' in e)) return;
    const s = this.s.phase;
    if (s !== 'ready' && s !== 'aim' && s !== 'landed' && s !== 'lost') return;
    const f = fishFloor((e as PointerEvent).clientX, (e as PointerEvent).clientY), at = f && this.pond.aim(f[0], f[1]);
    if (at) FISH3D.aim = at;
  }

  /** The next cast's seed: the hero and how many casts they've made, saved as it goes (a refresh can't roll it again). */
  private castSeed(meter: number): CastGo {
    const pr = this.g.profile, rec = (pr.fishing ??= newFishRecord()), seed = seedOf(pr.id, rec.casts);
    // The best rod on the rack, and the bait chosen (one used a cast, while there's any): shared/rods.ts, bait.ts.
    this.s.rod = bestRod(pr.rods);
    this.s.bait = this.bait && (pr.mats?.[this.bait] ?? 0) > 0 ? this.bait : null;
    if (this.s.bait) pr.mats![this.s.bait]! -= 1;
    this.castN = rec.casts++;
    this.g.keep();
    // Aimed at the pond: it lands at the aim, or off it the earlier it was let go; what's there says what bites.
    const p = this.pond, aim = FISH3D.aim;
    if (!p || !aim) return seed;
    const land = p.land(aim, meter, seed), read = p.read(land[0], land[1], performance.now() / 1000);
    FISH3D.land = land;
    return { seed, reach: read.reach, at: read.at };
  }

  private frame = (t: number) => {
    const dt = Math.max(0, Math.min(0.1, (t - this.last) / 1000)), now = t / 1000;
    this.last = t;
    this.pond?.step(now);
    if (!this.panel.open) stepFish(this.s, { held: this.held, presses: this.presses }, dt, (m) => this.castSeed(m));
    if (this.s.phase !== this.was) this.changed(this.was, now);
    this.was = this.s.phase;
    this.cues(now);
    this.view.render(this.s, now);
    this.raf = requestAnimationFrame(this.frame);
  };

  /** What a change of phase sounds like and says. */
  private changed(from: FishPhase, now: number): void {
    const s = this.s;
    // (The bait chosen run out as the cast went: choose again, if there's any other.)
    if (s.phase === 'fly' && this.bait && !(this.g.profile.mats?.[this.bait] ?? 0)) (this.bait = null), queueMicrotask(() => this.chooseBait());
    if (s.phase === 'fly') sfx.swing();
    else if (s.phase === 'wait' && from === 'fly') sfx.well();
    else if (s.phase === 'bite') (sfx.well(), this.hud.cue(FISHW.strike, now, FISH_WINDOW));
    else if (s.phase === 'reel') (sfx.yank(), this.hud.clearCue());
    else if (s.phase === 'landed') this.landed();
    else if (s.phase === 'lost') (s.why === 'snapped' ? sfx.guardbreak() : sfx.drop(), this.hud.cue(FISHW.lost[s.why!], now, 3.2, 'small'));
  }

  private cues(now: number): void {
    const s = this.s, rec = this.g.profile.fishing, best = rec?.best ? weighs(rec.best.oz) : '-';
    this.hud.stats(String(this.caught), best);
    if (s.phase === 'reel') {
      const say = s.running ? FISHW.running : s.tell ? FISHW.willRun : '';
      if (say && this.hud.cueText !== say) this.hud.cue(say, now, 0, s.running ? 'bad' : '');
      else if (!say && this.hud.cueText) this.hud.clearCue();
    }
    this.hud.tick(now);
    this.hud.hint(s.phase === 'ready' || s.phase === 'aim' || s.phase === 'landed' || s.phase === 'lost' ? (this.pond ? FISHW.hintAim : FISHW.hintCast)[this.touch ? 'touch' : 'mouse'] : s.phase === 'reel' ? FISHW.hintReel : s.phase === 'wait' ? FISHW.hintWait : '');
  }

  /** On the bank: the card, your record, and back in it goes. */
  private landed(): void {
    const s = this.s, f = s.fish!, sp = speciesOf(f.sp), pr = this.g.profile, rec = (pr.fishing ??= newFishRecord());
    const r = recordCatch(rec, f.sp, f.oz);
    this.g.keep();
    // Onto the town's board (Best in Wickhold), only if it's bigger than this hero's fish already up there.
    if (f.oz > (this.g.world.fish?.find((l) => l.id === pr.id)?.n ?? 0)) this.g.give({ fish: { n: this.castN, reach: s.reach, ...(s.rod && s.rod !== 'plain' ? { rod: s.rod } : {}), ...(s.bait ? { bait: s.bait } : {}), ...(s.at?.sign || s.at?.weeds ? { at: s.at } : {}) } });
    this.caught++;
    r.ever && rec.caught > 1 ? sfx.fanfare() : sfx.loot();
    this.held = false;
    const note = [r.first ? FISHW.first(sp.name) : '', r.kind ? FISHW.kindBest(sp.name) : '', r.ever && rec.caught > 1 ? FISHW.everBest : ''].filter(Boolean).map(p).join('');
    this.hud.done(true);
    // Into the creel, eaten here and carried for the road (one at a time: asked first), or back it goes (shared/creel.ts).
    const m = mealGives({ fish: f.sp, oz: f.oz }), room = creelHolds(pr) - (pr.catch?.length ?? 0);
    const offer = p(FISHW.keepOffer(FISHW.gives(m.stat, m.v, WEAPONS[this.g.hero.weapon].cls), mealJobs(f.sp, f.oz))) + (room > 0 ? '' : p(`<small>${pr.creel ? FISHW.creelFull : FISHW.noCreel}</small>`));
    const again = () => (this.panel.hide(), this.hud.done(false));
    const then = (said: string) => this.panel.show(sp.name, p(said), [{ label: FISHW.again, primary: true, act: again }, { label: FISHW.leave, act: () => this.close() }], true);
    const eat = () => ((pr.meal = newMeal(f.sp, f.oz)), this.g.keep(), then(FISHW.ate));
    const card = fishCard(f.sp, f.oz) + p(`<b>${FISHW.landed(sp.name, f.oz)}</b>`) + note + offer;
    this.panel.show(sp.name, card, [
      { label: FISHW.keep, primary: room > 0, disabled: room <= 0, act: () => (keepFish(pr, { fish: f.sp, oz: f.oz }), this.g.keep(), then(pr.creel ? FISHW.kept : FISHW.keptBare)) },
      { label: FISHW.eat, primary: room <= 0, act: () => (pr.meal ? this.panel.show(sp.name, card + p(FISHW.carrying(speciesOf(pr.meal.fish).name)), [{ label: FISHW.eat, primary: true, act: eat }, { label: FISHW.putBack, act: () => then(FISHW.back) }], true) : eat()) },
      { label: FISHW.putBack, act: () => then(FISHW.back) },
    ], true);
  }

  /** Up off the bank, back in town where you sat. */
  close(): void {
    cancelAnimationFrame(this.raf);
    Object.assign(FISH3D, { on: false, s: null, pond: null, aim: null, land: null, look: null });
    document.body.classList.remove('fishing-world');
    for (const f of this.off) f();
    this.hud.remove();
    this.panel.hide();
    if (live === this) live = null;
    this.g.leavePastime();
  }
}

const FISH_WINDOW = 1;

let live: FishSit | null = null;
/** Sit down at the millpond with a rod. */
export function openFishing(g: Game, panel: Panel): FishSit {
  live?.close();
  live = new FishSit(g, panel);
  (globalThis as { __fish?: FishSit }).__fish = live;
  return live;
}
