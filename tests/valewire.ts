/** What of a valley goblin must be the same on a friend's screen as in the room, to the hundredth they are sent at (tests/valefoeswire.test.ts). */
import type { Enemy } from '../src/sim/types';

const r = (v?: number) => (v === undefined ? null : Math.round(v * 100) / 100 + 0), nums = (o?: object | null) => (o ? Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, typeof v === 'number' ? r(v) : v])) : null);
export const shapeOf = (e: Enemy) => ({
  role: e.role, x: r(e.x), y: r(e.y), act: e.act, line: nums(e.line), called: nums(e.called), horn: nums(e.horn), call: nums(e.call),
  run: e.attack?.run ? [r(e.attack.ox), r(e.attack.oy), r(e.attack.dx), r(e.attack.dy), r(e.attack.range), !!e.attack.lock] : null,
});
