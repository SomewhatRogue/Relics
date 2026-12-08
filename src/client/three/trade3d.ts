/**
 * The town's trades at their work in 2.5D (Kyle, 2026-12-07: "a pass on villagers around town and what they're doing
 * and why. Like the guy at the well just looks weird now"). The flat view drew each one's tools over its sprite
 * (../folkwork.ts); the jointed townsfolk (villager3d.ts) only walked their rounds and, stopped, turned to look about,
 * so the smith stood by his anvil with nothing in his hands, facing anywhere. Here each faces what it works at and
 * works it:
 * - the smith: the hammer coming down on hot iron at the anvil, the tongs held into the forge's mouth;
 * - the washerwoman: a bucket dipped at the pond, a shirt scrubbed at the tub, a sheet pegged up on the line,
 *   carrying the bucket and the basket between;
 * - the woodcutter: the axe up slow and down at the block, an armful of logs to the pile;
 * - the carter: his handcart out before him, a sack heaved on at either end of the lane;
 * - a potboy or a sweeper: the broom going side to side; a hauler: a plank on the shoulder; a digger: the shovel;
 * - a child bowling a hoop with a stick; the bard's lute;
 * - Goodwife Mab at the well: turned to it, hauling the rope hand over hand, the bucket coming up out of it;
 * - the Tulls, burned out of their house: hands held out to the brazier.
 * Each stop's work is told by which stop of its round it stands at (folkwork.ts stopAt). Paint only.
 */
import * as THREE from 'three';
import type { Npc } from '../../shared/arena';
import { G } from './mats';
import { K } from './pixmat';
import { part, pivot } from './rig';
import { stopAt, stopX } from '../folkwork';
import type { VillagerFig } from './villager3d';

const HAFT = K(0x6b4a2b), IRON = K(0x8a8f9a), OAK = K(0x5a3d22), OAK_D = K(0x3e2a18), LOG = K(0x4a3a2a), CUT = K(0x9a7a4a);
const SACK = K(0x8a7a5a), CLOTH = K(0xd8d0bc), STRAW = K(0xb89a5a), HOT = G(0xff8a30), SPARK = G(0xffd27a), WATER = K(0x3a4a5c);

/** Each tool, built once per figure and shown as needed. A grip is a fist's turn: the tool along its +z. */
interface Tools {
  hammer: THREE.Group; tongs: THREE.Group; iron: THREE.Mesh; spark: THREE.Mesh; axe: THREE.Group; logs: THREE.Group;
  broom: THREE.Group; shovel: THREE.Group; plank: THREE.Group; bucket: THREE.Group; basket: THREE.Group; sheet: THREE.Mesh;
  cart: THREE.Group; load: THREE.Group; hoop: THREE.Group; stick: THREE.Group; lute: THREE.Group; well: THREE.Group;
}

/** A fist turned `rx` about its knuckles, holding something along its +z. */
const grip = (hand: THREE.Object3D, rx: number) => {
  const g = pivot(hand, 0, 0, 0);
  g.rotation.x = rx;
  return g;
};

function tools(f: VillagerFig): Tools {
  const u = f.root.userData as { trade?: Tools; left?: THREE.Group };
  if (u.trade) return u.trade;
  const left = (u.left = pivot(f.aL, 0, -0.58, 0.02));
  // The hammer: a short haft, the head across its end.
  const hammer = grip(f.tool, 1.4);
  part(hammer, 0.035, 0.035, 0.3, HAFT, 0, 0, 0.13), part(hammer, 0.07, 0.07, 0.15, IRON, 0, 0, 0.29, Math.PI / 2);
  // The tongs, the hot iron in their jaws.
  const tongs = grip(left, 1.5);
  part(tongs, 0.02, 0.02, 0.36, IRON, 0.015, 0, 0.17), part(tongs, 0.02, 0.02, 0.36, IRON, -0.015, 0, 0.17);
  const iron = part(tongs, 0.05, 0.03, 0.14, HOT, 0, 0, 0.38);
  iron.userData.keep = true;
  const spark = part(f.root, 0.05, 0.05, 0.05, SPARK, 0, 0.75, 0.42);
  spark.userData.keep = true;
  // The axe: a long haft held at its end, the head out at the top.
  const axe = grip(f.tool, 1.4);
  part(axe, 0.035, 0.035, 0.62, HAFT, 0, 0, 0.27), part(axe, 0.03, 0.15, 0.12, IRON, 0, -0.04, 0.54);
  // An armful of logs, held across the chest.
  const logs = pivot(f.body, 0, 1.02, 0.22);
  for (const [x, y] of [[-0.06, 0], [0.06, 0], [0, 0.07]]) part(logs, 0.34, 0.07, 0.07, LOG, x * 0.4, y, x), part(logs, 0.02, 0.06, 0.06, CUT, 0.17, y, x);
  // The broom: the handle down and forward from the fist, the straw at the end on the ground.
  const broom = grip(f.tool, 1.5);
  part(broom, 0.03, 0.03, 0.9, HAFT, 0, 0, 0.38), part(broom, 0.18, 0.05, 0.16, STRAW, 0, 0, 0.84);
  // The shovel, the blade at the end.
  const shovel = grip(f.tool, 1.5);
  part(shovel, 0.035, 0.035, 0.8, HAFT, 0, 0, 0.32), part(shovel, 0.16, 0.02, 0.2, IRON, 0, 0, 0.76);
  // A plank on the shoulder.
  const plank = pivot(f.shoulder, 0, 0.06, 0);
  part(plank, 0.12, 0.04, 1.3, OAK, -0.12, 0, -0.1);
  // The washerwoman's bucket, hung from the fist; her basket of wet washing, held before her.
  const bucket = pivot(f.tool, 0, -0.05, 0);
  part(bucket, 0.02, 0.12, 0.02, HAFT, 0, -0.04, 0), part(bucket, 0.17, 0.16, 0.17, OAK, 0, -0.17, 0), part(bucket, 0.15, 0.01, 0.15, WATER, 0, -0.09, 0);
  const basket = pivot(f.body, 0, 0.92, 0.26);
  part(basket, 0.4, 0.14, 0.26, K(0x8a7448), 0, 0, 0), part(basket, 0.34, 0.04, 0.2, CLOTH, 0, 0.08, 0);
  const sheet = part(left, 0.04, 0.34, 0.5, CLOTH, -0.25, -0.16, 0.02);
  // The handcart: its bed out before him on two wheels, the handles back to his hands, sacks on it.
  const cart = pivot(f.root, 0, 0, 0.95);
  part(cart, 0.62, 0.06, 0.7, OAK, 0, 0.42, 0), part(cart, 0.62, 0.16, 0.04, OAK_D, 0, 0.52, 0.34), part(cart, 0.04, 0.16, 0.7, OAK_D, 0.3, 0.52, 0), part(cart, 0.04, 0.16, 0.7, OAK_D, -0.3, 0.52, 0);
  for (const s of [1, -1]) part(cart, 0.05, 0.36, 0.36, K(0x3a2a1a), s * 0.35, 0.2, 0.05), part(cart, 0.04, 0.04, 0.6, OAK_D, s * 0.22, 0.6, -0.55, -0.35);
  for (const [x, z] of [[-0.14, -0.12], [0.14, 0.02], [0, 0.18]]) part(cart, 0.22, 0.16, 0.2, SACK, x, 0.55, z);
  const load = pivot(f.body, 0, 1.12, 0.26);
  part(load, 0.26, 0.18, 0.22, SACK, 0, 0, 0);
  // A child's hoop, rolling a step ahead, and the stick that keeps it going.
  const hoop = pivot(f.root, 0, 0.24, 0.62);
  hoop.add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 4, 14), K(0x8a6a3e)));
  hoop.children[hoop.children.length - 1].rotation.y = Math.PI / 2;
  const stick = grip(f.tool, 1.2);
  part(stick, 0.02, 0.02, 0.5, HAFT, 0, 0, 0.22);
  // The bard's lute, across the body.
  const lute = pivot(f.body, 0.02, 1.08, 0.17);
  lute.rotation.z = 0.7;
  part(lute, 0.24, 0.3, 0.08, K(0x8a5a2a), 0, -0.1, 0), part(lute, 0.05, 0.36, 0.03, OAK_D, 0, 0.22, 0), part(lute, 0.08, 0.06, 0.04, OAK_D, 0, 0.42, 0);
  // Mab's rope and the well's bucket, out before her over the well's mouth (shared/siege.ts: it stands a tile before her).
  const well = pivot(f.root, 0, 0, 1 / f.root.scale.x);
  part(well, 0.015, 1, 0.015, K(0x8a7a5a), 0, 0, 0);
  part(well, 0.2, 0.2, 0.2, OAK, 0, 0, 0);
  const t = (u.trade = { hammer, tongs, iron, spark, axe, logs, broom, shovel, plank, bucket, basket, sheet, cart, load, hoop, stick, lute, well });
  return t;
}

/** Up slow, down quick: 0 at rest, 1 at the top. `k` the beat (0 to 1), `up` the share of it spent going up. */
const swing = (k: number, up: number) => (k < up ? k / up : Math.max(0, 1 - (k - up) / 0.08));

/**
 * Pose `f` at `n`'s work, if it has one shown here. `walking`: on its way between stops. Returns whether it posed the
 * figure's facing itself (so it isn't turned to look about).
 */
export function poseTrade(f: VillagerFig, n: Npc, fx: number, fy: number, x: number, now: number, walking: boolean): boolean {
  const T = tools(f);
  for (const g of Object.values(T)) g.visible = false;
  const work = n.work, t = now + n.y * 1.7, face = () => (f.root.rotation.y = Math.atan2(fx, fy));
  if (n.look === 'bard' && !walking) {
    // Playing to the square: the lute across him, the right hand strumming, the left on the neck.
    T.lute.visible = true;
    f.aR.rotation.set(-0.75 + Math.sin(t * 9) * 0.08, 0, 0.35);
    f.aL.rotation.set(-1.25, 0, -0.55);
    f.root.rotation.y = Math.sin(t * 0.3) * 0.25;
    return true;
  }
  if (work === 'warm') {
    // Hands held out to the brazier.
    f.aR.rotation.set(-1.25 + Math.sin(t * 0.7) * 0.05, 0, 0.15), f.aL.rotation.set(-1.25 - Math.sin(t * 0.7) * 0.05, 0, -0.15);
    return face(), true;
  }
  if (work === 'well') return well(f, T, t), face(), true;
  if (work === 'smith') {
    if (walking) return (T.hammer.visible = true), false;
    face();
    if (stopAt(n, x) === 1) {
      // At the forge's mouth: the iron held into the fire in the tongs, both hands to them.
      T.tongs.visible = T.iron.visible = true;
      T.iron.material = (t * 0.4) % 1 > 0.6 ? SPARK : HOT;
      f.aL.rotation.set(-1.45, 0, 0.1), f.aR.rotation.set(-1.3, 0, -0.25);
      f.mid.rotation.x = 0.12;
      return true;
    }
    // At the anvil: the tongs holding the hot iron on its face, the hammer up and down on it, sparks at each blow.
    const k = (t * 1.2) % 1, a = swing(k, 0.7);
    T.hammer.visible = T.tongs.visible = T.iron.visible = true;
    T.iron.material = HOT;
    f.aL.rotation.set(-0.95, 0, -0.1);
    f.aR.rotation.set(-0.9 - a * 1.9, 0, 0);
    f.mid.rotation.x = 0.1 + (1 - a) * 0.08;
    T.spark.visible = k > 0.76 && k < 0.84;
    return true;
  }
  if (work === 'chop') {
    const blockX = stopX(n, 0), pileX = stopX(n, 1);
    if (walking) {
      // An armful of logs to the pile; back to the block, the axe hanging from his hand.
      if (Math.sign(fx) === Math.sign(pileX - blockX)) (T.logs.visible = true), f.aR.rotation.set(-1.0, 0, 0.3), f.aL.rotation.set(-1.0, 0, -0.3);
      else T.axe.visible = true;
      return false;
    }
    face();
    if (stopAt(n, x) === 1) {
      // At the pile: bending to set the logs down.
      const k = (t * 0.8) % 1;
      T.logs.visible = k < 0.6;
      f.mid.rotation.x = 0.55 * Math.sin(Math.min(1, k / 0.6) * Math.PI);
      f.aR.rotation.set(-0.9, 0, 0.3), f.aL.rotation.set(-0.9, 0, -0.3);
      return true;
    }
    // At the block: the axe raised slow over his head in both hands and brought down.
    const a = swing((t * 0.6) % 1, 0.75);
    T.axe.visible = true;
    f.aR.rotation.set(-0.95 - a * 2.1, 0, 0.12), f.aL.rotation.set(-0.95 - a * 2.1, 0, -0.12);
    f.mid.rotation.x = 0.22 - a * 0.25;
    return true;
  }
  if (work === 'wash') {
    const tubX = stopX(n, 1), lineX = stopX(n, 2), toLine = Math.sign(lineX - tubX);
    if (walking) {
      // A full bucket to the tub; the basket of wet washing from the tub to the line; the empty bucket back.
      const basket = Math.sign(fx) === toLine && (x - tubX) * toLine > -0.3 && (lineX - x) * toLine > -0.3;
      if (basket) (T.basket.visible = true), f.aR.rotation.set(-1.0, 0, 0.35), f.aL.rotation.set(-1.0, 0, -0.35);
      else (T.bucket.visible = true), f.aR.rotation.set(0, 0, 0.12);
      return false;
    }
    face();
    const at = stopAt(n, x);
    if (at === 0) {
      // At the pond's edge: bent to it, the bucket dipped and lifted out.
      const k = Math.sin(((t * 0.5) % 1) * Math.PI);
      T.bucket.visible = true;
      f.mid.rotation.x = 0.35 + k * 0.3;
      f.aR.rotation.set(-0.5 - k * 0.3, 0, 0);
      return true;
    }
    if (at === 1) {
      // At the tub: bent over it, a shirt worked up and down the board.
      const k = Math.sin(t * 5);
      f.mid.rotation.x = 0.4;
      f.aR.rotation.set(-1.0 + k * 0.25, 0, 0.2), f.aL.rotation.set(-1.0 - k * 0.25, 0, -0.2);
      return true;
    }
    // At the line: arms up, a sheet held to it and pegged, then the next.
    const k = (t * 0.35) % 1;
    T.sheet.visible = k < 0.75;
    f.aR.rotation.set(-2.7, 0, -0.15), f.aL.rotation.set(-2.7, 0, 0.15);
    return true;
  }
  if (work === 'cart') {
    // The handcart out before him, both hands on its handles; stopped, a sack heaved up onto it.
    T.cart.visible = true;
    f.aR.rotation.set(-0.7, 0, 0.05), f.aL.rotation.set(-0.7, 0, -0.05);
    if (walking) return (f.mid.rotation.x = 0.15), false;
    face();
    const k = Math.sin(((t * 0.5) % 1) * Math.PI);
    T.load.visible = true;
    T.load.position.z = 0.26 + k * 0.25;
    f.aR.rotation.x = f.aL.rotation.x = -0.8 - k * 0.8;
    return true;
  }
  if (work === 'sweep') {
    // The broom down before him, going side to side.
    T.broom.visible = true;
    const k = Math.sin(t * (walking ? 3 : 4));
    f.aR.rotation.set(-0.45, k * 0.35, 0.1), f.aL.rotation.set(-0.55, k * 0.35, -0.2);
    f.mid.rotation.x = 0.15;
    if (walking) return false;
    return face(), true;
  }
  if (work === 'shovel') {
    T.shovel.visible = true;
    if (walking) return f.aR.rotation.set(-0.3, 0, 0), false;
    // The shovel driven in and a load thrown up into the barrow.
    const s = Math.sin(t * 2.6 + n.x);
    f.aR.rotation.set(-0.7 - s * 0.45, 0, 0.1), f.aL.rotation.set(-0.8 - s * 0.45, 0, -0.1);
    f.mid.rotation.x = 0.3 + s * 0.15;
    return face(), true;
  }
  if (work === 'haul') {
    // A plank on the shoulder, a hand up to steady it.
    T.plank.visible = true;
    f.aR.rotation.set(-2.6, 0, 0.35);
    if (walking) return false;
    return face(), true;
  }
  if (work === 'hoop') {
    // The hoop rolling a step ahead, the stick from the hand keeping it going.
    T.hoop.visible = T.stick.visible = true;
    T.hoop.rotation.z = Math.sin(t * 6) * 0.08;
    f.aR.rotation.set(-0.75 + Math.sin(t * 8) * 0.1, 0, 0);
    return false;
  }
  return false;
}

/** Mab at the well: the rope hauled hand over hand, the bucket coming up out of the well, set on its edge, let go. */
function well(f: VillagerFig, T: Tools, t: number): void {
  const k = (t / 7) % 1, up = Math.min(1, k / 0.7), s = Math.sin(t * 3.2);
  T.well.visible = true;
  // (work3d.ts's own bucket, hung off her side for the box figures, put away.)
  const old = (f.root.userData.kit as { bucket?: THREE.Group } | undefined)?.bucket;
  if (old) old.visible = false;
  const [rope, pail] = T.well.children as THREE.Mesh[];
  // Down in the well (hidden in it) at the start, at its lip at the end; back down when she lets it go.
  const y = k < 0.85 ? -0.4 + up * 0.95 : 0.55 - ((k - 0.85) / 0.15) * 0.95;
  pail.position.y = y;
  rope.position.y = (y + 1.1) / 2;
  rope.scale.y = Math.max(0.05, 1.1 - y);
  if (k < 0.7) f.aR.rotation.set(-1.7 + s * 0.35, 0, 0.15), f.aL.rotation.set(-1.7 - s * 0.35, 0, -0.15), (f.mid.rotation.x = 0.1 + Math.abs(s) * 0.05);
  else f.aR.rotation.set(-1.2, 0, 0.1), f.aL.rotation.set(-1.2, 0, -0.1), (f.mid.rotation.x = 0.25);
}
