/**
 * The forge's beat heard (docs/design/forge-on-the-beat.md): the bellows' low thump on every beat, louder
 * on a bar's first, and Halvard's hand hammer ringing his call. Scheduled a little ahead on the audio clock
 * from the rules' own list (forgebeat.ts `cues`, forgeshift.ts `shiftCues`), the rules' time pinned to that clock and the speakers'
 * known lag taken off, so a sound comes out when the rules say it happens. Silent with the sound off; the
 * picture carries the beat then.
 */
import type { Cue } from '../shared/forgebeat';
import { INSTRUMENTS } from './instruments';
import { sfxOut } from './sfx';

const AHEAD = 0.25, SLIP = 0.04;

export class BeatSound {
  private next = 0;
  private a0 = NaN;

  /** `s.t`: the time the cues are on, now (the rules', or the shift's clock). */
  constructor(private s: { readonly t: number }, private list: readonly Cue[]) {}

  /** Each frame: schedule what falls in the next moment. */
  tick(): void {
    const o = sfxOut();
    if (!o) return;
    const { ac, out } = o, lag = (ac as AudioContext & { outputLatency?: number }).outputLatency ?? ac.baseLatency ?? 0;
    const want = ac.currentTime - this.s.t;
    // Re-pin the rules' time to the audio clock if they have slipped apart (a stalled tab).
    if (!(Math.abs(want - this.a0) < SLIP)) this.a0 = want;
    while (this.next < this.list.length && this.list[this.next].t < this.s.t + AHEAD) {
      const c = this.list[this.next++], at = this.a0 + c.t - lag;
      if (at < ac.currentTime - 0.01) continue;
      if (c.k === 'tap') INSTRUMENTS.bell(ac, out, Math.max(ac.currentTime, at), 93, 0.2, 0.55);
      else INSTRUMENTS.drum(ac, out, Math.max(ac.currentTime, at), 40, 0.3, c.k === 'strong' ? 0.9 : 0.55);
    }
  }
}
