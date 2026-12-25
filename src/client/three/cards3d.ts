/**
 * Who stands in the 2.5D view as a flat figure (figs3d.ts), each drawn by the very code the flat view
 * draws them with (scene.ts): heroes and their hounds, a Mage's blink image, other players in town,
 * goblins of every kind and the butcher and the Stoker (with what's on them, status.ts), spiders and
 * nests, someone caged waving through the bars and calling out, the freed, the map's people (Wickhold's folk, Hew, the dead), and the scenes past the wood's trees. Positions eased between
 * the room's ticks as everywhere else. Only draws.
 */
import { ROUTE1, route1Foe, route1Hero } from './route1';
import { VIG_FOES } from './vig3d';
import { BEASTS3D } from './townbeasts3d';
import { remainsOf } from './remains3d';
import { route1Survivor } from './survivor3d';
import { giverGone } from '../fxmini';
import { lurking } from '../../sim/lurk';
import { lurkFrame } from '../fenlurk';
import { pulledAt } from '../wave2ground';
import { ROOF_UP3 } from '../foedraw';
import type { ArenaRoom } from '../../sim/room';
import type { Hero, Hound } from '../../sim/types';
import { GRAB } from '../../shared/tuning';
import { levelAt, npcAt } from '../../shared/arena';
import { stacked } from './layoutledges';
import { SPOT_REACH } from '../../shared/town';
import { drawHero } from '../actors';
import { climbOf, climbPlace } from '../climbanim';
import { asleep, drawHeld } from '../foes';
import { drawFoe } from '../strawman';
import { drawWaiting, drawWatch, rackMen } from '../rackdraw';
import { HUNG3 } from './rack3d';
import { ARENA } from '../../shared/arena';
import { RACK } from '../../shared/practice';
import { waiting } from '../../sim/practice';
import { dogDraw, farmDog } from '../farmdog';
import { drawHound } from '../hound';
import { drawText, textWidth } from '../pixfont';
/** How far over a jointed hound's feet its name sits, in card pixels. */
const R1_TAG = 25;
import { companion, houndAt, lodgeHoundAt } from '../idlehound';
import { LODGE_HOUND, MAEVE_HOUND, isLodgeMap } from '../petting';
import { runnerHounds } from '../runnerecho';
import { HOUND_TAGS, houndTag } from '../houndname';
import { CRISP } from './crisp/crispon';
import { seedOf } from '../houndidle';
import { drawNpc } from '../npcs';
import { vignetteFigs } from '../vignettes';
import { drawCaged, drawSurvivor } from '../captives';
import { drawHauled } from '../scenedraw';
import { propShake } from '../propshake';
import { drawStatus } from '../status';
import { blastShape } from '../../sim/blastshape';
import { drawBlastBits } from '../blastdraw';
import type { Lerp } from './actors3d';
import type { Figs } from './figs3d';
import { LEDGE_H } from './ground';
import { bodyLv, isLand } from '../../shared/heights';
import { hopAt, hopQuiet } from './hop';
import { drawTally } from '../chalkdraw';
import { woodFigs } from '../wooddraw';
import { noteKneels } from '../kneel';
import { putStatue } from './statue3d';
import { lifeFigs } from '../townbeasts';
import { ambientFigs } from '../ambient';
import { frontFigs } from '../townfronts';
import { STREET } from './streetkit';
import { behindTree } from './behindtree';
import { watched } from '../alive';
import { drawChestArt } from '../chestart';

const lift = (z?: number) => (z ?? 0) * LEDGE_H;

/** A hero's hound, where it plays if it's playing (idlehound.ts). */
function hound(f: Figs, h: Hero, d: Hound, ax: number, ay: number, hx: number, hy: number, me?: Hero, map?: ArenaRoom['map']): void {
  const a = houndAt(h, ax, ay, hx, hy, f.now), x = a ? a.x : ax, y = a ? a.y : ay;
  const o = { ...(a ? { mood: a.mood, fx: a.fx, down: a.down } : {}), look: h.houndLook, name: houndTag(h, d, x, y, me, !!a), seed: seedOf(h.id) };
  // (At the level it stands on: the town's stone levels as the land's slopes. Kyle, 2026-11-18: "my dog is
  // clipping through the ground in town". Without a level, bodyLv keeps it on the floor off the land.)
  // (A jointed hero's hound is jointed too, three/houndr1.ts: its card keeps only the name over it.)
  if (CRISP && route1Hero(h)) return void (o.name && HOUND_TAGS.push({ name: o.name, x, y, up: map ? bodyLv(map, x, y, levelAt(map, x, y)) * LEDGE_H : 0 }));
  const r1 = route1Hero(h), draw = r1 ? (c: Parameters<typeof drawHound>[0], px: number, py: number) => o.name && drawText(c.glow, o.name, Math.round(px - textWidth(o.name) / 2), py - R1_TAG, '#e8d4a0') : (c: Parameters<typeof drawHound>[0], px: number, py: number) => drawHound(c, d, px, py, o);
  f.put('d' + h.id, x, map ? bodyLv(map, x, y, levelAt(map, x, y)) * LEDGE_H : 0, y, draw, { pool: r1 || (d.state === 'fled' && d.t > 2) ? 0 : 0.28 });
}

/** Every figure this frame, onto its card. */
export function putCards(f: Figs, room: ArenaRoom, meId: string, others: Hero[], lerp: Lerp): void {
  const t = room.time, map = room.map, me = room.heroes.find((h) => h.id === meId);
  lurkFrame(room.heroes);
  // A Cleric raising a friend kneels by them (../kneel.ts).
  noteKneels(room.heroes, t);
  for (const h of room.heroes) {
    const [x, y] = lerp('h:' + h.id, h.x, h.y);
    // (Off a height it is drawn leaping, its shadow staying on the ground where it will land: hop.ts.)
    const up = bodyLv(map, x, y, h.z) * LEDGE_H;
    // (Going up a face they haul up it from the foot instead: climbanim.ts.)
    const cl = climbOf(h.id, h.x, h.y), [jx, jy, jh] = cl ? climbPlace(cl, x, y, cl.fx, cl.fy, bodyLv(map, cl.fx, cl.fy, levelAt(map, cl.fx, cl.fy)) * LEDGE_H, up) : hopAt('h' + h.id, x, y, up, h.x, h.y);
    if (cl) hopQuiet('h' + h.id, x, y, up);
    f.put('h' + h.id, jx, jh, jy, (c, px, py) => drawHero(c, h, px, py, h.id === meId, t), { xray: true, pool: h.act === 'roll' || h.act === 'down' ? 0.22 : 0.3, ground: [h.x, up, h.y] });
    if (h.hound) {
      const d = h.hound, [dx, dy] = lerp('d:' + h.id, d.x, d.y);
      hound(f, h, d, dx, dy, x, y, me, map);
    }
    // A Mage's blink image, flickering where they stood until it goes.
    // (Jointed heroes leave a jointed ghost instead: people3d.ts.)
    if (h.decoyUntil > t && !route1Hero(h)) f.put('v' + h.id, h.decoyX, 0, h.decoyY, (c, px, py) => {
      const a = (0.35 + Math.sin(t * 18) * 0.12) * Math.min(1, (h.decoyUntil - t) / 0.5);
      c.lit.globalAlpha = c.glow.globalAlpha = a;
      drawHero(c, { ...h, act: 'idle', actT: 0 }, px, py, false, t);
    });
  }
  // Chests, drawn the tile way (../chestart.ts), standing at their level.
  for (const ch of room.chests) f.put('ch' + ch.id, ch.x, bodyLv(map, ch.x, ch.y, levelAt(map, ch.x, ch.y)) * LEDGE_H, ch.y, (c, px, py) => drawChestArt(c, ch, px, py), { pool: 0.25 });
  for (const h of others) {
    // (At the level they stand on: lifted, as your own hero is.)
    // (2.5D's jointed figures draw other players too: people3d.ts; the card stays, blank, for its place.)
    f.put('o' + h.id, h.x, bodyLv(map, h.x, h.y, levelAt(map, h.x, h.y)) * LEDGE_H, h.y, route1Hero(h) ? () => {} : (c, px, py) => drawHero(c, h, px, py, false, t), { pool: route1Hero(h) ? 0 : 0.3 });
    // Another player's Ranger: their hound at heel, as this screen walks it (idlehound.ts).
    const d = companion(h, f.now);
    if (d) hound(f, h, d, d.x, d.y, h.x, h.y, me, map);
  }
  // Maeve's hound running in with her note for a new Ranger, this player's or another's (../runnerecho.ts, the town quests chat).
  // (Where the figures are jointed, these dogs are too: three/townhounds3d.ts.)
  if (!ROUTE1) runnerHounds().forEach((rh, i) => f.put('runhound' + i, rh.x, bodyLv(map, rh.x, rh.y, levelAt(map, rh.x, rh.y)) * LEDGE_H, rh.y, (c, px, py) => drawHound(c, rh.d, px, py, { mood: rh.moving ? { moving: true, gait: 'run' } : { sit: true, wag: true }, look: MAEVE_HOUND }), { pool: 0.28 }));
  // Tollan's farm dog (../farmdog.ts): paint only, on its map's posts.
  const fd = farmDog(map, room.heroes, room.enemies.some((e) => !!e.name && e.act !== 'dead'), f.now);
  if (fd && !ROUTE1) f.put('farmdog', fd.x, bodyLv(map, fd.x, fd.y, levelAt(map, fd.x, fd.y)) * LEDGE_H + fd.up, fd.y, (c, px, py) => drawHound(c, fd.d, px, py, dogDraw(fd)), { pool: 0.28 });
  // Maeve's hound by the lodge's fire.
  if (isLodgeMap(map) && !ROUTE1) {
    const a = lodgeHoundAt(others.length ? [...room.heroes, ...others] : room.heroes, f.now);
    f.put('lodgehound', a.x, 0, a.y, (c, px, py) => drawHound(c, LODGE_HOUND, px, py, { mood: a.mood, fx: a.fx, down: a.down, look: MAEVE_HOUND }), { pool: 0.28 });
  }
  for (const e of room.enemies) {
    const carrier = room.heroes.find((h) => h.carrying === e.id);
    if (carrier) {
      // Held overhead by a hero: drawn with them, just in front.
      const [hx, hy] = lerp('h:' + carrier.id, carrier.x, carrier.y), slam = carrier.act === 'slam' ? Math.min(1, carrier.actT / GRAB.slamWindup) : 0;
      // (Jointed overhead in route 1, actors3d.ts `held`: the card keeps only what's on them.)
      const r1 = ROUTE1 && route1Hero(carrier) && route1Foe(e);
      f.put('e' + e.id, hx, lift(carrier.z), hy, (c, px, py) => (r1 || drawHeld(c, e, px, py, carrier.fx, carrier.fy, slam), drawStatus(c, e, px, py - 20, t)), { bias: 0.05 });
      continue;
    }
    const pz = pulledAt(room, e), [x, y] = pz ?? lerp('e:' + e.id, e.x, e.y), dead = e.act === 'dead', big = e.kind === 'butcher' || e.kind === 'brood';
    const roof = (e.z ?? 0) >= 2 && !isLand(map), eup = bodyLv(map, x, y, Math.max(0, e.z ?? 0)) * LEDGE_H, [ex, ey, eh] = roof ? [x, y, ROOF_UP3] : hopAt('e' + e.id, x, y, eup, e.x, e.y);
    // (Eaten, ashed, a nest gone: remains3d.ts draws what's left in route 1.)
    const gone = ROUTE1 && !!remainsOf(e);
    f.put('e' + e.id, ex, eh, ey, (c, px, py) => (gone || drawFoe(c, e, px, py, asleep(map, e), map === ARENA), drawStatus(c, e, px, py, t)), { pool: dead || e.kind === 'nest' || lurking(e) ? 0 : big ? 0.55 : 0.28, bias: dead ? -0.3 : 0, xray: (STREET || behindTree(map, ex, ey)) && !dead && !lurking(e) ? 'foe' : undefined, wide: (e.scale ?? 1) > 1.02 });
  }
  // A keg about to go, its fuse spitting; a Smouldering one's embers coming up through it (../blastdraw.ts).
  for (const e of room.enemies) {
    const a = blastShape(e, t);
    if (a && (e.blast!.k === 'ember' || (e.blast!.k === 'keg' && e.act === 'dead'))) f.put('bl' + e.id, a.cx, 0, a.cy, (c, px, py) => drawBlastBits(c, e, a, px, py), { pool: 0, bias: 0.05 });
  }
  // A body being hauled, where they've got it to (../scenedraw.ts).
  // A chalker's tally board in the CRIES room (../chalkdraw.ts).
  for (const e of room.enemies) if (e.task?.k === 'tally') { const k = e.task; f.put('tb' + e.id, k.x, 0, k.y, (c, px, py) => drawTally(c, k.n, px, py), { pool: 0 }); }
  // (Jointed in route 1: captives3d.ts.)
  for (const e of room.enemies) if (e.haul && !ROUTE1) f.put('b' + e.id, e.haul.x, 0, e.haul.y, (c, px, py) => drawHauled(c, e, px, py), { pool: 0, bias: -0.3 });
  // Someone caged: an arm waving out through the bars, and their call when you're close (scene.ts).
  for (const p of room.props) if (p.kind === 'cage' && !p.broken && !p.lifted) {
    const near = !!me && Math.hypot(me.x - p.x, me.y - p.y) < 7;
    f.put('c' + p.id, p.x + propShake(p, t)[0], bodyLv(map, p.x, p.y, levelAt(map, p.x, p.y)) * LEDGE_H, p.y + 0.05, (c, px, py) => drawCaged(c, px, py, t, near, p.id, !ROUTE1), { pool: 0 });
  }
  // The freed (the dead lie under everyone; the gone are gone).
  for (const s of room.survivors ?? []) {
    if (s.gone) continue;
    const [x, y] = lerp('s:' + s.id, s.x, s.y);
    const [sx, sy, sh] = hopAt('s' + s.id, x, y, bodyLv(map, x, y, s.z) * LEDGE_H, s.x, s.y);
    // (Jointed in 2.5D, three/survivor3d.ts: the card keeps their thanks, the sparks and the ring.)
    const j = route1Survivor(s);
    f.put('s' + s.id, sx, sh, sy, (c, px, py) => drawSurvivor(c, s, px, py, t, !j), { pool: s.dead || j ? 0 : 0.2, bias: s.dead ? -0.3 : 0 });
  }
  // Hangman's Wood: the cage on its chain, Hew's marks, the fire (../wooddraw.ts).
  // (Hew's cage jointed in route 1: captives3d.ts.)
  for (const g of woodFigs(room, t)) if (!(ROUTE1 && g.key === 'cage')) f.put('hw' + g.key, g.x, 0, g.y, g.draw, { pool: 0 });
  // The scenes past the wood's trees (../vignettes.ts).
  // (Their goblins, in route 1, as jointed goblins instead: vig3d.ts.)
  VIG_FOES.length = 0;
  for (const g of vignetteFigs(map, t, me)) {
    if (ROUTE1 && g.foe) VIG_FOES.push({ key: 'w' + g.key, x: g.x, y: g.y, foe: g.foe, hit: g.hit });
    else f.put('w' + g.key, g.x, 0, g.y, g.draw, { pool: g.floor ? 0 : 0.28, bias: g.floor ? -0.3 : 0 });
  }
  // The yard's straw men waiting on their rack (its poles: rack3d.ts), and the watch with their ropes.
  // (Jointed in 2.5D's route 1: people3d.ts `yard`.)
  if (map === ARENA && !ROUTE1) {
    for (const m of rackMen(waiting(room))) f.put('rk' + m.i, m.x, m.hung ? HUNG3 : 0, m.y, (c, px, py) => drawWaiting(c.lit, px, py, false, m.i, t), { pool: 0 });
    RACK.watch.forEach((w, i) => f.put('rw' + i, w.x, 0, w.y, (c, px, py) => drawWatch(c, px, py, i, px + (i ? -14 : 14), py - 24, t), { pool: 0.3 }));
  }
  putStatue(f, map);
  // A lived-in town's animals, each on its own card (../townbeasts.ts).
  // (On the level each stands on, as the flat view lifts them: the new town's stone levels. Kyle, 2026-11-20.)
  // (What moves in the air and reacts, on every map: ambient.ts, the living world's L2. Same lift as the animals.)
  // (The lived-in look by doors and between houses: townfronts.ts, the living world's L3.)
  for (const b of frontFigs(map, f.now)) f.put('tf' + b.key, b.x, b.up + bodyLv(map, b.x, b.y, levelAt(map, b.x, b.y)) * LEDGE_H, b.y, b.draw, { pool: 0 });
  for (const b of ambientFigs(map, f.now, others.length ? [...room.heroes, ...others] : room.heroes)) f.put('am' + b.key, b.x, b.up + bodyLv(map, b.x, b.y, levelAt(map, b.x, b.y)) * LEDGE_H, b.y, b.draw, { pool: 0 });
  // (In route 1 the animals are small 3D figures: townbeasts3d.ts.)
  BEASTS3D.length = 0;
  if (map.life) for (const b of lifeFigs(map, f.now, others.length ? [...room.heroes, ...others] : room.heroes)) if (ROUTE1 && b.is) BEASTS3D.push({ key: b.key, x: b.x, y: b.y, up: b.up, is: b.is });
  else f.put('lf' + b.key, b.x, b.up + bodyLv(map, b.x, b.y, levelAt(map, b.x, b.y)) * LEDGE_H, b.y, b.draw, { pool: 0 });
  watched(me);
  (map.npcs ?? []).forEach((n, i) => {
    // (A mini quest's giver who has gone home: ../fxmini.ts.)
    if (giverGone(room, n)) return;
    const at = npcAt(n, t), near = !!me && Math.hypot(me.x - at.x, me.y - at.y) <= SPOT_REACH;
    // (Route 1's test draws the townsfolk as jointed figures, villager3d.ts: their cards stay blank.)
    f.put('n' + i + n.name, at.x, stacked(map) ? lift(levelAt(map, at.x, at.y)) : 0, at.y, ROUTE1 ? () => {} : (c, px, py) => drawNpc(c, n, px, py, near && !n.mute, at.fx, !!n.path && !at.still, at.x, at.fy), { pool: n.pose || ROUTE1 ? 0 : 0.3, bias: n.pose ? -0.3 : 0 });
  });
}
