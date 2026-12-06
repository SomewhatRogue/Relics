/**
 * WALK IN TOWN (Kyle, 2026-12-06: "allow an easier walk around town if people want"): a choice in the options box,
 * remembered on this device. On, a full push of the stick (or a key) in Wickhold walks instead of running: the push is
 * eased to just past the creep's edge, so the room's own pace rule (sim/walkspeed.ts `pushed`) gives a walk, the
 * same for friends online, and the figure walks rather than jogs (knightrun3d.ts runs above two thirds of full pace).
 * Off a job's map only: out of town every push is as it was.
 */
import { STEALTH } from '../shared/tuning';

const KEY = 'relic.townwalk';
/** The push a walk gets: past the creep (so stealth never reads it), under the run. */
const STROLL = STEALTH.slow + 0.03;

export const TOWNWALK = { on: read(), here: false };

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** The stick, eased to a walk while WALK IN TOWN is on in town (a creep's lighter push kept as it is). */
export function stroll(mx: number, my: number): [number, number] {
  const m = Math.hypot(mx, my);
  if (!TOWNWALK.on || !TOWNWALK.here || m <= STROLL) return [mx, my];
  return [(mx / m) * STROLL, (my / m) * STROLL];
}

/** The WALK IN TOWN button, after CAMERA in the options box. */
export function townWalkButton(): void {
  const box = document.getElementById('options');
  if (!box) return;
  const b = document.createElement('button');
  b.id = 'townwalkbtn';
  b.setAttribute('aria-label', 'Walk instead of run in town');
  const label = () => {
    b.textContent = TOWNWALK.on ? 'IN TOWN: WALK' : 'IN TOWN: RUN';
    b.classList.toggle('on', TOWNWALK.on);
  };
  b.addEventListener('click', () => {
    TOWNWALK.on = !TOWNWALK.on;
    try {
      localStorage.setItem(KEY, TOWNWALK.on ? '1' : '0');
    } catch {
      /* this session only */
    }
    label();
  });
  label();
  const after = document.getElementById('camerabtn') ?? document.getElementById('viewbtn');
  if (after) after.after(b);
  else box.prepend(b);
}
