/**
 * The look, iron and ember (docs/design/ui-look.md): loads ironui.css. The glints, pulses, sparks and torch
 * flicker always move: the MOTION switch came out (Kyle, 2026-12-03), so `data-still` (ironui.css) is never set.
 */
import './ironui.css';
import './ironhome.css';
import './ironpeers.css';

/** The UI's light always moves (Kyle, 2026-12-03: "lock in Motion"); the old saved choice is cleared. */
export function ironUi(): void {
  try {
    localStorage.removeItem('relic.motion');
  } catch {
    /* no storage */
  }
  document.documentElement.removeAttribute('data-still');
  // A keeper's long word shows three lines; a tap shows the rest, another folds it (shop.css).
  document.addEventListener('click', (e) => (e.target as Element | null)?.closest?.('#panel .shop .says')?.classList.toggle('all'));
}
