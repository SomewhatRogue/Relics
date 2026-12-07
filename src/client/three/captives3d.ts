/**
 * The captives in 2.5D, jointed (Kyle, 2026-12-07: what's left of the old flat sprites): someone in a cage crouched
 * with an arm out through the bars waving (the cage itself is the props' own; their call stays on its card); the dead
 * a goblin hauls off lying where it has them (a soldier off the road, else a villager), or Hangman's Wood's sack of
 * charcoal; and Hew in the gibbet's iron cage on its chain, as high as the winch has it (`p` 0 up, 1 down).
 * Drawing only.
 */
import * as THREE from 'three';
import type { ArenaRoom } from '../../sim/room';
import type { Npc } from '../../shared/arena';
import { makeVillager, poseVillager, type VillagerFig } from './villager3d';
import { Pool } from './pool3d';
import { rest } from './rig';
import { M } from './mats';

const IRON = M(0x3a3640), BAR = M(0x7a7480), SACK = M(0x6a5a3a), SACK_DARK = M(0x4a3a22);
const STILL = (look: string, x: number, y: number): Npc => ({ name: '', talk: '', look, x, y, mute: true }) as unknown as Npc;

export class Captives {
  readonly group = new THREE.Group();
  private folk = new Pool<VillagerFig>(this.group);
  private things = new Pool<{ root: THREE.Object3D }>(this.group);

  update(room: ArenaRoom, now: number): void {
    this.folk.begin();
    this.things.begin();
    // In a cage: crouched, the right arm out through the bars and waving.
    for (const p of room.props) if (p.kind === 'cage' && !p.broken && !p.lifted) {
      const f = this.folk.get('c' + p.id, 'villager', () => makeVillager('villager'));
      poseVillager(f, STILL('villager', p.x, p.y), 0, 1, p.x, now, 0);
      crouch(f, 0.35);
      f.aR.rotation.set(-1.45 + Math.sin(now * 8 + p.id) * 0.25, 0, -0.3 + Math.sin(now * 4 + p.id) * 0.15);
      f.root.rotation.y = 0;
      f.root.scale.setScalar(0.85);
      f.root.position.set(p.x, 0, p.y - 0.05);
    }
    // Hauled: lying on their back where the goblin has them, head toward it; or the charcoal sack.
    for (const e of room.enemies) if (e.haul) {
      const toward = Math.atan2(e.x - e.haul.x, e.y - e.haul.y);
      if (e.haul.sack) {
        const s = this.things.get('b' + e.id, 'sack', makeSack);
        s.root.position.set(e.haul.x, 0, e.haul.y);
        s.root.rotation.y = toward;
        continue;
      }
      const look = e.id % 2 ? 'soldier2' : 'villager', f = this.folk.get('b' + e.id, look, () => makeVillager(look));
      poseVillager(f, STILL(look, e.haul.x, e.haul.y), 0, 1, e.haul.x, now, 0);
      lieBack(f, toward);
      f.root.position.set(e.haul.x, 0.12, e.haul.y);
    }
    // Hangman's Wood: Hew in the iron on its chain.
    const hang = room.map.hang, winch = room.exped?.goals.find((g) => g.kind === 'winch');
    if (hang && !room.indoors && winch && !winch.done) {
      const g = this.things.get('gibbet', 'gibbet', makeGibbet), sway = Math.sin(now * 1.3) * 0.05 * (2 - winch.p), h = 0.25 + (1 - winch.p) * 1.1;
      g.root.position.set(hang.cage.x, 0, hang.cage.y);
      const cage = g.root.userData.cage as THREE.Group, chain = g.root.userData.chain as THREE.Mesh;
      cage.position.y = h;
      cage.rotation.z = sway;
      chain.scale.y = Math.max(0.05, 3.25 - h - 1.0);
      chain.position.y = (3.25 + h + 1.0) / 2;
      const hew = this.folk.get('hew', 'villager', () => makeVillager('villager'));
      poseVillager(hew, STILL('villager', hang.cage.x, hang.cage.y), 0, 1, hang.cage.x, now, 0);
      crouch(hew, 0.45);
      hew.aR.rotation.set(Math.floor(now * 3) % 2 ? -1.5 + Math.sin(now * 8) * 0.2 : 0, 0, -0.4);
      hew.root.scale.setScalar(0.7);
      hew.root.rotation.set(0, 0, sway);
      hew.root.position.set(hang.cage.x, h + 0.05, hang.cage.y);
    }
    this.folk.end();
    this.things.end();
  }
}

/** Knees bent and the body down by `d`, head low. */
function crouch(f: VillagerFig, d: number): void {
  for (const L of f.legs) L.rotation.x = -1.1;
  f.mid.position.y -= d;
  f.mid.rotation.x = 0.35;
  f.head.rotation.x = 0.2;
}

/** On the back, the whole figure laid down (its legs hang from hips of their own), head toward the goblin, arms trailing over it. */
function lieBack(f: VillagerFig, toward: number): void {
  rest(f);
  f.root.rotation.set(-Math.PI / 2, toward + Math.PI, 0, 'YXZ');
  f.aR.rotation.x = f.aL.rotation.x = -2.6;
}

function makeSack(): { root: THREE.Object3D } {
  const root = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.32), SACK), neck = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), SACK_DARK);
  body.position.y = 0.14;
  neck.position.set(0, 0.16, 0.3);
  root.add(body, neck);
  return { root };
}

/** The gibbet's iron cage: a floor and a top, bars round, hung on a chain (scaled to its length each frame). */
function makeGibbet(): { root: THREE.Object3D } {
  const root = new THREE.Group(), cage = new THREE.Group(), w = 0.7, h = 1.0;
  const slab = (y: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, w), IRON);
    m.position.y = y;
    cage.add(m);
  };
  slab(0.03), slab(h);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, h, 0.04), BAR);
    bar.position.set(Math.cos(a) * w * 0.47, h / 2, Math.sin(a) * w * 0.47);
    cage.add(bar);
  }
  const chain = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1, 0.04), IRON);
  root.add(cage, chain);
  root.userData.cage = cage;
  root.userData.chain = chain;
  return { root };
}
