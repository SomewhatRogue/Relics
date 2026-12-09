/**
 * Striking it yourself at Halvard's anvil. The forge's only way to a plus (stores.ts; Kyle, 2026-11-06:
 * "you always have to forge yourself"): the plus is paid for and made first (Game.levelUp), so getting up
 * early or a refresh leaves you the plain plus. Then you're at the anvil (parked there for those in the
 * forge: Game.enterPastime, said once) with the sledge. Since 2026-12-08 the hammer work is the forge on
 * the beat (shared/forgebeat.ts, beatview.ts, beatsound.ts; docs/design/forge-on-the-beat.md): Halvard
 * taps each part of the piece, you strike it back. The seed is the hero and their count of strikes, counted
 * before the first comes down. What it adds goes on the piece (Game.temper) by the strikes' own rule
 * (forgestrike.ts temperFor), and the card says so. The first time on a device, "tap with the bellows" measures
 * the phone's offset (forgelag.ts); the end card shows each part clean, fair or cold (forgecard.ts).
 */
import { BEAT, cues, forgeQuality, forgeTemper, newForge, stepForge, type ForgeState } from '../shared/forgebeat';
import { familyOf } from '../shared/forgeparts';
import { seedOf } from '../shared/fishing';
import { itemName, plusOf, type Item } from '../shared/tuning';
import type { Game } from './game';
import type { Panel } from './panels';
import { sfx } from './sfx';
import { sfxTown } from './sfxtown';
import { BeatView, BLADE, type BeatFx } from './beatview';
import { BeatSound } from './beatsound';
import { pieceX } from './forgeart';
import { forgeCard } from './forgecard';
import { loadLag, saveLag } from './forgelag';
import { OneButton } from './pastimeloop';
import { ANVILW, BEATW } from './pastimewords';
import { card } from './card';
import { heroSkin } from './armmode';
import { line } from './speech';

const p = (s: string) => `<p>${s}</p>`;
/** A hero's seed for their `n`th time at the anvil. */
export const strikeSeed = (id: string, n: number) => seedOf(id + ':forge', n);

export class AnvilStrike extends OneButton {
  s: ForgeState;
  readonly n: number;
  private fx: BeatFx = { swing: 0, struck: null, tap: null };
  private sound: BeatSound;
  private taps: number[];

  constructor(g: Game, panel: Panel, private item: Item, after?: () => void) {
    super(g, panel, 'anvil', new BeatView(heroSkin(g.hero)), [ANVILW.strikes, ANVILW.piece], ANVILW.stop, BEAT.fps, after);
    const pr = g.profile;
    this.n = pr.strikes ?? 0;
    pr.strikes = this.n + 1;
    g.keep();
    const lag = loadLag();
    this.s = newForge(strikeSeed(pr.id, this.n), plusOf(item), familyOf(item.kit, item.slot), pr.cls === 'WARRIOR', { check: lag === null, lag: lag ?? 0 });
    this.sound = new BeatSound(this.s, cues(this.s));
    this.taps = cues(this.s).filter((c) => c.k === 'tap').map((c) => c.t);
    this.hud.hint(this.s.check ? BEATW.checkHint : this.touch ? BEATW.hintTouch : BEATW.hintMouse);
    this.hud.cue(ANVILW.greet, performance.now() / 1000, 1.4, 'small');
  }

  protected get over(): boolean {
    return this.s.over;
  }

  protected step(press: boolean, now: number): void {
    stepForge(this.s, press);
    const s = this.s, shape = (this.view as BeatView).shapeOf(s), t = s.t;
    // Halvard's tap rings now: his hammer comes down where your blow is to land.
    while (this.taps.length && this.taps[0] <= t) {
      const at = this.taps.shift()!, ph = s.phrases.find((x) => x.call && at >= x.t0 - 1e-6 && at < x.t1);
      const i = ph ? ph.hits.findIndex((h) => Math.abs(ph.t0 + (h * s.beat) / 2 - at) < 1e-6) : 0;
      this.fx.tap = { t0: now, x: ph ? pieceX(s, BLADE.x, shape, ph.part, Math.max(0, i), ph.hits.length) : 40 };
    }
    if (press && s.check && s.t < s.check.t1) this.fx.swing = 1, sfxTown.anvil();
    for (const e of s.events) {
      if (e.k === 'tune') saveLag(e.lag), this.hud.hint(this.touch ? BEATW.hintTouch : BEATW.hintMouse);
      if (e.k !== 'strike') continue;
      const bs = s.blows.filter((b) => b.part === e.part), i = bs.findIndex((b) => b.struck === e.at), quench = e.part === s.quench;
      this.fx.swing = 1;
      this.fx.struck = { mark: e.mark, t0: now, x: pieceX(s, BLADE.x, shape, e.part, Math.max(0, i), bs.length), quench };
      sfxTown.anvil();
      if (quench) sfx.steam();
      else if (e.mark === 'clean') sfx.perfect();
      else if (e.mark === 'cold') sfxTown.dull();
    }
    if (t > s.phrases[1].t0) this.hud.hint('');
  }

  protected draw(now: number): void {
    this.fx.swing = Math.max(0, this.fx.swing - 0.06);
    if (!this.ended) this.sound.tick();
    const landed = this.s.blows.filter((b) => b.mark && b.mark !== 'cold').length;
    this.hud.stats(`${landed} / ${this.s.blows.length}`, itemName(this.item));
    (this.view as BeatView).renderBeat(this.s, now, this.fx);
  }

  /** Off the anvil: what the blows added, and the piece as it is now. */
  protected finish(): void {
    const add = forgeTemper(this.s);
    this.item = this.g.temper(this.item, add);
    sfx.steam();
    add > 0 ? sfx.fanfare() : sfx.loot();
    const pct = Math.round(add * 100), q = forgeQuality(this.s);
    const said = q >= 0.7 ? ANVILW.halvard.good : add > 0 ? ANVILW.halvard.fair : ANVILW.halvard.none;
    this.panel.show(ANVILW.title, forgeCard(this.s) + p(`<b>Halvard:</b> ${line(`"${said}"`, 'Halvard')}`) + p(add > 0 ? ANVILW.well(Math.max(1, pct)) : ANVILW.plain) + card(this.item, this.g.hero, true),
      [{ label: ANVILW.done, primary: true, act: () => this.close() }], true);
  }
}

let live: AnvilStrike | null = null;
/** Take the hammer to `item` (already upgraded by Game.levelUp). `after`: back to the forge's panel. */
export function openAnvil(g: Game, panel: Panel, item: Item, after: () => void = () => {}): AnvilStrike {
  live?.close(false);
  live = new AnvilStrike(g, panel, item, after);
  (globalThis as { __anvil?: AnvilStrike }).__anvil = live;
  return live;
}
