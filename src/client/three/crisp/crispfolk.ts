/**
 * The townsfolk drawn crisp (docs/design/crisp-figures.md, slice 16): people3d.ts hands over everyone the map puts about, and actors3d.ts the
 * freed. Nothing of today's figure is made for them: their poses are their own (folkmoves.ts). Paint only: where they are, who they are and who
 * can be talked to is the map's.
 *
 * Kept cheap for a square full of them: one draw a person, and one for all the dark patches under them (no shadow of their own); off the screen
 * nobody is posed; the further off, the fewer times a second they step, in the shape cut for far off (folkshape.ts).
 */
import * as THREE from 'three';
import type { Npc } from '../../../shared/arena';
import { CrispFolk } from './crispfolkbody';
import { passerBy, crowdNumber } from './folkcrowd';
import type { Person } from './folkcuts';
import { GAITS } from './folkacts';
import { INDOORS } from './folkindoors';
import { atWork, folkPose, type Freed } from './folkmoves';
import { OUTDOORS } from './folkwho';
import { Walker } from './gait';
import { smooth } from './kit';
import { light, newLit, type RoomLights } from './light';
import { FLASH } from './paint';
import { Shown, newPose } from './pose';

/** So far from your hero (tiles) they are the far cut, and back to the near one this much sooner; how often they step (a second) within each distance; someone walking close by goes with every frame. */
const FAR = 16, BACK = 1.5, STEPS: readonly [number, number][] = [[8, 20], [16, 14], [26, 9], [Infinity, 5]], CLOSE = 9;
/** Who comes this near someone is minded by them, until this far off. */
const MIND = { in: 2.5, out: 3.2 };
/** The most time a frame that new people are made in (ms), after the first; how far round them must be off the screen; how long one pose takes to turn to another. */
const MAKING = 7, ROUND = 1.9, CHANGE = 0.22;
/** At most this many dark patches; the patch's size, and how dark. */
const PATCHES = 72, PATCH = { r: 0.36, k: 0.5, up: 0.02 };

/** Who this is: by name, or dressed by a number of their own. */
export function whoIs(n: Pick<Npc, 'name' | 'look' | 'x' | 'y' | 'pose'>, id?: number): { key: string; who: Person; seed: number } {
  const named = OUTDOORS[n.name] ?? INDOORS[n.name], seed = id ?? crowdNumber(n.name || n.look, n.x, n.y), who = named ?? passerBy(n.look, seed % 4096), key = named ? n.name : `~${n.look}:${seed % 4096}`;
  // (The dead have what they bled under them.)
  return n.pose ? { key: `~${key}:${n.pose}`, who: { ...who, tools: ['pool', 'stump'] }, seed } : { key, who, seed };
}
interface At { x: number; y: number; fx: number; fy: number; /** Stood, at a stop of their round or for good. */ still: boolean }
class One {
  readonly own = newPose();
  readonly shown = new Shown();
  readonly lit = newLit();
  readonly walk: Walker;
  seen = 0;
  t = NaN;
  beat = -1;
  yaw = 0;
  mind = 0;
  minds = false;
  constructor(readonly body: CrispFolk, readonly who: Person, readonly seed: number, readonly is: string) { this.walk = new Walker(GAITS[who.gait ?? 'stroll'].slow), (this.walk.phase = (seed % 100) / 100); }
}
const turnTo = (a: number, b: number): number => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export class CrispFolks {
  /** Under everyone, in the world's own picture. */
  readonly patches: THREE.InstancedMesh;
  private all = new Map<string, One>();
  private frame = 0;
  private view = new THREE.Frustum();
  private ball = new THREE.Sphere(new THREE.Vector3(), ROUND);
  private m = new THREE.Matrix4();
  private spent = 0;

  /** `room`: the lights, and where your hero is (crispheroes.ts holds them). */
  constructor(private group: THREE.Group, private room: { lights: RoomLights | null; mine: { x: number; y: number } | null }) {
    const g = new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2);
    // (Laid over the ground, darker; the picture's alpha, which the last pass reads as glow, left as it was.)
    this.patches = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0x07070a, opacity: PATCH.k, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), PATCHES);
    (this.patches.frustumCulled = false), (this.patches.count = 0), this.group.add(this.patches);
  }
  get any(): boolean { return this.all.size > 0; }
  /** A frame begins: what the camera sees, before anyone is posed (layer.ts), and at its end whoever nobody asked for is let go. */
  begin(cam: THREE.Camera): void { this.frame++, (this.spent = 0), (this.patches.count = 0), this.view.setFromProjectionMatrix(this.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); }
  end(): void {
    for (const [k, c] of this.all) if (c.seen !== this.frame) this.group.remove(c.body.root), c.body.dispose(), this.all.delete(k);
  }

  /**
   * Someone, this frame: `key` theirs on this map, `n` what the map says of them, `at` where they are, `up` the ground's height there, `now` the
   * clock, `id` a number of their own if they have one, `freed` how one of the freed is, `hit` just struck.
   */
  person(key: string, n: Npc, at: At, up: number, now: number, id?: number, freed?: Freed, hit = false): void {
    let c = this.all.get(key);
    const hero = this.room.mine, off = hero ? Math.hypot(at.x - hero.x, at.y - hero.y) : 0;
    this.ball.center.set(at.x, up + 1.1, at.y);
    const sees = this.view.intersectsSphere(this.ball);
    if (!c || c.is !== n.look + (n.pose ?? '')) {
      if (!sees || (this.spent > MAKING && !c)) return;
      if (c) this.group.remove(c.body.root), c.body.dispose();
      const t0 = performance.now(), w = whoIs(n, id);
      this.all.set(key, (c = new One(new CrispFolk(w.key, w.who, off > FAR), w.who, w.seed, n.look + (n.pose ?? '')))), this.group.add(c.body.root);
      this.spent += performance.now() - t0;
    }
    c.seen = this.frame;
    const b = c.body, root = b.root, scale = b.w.tall;
    if (!(root.visible = sees)) return void (c.t = NaN);
    this.dark(at.x, up, at.y, scale * (n.pose || freed?.fallen ? 1.7 : 1));

    const walking = !at.still && !n.pose, close = walking && off < CLOSE, rate = STEPS.find(([d]) => off < d)![1], beat = Math.floor(now * rate + (c.seed % 60) / 60), fresh = Number.isNaN(c.t);
    if (!close && !fresh && beat === c.beat) return;
    const dt = fresh ? 0 : Math.min(0.25, Math.max(0, now - c.t));
    (c.t = now), (c.beat = beat);
    if (b.distant ? off < FAR - BACK : off > FAR) b.distant = !b.distant;

    // Where they face: the way they go, what they work at, or whoever has come up to them.
    const hers = hero ? Math.atan2(hero.x - at.x, hero.y - at.y) : 0, base = n.pose ? (c.seed % 7) * 0.9 : Math.atan2(at.fx, at.fy);
    c.minds = !!hero && !walking && !n.pose && !freed?.fallen && off < (c.minds ? MIND.out : MIND.in) && off > 0.05;
    c.mind += ((c.minds ? 1 : 0) - c.mind) * (fresh ? 1 : 1 - Math.exp(-dt / 0.18));
    const want = c.minds && !atWork(n, c.who) ? base + turnTo(base, hers) * smooth(Math.min(1, c.mind * 1.2)) : base, da = turnTo(c.yaw, want);
    c.yaw = fresh ? want : c.yaw + da * (1 - Math.exp(-dt / (walking ? 0.1 : 0.2)));
    c.walk.move(at.x, at.y, c.yaw, scale, dt, GAITS[c.who.gait ?? 'stroll'].full, walking);

    const { key: kind, lift } = folkPose(c.own, { n, who: c.who, now, seed: c.seed, x: at.x, walking, fx: at.fx, walk: c.walk, to: turnTo(c.yaw, hers), mind: c.mind, freed, tools: b.gear.out });
    b.gear.lift = lift, c.shown.turn(kind, now, fresh || kind === 'dead');
    b.stand(at.x, up, at.y, c.yaw, scale, 2);
    fresh ? b.hang.still() : b.hang.step(dt, walking ? c.walk.v * c.walk.dz : 0, walking ? c.walk.v * c.walk.dx : 0, dt ? da / Math.max(dt, 0.05) : 0, now, c.seed % 50);
    b.pose(c.shown.show(c.own, now, CHANGE));
    b.wear.uFl.value = hit ? FLASH.hit : FLASH.none;
    if (this.room.lights) light(b.wear, c.lit, this.room.lights, at.x, up, at.y, dt);
  }
  /** The dark under them, drawn out a little to the right, away from the light. */
  private dark(x: number, y: number, z: number, s: number): void {
    const p = this.patches;
    if (p.count >= PATCHES) return;
    p.setMatrixAt(p.count++, this.m.makeScale(PATCH.r * 1.25 * s, 1, PATCH.r * 0.8 * s).setPosition(x + 0.1 * s, y + PATCH.up, z)), (p.instanceMatrix.needsUpdate = true);
  }
}
