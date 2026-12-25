/**
 * The hands' side of aiming in the low view (aiming.ts has the rules; docs/design/aiming.md). A phone: tap a foe to lock
 * on, tap it again to let go; flick the right thumb sideways, clear of the buttons, for the next one that way; drag off
 * ATTACK to aim for yourself. A laptop: Tab locks on and goes to the next (Shift the other way), and lets go held down or once it has been round them all, the wheel button locks on
 * to the one under the pointer and lets go, and the mouse moved onto another takes the lock with it. Everywhere else, a
 * Mage on a phone taps to choose a foe as before (targetlock.ts).
 */
import { WEAPONS } from '../shared/tuning';
import { lowFits } from './lowview';
import { Aiming } from './aiming';
import { flicked } from './aimscreen';
import { sighted } from '../sim/longdraw';
import { FineAim } from './longaim';
import type { Game } from './game';
import type { Input } from './input';
import { LOCK, MARK, lockedFoe, pickTarget } from './targetlock';
import type { Views } from './three/views';

/** A tap: let go within this long (ms), moved less than this (pixels; less for one on the walking thumb's ground, where a dab is a step). A drag off ATTACK: aiming from this far (pixels) and once the thumb is this far off the button's edge (it slides about on a wide button while you draw), at the weapon's full reach this far out, and still aimed this long after the let-go (s), as the shot leaves a moment later. */
const TAP = { ms: 400, px: 12, stick: 6 }, DRAG = { from: 20, off: 4, full: 72, after: 0.3 };

/** Wire it up: once, as the page starts. `shut`: a panel or the title is over the game. */
export function wireAim(input: Input, views: Views, game: Game, shut: () => boolean): Aiming {
  const aiming = new Aiming((x, y, up) => views.tileScreen(x, y, up)), clock = () => performance.now() / 1000;
  const playing = () => game.mode === 'run' && !!game.hero && !shut(), low = () => views.is3d && lowFits(game.room.map);
  const drag = { id: null as number | null, x: 0, y: 0, cx: 0, cy: 0, r: 0, at: [0, 0] as [number, number], to: null as [number, number] | null, until: -9 }, fine = new FineAim();

  // The old way: a Mage on a phone.
  const mage = () => playing() && !low() && WEAPONS[game.hero!.weapon]?.cls === 'MAGE';
  input.lockAim = () => {
    if (game.mode === 'run' && low()) return null;
    const h = game.hero, e = mage() && h ? lockedFoe(game.room.enemies, h) : null;
    if (!mage()) LOCK.id = null;
    return e && h ? [e.x - h.x, e.y - h.y] : null;
  };
  input.steer = (i, hand) => {
    if (game.mode !== 'run' || !game.hero || !low()) return aiming.bars.length && aiming.clear(), undefined;
    // (A panel over the game: your hero stands still, and whoever you had chosen stays chosen.)
    if (shut()) return undefined;
    const now = clock(), on = drag.to && (drag.id !== null || now < drag.until) ? drag.to : null, far = aiming.arms ? Math.max(aiming.arms.tap.reach, aiming.arms.hold.reach) : 6;
    // (THE LONG DRAW's view is in: the thumb or the mouse turns the arrow, finely; one locked on with the mouse stays so.)
    const long = fine.turn(sighted(game.hero), game.hero, input.touch ? (drag.id !== null ? drag.at : null) : LOCK.id === null ? input.pointer : null, input.touch ? !!on : LOCK.id === null, now, innerWidth);
    const aim = aiming.step(game.room, game.hero, i, long ? { hand: long.way && [long.way[0] * far, long.way[1] * far], pointer: null, drag: !!long.way, fine: true } : { hand: on ? [on[0] * far, on[1] * far] : hand, pointer: input.pointer, drag: !!on }, now);
    if (long && aim) fine.rest(aim, now);
    if (aiming.show) Object.assign(MARK, aiming.show);
    return aim;
  };

  /** A finger clear of the buttons: where and when it came down (the finger's own time, not the frame's: a slow frame must not make a tap a press), who was under it then, and whether it may flick (the walking thumb may not). */
  interface Finger { x: number; y: number; t: number; foe: number | null; flick: boolean; px: number }
  const fingers = new Map<number, Finger>();
  addEventListener('touchstart', (e) => {
    for (const t of Array.from(e.changedTouches)) {
      const el = t.target as HTMLElement, zone = !!el.classList?.contains('stick-zone');
      if (el.tagName !== 'CANVAS' && !zone) continue;
      const walking = Array.from(e.touches).some((o) => o !== t && o.identifier !== t.identifier && (o.target as HTMLElement).classList?.contains('stick-zone'));
      fingers.set(t.identifier, { x: t.clientX, y: t.clientY, t: e.timeStamp, foe: aiming.touched(t.clientX, t.clientY), flick: !zone || walking, px: zone && !walking ? TAP.stick : TAP.px });
    }
  }, { passive: true });
  addEventListener('touchmove', (e) => {
    for (const t of Array.from(e.changedTouches)) {
      const f = fingers.get(t.identifier);
      if (f?.flick && playing() && low()) {
        const way = flicked(t.clientX - f.x, t.clientY - f.y, e.timeStamp - f.t);
        if (way) fingers.delete(t.identifier), aiming.flick(way);
      }
      if (t.identifier !== drag.id) continue;
      const dx = t.clientX - drag.x, dy = t.clientY - drag.y, l = Math.hypot(dx, dy), k = Math.min(1, l / DRAG.full) / (l || 1);
      // (On the screen right is east and down is south, as the stick has it. Back over the button: the mark's again.)
      drag.at = [t.clientX, t.clientY];
      drag.to = l >= DRAG.from && Math.hypot(t.clientX - drag.cx, t.clientY - drag.cy) > drag.r + DRAG.off ? [dx * k, dy * k] : null;
    }
  }, { passive: true });
  addEventListener('touchend', (e) => {
    for (const t of Array.from(e.changedTouches)) {
      const f = fingers.get(t.identifier);
      fingers.delete(t.identifier);
      if (t.identifier === drag.id) (drag.id = null), (drag.until = clock() + DRAG.after);
      if (!f || !playing() || e.timeStamp - f.t > TAP.ms || Math.hypot(t.clientX - f.x, t.clientY - f.y) > f.px) continue;
      if (low()) aiming.toggle(f.foe);
      else if (mage()) {
        const me = game.hero!, hs = views.heroScreen(), at = views.toFloor(t.clientX, t.clientY) ?? (hs ? [me.x + (t.clientX - hs[0]) / hs[2], me.y + (t.clientY - hs[1]) / (hs[3] ?? hs[2])] as [number, number] : null);
        if (at) pickTarget(game.room.enemies, at[0], at[1]);
      }
    }
  }, { passive: true });
  addEventListener('touchcancel', (e) => {
    for (const t of Array.from(e.changedTouches)) if (fingers.delete(t.identifier), t.identifier === drag.id) (drag.id = null), (drag.to = null);
  }, { passive: true });
  document.querySelector('#touch .attack')?.addEventListener('touchstart', (e) => {
    const t = (e as TouchEvent).changedTouches[0], b = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (playing() && low()) Object.assign(drag, { id: t.identifier, x: t.clientX, y: t.clientY, cx: b.x + b.width / 2, cy: b.y + b.height / 2, r: b.width / 2, at: [t.clientX, t.clientY], to: null });
  }, { passive: true });

  if (input.touch) return aiming;
  addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !playing() || !low() || (e.target as HTMLElement).closest?.('input')) return;
    // (Heard first and kept: out in the valley TAB is for aiming, and the pack is on I. In town it still opens the pack.)
    e.preventDefault(), e.stopImmediatePropagation();
    // (Held down: let go.)
    if (!e.repeat) aiming.turn(e.shiftKey ? -1 : 1);
    else aiming.release();
  }, { capture: true });
  addEventListener('mousedown', (e) => {
    if (e.button !== 1 || !playing() || !low()) return;
    e.preventDefault(), aiming.wheel();
  });
  return aiming;
}
