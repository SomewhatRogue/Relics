/**
 * The phone's offset at the forge on the beat (shared/forgebeat.ts LAG), measured once by "tap with the
 * bellows" and remembered on this device. A skipped check is remembered too (as no offset), so it isn't asked
 * again. Storage can be missing or throw (a private window): then the check is simply asked each time.
 */
const KEY = 'relic.forgelag';

/** The offset kept for this device (s), or null if it has never been measured or skipped. */
export function loadLag(): number | null {
  try {
    const v = localStorage.getItem(KEY);
    const n = v === null ? NaN : Number(v);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

export function saveLag(v: number): void {
  try {
    localStorage.setItem(KEY, v.toFixed(3));
  } catch {
    /* not kept: asked again next time */
  }
}
