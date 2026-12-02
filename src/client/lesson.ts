/**
 * The wood's lessons on screen: a card when a lesson starts (Hew's words, the move, its control for this
 * device, what it's for), a freeze-frame prompt on the blow to answer, praise when you get it right,
 * the fade in at the start, and a pulse on the button to press (a phone's, or the laptop's row).
 */
import type { Game } from './game';
import type { Move } from '../sim/wood';
import { dodgeName } from '../shared/weapons';
import { finish, speak, typing } from './speech';
import './lessoncard.css';

const NAME: Record<Move, string> = { move: 'MOVE', step: 'WALK OUT', attack: 'ATTACK', roll: 'DODGE', block: 'BLOCK', skill: 'SKILL', relic: 'RELIC', grab: 'GRAB AND THROW', backstab: 'BACKSTAB', heavy: 'FULL SHOT', slip: 'LAST SECOND', element: 'ELEMENT', shadow: 'SHADOW STEP', mark: 'MARK', heal: 'MEND' };
const KEY: Record<Move, [string, string]> = {
  move: ['W A S D', 'THE LEFT STICK'],
  step: ['W A S D', 'THE LEFT STICK'],
  attack: ['LEFT CLICK', 'ATTACK'],
  roll: ['SPACE', 'ROLL'],
  block: ['HOLD RIGHT CLICK', 'HOLD BLOCK'],
  skill: ['E', 'SKILL'],
  relic: ['R', 'RELIC'],
  grab: ['G', 'GRAB'],
  backstab: ['LEFT CLICK, FROM BEHIND', 'ATTACK, FROM BEHIND'],
  heavy: ['HOLD LEFT CLICK', 'HOLD ATTACK'],
  slip: ['SPACE, AS IT LANDS', 'ROLL, AS IT LANDS'],
  element: ['X', 'ELEMENT'],
  // Each class's own button (shared/signs.ts): V on a laptop.
  shadow: ['V', 'SHADOW STEP'],
  mark: ['V', 'MARK'],
  heal: ['V', 'MEND'],
};
const BUTTON: Partial<Record<Move, string>> = { attack: '.tb.attack', roll: '.tb.roll', block: '.tb.block', skill: '.tb.relic', relic: '.tb.relic2', grab: '.tb.grab', backstab: '.tb.attack', heavy: '.tb.attack', slip: '.tb.roll', element: '.tb.element', shadow: '.tb.sign', mark: '.tb.sign', heal: '.tb.sign' };

export class LessonView {
  private el = document.createElement('div');
  private fade = document.createElement('div');
  private key = '';
  /** A way out of the wood to town (Kyle, 2026-12-01: "a button in the tutorial where you can leave the tutorial"): asked once. */
  private skip = Object.assign(document.createElement('button'), { id: 'woodskip', type: 'button', textContent: 'SKIP TUTORIAL', hidden: true });
  private sure = 0;

  constructor(private g: Game, private touch: boolean) {
    this.el.id = 'lesson';
    this.el.hidden = true;
    this.fade.id = 'fade';
    document.body.append(this.el, this.fade);
    // A tap or click anywhere on a card goes on (the card covers the screen, stick included).
    const go = (e: Event) => {
      if (!this.el.classList.contains('card')) return;
      e.preventDefault();
      this.go();
    };
    // A key that would go on while Hew is still talking finishes his line instead.
    g.typing = () => typing(this.el);
    g.finishTyping = () => finish(this.el);
    this.el.addEventListener('click', go);
    // The first press asks, the second (within a few seconds) takes you to town with what the wood would have given.
    // (Its own spot under the corner's buttons, over Hew's cards: they cover the screen and the corner.)
    document.body.append(this.skip);
    this.skip.addEventListener('click', (e) => {
      e.stopPropagation();
      if (performance.now() - this.sure < 3500) return void ((this.sure = 0), (this.skip.hidden = true), g.skipWood());
      this.sure = performance.now();
      this.skip.textContent = touch ? 'SKIP IT? TAP AGAIN' : 'SKIP IT? CLICK AGAIN';
    });
    this.el.addEventListener('touchend', go, { passive: false });
  }

  /** Tap, click or Enter: finish the line if it's still typing, else go on. */
  go(): void {
    if (typing(this.el)) finish(this.el);
    else this.g.continueHold();
  }

  update(): void {
    // (Only in the wood: a hero who skipped it may still carry a wood that never woke.)
    const w = this.g.mode === 'wood' ? this.g.wood : null, hold = w?.hold ?? null;
    this.skip.hidden = !w;
    if (this.sure && performance.now() - this.sure > 3500) (this.sure = 0), (this.skip.textContent = 'SKIP TUTORIAL');
    // The fade in, while you lie there.
    this.fade.style.opacity = w && w.wake >= 0 && w.wake < 2.5 ? String(1 - w.wake / 2.5) : '0';
    document.body.classList.toggle('waking', !!w && w.wake >= 0);
    for (const b of document.querySelectorAll('.hint')) b.classList.remove('hint');
    // Moving points at the stick (bottom left), never a button.
    const at = hold?.move === 'move' || hold?.move === 'step' ? '#touch .stick' : hold?.move ? BUTTON[hold.move] : undefined;
    // (A laptop has no stick, but its buttons sit in a row at the bottom: keybar.css.)
    if (at && (this.touch || at !== '#touch .stick')) document.querySelector(at)?.classList.add('hint');
    const show = !!hold && hold.kind !== 'praise';
    const key = show ? hold!.kind + hold!.text + hold!.move : '';
    if (key === this.key) return;
    this.key = key;
    this.el.hidden = !show;
    if (!show) return;
    const h = hold!, k = KEY[h.move ?? 'attack'][this.touch ? 1 : 0].replace('ROLL', this.touch && w ? dodgeName(w.cls) : 'ROLL');
    this.el.className = h.kind === 'talk' ? 'card talk' : h.kind;
    const hint = `<p class="go-hint">${this.touch ? 'TAP TO GO ON' : 'CLICK OR PRESS ENTER TO GO ON'}</p>`;
    if (h.kind === 'relic') {
      // The relic: found, named, what it does, and its button.
      this.el.className = 'card found-relic';
      this.el.innerHTML = `<div class="card"><div class="found">FOUND</div><div class="relic-name">RELIC JAVELIN</div><p class="line"></p>` +
        `<div class="move"><span>RELIC</span><kbd>${this.touch ? 'RELIC' : 'R'}</kbd></div><p class="how">${h.how ?? ''}</p>${hint}</div>`;
      return speak(this.el.querySelector('.line')!, h.text, '');
    }
    if (h.kind === 'talk') {
      this.el.innerHTML = `<div class="card"><b class="who">${h.who}</b><p class="line"></p>${hint}</div>`;
      return speak(this.el.querySelector('.line')!, h.text, h.who);
    }
    this.el.innerHTML = h.kind === 'act'
      ? `<div class="now">${h.text}</div><kbd>${k}</kbd>`
      // (What to do first, large; Hew's word on it after: lessoncard.css.)
      : `<div class="card teach"><div class="move"><span>${NAME[h.move ?? 'attack']}</span><kbd>${k}</kbd></div>${h.how ? `<p class="how">${h.how}</p>` : ''}` +
        `${h.who ? `<b class="who">${h.who}</b>` : ''}<p class="line"></p>` +
        hint + '</div>';
    const ln = this.el.querySelector<HTMLElement>('.line');
    if (ln) speak(ln, h.text, h.who);
  }
}
