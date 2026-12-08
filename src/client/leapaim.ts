/**
 * The Warrior's LEAP, aimed on a phone (Kyle, 2026-12-07): press and drag from the skill button and a ring on the
 * ground follows the drag (its way and its length, the button's edge being WARRIOR_LEAP.max tiles); let go to leap there;
 * drag back onto the button to call it off. A plain tap sends no aim and the room picks (sim/leapspot.ts). The
 * ring is this player's own; everyone's screen draws the landing ring of a leap already begun (`leapMarks`).
 */
import { WARRIOR_LEAP } from '../shared/tuning';
import type { ArenaRoom } from '../sim/room';

/** The drag in progress: whose hero, and the spot in tiles from them (own screen only). */
export const LEAP_AIM = { on: false, id: '', dx: 0, dy: 0 };

export interface LeapMark { x: number; y: number; col: string; a: number; dots: boolean }

/** The rings to draw on the ground: each leap in the air (an ally's colour, not a goblin's red), and the drag. */
export function leapMarks(room: ArenaRoom): LeapMark[] {
  const out: LeapMark[] = [];
  for (const h of room.heroes) {
    if (h.leap) out.push({ x: h.leap.x1, y: h.leap.y1, col: '#9fd8ff', a: 0.85, dots: false });
    if (LEAP_AIM.on && h.id === LEAP_AIM.id && !h.leap) out.push({ x: h.x + LEAP_AIM.dx, y: h.y + LEAP_AIM.dy, col: '#ffe9a8', a: 0.8, dots: true });
  }
  return out;
}

interface Hooks {
  /** The hero id when the skill in hand is the leap, else ''. */
  leapable: () => string;
  /** Use the class skill, aimed at (sax, say) tiles from the hero, or (0, 0) to leave it to the room. */
  use: (sax: number, say: number) => void;
  pressed: () => void;
}

/** Wire the skill button: a tap as ever, or, when the leap is in hand, a drag that aims it. */
export function bindLeap(el: HTMLElement, o: Hooks): void {
  let id: number | null = null, x0 = 0, y0 = 0, dragged = false, hero = '';
  const radius = () => (el.offsetWidth || 80) / 2;
  const cancel = () => (id = null, (LEAP_AIM.on = false), el.classList.remove('down'));
  el.addEventListener('touchstart', (e) => {
    e.preventDefault();
    el.classList.add('down');
    hero = o.leapable();
    if (!hero) return void (o.use(0, 0), o.pressed());
    const t = e.changedTouches[0];
    (id = t.identifier), (x0 = t.clientX), (y0 = t.clientY), (dragged = false);
  }, { passive: false });
  addEventListener('touchmove', (e) => {
    for (const t of Array.from(e.changedTouches)) if (t.identifier === id) {
      const dx = t.clientX - x0, dy = t.clientY - y0, l = Math.hypot(dx, dy);
      if (l > 18) dragged = true;
      if (!dragged) continue;
      const k = Math.min(WARRIOR_LEAP.max, (l / radius()) * WARRIOR_LEAP.max) / (l || 1);
      Object.assign(LEAP_AIM, { on: true, id: hero, dx: dx * k, dy: dy * k });
    }
  }, { passive: true });
  const end = (e: TouchEvent) => {
    for (const t of Array.from(e.changedTouches)) if (t.identifier === id) {
      const r = el.getBoundingClientRect(), back = t.clientX >= r.left && t.clientX <= r.right && t.clientY >= r.top && t.clientY <= r.bottom;
      const aim = e.type === 'touchend' && dragged && !back ? { x: LEAP_AIM.dx, y: LEAP_AIM.dy } : null;
      const tap = e.type === 'touchend' && !dragged;
      cancel();
      if (aim) o.use(aim.x, aim.y);
      else if (tap) o.use(0, 0);
      o.pressed();
    }
  };
  el.addEventListener('touchend', (e) => (e.preventDefault(), id === null && el.classList.remove('down')), { passive: false });
  addEventListener('touchend', end);
  addEventListener('touchcancel', end);
}
