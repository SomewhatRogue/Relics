/**
 * What each room of a watched job held (docs/selfplay.md, `held`): counted off the room's goblins the moment the bot
 * comes into it, before a blow lands, so a chat can ask "does every room ask something" without playing it: how many
 * small ones, which backers, which meaty sorts, heavies and BIG ONEs, the elites and their affixes, a champion, and
 * how long the room took. `asks`: more than chaff alone (a backer, a meaty one, a heavy, an elite or a champion).
 */
import { THREAT_TIER } from '../../shared/threat';
import type { Role } from '../../shared/encounters';
import type { ArenaRoom } from '../room';
import type { Enemy } from '../types';

export interface Held {
  room: number; secs: number; small: number;
  /** Backers (an archer, a netter..) and meaty sorts (a brute, a Swingle..), by role. */
  backers: Record<string, number>; meaty: Record<string, number>;
  heavy: number; big: number;
  /** Not goblins: spiders, a brood mother, nests. */
  other: Record<string, number>;
  /** Each elite: its sort and its affixes (`heavy plated+quick`). */
  elites: string[];
  /** A champion (shared/champions.ts), and anyone else with a name. */
  champion?: string; named: string[];
  /** Seconds the champion stood, from coming in to its death. */
  champSecs?: number;
  asks: boolean;
}

const roleOf = (e: Enemy): Role => (e.role ?? (e.kind === 'butcher' ? 'butcher' : e.bow ? 'archer' : (e.variant as Role) ?? 'fodder')) as Role;

/** The room as the bot found it. `index`: which room of the job. */
export function holdOf(room: ArenaRoom, index: number): Held {
  const h: Held = { room: index + 1, secs: 0, small: 0, backers: {}, meaty: {}, heavy: 0, big: 0, other: {}, elites: [], named: [], asks: false };
  if (room.champ) h.champion = room.champ.id;
  for (const e of room.enemies) {
    if (e.respawns || e.kind === 'dummy') continue;
    if (e.kind !== 'scrapper' && e.kind !== 'butcher') {
      h.other[e.kind] = (h.other[e.kind] ?? 0) + 1;
      continue;
    }
    const role = roleOf(e), tier = THREAT_TIER[role] ?? 'chaff';
    const champ = e.champ?.id;
    if (champ) h.champion = champ;
    else if (e.name) h.named.push(e.name);
    else if (e.big) h.big++;
    else if (tier === 'heavy') h.heavy++;
    else if (tier === 'meaty') h.meaty[role] = (h.meaty[role] ?? 0) + 1;
    else if (tier === 'special') h.backers[role] = (h.backers[role] ?? 0) + 1;
    else h.small++;
    if (e.elite?.length && !champ) h.elites.push(`${role} ${e.elite.join('+')}`);
  }
  h.asks = !!(h.champion || h.named.length || h.big || h.heavy || h.elites.length || Object.keys(h.meaty).length || Object.keys(h.backers).length || Object.keys(h.other).length);
  return h;
}

/** One room in a line of the table: `2: 31s 7 small, archer, swingle, elite heavy quick`. */
export function heldLine(h: Held): string {
  const list = (o: Record<string, number>) => Object.entries(o).map(([k, n]) => (n > 1 ? `${n} ${k}` : k));
  const parts = [`${h.small} small`, ...list(h.backers), ...list(h.meaty), ...(h.heavy ? [`${h.heavy} butcher`] : []), ...(h.big ? [`${h.big} BIG`] : []), ...h.elites.map((e) => `elite ${e}`), ...h.named, ...list(h.other), ...(h.champion ? [`CHAMPION ${h.champion}${h.champSecs ? ` (${Math.round(h.champSecs)}s)` : ''}`] : [])];
  return `${h.room}: ${Math.round(h.secs)}s ${parts.join(', ')}${h.asks ? '' : ' (chaff alone)'}`;
}

/** Over several jobs: how often a room asks nothing, what turns up, and how long the last room takes. */
export function heldSummary(jobs: Held[][]): string[] {
  const all = jobs.flat(), later = all.filter((h) => h.room > 1), n = Math.max(1, jobs.length), sum: Record<string, number> = {};
  if (!later.length) return [];
  const add = (k: string, by = 1) => (sum[k] = (sum[k] ?? 0) + by);
  for (const h of later) {
    for (const [k, v] of Object.entries(h.meaty)) add(k, v);
    for (const e of h.elites) for (const a of e.split(' ')[1].split('+')) add(`affix ${a}`);
  }
  const twice = jobs.filter((j) => j.some((h, i) => i > 0 && !h.asks && !j[i - 1].asks)).length, last = jobs.map((j) => j[j.length - 1]);
  const per = (f: (h: Held) => number) => (all.reduce((s, h) => s + f(h), 0) / n).toFixed(2);
  return [
    `rooms held: ${later.filter((h) => !h.asks).length} of ${later.length} rooms from the second are chaff alone; ${twice} of ${jobs.length} jobs have chaff alone twice running`,
    `  a job: elites ${per((h) => h.elites.length)}, meaty ${per((h) => Object.values(h.meaty).reduce((s, v) => s + v, 0))}, butchers ${per((h) => h.heavy)}, BIG ONEs ${per((h) => h.big)}, champions ${per((h) => (h.champion ? 1 : 0))}`,
    `  met from the second room: ${Object.entries(sum).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ') || 'no meaty sort, no elite'}`,
    `  the last room: ${(last.reduce((s, h) => s + h.secs, 0) / n).toFixed(1)} s (${last.map((h) => Math.round(h.secs)).join(', ')})`,
    ...(all.some((h) => h.champSecs) ? [`  the champion stood: ${all.filter((h) => h.champSecs).map((h) => `${h.champion} ${Math.round(h.champSecs!)}s`).join(', ')}`] : []),
  ];
}
