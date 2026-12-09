/**
 * Route 1 of the character look (`?route1`): the knife goblin as a low-poly model drawn by the 2.5D view itself (its
 * pixels the world's, lit and outlined like the rest), after today's pixel goblin (sprites.ts), which Kyle finds "more
 * evil": skinny, nearly skeletal (Kyle, 2026-11-29: "skinny almost skeletal and evil looking... stop making things
 * chunky"). Thin bony limbs with knobs at the knees and elbows, a hunched narrow ribcage with the spine showing, a rag
 * at the waist; a narrow angular skull pushed forward on a thin neck, a hooked nose and a pointed chin, long thin ears
 * out and back, black sunken sockets with a red glow in them, a grimace of fangs; long claws and a jagged rusty knife.
 * Sickly grey-olive. Built from thin tubes and points, not round blobs (blobs read chunky at this size).
 * Sharper (Kyle, 2026-12-08: "not sharp enough or dangerous enough ... squishy"): the head cut hard (gobhead3d.ts),
 * dark clothes under pale skin so the figure is not one mid-green mass, bone points at the elbows, knees and
 * shoulders, a rake of pale claws on each hand, and cuts that show where it has been hit (gobhit3d.ts).
 * On the box goblins' pivots, so foepose3d.ts poses it.
 */
import * as THREE from 'three';
import { K as M } from './pixmat';
import { bake } from './bake3d';
import { blob, collect, middle, pivot, stars } from './rig';
import type { FoeFig } from './goblins3d';
import type { Enemy } from '../../sim/types';
import { lump, slab, spike, tube } from './roundparts';
import { banner, cleaver, club, hexStaff, knife, pick, pole, spear, torch } from './gobgear3d';
import { extras } from './gobextra3d';
import { KITS2, gear2, weapon2 } from './gobkits2_3d';
import { hempenKit, hook, isHempen } from './hempen3d';
import { MEATY_DRAW, MEATY_SORTS, meatySort } from '../../shared/meaty';
import { gobHead } from './gobhead3d';
import { addWounds } from './gobhit3d';

// (Greyer, Kyle 2026-11-29: "almost too green": a sick grey-olive, the green only a cast.)
// (Three hard tones, 2026-12-08: the skin a shade deeper so daylight does not bleach it, the shadow skin near black-green,
// the joints pale bone, the clothes dark so the head and hands stand off them.)
const SKIN = M(0x465234), SKIN_D = M(0x2b3022), BONE = M(0x9a9a78), RAG = M(0x2c1f15), RAG_D = M(0x1c130c), RUST = M(0x6a4028), FANG = M(0xe4dcb8);
const JERKIN = M(0x34271b), PATCH = M(0x4c3a28), BELT = M(0x1e1610), SOOT = M(0x1c1a1c);
const WOOD = M(0x3e2a1a), IRON = M(0x4a4e58), HIDE = M(0x8a7a58), APRON = M(0x6e6452), BLOOD = M(0x5a1410);

/**
 * The goblins route 1 draws (route1.ts route1Foe): every scrapper but the special armoured and meaty sorts and the
 * named, and the butcher. Each the same skeletal body with its own gear and size (as goblins3d.ts gives the box ones).
 */
export const GOB_VARIANTS = new Set([undefined, 'lunger', 'looter', 'heavy', 'stoker', 'shield', 'hexer', 'drummer', 'thief', 'banner', 'torch', 'netter', 'sapper', 'oiler', 'ironhide', ...KITS2, ...MEATY_SORTS]);

export function makeGob(e: Enemy): FoeFig {
  // (A brute is jacked, the butcher most; the meaty sorts after him: gobextra3d.ts dresses them.)
  const v = e.variant, butcher = e.kind === 'butcher', meaty = meatySort(e), brute = butcher || meaty, big = brute || v === 'heavy' || v === 'stoker';
  // (The Hempen Man is the butcher's frame made lean, hooded and roped: hempen3d.ts.)
  const hempen = isHempen(e);
  const root = new THREE.Group(), [mid, body] = middle(root, 0.38);
  blob(root, 0.26);
  // Bony legs: thin thigh, a knob of a knee, a thinner shin, long flat feet.
  const legs = [pivot(body, 0.1, 0.36, 0), pivot(body, -0.1, 0.36, 0)];
  // (The butcher alone is jacked, Kyle's call: the same rig with slab muscle on it; `j` thickens his limbs.)
  const j = hempen ? 1.5 : butcher ? 2.3 : meaty ? 1.8 : 1;
  for (const L of legs) {
    tube(L, 0.032 * j, 0.026 * j, 0.19, SKIN, 0, -0.09, 0.03, 1, 0.35);
    lump(L, [0.036 * j, 0.036 * j, 0.036 * j], BONE, 0, -0.18, 0.06);
    spike(L, 0.03 * j, 0.07 * j, BONE, 0, -0.18, 0.1, Math.PI / 2, 0, 4);
    tube(L, 0.025 * j, 0.02 * j, 0.17, SKIN_D, 0, -0.27, 0.01, 1, -0.3);
    // (Sinewy, Kyle 2026-11-29: "skinnier but more muscular": a hard knot of thigh and calf on the thin bone.)
    if (!big) (lump(L, [0.036, 0.05, 0.036], SKIN, 0, -0.07, 0.035), lump(L, [0.028, 0.045, 0.03], SKIN, 0, -0.24, -0.01));
    spike(L, 0.03, 0.14, SKIN_D, 0, -0.355, 0.07, Math.PI / 2, 0, 4);
  }
  // A rag at the waist, torn into tongues.
  tube(body, 0.09, 0.11, 0.06, RAG, 0, 0.38, 0, 0.8);
  for (const [x, h] of [[-0.07, 0.16], [0, 0.22], [0.07, 0.14]] as const) slab(body, [[-0.035, 0], [0.035, 0], [0.015, -h], [-0.01, -h + 0.04]], 0.015, RAG_D, x, 0.36, 0.08);
  // The hunched ribcage: a narrow chest, ribs ridged across it, the spine knobbed down the bent back.
  const tor = pivot(body, 0, 0.4, 0);
  tor.rotation.x = 0.4;
  tube(tor, 0.045, 0.04, 0.12, SKIN_D, 0, 0.05, 0);
  if (hempen) tube(tor, 0.19, 0.13, 0.3, SKIN, 0, 0.22, 0, 0.75);
  else if (brute) {
    // A barrel chest over a hard gut, slabs of pec, traps humped up to the ears.
    tube(tor, 0.25, 0.17, 0.3, SKIN, 0, 0.22, 0, 0.78);
    lump(tor, [0.17, 0.13, 0.13], SKIN, 0, 0.06, 0.04);
    for (const x of [1, -1]) (lump(tor, [0.11, 0.08, 0.05], SKIN, x * 0.1, 0.28, 0.13), lump(tor, [0.1, 0.07, 0.09], SKIN_D, x * 0.11, 0.37, -0.03, 0, -x * 0.5));
  } else tube(tor, 0.12, 0.075, 0.26, SKIN, 0, 0.22, 0, 0.75);
  if (!brute) for (const y of [0.15, 0.21, 0.27]) tube(tor, 0.1 - (y - 0.15) * 0.2, 0.1 - (y - 0.15) * 0.2, 0.014, BONE, 0, y, 0.004, 0.78);
  for (const y of [0.1, 0.17, 0.24, 0.31]) spike(tor, 0.018, 0.04, BONE, 0, y, -0.075, -1.3, 0, 4);
  // (The butcher wrong-looking: spurs of bone grown out through its humped back, and the cleaver arm the bigger of the two.)
  if (butcher && !hempen) for (const [y, h] of [[0.16, 0.14], [0.27, 0.2], [0.38, 0.16]] as const) spike(tor, 0.05, h, BONE, 0, y, -0.2, -1.1, 0, 4);
  // A thin neck, the head thrust forward: a narrow skull, a hooked nose, a pointed chin; long thin ears out and back;
  // black sunken sockets with a red glow in them; a grimace of fangs.
  tube(tor, 0.03, 0.03, 0.12, SKIN_D, 0, 0.38, 0.04, 1, 0.5);
  const head = pivot(tor, 0, 0.44, 0.08);
  // (Big, as the pixel goblin's: the head and ears carry him; the body under them stays thin.)
  head.rotation.x = -0.4;
  // (Not under the Hempen Man's hood: the sacking is his head, hempen3d.ts. The head itself: gobhead3d.ts.)
  const eyes = hempen ? [] : gobHead(head, SKIN, SKIN_D, { butcher, blind: v === 'blind' });
  // Shoulders hunched up to the ears: a point of bone on each, the butcher's a hump.
  for (const s of [1, -1]) spike(tor, brute ? 0.09 : 0.05, brute ? 0.16 : 0.1, brute ? SKIN_D : BONE, s * (brute ? 0.24 : 0.13), brute ? 0.44 : 0.4, -0.03, -0.2, -s * 0.5, 4);
  // Long thin arms, knobbed elbows, long claws; the knife in the right.
  const sh = butcher ? 0.27 : meaty ? 0.22 : 0.13, aR = pivot(tor, -sh, 0.33, 0.02), aL = pivot(tor, sh, 0.33, 0.02);
  for (const A of [aR, aL]) {
    A.rotation.order = 'YXZ';
    tube(A, 0.026 * j, 0.022 * j, 0.26, SKIN, 0, -0.13, 0);
    if (brute) (lump(A, [0.1, 0.09, 0.1], SKIN, 0, 0.0, 0), lump(A, [0.065, 0.075, 0.07], SKIN, 0, -0.12, 0.03));
    // The small ones: a knot of shoulder, a hard little bicep, a ropy forearm; still thin as a rail.
    else if (!big) (lump(A, [0.042, 0.038, 0.042], SKIN, 0, -0.01, 0), lump(A, [0.03, 0.05, 0.034], SKIN, 0, -0.12, 0.018), lump(A, [0.028, 0.06, 0.028], SKIN_D, 0, -0.36, 0.022));
    lump(A, [0.032 * j, 0.032 * j, 0.032 * j], BONE, 0, -0.27, 0);
    spike(A, 0.028 * j, 0.08 * j, BONE, 0, -0.27, -0.045 * j, -Math.PI / 2, 0, 4);
    tube(A, 0.022 * j * 1.15, 0.018 * j, 0.25, SKIN_D, 0, -0.4, 0.02);
    lump(A, [0.035 * j, 0.03 * j, 0.035 * j], SKIN, 0, -0.53, 0.03);
    // (A rake of three claws, one flat piece: three hair-thin spikes were less than a pixel.)
    const c = brute ? 1.5 : 1;
    slab(A, [[-0.045 * c, 0], [0.045 * c, 0], [0.05 * c, -0.12 * c], [0.022 * c, -0.035 * c], [0, -0.13 * c], [-0.022 * c, -0.035 * c], [-0.05 * c, -0.12 * c]], 0.024, FANG, 0, -0.55, 0.05, 0.45);
  }
  const wpn = pivot(aR, 0, -0.55, 0.03), off = pivot(aL, 0, -0.52, 0.04);
  if (butcher && !hempen) aR.scale.setScalar(1.2);
  // The gear: a big one's crude plates; the butcher's apron, bloodied; a looter's sack; a drum on a drummer's belly;
  // a hexer's bone mask; an archer's hood.
  if (big && !brute) for (const s of [1, -1]) lump(tor, [0.09, 0.06, 0.09], IRON, s * 0.14, 0.34, -0.02, 0, -s * 0.4, true);
  if (big && !brute) tube(tor, 0.13, 0.1, 0.14, IRON, 0, 0.24, 0.01, 0.8);
  if (butcher && !hempen) (slab(tor, [[-0.17, 0.12], [0.17, 0.12], [0.2, -0.32], [-0.2, -0.32]], 0.016, APRON, 0, 0.16, 0.19), lump(tor, [0.06, 0.07, 0.01], BLOOD, 0.06, 0.1, 0.205), lump(tor, [0.05, 0.06, 0.01], BLOOD, -0.08, -0.02, 0.205));
  // The small ones' clothes, as the pixel goblin wears them (sprites.ts gobBody): a ragged leather jerkin with patches
  // and a torn hem, a rope belt, a strap from shoulder to hip with a tooth tied on, rags wound round the shins.
  // (The drummer goes bare to the waist behind his drum, so one sort still shows the ribs.)
  if (!big && v !== 'drummer') {
    tube(tor, 0.13, 0.1, 0.25, JERKIN, 0, 0.21, 0, 0.8);
    for (const [x, y] of [[0.07, 0.26], [-0.06, 0.14]] as const) lump(tor, [0.035, 0.03, 0.01], PATCH, x, y, 0.105);
    for (const [x, h] of [[-0.08, 0.1], [-0.025, 0.07], [0.03, 0.11], [0.085, 0.06]] as const) slab(tor, [[-0.03, 0], [0.03, 0], [0.01, -h], [-0.015, -h + 0.03]], 0.014, JERKIN, x, 0.1, 0.075);
    tube(tor, 0.105, 0.105, 0.025, BELT, 0, 0.1, 0, 0.8);
    slab(tor, [[-0.015, 0.02], [0.015, 0.02], [0.015, -0.3], [-0.015, -0.3]], 0.012, BELT, 0.02, 0.36, 0.11).rotation.z = 0.55;
    spike(tor, 0.014, 0.05, FANG, -0.02, 0.2, 0.125, Math.PI, 0, 4);
    for (const L of legs) tube(L, 0.03, 0.03, 0.06, RAG, 0, -0.24, 0.012, 1, -0.3);
  }
  if (v === 'looter' || v === 'thief') lump(tor, [0.13, 0.13, 0.1], HIDE, 0, 0.2, -0.17);
  if (v === 'thief' || v === 'netter') lump(head, [0.19, 0.12, 0.18], RAG, 0, 0.16, -0.03, 0, 0, true);
  if (v === 'sapper') (lump(off, [0.06, 0.06, 0.06], SOOT, 0, -0.04, 0.04), tube(off, 0.006, 0.006, 0.06, HIDE, 0, 0.04, 0.04));
  if (v === 'oiler') (tube(off, 0.06, 0.07, 0.1, RUST, 0, -0.06, 0.04), tube(off, 0.035, 0.035, 0.03, SOOT, 0, 0.0, 0.04));
  if (v === 'netter') lump(off, [0.09, 0.07, 0.07], HIDE, 0, -0.05, 0.05);
  if (v === 'drummer') (tube(tor, 0.12, 0.12, 0.14, WOOD, 0, 0.08, 0.17, 1, Math.PI / 2), tube(tor, 0.125, 0.125, 0.01, HIDE, 0, 0.08, 0.245, 1, Math.PI / 2));
  if (v === 'hexer') slab(head, [[-0.13, 0.1], [0.13, 0.1], [0.11, -0.03], [0.06, 0.0], [0, -0.1], [-0.06, 0.0], [-0.11, -0.03]], 0.02, FANG, 0, 0.16, 0.2);
  if (e.bow) lump(head, [0.18, 0.12, 0.17], RAG, 0, 0.17, -0.02, 0, 0, true);
  // The weapon (gobgear3d.ts): the butcher's cleaver, a heavy's club, the poles and staffs, else a knife.
  const kit = meaty || v === 'ironhide' ? null : hempen ? hook : butcher ? cleaver : v === 'heavy' ? club : v === 'stoker' ? pole : v === 'lunger' ? spear : v === 'hexer' ? hexStaff : v === 'banner' ? banner : v === 'torch' ? torch : v === 'sapper' ? pick : weapon2(v) ?? (v === 'drummer' || e.bow ? null : knife);
  if (kit) kit(wpn);
  // (The knife held out ahead of the fist, point first, where it can be seen: hanging straight down it read as a leg.)
  if (kit === knife) wpn.rotation.x = -1.1;
  gear2(v, tor, head, off, body);
  // The meaty sorts' gear, the ironhide's plate, a named one's trophies, an elite's mark (gobextra3d.ts).
  if (hempen) hempenKit(e, tor, head, body);
  else extras(e, tor, head, wpn, off, body);
  if (v === 'drummer') (tube(wpn, 0.034, 0.034, 0.3, WOOD, 0, -0.1, 0.05), tube(off, 0.034, 0.034, 0.3, WOOD, 0, -0.1, 0.05));
  if (e.bow) {
    for (const s of [-1, 1]) tube(off, 0.036, 0.03, 0.34, WOOD, 0, s * 0.14, 0.08, 1, s * 0.45);
    tube(off, 0.004, 0.004, 0.5, FANG, 0, 0, -0.02);
  }
  if (v === 'shield') (slab(off, [[-0.24, 0.42], [0.24, 0.42], [0.26, -0.3], [-0.26, -0.3]], 0.04, WOOD, 0, 0.12, 0.1), tube(off, 0.27, 0.27, 0.04, IRON, 0, 0.5, 0.12, 0.2), lump(off, [0.06, 0.06, 0.04], IRON, 0, 0.18, 0.14));
  bake(root);
  const st = stars(root, 1.3);
  // (The Hempen Man tall and lean, not the butcher's bulk: about the card's height.)
  root.scale.setScalar((hempen ? 1.65 : butcher ? 2.1 : meaty ? 1.35 * MEATY_DRAW : big ? 1.75 : v === 'looter' || v === 'thief' ? 1.05 : 1.35) * (e.name ? 1.2 : 1));
  // (The cuts a blow leaves, hidden till it is hit: gobhit3d.ts. After the bake and the collecting, so no flash takes them.)
  const fig = { ...collect({ root, mid, body, legs, aR, aL, head, stars: st }), wpn, off, tor, big, gobEyes: eyes };
  return { ...fig, wounds: hempen ? [] : addWounds(tor, brute ? 0.2 : 0.105, brute ? 1.8 : 1) };
}
