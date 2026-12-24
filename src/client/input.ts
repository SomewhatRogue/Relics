/**
 * Turns keys, mouse and touch into an Intent. Laptop: WASD to move, mouse to aim, left click to
 * attack, hold right click to block, Space to roll; J / K work too;
 * E the class skill, R the relic carried, G grab (then click to slam, G to throw), Q a potion (held:
 * turn the belt instead), C held winds a crossbow, X turns a Mage's element, V a Rogue's SHADOW STEP,
 * a Ranger's MARK or a Healer's MEND (shared/signs.ts). Phone (upright):
 * a floating stick on the left, Attack, Block and Roll under the right thumb.
 */
import { stroll } from './townwalk';
import { swung } from './swing';
import { DEEP_SKILL } from '../shared/deepskill';
import { NO_INTENT, type Intent } from '../sim/types';
import { unlockAudio } from './sfx';

/** The presses that act in a fight (see `drop`). */
const FIGHT_PRESSES = ['attackSeq', 'blockSeq', 'rollSeq', 'relicSeq', 'relicPickSeq', 'grabSeq', 'potionSeq', 'beltSeq', 'reloadSeq', 'deepSeq', 'elementSeq', 'signSeq'];
import { PotionPress } from './potionpress';
import { bindLeap } from './leapaim';

export class Input {
  intent: Intent = { ...NO_INTENT };
  readonly touch = 'ontouchstart' in window || matchMedia('(pointer: coarse)').matches;
  private keys = new Set<string>();
  private mouse: [number, number] | null = null;
  private blockHeld = { mouse: false, key: false, touch: false };
  private attackHeld = { mouse: false, key: false, touch: false };
  private reloadHeld = { key: false, touch: false };
  private stick = { id: '', ox: 0, oy: 0, x: 0, y: 0 };
  private stickEl!: HTMLElement;
  private knobEl!: HTMLElement;
  /** A button pressed or let go: told at once (a friend's page sends it now, not on the next frame: coop.ts). */
  onPress: (() => void) | null = null;
  /** A quick tap on the stick's side of the screen that never moved (a phone's tap on a drop: lootcard.ts). */
  onTap: ((x: number, y: number) => void) | null = null;
  private tapAt = { t: 0, x: 0, y: 0 };
  private potion = new PotionPress(() => this.intent.potionSeq++, () => (this.intent.beltSeq = (this.intent.beltSeq ?? 0) + 1));

  /** `onGround`: the aim (tiles from the hero) put on the ground the pointer is really over, where the map has raised ground. */
  constructor(private heroScreen: () => [number, number, number, number?] | null, private onGround?: (ax: number, ay: number) => [number, number], private lowAim?: (x: number, y: number) => [number, number] | null) {
    const unlock = () => unlockAudio();
    for (const t of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(t, unlock, { passive: true });
    addEventListener('keydown', (e) => {
      if (e.repeat || (e.target as HTMLElement).closest?.('input')) return;
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (k === ' ') (this.intent.rdx = this.intent.rdy = 0), this.intent.rollSeq++, e.preventDefault();
      if (k === 'j') (this.intent.attackSeq++), (this.attackHeld.key = true);
      if (k === 'e') this.use(0);
      if (k === 'r') this.use(1);
      if (k === 'g') this.intent.grabSeq++;
      if (k === 'q') this.potion.down();
      if (k === 'c') this.reload(true);
      if (k === 'x') this.element();
      if (k === 'v') this.sign();
      if (k === DEEP_SKILL.key.toLowerCase()) this.deep();
      if (k === 'k') (this.intent.blockSeq++), (this.blockHeld.key = true);
      this.pressed();
    });
    addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      this.keys.delete(k);
      if (k === 'k') this.blockHeld.key = false;
      if (k === 'j') this.attackHeld.key = false;
      if (k === 'q') this.potion.up();
      if (k === 'c') this.reloadHeld.key = false;
      this.pressed();
    });
    addEventListener('blur', () => {
      this.keys.clear();
      this.potion.cancel();
      this.blockHeld = { mouse: false, key: false, touch: false };
      this.attackHeld = { mouse: false, key: false, touch: false };
      this.reloadHeld = { key: false, touch: false };
    });
    addEventListener('mousemove', (e) => (this.mouse = [e.clientX, e.clientY]));
    addEventListener('mousedown', (e) => {
      if ((e.target as HTMLElement).closest('button, [data-ui]')) return;
      this.mouse = [e.clientX, e.clientY];
      if (e.button === 0) (this.intent.attackSeq++), (this.attackHeld.mouse = true);
      if (e.button === 2) (this.intent.blockSeq++), (this.blockHeld.mouse = true);
      this.pressed();
    });
    addEventListener('mouseup', (e) => {
      if (e.button === 2) this.blockHeld.mouse = false;
      if (e.button === 0) this.attackHeld.mouse = false;
      this.pressed();
    });
    addEventListener('contextmenu', (e) => e.preventDefault());
    if (this.touch) this.buildTouch();
  }

  /**
   * A thumb down: the stick starts under it. The stick zone's own, and anything laid over the zone that a thumb can
   * land on as it goes to walk (the prompt by a door or a stair, main.ts: 2026-11-27, a friend on Android couldn't walk
   * by a building or a staircase). A quick tap still comes to `onTap`.
   */
  beginStick(t: Touch): void {
    if (this.stick.id || !this.stickEl) return;
    Object.assign(this.stick, { id: String(t.identifier), ox: t.clientX, oy: t.clientY, x: 0, y: 0 });
    this.tapAt = { t: performance.now(), x: t.clientX, y: t.clientY };
    this.stickEl.style.left = t.clientX + 'px';
    this.stickEl.style.top = t.clientY + 'px';
    this.stickEl.classList.add('on');
  }

  private buildTouch(): void {
    const ui = document.getElementById('touch')!;
    ui.hidden = false;
    this.stickEl = ui.querySelector('.stick')!;
    this.knobEl = ui.querySelector('.knob')!;
    const zone = ui.querySelector('.stick-zone') as HTMLElement;
    zone.addEventListener('touchstart', (e) => (e.preventDefault(), this.beginStick(e.changedTouches[0])), { passive: false });
    const move = (e: TouchEvent) => {
      for (const t of Array.from(e.changedTouches)) {
        if (String(t.identifier) !== this.stick.id) continue;
        e.preventDefault();
        let dx = t.clientX - this.stick.ox, dy = t.clientY - this.stick.oy;
        const l = Math.hypot(dx, dy), max = 46;
        if (l > max) (dx *= max / l), (dy *= max / l);
        this.stick.x = dx / max;
        this.stick.y = dy / max;
        this.knobEl.style.transform = `translate(${dx}px, ${dy}px)`;
        // (Off and away, and stopped, go at once: coop.ts. The stick's own moves go at its pace.)
        this.pressed();
      }
    };
    const end = (e: TouchEvent) => {
      for (const t of Array.from(e.changedTouches)) if (String(t.identifier) === this.stick.id) {
        if (e.type === 'touchend' && performance.now() - this.tapAt.t < 280 && Math.hypot(t.clientX - this.tapAt.x, t.clientY - this.tapAt.y) < 12) this.onTap?.(t.clientX, t.clientY);
        Object.assign(this.stick, { id: '', x: 0, y: 0 });
        this.knobEl.style.transform = '';
        this.stickEl.classList.remove('on');
        this.pressed();
      }
    };
    // (On the window, not the zone: a stick begun on something over the zone, the prompt, still follows the thumb.
    // Each checks it's the stick's own touch.)
    addEventListener('touchmove', move, { passive: false });
    addEventListener('touchend', end);
    addEventListener('touchcancel', end);
    const btn = (sel: string, down: () => void, up?: () => void) => {
      const el = ui.querySelector(sel) as HTMLElement;
      el.addEventListener('touchstart', (e) => (e.preventDefault(), el.classList.add('down'), down(), this.pressed()), { passive: false });
      const release = (e: TouchEvent) => (e.preventDefault(), el.classList.remove('down'), up?.(), this.pressed());
      el.addEventListener('touchend', release, { passive: false });
      el.addEventListener('touchcancel', release, { passive: false });
    };
    btn('.attack', () => ((this.intent.attackSeq++), (this.attackHeld.touch = true)), () => (this.attackHeld.touch = false));
    // (The class skill: a tap, or, with the Warrior's LEAP in hand, a drag that aims it: leapaim.ts.)
    bindLeap(ui.querySelector('.relic') as HTMLElement, { leapable: () => this.leapable(), use: (sx, sy) => this.use(0, sx, sy), pressed: () => this.pressed() });
    btn('.relic2', () => this.use(1));
    btn('.grab', () => this.intent.grabSeq++);
    // A tap drinks; a long press turns the belt (potionpress.ts). A cancelled touch drinks nothing.
    const pb = ui.querySelector('.potion') as HTMLElement;
    pb.addEventListener('touchstart', (e) => (e.preventDefault(), pb.classList.add('down'), this.potion.down()), { passive: false });
    pb.addEventListener('touchend', (e) => (e.preventDefault(), pb.classList.remove('down'), this.potion.up()), { passive: false });
    pb.addEventListener('touchcancel', () => (pb.classList.remove('down'), this.potion.cancel()));
    this.aimRoll(ui.querySelector('.roll') as HTMLElement);
    btn('.reload', () => this.reload(false), () => (this.reloadHeld.touch = false));
    btn('.element', () => this.element());
    btn('.sign', () => this.sign());
    btn('.deep', () => this.deep());
    btn('.block', () => ((this.intent.blockSeq++), (this.blockHeld.touch = true)), () => (this.blockHeld.touch = false));
  }

  /** A press or a let-go, for whoever wants it at once (only a key that does something gets this far). */
  private pressed(): void {
    try {
      this.onPress?.();
    } catch {
      // (The frame sends it anyway.)
    }
  }

  /** Use an ability: 0 the class's skill, 1 the relic carried. */
  use(slot: number, sax = 0, say = 0): void {
    // (The leap's aim, in tiles from the hero, goes with the press; every plain press clears it: sim/leapspot.ts.)
    this.intent.sax = sax;
    this.intent.say = say;
    this.intent.relicPick = slot;
    this.intent.relicPickSeq++;
    this.intent.relicSeq++;
  }

  /** A Mage's ELEMENT (X, or its ring by ATTACK): counted, so a tap is never lost. */
  element(): void {
    this.intent.elementSeq = (this.intent.elementSeq ?? 0) + 1;
  }

  /** The class's own button (V, or its ring by ATTACK: shared/signs.ts): counted, so a tap is never lost. */
  sign(): void {
    this.intent.signSeq = (this.intent.signSeq ?? 0) + 1;
  }

  /** The Deep skill's button (Z, or its own: shared/deepskill.ts): counted, so a tap is never lost. */
  deep(): void {
    this.intent.deepSeq = (this.intent.deepSeq ?? 0) + 1;
  }

  /** RELOAD pressed (C, or the crossbow's button): counted, and held till it's let go. */
  private reload(key: boolean): void {
    this.intent.reloadSeq = (this.intent.reloadSeq ?? 0) + 1;
    if (key) this.reloadHeld.key = true;
    else this.reloadHeld.touch = true;
  }

  /** Change gear from the pack (see sim/pack.ts GEAR). */
  gear(op: number, arg: number): void {
    this.intent.gearOp = op;
    this.intent.gearArg = arg;
    this.intent.gearSeq++;
  }

  /** Open a chest (USE, or F beside it). */
  open(id: number): void {
    this.intent.open = id;
    this.intent.openSeq++;
  }

  /** Take a loot drop (the card's button, or F). */
  take(id: number): void {
    this.intent.take = id;
    this.intent.takeSeq++;
  }

  /** The current intent, read once a frame. */
  /**
   * Forget the fight's presses made while the hero was held still (a panel, a pastime): back to what the room last saw, so
   * nothing fires on the way out. (Kyle, 2026-11-29: clicking to cast at the millpond threw his javelin after.) Gear,
   * taking and opening still go through.
   */
  drop(seen: Intent): void {
    const i = this.intent as unknown as Record<string, number>, s = seen as unknown as Record<string, number>;
    for (const k of FIGHT_PRESSES) if (typeof s[k] === 'number') i[k] = s[k];
    this.potion.cancel();
  }

  /** Where a chosen foe is from the hero (tiles), on a phone (targetlock.ts), or null. */
  lockAim: () => [number, number] | null = () => null;
  /** The low view's own aiming (aimtouch.ts), given the intent so far and the mouse's aim: the aim to send, null for none, or undefined where it has no say. */
  steer: (i: Intent, hand: [number, number] | null) => [number, number] | null | undefined = () => undefined;
  /** The mouse on the screen, on a laptop once it has moved. */
  get pointer(): [number, number] | null {
    return this.touch ? null : this.mouse;
  }

  /** The hero's id when the class skill in hand is the Warrior's LEAP (main.ts says), else '': its button aims by a drag. */
  leapable: () => string = () => '';

  /** Whether the dodge in hand can be aimed by a drag (a Ranger's jump: main.ts says, by the weapon). */
  aimable: () => boolean = () => false;

  /**
   * The dodge button. Most dodges go on the press. An aimable one (a Ranger's jump, Kyle 2026-12-01: "when you click
   * on dodge you should be able to drag a direction and jump in that direction") goes on the release: a tap jumps back
   * as ever, a drag jumps the way dragged (sim/hero.ts rollDir), an arrow on the button showing which way meanwhile.
   */
  private aimRoll(el: HTMLElement): void {
    const arrow = Object.assign(document.createElement('i'), { className: 'rollaim' });
    arrow.style.cssText = 'position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none;display:none;border-left:7px solid transparent;border-right:7px solid transparent;border-bottom:16px solid #ffe7a8;filter:drop-shadow(0 0 2px #000);';
    // (The button is already placed absolutely by its own styles, cluster.css, which anchors the arrow; setting a position
    // here once threw every class's dodge button off the screen.)
    el.append(arrow);
    let id: number | null = null, x0 = 0, y0 = 0, dx = 0, dy = 0;
    const far = () => Math.hypot(dx, dy) > 18;
    el.addEventListener('touchstart', (e) => {
      e.preventDefault();
      el.classList.add('down');
      if (!this.aimable()) return void ((this.intent.rdx = this.intent.rdy = 0), this.intent.rollSeq++, this.pressed());
      const t = e.changedTouches[0];
      (id = t.identifier), (x0 = t.clientX), (y0 = t.clientY), (dx = dy = 0);
    }, { passive: false });
    addEventListener('touchmove', (e) => {
      for (const t of Array.from(e.changedTouches)) if (t.identifier === id) {
        (dx = t.clientX - x0), (dy = t.clientY - y0);
        arrow.style.display = far() ? 'block' : 'none';
        arrow.style.transform = `translate(-50%, -50%) rotate(${Math.atan2(dx, -dy)}rad) translateY(-26px)`;
      }
    }, { passive: true });
    el.addEventListener('touchend', (e) => (e.preventDefault(), id === null && el.classList.remove('down')), { passive: false });
    const end = (e: TouchEvent) => {
      for (const t of Array.from(e.changedTouches)) if (t.identifier === id) {
        el.classList.remove('down');
        // (On screen, right is east and down is south, in both views.)
        const l = Math.hypot(dx, dy) || 1;
        if (e.type === 'touchend') (this.intent.rdx = far() ? dx / l : 0), (this.intent.rdy = far() ? dy / l : 0), this.intent.rollSeq++;
        (id = null), (arrow.style.display = 'none');
        this.pressed();
      }
    };
    addEventListener('touchend', end);
    addEventListener('touchcancel', end);
  }

  read(): Intent {
    const k = this.keys;
    let mx = (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0);
    let my = (k.has('s') || k.has('arrowdown') ? 1 : 0) - (k.has('w') || k.has('arrowup') ? 1 : 0);
    if (this.stick.id) (mx = this.stick.x), (my = this.stick.y);
    else if (mx && my) (mx *= Math.SQRT1_2), (my *= Math.SQRT1_2);
    // Shift: creep (half pace, and goblins at rest see you from less far).
    if (!this.stick.id && k.has('shift')) (mx *= 0.45), (my *= 0.45);
    // WALK IN TOWN chosen: a full push walks in Wickhold (townwalk.ts).
    [mx, my] = stroll(mx, my);
    // The new look's chase camera in town: up on the stick walks away from wherever it has swung (swing.ts).
    [mx, my] = swung(mx, my);
    const i = this.intent;
    i.mx = Math.abs(mx) < 0.12 ? 0 : mx;
    i.my = Math.abs(my) < 0.12 ? 0 : my;
    i.block = this.blockHeld.mouse || this.blockHeld.key || this.blockHeld.touch;
    i.attack = this.attackHeld.mouse || this.attackHeld.key || this.attackHeld.touch;
    i.reload = this.reloadHeld.key || this.reloadHeld.touch;
    i.ax = i.ay = 0;
    const hs = this.heroScreen();
    // Aim in tiles: the direction to the mouse, and how far (a lobbed flask lands there). The 3D view's
    // floor is foreshortened, so it gives its own pixels per tile down the screen.
    if (!this.touch && this.mouse && hs) (i.ax = (this.mouse[0] - hs[0]) / hs[2]), (i.ay = (this.mouse[1] - hs[1]) / (hs[3] ?? hs[2]));
    const low = !this.touch && this.mouse ? this.lowAim?.(this.mouse[0], this.mouse[1]) : null;
    if (low) [i.ax, i.ay] = low;
    // On a phone, a chosen foe (targetlock.ts): the aim goes to it.
    const lock = this.touch ? this.lockAim() : null;
    if (lock) [i.ax, i.ay] = lock;
    const to = this.steer(i, i.ax || i.ay ? [i.ax, i.ay] : null);
    if (to !== undefined) return ([i.ax, i.ay] = to ?? [0, 0]), { ...i };
    if (this.onGround && !low && (i.ax || i.ay)) [i.ax, i.ay] = this.onGround(i.ax, i.ay);
    return { ...i };
  }
}
