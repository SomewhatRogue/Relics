/**
 * A run: a job's rooms one after another. Each room's goal (clear the goblins; in the last room, the
 * job's objective) opens the way out; walking out starts the next room or ends the run. Kills pay
 * gold and experience, the freed count once they're brought out (and not if the party kills them first),
 * three downs and the run fails.
 */
import { plateByLevel } from '../shared/plate';
import { BOUNTY } from '../shared/progress';
import { isSpiderKind } from '../shared/spiders';
import type { Job } from '../shared/jobs';
import { runInterior } from '../shared/interiors';
import { planRoom, type RoadId } from '../shared/terrain';
import { isDead } from './damage';
import { ArenaRoom } from './room';
import { allOut, players, scaleBosses, scaleFoes } from './party';
import type { FightEvent } from './types';
import { dreadFor } from './dreadplace';
import { expedRoom } from './expedroom';
import { EXPED, WEAPONS } from '../shared/tuning';
import { blankScore, foldBoard, type Board, type Score } from './score';
import type { RelicWon } from '../shared/relicaward';
import { arenaRoom } from './arenaroom';
import { instanceParty, instanceRoom } from './instanceroom';
import { landRoom } from './landroom';
import { stepCheckpoint } from './checkpoint';
import { stepLand } from './landrules';
import { stepStretches } from './stretches';
import { stepFork } from './fork';
import { bandOf } from '../shared/deepbands';
import { deepEdge } from './deepedge';

export interface Run {
  job: Job;
  /** Which room (0-based). */
  index: number;
  gold: number;
  xp: number;
  rescued: number;
  downs: number;
  failed: boolean;
  /** Goblins killed and dens burned (for the Roll of the Brave and the town works). */
  kills: number;
  dens: number;
  /** For the Roll: butchers felled, and this player's own falls, rescues, friends raised and friends felled. */
  butchers?: number;
  falls?: Record<string, number>;
  carried?: Record<string, number>;
  raised?: Record<string, number>;
  teamkills?: Record<string, number>;
  /** Blows landed on the freed, and freed people killed, by hero id (each player's own, so a friend's game reads theirs). */
  rescueHits?: Record<string, number>;
  rescueKills?: Record<string, number>;
  /** People left caged in a house that burned and fell in (lost, never brought home). */
  lost?: number;
  /** The road the party took into each room after a fork (by room index). */
  roads: Record<number, RoadId>;
  /** An expedition's side jobs done (each a piece of treasure more, got out). */
  sides?: number;
  /** An expedition's pinned jobs done (the recap's JOBS row). */
  goals?: number;
  /** When the job set out (Date.now() on the leader's page): the recap's TIME, never the fight's. */
  began?: number;
  /** Players in the party when each room is built (it scales the goblins; the ones left, if some went home). */
  party?: number;
  /** The party's average level when the job began (shared/threat.ts partyLevel), kept for the whole job: goblins and loot by it. */
  level?: number;
  /** Layout 4: the freed brought out of each room (a way's pay counts its room's: shared/waypay.ts), and prisoners led off. */
  saved?: Record<number, number>;
  ledoff?: number;
  /** The Staithe's folk lost (taken off the jetty, or left too long on the big map): the recap's LOST. */
  netlost?: number;
  /** What each hero in the party did, by hero id (sim/score.ts): the recap's side by side. */
  board?: Board;
  /** Relics awarded on the run so far (shared/relicaward.ts awardRelic, e.g. at a zone's climax). */
  relicsWon?: RelicWon[];
  /** An instance (sim/checkpoint.ts): the room time the party wiped, lying there till they're up at the gate. */
  wipeAt?: number;
  /** A roaming land (sim/landrules.ts): where the party wakes after a wipe, the last way station rested at (none: the way in). */
  rest?: { x: number; y: number };
  /** An instance on one map (sim/stretches.ts): the stretch the party's in, from 0, and where the fallen get up. */
  stretch?: number;
  check?: { x: number; y: number };
  /** The job's champion, killed (shared/champions.ts): the recap names it. */
  champion?: import('../shared/champions').ChampId;
  /** An instance's fork (sim/fork.ts): the way the party chose, by its road's place in `map.roads`. */
  way?: number;
}

export const MAX_DOWNS = 3;
export const newRun = (job: Job): Run => ({ job, index: 0, gold: 0, xp: 0, rescued: 0, downs: 0, failed: false, roads: {}, kills: 0, dens: 0 });

/** Build the room for the run's current index. */
export function runRoom(run: Run): ArenaRoom {
  // An expedition: one big map, not rooms (sim/expedroom.ts).
  if (run.job.exped) return expedRoom(run.job, run.party ?? 1, run.level ?? 1);
  // A territory: one hand-laid map of zones, scapes and gates (sim/landroom.ts).
  if (run.job.land) return landRoom(run);
  // A boss's arena as the last room (sim/arenaroom.ts).
  if (run.job.arena && isFinal(run)) return arenaRoom(run.job.instance ? { ...run, party: instanceParty(run) } : run);
  // An instance's area, by hand (sim/instanceroom.ts).
  if (run.job.instance) return instanceRoom(run);
  const plan = planRoom(run.job, run.index, run.roads[run.index], run.roads), n = run.party ?? 1;
  // Worse places and deep jobs shift every chest roll a tier up.
  const danger = (run.job.place.ruin >= 3 ? 1 : 0) + (run.job.deep ? 1 : 0);
  // A Deep floor: its band's levels on the party's, and its tier odds leant by the floor (shared/deepbands.ts, deeploot.ts).
  const fl = run.job.floor ?? 0, level = (run.level ?? 1) + (fl ? bandOf(fl).level : 0);
  const room = new ArenaRoom(run.job.seed + run.index, { map: plan.map, foes: plateByLevel(scaleFoes(plan.foes, n, run.job.seed * 17 + run.index * 5 + 2, level), level, run.job.seed * 13 + run.index), furniture: plan.props, chests: plan.chests, danger, level });
  room.floor = fl;
  // The job's champion waits on its last room (shared/champions.ts, sim/champion.ts).
  if (plan.champion) room.champ = { ...plan.champion, seed: run.job.seed * 31 + 7 };
  // A routed room plays the pacing rules (sim/pacing.ts, chase.ts): what's on screen held to the party's caps, and no easy kiting.
  if (run.job.layout && run.job.layout >= 3) room.pace = { index: run.index };
  scaleBosses(room.enemies, n);
  // A Deep floor: its band's edge, and past fifteen harder again a floor, without end (sim/deepedge.ts).
  deepEdge(room.enemies, fl);
  room.board = {};
  room.dread = { by: dreadFor(run.job) };
  // Out in the open, a cage can hold a false prisoner (sim/falsecage.ts); never inside a house.
  room.falseCages = true;
  return room;
}

/** Inside a cottage or barn in the current room (you can always walk back out). */
export function interiorRoom(run: Run, blockIndex: number, door: string): ArenaRoom {
  const plan = runInterior(run.job, run.index, blockIndex, door);
  const room = new ArenaRoom(run.job.seed * 3 + run.index * 11 + blockIndex + 7, { map: plan.map, foes: plan.foes, furniture: plan.props, chests: plan.chests });
  room.exitOpen = true;
  room.indoors = true;
  room.board = {};
  // Inside a house: the hungry, whatever the place. Down a side way, the place's own.
  room.dread = { by: door.startsWith('side:') ? dreadFor(run.job) : 'swarm' };
  return room;
}

const bump = (m: Record<string, number>, id: string) => (m[id] = (m[id] ?? 0) + 1);
/** Hero `id`'s line on the run's board. */
const line = (run: Run, id: string): Score => ((run.board ??= {})[id] ??= blankScore());
/** One player's count from a per-player tally (an old saved run kept a single number). */
export const mine = (t: Record<string, number> | number | undefined, id: string) => (typeof t === 'number' ? t : t?.[id] ?? 0);

export const isFinal = (run: Run) => run.index === run.job.rooms - 1;

/** Count what a tick's events earned. `me` is the player whose downs count. */
export function tally(run: Run, room: ArenaRoom, events: FightEvent[], me: string): void {
  for (const ev of events) {
    if (ev.k === 'death') {
      const e = room.enemies.find((x) => Math.abs(x.x - ev.x) < 0.01 && Math.abs(x.y - ev.y) < 0.01);
      const b = e?.unpaid ? null : e?.name ? BOUNTY.boss : ev.kind === 'butcher' ? BOUNTY.butcher : ev.kind === 'scrapper' ? BOUNTY.scrapper : BOUNTY[ev.kind as 'spider'] ?? null;
      // Spiders pay xp but aren't goblins killed (the Roll and the town works count goblins).
      // Spiders and wolves pay xp but aren't goblins killed.
      if (b) (run.xp += b.xp), (run.kills += isSpiderKind(ev.kind) || e?.variant === 'wolf' ? 0 : 1);
      if (b && (b === BOUNTY.butcher || b === BOUNTY.boss)) run.butchers = (run.butchers ?? 0) + 1;
    } else if (ev.k === 'champdead') {
      run.champion = ev.id;
    } else if (ev.k === 'gold') {
      // One pot for the party: whoever picks it up, everyone is paid the lot at the end.
      if (ev.id === me || players(room.heroes).some((h) => h.id === ev.id)) run.gold += ev.n;
    } else if (ev.k === 'stolen') {
      // A sneak-thief's grab: out of the pot (back in if it's caught and the gold picked up).
      run.gold = Math.max(0, run.gold - ev.n);
    } else if (ev.k === 'collapse') {
      if (room.map.blocks.some((x) => x.kind === 'den' && x.x === ev.x && x.y === ev.y)) run.dens++;
    } else if (ev.k === 'survivorhome') {
      // Freed is not saved: they count once they're brought out (sim/survivors.ts).
      run.rescued++;
      run.xp += BOUNTY.rescue;
      (run.saved ??= {})[run.index] = (run.saved[run.index] ?? 0) + 1;
    } else if (ev.k === 'survivorhit') {
      if (ev.by && !ev.tick) (run.rescueHits ??= {})[ev.by] = (run.rescueHits[ev.by] ?? 0) + 1;
    } else if (ev.k === 'survivordeath') {
      if (ev.by) (run.rescueKills ??= {})[ev.by] = (run.rescueKills[ev.by] ?? 0) + 1;
    } else if (ev.k === 'ledoff') {
      run.ledoff = (run.ledoff ?? 0) + 1;
    } else if (ev.k === 'folklost') {
      // The Staithe: taken off the jetty, or (the big map) left too long (sim/staithe.ts).
      run.netlost = (run.netlost ?? 0) + 1;
    } else if (ev.k === 'cagelost') {
      run.lost = (run.lost ?? 0) + 1;
    } else if (ev.k === 'exped' && (ev.what === 'goal' || ev.what === 'side')) {
      // An expedition pays into the pot for each job done, got out or not (shared/tuning.ts EXPED).
      run.gold += Math.round(run.job.reward * (ev.what === 'goal' ? EXPED.goalPay : EXPED.sidePay));
      if (ev.what === 'side') run.sides = (run.sides ?? 0) + 1;
      else run.goals = (run.goals ?? 0) + 1;
    } else if (ev.k === 'exped' && ev.what === 'check') {
      // Hangman's Wood's fire lit: the run's saved there; alone, the three downs start again (sim/woodzone.ts).
      run.downs = 0;
    } else if (ev.k === 'pickedup') {
      if (ev.id) bump(run.carried ??= {}, ev.id);
      if (ev.by) bump(run.raised ??= {}, ev.by);
    }
    // Each player's own (so a friend following the job reads theirs, not the leader's).
    if (ev.k === 'down' && ev.id) bump(run.falls ??= {}, ev.id), ev.id !== 'squire' && line(run, ev.id).downs++;
    if (ev.k === 'pickedup' && ev.by) line(run, ev.by).raised++;
    if (ev.k === 'down' && ev.by) bump(run.teamkills ??= {}, ev.by);
    if (ev.k === 'down' && players(room.heroes).length < 2 && !run.job.instance && !run.job.land) {
      // Alone, three downs and it's lost; in a party, it's lost when everyone is out.
      const h = room.heroes.find((x) => x.id === me);
      if (h && Math.abs(h.x - ev.x) < 0.01 && Math.abs(h.y - ev.y) < 0.01) run.downs++;
    }
  }
  // An instance: a wipe is back to the area's gate, the third since the last gate loses it (sim/checkpoint.ts).
  if (run.job.instance) stepStretches(run, room, events), stepFork(run, room, events), stepCheckpoint(run, room, events);
  // A territory's gates and checkpoints are the same (docs/design/territories.md): no fork.
  // A roaming land has no wipes to count: its own rules for falling and resting (sim/landrules.ts).
  else if (run.job.land) stepStretches(run, room, events), run.job.roam ? stepLand(run, room, events) : stepCheckpoint(run, room, events);
  else if (run.downs >= MAX_DOWNS || allOut(room.heroes)) run.failed = true;
  // The objective done with the champion still to come: it comes (sim/champion.ts).
  if (room.champ && !room.champ.due && room.champ.callAt === undefined && isFinal(run) && objectiveDone(run, room)) room.champ.due = true;
  board(run, room);
}

/** The room's counts since the last step go on the run's board; every player in it has a line, with a name and class. */
function board(run: Run, room: ArenaRoom): void {
  if (!room.board) room.board = {};
  else if (Object.keys(room.board).length) foldBoard(run.board ??= {}, room.board), (room.board = {});
  for (const h of players(room.heroes)) {
    const s = line(run, h.id);
    s.cls = WEAPONS[h.weapon]?.cls ?? s.cls;
    if (h.tag) s.name = h.tag;
  }
}

/** The room's goal (sim/goal.ts). */
export { goal, wayDir, type Captives } from './goal';
import { objectiveDone } from './goal';
