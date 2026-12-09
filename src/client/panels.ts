/**
 * A panel over the game: a title, some words, and buttons (the job board, the trainer, results).
 *
 * THE WAY OUT (Kyle, 2026-12-08: "two close options or a close and back etc, it's confusing"). There is no corner X.
 * Every panel state has exactly ONE leave control, the LAST button of the row, in the same word everywhere:
 *   - a panel you opened (a top level): CLOSE, which shuts it.
 *   - a screen inside a panel (reached from one of its buttons): BACK, which goes up one level. No CLOSE beside it.
 *   - a question (yes or no): its two answers; the "no" is the way out, and no third close is added.
 * `show` enforces it for every caller: a CLOSE or BACK the caller passes replaces the panel's own, any extra ones
 * are dropped (BACK wins over CLOSE), and the one left goes last. Escape presses that same control.
 * Other words (LEAVE JOB, GO IN, LET GO) mean other acts and stay; never use LEAVE, DONE or NEVER MIND for the way out.
 */
import { finish, forget, skip, typeIn, typing } from './speech';
import { titleCase } from './tracker';
import { isLeave, oneWayOut, type Button } from './panelout';
export type { Button } from './panelout';

export class Panel {
  private el = document.createElement('div');
  open = false;

  constructor() {
    this.el.id = 'panel';
    this.el.hidden = true;
    document.body.appendChild(this.el);
    const press = (e: Event) => {
      const b = (e.target as HTMLElement).closest('button[data-i]') as HTMLButtonElement | null;
      // A tap on the words while the panel is still revealing finishes the line; another shows the rest.
      // (A touch's own click is held back, or one tap would count twice.)
      // (Any other button, a tab say, does its own job straight away.)
      if (!(e.target as HTMLElement).closest('button') && typing(this.el)) return e.preventDefault(), skip(this.el);
      if (!b || b.disabled) return;
      e.preventDefault();
      this.acts[Number(b.dataset.i)]?.();
    };
    this.el.addEventListener('click', press);
    this.el.addEventListener('touchend', press, { passive: false });
    // Escape does what the leave control does.
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !this.open || this.el.hidden || (e.target as HTMLElement | null)?.closest?.('input, textarea')) return;
      const i = this.leaveAt;
      if (i >= 0) e.preventDefault(), this.acts[i]?.();
    });
  }

  /** Index of the leave control in the buttons now shown, or -1. */
  private leaveAt = -1;

  private acts: (() => void)[] = [];

  /** Show `html` (trusted, built here) with buttons; a CLOSE is added unless `noClose` or the caller gave a way out. */
  show(title: string, html: string, buttons: Button[] = [], noClose = false): void {
    const all = oneWayOut(buttons, noClose, () => this.hide());
    this.leaveAt = all.findIndex((b) => isLeave(b));
    this.acts = all.map((b) => b.act);
    this.el.innerHTML =
      `<div class="card"><h2>${titleCase(title)}</h2><div class="body">${html}</div>` +
      (all.some((b) => b.card) ? `<div class="choices">${all.map((b, i) => (b.card ? `<button data-i="${i}" class="choice${b.primary ? ' primary' : ''}" ${b.disabled ? 'disabled' : ''}>${b.card}</button>` : '')).join('')}</div>` : '') +
      `<div class="buttons">` +
      all.map((b, i) => (b.card ? '' : `<button data-i="${i}" class="${b.primary ? 'primary' : ''}" ${b.disabled ? 'disabled' : ''}>${b.label}</button>`)).join('') +
      `</div></div>`;
    this.el.hidden = false;
    this.open = true;
    typeIn(this.el.querySelector<HTMLElement>('.body')!);
  }

  /** Told when the panel closes (the townsfolk's goodbye: townvoice.ts). */
  onHide: (() => void) | null = null;

  hide(): void {
    if (this.open) this.onHide?.();
    finish(this.el);
    forget();
    this.el.hidden = true;
    this.open = false;
  }
}
