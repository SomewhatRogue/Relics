/**
 * The loop: Wickhold, the buildings, the Training Yard, and runs. You play one of your heroes (class
 * chosen when they were made, never changed). The town is a room you walk around; walk up into a door
 * to go in; taking a job starts a run (room after room until the job is done or you're driven back);
 * the results come home to the hero and the shared world, and the town changes with them.
 */
import { gathered } from '../shared/gather';
import { packMeal, type HeroMeal } from '../shared/fishmeal';
import { swapWorn, wornList, type Worn } from '../shared/worn';
import { shownTitle } from '../shared/titles';
import { deepSkillFor, learnDeepSkill, reachFloor } from '../shared/deepskill';
import { gateOf, isOpen, questCount, questJob, type QuestDef, type QuestFacts } from '../shared/heroquests';
import { QUESTW } from './questwords';
import { normName } from '../shared/names';
import { releaseName } from './names';
import { placeOf, spotOf, type PastimeId } from '../shared/pastimes';
import { bigSeat } from '../shared/bighalls';
import { petSpots, type Dog } from './petting';
import { ownPetOk } from './petwhen';
import { doorAt, doorOut, inArea, pushDir, npcAt, pushingInto, useMap, type Area, type Block, type Npc, type Theme } from '../shared/arena';
import { travel } from '../shared/sweep';
import type { DreadRule } from '../sim/dread';
import { townInterior } from '../shared/interiors';
import { board, STORY_PARTY, type Job } from '../shared/jobs';
import { deepFloor, deepSeedOf, isDeep } from '../shared/deep';
import { endDeep, markHere, setOut } from '../shared/deepkit';
import { BIG_AREA, loading } from './loadpage';
import { DEEP_WORDS } from './deepwords';
import { expedition, fenmere, hangmansWood } from '../shared/expedjob';
import { openCut } from '../shared/instances';
import { CheckNotes } from './checknotes';
import { forkOf } from '../sim/fork';
import { barnHunt, barnPosted, noteHunt } from '../shared/bossjobs';
import { WORKS, workDone, workOpen, workProgress, WORK_ORDER, type WorkId } from '../shared/works';
import { contribute, type Contribution } from '../shared/worldsync';
import { hasMats, spendMats } from '../shared/materials';
import { addMat } from '../shared/materials';
import { HERO_SLOTS, SHOP, canMake, gainXp, newProfile, perkFx, perkOffer, resetPerks, takePerk, type PerkId, type Profile } from '../shared/progress';
import { dueLevels, jobXp } from '../shared/pace';
import { Rng } from '../shared/rng';
import { CHAPTER_1, rewardMult, settle, type WorldState } from '../shared/story';
import { wayGot, wayLine } from '../shared/waypay';
import { LAYOUT, SPOT_REACH, housesFor, townMap, townPoint, townProps, townSpots, type SpotId } from '../shared/town';
import { buyDrill, learnLesson } from '../shared/training';
import { knowsSkill, learnSkill } from '../shared/skillteach';
import { ARRIVE_SAFE, cutMax, HOUSEBURN, PARTY, type DrillId, POTION, POTIONS, type PotionId, CLASS_KITS, CLASS_SKILL, SKILL_CHOICES, HERO, abilitiesOf, rollGear, HUNGRY, WANT, type HungryId, nextLevel, raise, dropLevel, reroll, REROLL, STEEL, sellValue, giveValue, TIER_WANT, slotOf, type ArmorKind, type Augment, type HeroClass, type Item, type RelicId, type WeaponId, WEAPONS } from '../shared/tuning';
import { feedKit } from '../shared/hunger';
import { jobUnits } from '../shared/jobunits';
import { isCorrupt } from '../shared/corrupt';
import { isVowed, rollVowed, wearsVowed } from '../shared/vowed';
import { amendsOf, stepCrossed } from '../shared/amends';
import { growKit } from '../shared/vowgrow';
import { hungryHome, wantShown } from '../shared/wanterrands';
import { heardBarn } from '../shared/gatefieldsquest';
import { countDeath } from '../shared/bounties';
import { fieldsDone } from '../shared/errands';
import { paidToast } from './errandpaid';
import { tickEdges } from '../shared/edges';
import { EDGEW } from './edgewords';
import { toast } from './partytoast';
import { healFee } from '../shared/healfee';
import { healToast } from './healwords';
import { DEED, deed } from '../shared/titles';
import { wearsHungry } from '../shared/corrupt';
import { FALL, fallWith, giveRipe } from '../shared/crossroads';
import { partyLevel } from '../shared/threat';
import { ArenaRoom } from '../sim/room';
import { lessonOf, newWood, release, skipCut, stepWood, type WoodState } from '../sim/wood';
import { elementTaught } from '../sim/woodelement';
import { signTaught } from '../sim/woodsign';
import { AREAS, woodMap, WOOD_PROPS } from '../shared/wood';
import { bagFull, bagSize } from '../shared/bags';
import { refreshHealth, statsOf } from '../sim/gearstats';
import { houseCaptives, sum } from '../sim/goal';
import { HouseIndoors } from './houseindoors';
import { goal, isFinal, mine, newRun, runRoom, tally, type Run } from '../sim/run';
import { landJob, type LandId } from '../shared/territory';
import { NO_INTENT, knows, type FightEvent, type Hero, type Intent, type Learned } from '../sim/types';
import { players } from '../sim/party';
import { load, store, type Save } from './save';
import { fitHound, nameTrouble, type HoundLook } from '../shared/houndlook';
import { fitShield, type ShieldLook } from '../shared/shieldlook';
import { wearable, wearsCloth, type ClothLook } from '../shared/clothlook';
import { treasure } from '../shared/treasure';
import { makeRelic, relicMax, type RelicItem } from '../shared/relicitems';
import { GEAR } from '../sim/pack';
import { endQuest } from '../shared/relicquests';
/** What a piece of treasure that won't fit in the pack fetches. */
const TREASURE_SOLD = 20;
import { rebase } from '../sim/rebase';
import { CoopGuest, CoopHost, loadRoom, saveRoom, type Friend } from './coop';
import { forgetSession, keepSession, keptJob, type Session } from './session';
import { PW } from './partywords';
import { bankEnd, bankJob, banked, soloJob, unbank } from './jobbank';
import { dropOwed, owedTo } from './owed';
import { checkLedger } from './ledger';
import { LedgerMint } from './ledgermint';
import { TRADEW } from './tradewords';
import { dressKit, forgetTaken } from './keepkit';
import { gainRelics, keepKitNoting, seeRelic, type RelicMoment } from './relicnews';
import { FULL, ONLINE } from './relay';
import { townLight } from '../shared/daylight';
import { onClock, townPhase } from './townclock';
import { Followers } from './followers';
import { kitOf, nameBoard, recapOf, type Kit, type Recap } from './recaptally';
import { JobRooms, doorPushed, type DoorMark, type SavedHouses } from './jobrooms';
import { packRoom, unpackRoom } from './bigsave';
import type { Parties } from './parties';
import { again as practiceAgain, clearPractice, keepLight, letOut, practiceOf, stepPractice, type Pick } from '../sim/practice';
import { RACK, sortKey } from '../shared/practice';
import { settleBids } from './statuebuy';
import { blessesAt, blessingsAt, cursesAt, forksAt, isCurse, type MarkId, WAYS } from '../shared/deepmarks';
import { relicBack } from '../sim/deepmarks';

/** A hero's hound as the profile has it (a Ranger's; nobody else has one). */
const houndOf = (p: Profile): HoundLook | undefined => (p.cls === 'RANGER' ? fitHound(p.hound, p.id) : undefined);
/** A Warrior's shield as the profile has it. */
const shieldOf = (p: Profile): ShieldLook | undefined => (p.cls === 'WARRIOR' ? fitShield(p.shield) : undefined);
const clothOf = (p: Profile): ClothLook | undefined => (wearsCloth(p.cls) ? wearable(p, p.cloth, p.cls) : undefined);

/** Seconds the screen takes to go dark after a lost job, before town. */
export const FADE_OUT = 2.4;

/** `watch`: on Wickhold's wall for a shift of the Night Watch (watchmode.ts draws and runs it; the town waits underneath). */
/** `pastime`: fishing at the millpond or at the archery butts (fishmode.ts, rangemode.ts): played here alone, parked in town for everyone else. */
export type Mode = 'town' | 'yard' | 'run' | 'wood' | 'watch' | 'pastime';
/** A whole job, to lead it from (coop.ts sends it every 2 s): `me` is whoever leads. */
interface JobSave { run: Run; room: Record<string, unknown>; houses?: SavedHouses; members: [string, string][]; key?: number }
/**
 * How a job ended for this player: won; driven back (beaten, or gone home from a job alone: half the
 * gold); or gone early from a party, by LEAVE or cut off from it (the gold picked up while with them).
 */
export type How = 'won' | 'beaten' | 'left' | 'dropped';
export interface Result { won: boolean; how: How; half: boolean; job: Job; gold: number; xp: number; rescued: number; levels: number; relic?: RelicItem; /** Every relic won at the job's end (recap's RELICS row). */ relics?: RelicItem[]; treasure: Item[]; sold: Item[]; lost?: number; /** Prisoners led off out of reach (layout 4). */ ledoff?: number; /** The Staithe's folk lost off the jetty (sim/staithe.ts). */ netlost?: number; /** The way taken at a fork and what it paid (shared/waypay.ts). */ way?: string; /** Jobs of the church's light left, if it went on this one. */ lit?: number; /** What happened, for the recap (recaptally.ts). */ recap?: Recap; /** A Deep run: how it ended, the floor, the finds left below (shared/deepkit.ts). */ deep?: { end: 'out' | 'early' | 'dead'; floor: number; lost: Item[] } }
/** A leader back after a reload waits this long (the room held) for a friend to answer before the job's given up. */
const HOLD = 10;
/** Something you can use where you stand: a spot, a person, or a door. */
export interface Near { label: string; talk?: SpotId; arg?: number; key?: string; door?: Block; chest?: number; npc?: Npc; /** A hound to pet (the lodge: petting.ts). */ pet?: Dog; /** Another player in town to TRADE with (tradeui.ts): their id and name. */ trade?: { id: string; name: string } }

export const ME = 'me';
/** Wickhold, its halls and the yard: out of bounds, you're only put back (sim/dread.ts). */
const SET_BACK: DreadRule = { by: 'setback' };
const NAMES: Record<string, string> = { cottage: 'THE COTTAGE', barn: 'THE BARN', home: 'THE HOUSE' };

/** Back in the gate sooner than this (s) and it was a look outside, not a job. */
const BRIEF = 180;

export class Game {
  mode: Mode = 'town';
  /** Grown on the last job: say so over the hero once, back in town (main.ts). */
  levelPop = 0;
  /** A hero quest just done: said once back in town (main.ts; shared/heroquests.ts). */
  questPop: QuestDef | null = null;
  /** Relics just gained, each waiting to be shown (relicmoment.ts; main.ts takes them when nothing's in the way). */
  relicNews: RelicMoment[] = [];
  room!: ArenaRoom;
  run: Run | null = null;
  save: Save = load();
  /** The prologue in progress (sim/wood.ts), and whether it's a replay. */
  wood: WoodState | null = null;
  private woodReplay = false;
  /** Something to show a hero once (the road into Wickhold, out of the wood). */
  greeting: string | null = null;
  /** A town scene's hold on your hero's stick (the arrival: still, or walking in through the gate; client/runner.ts). */
  walkOverride: { mx: number; my: number } | null = null;
  /** Set when a run ends; the UI shows it and clears it. */
  result: Result | null = null;
  /** When the job was lost (room time), for the fade out before town. */
  beatenAt: number | null = null;
  /** The Deep: a floor's end just reached (the checkpoint asks, main.ts), and whether I stood in it last frame. */
  deepAsk = false;
  private deepThere = false;
  /** The floor I've chosen GO DEEPER on (0 none): sent on my input, the leader goes down once everyone has. */
  deepVote = 0;
  /** My standing choice on each open boss-loot roll, by the roll's id (client/rollcard.ts); rides on my input. */
  lootPicks: Record<number, 'need' | 'greed' | 'pass'> = {};
  /** LEAVE chosen at a checkpoint (in a party, going home through leaveJob): up with everything. */
  private deepUp = false;
  /**
   * Inside a building: the room outside (it keeps running: fires burn, dens breed), the door you came
   * in by, and your hero there (in town, kept aside). Online, the party leader runs every room someone is in.
   */
  outside: { room: ArenaRoom; door: Block; hero: Hero } | null = null;
  /** The line to the shared world (set by the page; none in tests). */
  link: { online: boolean; send(c: Contribution): Promise<'ok' | 'bad' | 'off'> | void; refresh?(force?: boolean): Promise<void> } | null = null;
  /** Played before a hero is chosen (the title screen's backdrop, and the tests). */
  private scratch = newProfile();
  /** Online with friends: leading (this browser runs the job: coop.ts) or following a leader's. */
  coop: CoopHost | null = null;
  remote: CoopGuest | null = null;
  /** Handed the job on while out of sight (hidehost.ts): back in sight, follow whoever has it. */
  private handed: { code: string; lead: string; job: Job } | null = null;
  /** Who this page last knew to host its job (a change mid-job is said over my hero: hostNote). */
  private hostSeen: string | null = null;
  /** A word over my hero when the job moves to another device (main.ts shows it once). */
  hostNote: string | null = null;
  /** An instance's checkpoint lines (checknotes.ts). */
  private checks = new CheckNotes();
  /** Parties at the board (online only). */
  parties: Parties | null = null;
  /** Counts up each time the room changes (friends rebuild their copy when it does). */
  roomKey = 0;
  /** The town's own light, before the day turns it (daylight.ts). */
  private townTheme: Theme | null = null;
  /** Goblins following you through a door (followers.ts). */
  private followers = new Followers();
  /** On a job: the street and its houses, each player in whichever they walked into (jobrooms.ts). */
  readonly rooms = new JobRooms(this.followers);
  /** What's inside the job's houses, for a house set alight (houseindoors.ts). */
  private indoors = (this.rooms.inside = new HouseIndoors(this.rooms, () => (this.mode === 'run' ? this.run : null), (r) => this.coop?.fresh?.(r)));
  /** Each room's events from the latest step (the leader sends each friend their own room's). */
  stepped = new Map<ArenaRoom, FightEvent[]>();
  /** Each room's own number, for friends to know when theirs is a different one. */
  private keys = new WeakMap<ArenaRoom, number>();
  /** The last input given (a new room's hero takes its presses as already seen). */
  private lastIntent: Intent = NO_INTENT;
  /** How the stick is held now (y south). */
  get stick(): { x: number; y: number } {
    return { x: this.lastIntent.mx, y: this.lastIntent.my };
  }
  /** Friends whose press counters have been matched to their hero's (so no old press fires). */
  private synced = new Set<string>();
  /** Levels grown, counted out to the room (sim/grow.ts); and how many of this job's are lit already. */
  levelSeq = 0;
  private grown = 0;
  /** The job's own name (the party's room code, or this device's for a job alone): paid once, by it. */
  jobKey = '';
  /** The other players standing where I am in town (main.ts sets it, online): TRADE with them (tradeui.ts). */
  townmates: () => Hero[] = () => [];
  /** Ledgered drops minted to whoever got them, while I run the room (client/ledgermint.ts). */
  private mint = new LedgerMint();
  /** Leading again after a reload: the room waits till this for a friend to answer (HOLD). */
  private holdUntil = 0;
  private settling = false;
  /** What this hero carried when the job began (the recap's FOUND and RELICS). */
  private startKit: Kit | null = null;
  /** The leader's kit word last looked at, and their run last tallied (following a friend's job). */
  private kitSeen = -1;
  private bankedRun: Run | null = null;

  constructor() {
    this.enterTown();
    // Every ledgered piece on these heroes, checked once (client/ledger.ts): one traded away shows GONE.
    void checkLedger(() => this.save, () => this.refit());
  }

  get hero(): Hero {
    return this.room.heroes.find((h) => h.id === ME)!;
  }
  get profile(): Profile {
    return this.save.heroes[this.save.current] ?? this.scratch;
  }
  get world() {
    return this.save.world;
  }
  /** The room the run's goal is judged on (outside, when you're in a cottage). */
  get fightRoom(): ArenaRoom {
    return this.outside?.room ?? this.room;
  }

  /** Play hero `i`: the prologue wood if they haven't been through it, else back in town. */
  choose(i: number): void {
    // Relic moments belong to the hero who earned them: a new hero never sees another's (Kyle, 2026-11-12:
    // a brand-new Warrior was told of a LODESTONE in the wood).
    this.relicNews = [];
    this.save.current = i;
    store(this.save);
    this.run = null;
    if (this.profile.prologue) this.enterTown();
    else this.startWood();
  }

  /** The prologue (shared/wood.ts): a replay gives nothing and changes nothing. */
  startWood(replay = false): void {
    this.mode = 'wood';
    this.outside = null;
    this.rooms.reset(null);
    this.run = null;
    this.woodReplay = replay;
    const room = new ArenaRoom(7, { map: woodMap(), furniture: WOOD_PROPS });
    // Past the tree wall something waits; every clearing counts as ground, gates shut or not (sim/dread.ts).
    room.dread = { by: 'shadow', seeds: AREAS.map((a) => ({ x: a.x + a.w / 2, y: a.y + a.h / 2 })) };
    this.place(room, room.map.hero);
    const h = this.hero, cls = this.profile.cls;
    // You come round with nothing but your class's weapon (your skill is your trainer's to teach); a
    // Healer's censer has gone cold. (A Ranger's hound is with them: it lay by them all night.)
    Object.assign(h, { relics: abilitiesOf(cls), found: [], cold: cls === 'HEALER', belt: [], learned: this.profile.learned ?? [], calmHound: true, look: this.profile.look ?? 0, houndLook: houndOf(this.profile) });
    h.relic = h.relics[0];
    this.wood = newWood(this.room, cls);
  }

  /** Straight to town, with what the wood would have given (a second hero's choice). */
  skipWood(): void {
    this.wood = null;
    this.giveWood();
    this.enterTown(this.gateSpot());
  }

  /** What the wood leaves you: the javelin, Odric's word about Hew's tally (Orla took it), a cold censer for a Healer. */
  private giveWood(): void {
    const p = this.profile;
    if (!this.woodReplay) {
      Object.assign(p, { prologue: true, tally: true, cold: p.cls === 'HEALER' });
      if (!p.relics.some((r) => r.kind === 'javelin')) p.relics.unshift(makeRelic(new Rng(p.xp * 31 + p.runs + 7), 'javelin'));
      p.relic ||= p.relics.find((r) => r.kind === 'javelin')!.id;
      // A new hero's javelin reaches town spent, one throw left from the Stoker: the church's errand fills it (Kyle, 2026-11-12; shared/errands.ts).
      if (p.errands && !p.errands.told) for (const r of p.relics) if (r.kind === 'javelin') r.charge = Math.min(r.charge, 1);
    }
    store(this.save);
  }

  private gateSpot(): { x: number; y: number } {
    const g = townSpots(this.world).find((s) => s.id === 'gate');
    // (In the town remade the arch's shadow lifts on the square's south lip: nobody walks the whole of it toward the camera.)
    if (LAYOUT.vale) return { ...townMap(this.world).hero };
    return g ? { x: g.x, y: g.y + 1.6 } : { x: 28, y: 3 };
  }

  /** Out of the wood at the north gate, Orla of the watch having walked you there (sim/woodguard.ts). */
  private finishWood(): void {
    this.giveWood();
    this.wood = null;
    this.greeting = this.woodReplay ? null : 'road';
    this.enterTown(this.gateSpot());
  }

  /** Where the camera looks during the cutscene: between you and what's happening. */
  cutFocus(): { x: number; y: number } | null {
    const w = this.wood;
    if (!w || w.cut < 0) return null;
    // The camera stays on Hew, then on Hew and the thing that has him.
    const s = this.room.enemies.find((e) => e.id === w.stoker), n = this.room.map.npcs?.find((x) => x.talk === 'hew');
    if (s && n) return { x: (s.x + n.x) / 2, y: (s.y + n.y) / 2 - 0.4 };
    const t = s ?? n ?? this.hero;
    return { x: t.x, y: t.y - 0.4 };
  }

  /** Save the hero now (after a change a panel made). */
  keep(): void {
    store(this.save);
  }

  /** Skip the cutscene (once you've seen it). */
  skipCut(): void {
    if (this.wood && this.wood.cut >= 0 && this.profile.cutSeen) skipCut(this.wood, this.room);
  }

  /** The moves the wood has taught so far (everything outside it). */
  taught(): string[] {
    if (this.mode !== 'wood' || !this.wood) return ['attack', 'roll', 'block', 'relic', 'potion', 'grab', 'sign'];
    if (this.wood.cut >= 0 || this.wood.wake >= 0) return [];
    // A Mage's ELEMENT comes with its element step, after the full charge (sim/woodelement.ts); a Rogue's,
    // Ranger's or Healer's own button with theirs, after the clearing's lesson (sim/woodsign.ts).
    const el = [...(elementTaught(this.wood) ? ['element'] : []), ...(signTaught(this.wood) ? ['sign'] : []), ...(this.wood.bitter ? ['potion'] : [])];
    return this.wood.stage >= 5 ? ['attack', 'roll', 'block', 'relic', 'potion', 'grab', ...el] : [...lessonOf(this.wood).moves.filter((m) => m !== 'grab' || this.wood!.stage > 0 || this.wood!.more), ...el];
  }
  /** Your cloth as put on with the tailor (clothui.ts): only what is earned is kept, shown at once, friends hearing
   *  it with your look (townpresence.ts). False if the tailor has nothing for this hero's class. */
  chooseCloth(look: ClothLook): boolean {
    const p = this.profile;
    if (!wearsCloth(p.cls)) return false;
    p.cloth = wearable(p, look, p.cls);
    if (this.hero) this.hero.clothLook = { ...p.cloth };
    store(this.save);
    return true;
  }
  /** Your shield as chosen with Master Cole (shieldui.ts): kept on the hero and shown at once, friends
   *  hearing it with your look (townpresence.ts). False if this hero isn't a Warrior. */
  chooseShield(look: ShieldLook): boolean {
    const p = this.profile;
    if (p.cls !== 'WARRIOR') return false;
    p.shield = fitShield(look);
    if (this.hero) this.hero.shieldLook = { ...p.shield };
    store(this.save);
    return true;
  }
  /** Your hound as chosen with Maeve (houndui.ts): kept on the hero, and your hero shows it at once
   *  (friends hear it with your look: townpresence.ts, and a party's hero). Its name must pass the chat
   *  filter; false (nothing changed) if it doesn't, or this hero has no hound. */
  chooseHound(look: HoundLook): boolean {
    const p = this.profile;
    if (p.cls !== 'RANGER' || nameTrouble(look.name)) return false;
    p.hound = fitHound(look, p.id);
    if (this.hero) this.hero.houndLook = { ...p.hound };
    store(this.save);
    return true;
  }

  /** Make a hero (class for life); returns its slot, or -1 when all three are taken. */
  /** `id`: the one its name was claimed under on the server (client/names.ts), when it was. */
  create(cls: HeroClass, name: string, look = 0, id?: string): number {
    if (this.save.heroes.length >= HERO_SLOTS || !canMake(this.save.heroes, cls)) return -1;
    this.save.heroes.push({ ...newProfile(cls, normName(name) || 'HERO', id), look });
    this.choose(this.save.heroes.length - 1);
    return this.save.current;
  }
  /** Heroes brought from another device (a recovery code): they replace these, kept as saved there. */
  adopt(s: Save): void {
    this.save = { ...s, current: -1 };
    store(this.save, s.savedAt);
    // A copy from another device may hold pieces since traded away (client/ledger.ts).
    void checkLedger(() => this.save, () => this.refit());
    this.run = null;
    this.wood = null;
    this.enterTown();
  }
  retire(i: number): void {
    const gone = this.save.heroes[i];
    if (gone) releaseName(normName(gone.name), gone.id);
    this.save.heroes.splice(i, 1);
    this.save.current = -1;
    store(this.save);
  }

  /** Dress the hero from the profile; `keep` carries health and the relic in hand between run rooms. */
  private equip(h: Hero, keep?: Hero, p: Profile = this.profile): void {
    h.weapon = p.weapon;
    h.arms = { ...p.arms };
    h.bag = [...p.bag];
    h.bagSize = bagSize(p);
    h.glow = p.glow;
    h.belt = [...p.belt];
    h.want = p.want;
    // The Want's bar shows on the pack from the first talk about it (shared/wanterrands.ts).
    h.wantSeen = wantShown(p);
    h.cold = p.cold;
    h.purse = p.gold + (this.run?.gold ?? 0);
    // Copies: the room spends charge on its own, and keepkit.ts brings it home.
    h.found = p.relics.map((r) => ({ ...r }));
    const carried = p.relics.find((r) => r.id === p.relic);
    h.relicItem = carried?.id ?? '';
    h.lit = (p.lit ?? 0) > 0;
    h.perks = [...p.perks];
    h.drills = p.drills;
    h.armor = p.armor;
    h.legs = p.legs ?? null;
    h.worn = { ...(p.worn ?? {}) };
    h.bareHead = !!p.bareHead;
    h.rings = [...p.rings];
    h.keep = p.keep; // (Looks kept per slot: drawing only, shared/gearlook.ts.)
    h.baseHp = HERO.hp + (perkFx(p.perks).health ?? 0);
    // Raised this job (sim/raise.ts): the most health stays cut till it ends, and who raised you stays known.
    if (keep) Object.assign(h, { hpCut: keep.hpCut, risenBy: keep.risenBy });
    h.maxHp = cutMax(h.baseHp + statsOf(h).health, h.hpCut);
    h.relics = abilitiesOf(p.cls, carried?.kind, p.skill);
    h.learned = p.learned;
    // The Deep skill, once taught (shared/deepskill.ts; the room's side, sim/deepskill.ts).
    h.deepSkill = deepSkillFor(p);
    h.look = p.look ?? 0;
    h.houndLook = houndOf(p);
    h.shieldLook = shieldOf(p);
    h.clothLook = clothOf(p);
    // Your skill in hand, or (not yet taught it) the relic you carry.
    h.relic = knows(h, 'skill') ? h.relics[0] : (h.relics[1] ?? h.relics[0]);
    for (const r of h.relics) h.augments[r] = p.augments[r] ?? '';
    // A found relic's element is its own (shared/relicitems.ts).
    if (carried) h.augments[carried.kind] = carried.el;
    h.hp = h.maxHp;
    if (keep) Object.assign(h, { hp: Math.max(1, keep.hp), relic: keep.relic, fed: keep.fed, lastKill: 0 });
    // Down or out carries on into the next room with you, and so does your one get-up, spent or not.
    if (keep) h.selfUp = keep.selfUp;
    if (keep?.act === 'down' && keep.bleeding) Object.assign(h, { act: 'down', hp: 0, bleeding: true, out: keep.out, actDur: Infinity });
  }

  private place(room: ArenaRoom, at?: { x: number; y: number }, keep?: Hero, fresh = this.mode === 'run'): void {
    const from = this.room;
    this.room = room;
    this.roomKey++;
    const h = room.join(ME);
    if (at) (h.x = at.x), (h.y = at.y);
    this.equip(h, keep);
    // A Cleric's RAISE cooldown goes on through the door (the room's clock starts again in each room).
    if (keep?.riseReadyAt !== undefined && from) h.riseReadyAt = room.time + Math.max(0, keep.riseReadyAt - from.time);
    // A fresh hero in the new room: every press made so far counts as seen (so the last swing or
    // roll doesn't fire again on the doorstep), and it starts standing still.
    syncSeen(h, this.lastIntent);
    Object.assign(h, { act: h.act === 'down' ? 'down' : 'idle', actT: 0, kvx: 0, kvy: 0, rollQueuedAt: -9, attackQueuedAt: -9, relicQueuedAt: -9, grabQueuedAt: -9 });
    // Leading a party: your friends come with you (from the street or a house), each with the health they had.
    for (const [id, f] of this.coop?.friends ?? []) {
      const [was, old] = this.pluck(id, room, from);
      if (!f.gone) this.bring(id, f, old, was?.time ?? room.time);
    }
    // First time in this room on a job: a moment's grace for everyone, so nobody's cut down in the doorway.
    if (fresh) for (const x of room.heroes) if (x.id !== 'squire') x.safeT = ARRIVE_SAFE;
  }

  /** A new room with a big map (not indoors) gets the loading page (loadpage.ts). */
  private bigPage(): void {
    const m = this.room.map, job = this.run?.job;
    if (job && !this.room.indoors && m.w * m.h > BIG_AREA) loading.ask(job.title || job.place.name, job.seed + this.run!.index);
  }

  /** A friend's hero, next to yours in this room (dressed from their own profile). */
  private bring(id: string, f: Friend, keep?: Hero, was = this.room.time): void {
    const me = this.hero;
    let h: Hero;
    // Their own hero, carried over as it is (health, potions, cooldowns); a new one dressed from their profile.
    if (keep) this.room.heroes.push((h = keep)), rebase(h, was, this.room.time);
    else if (f.profile) (h = this.room.join(id)), this.equip(h, undefined, f.profile), this.mode === 'run' && (h.safeT = ARRIVE_SAFE);
    else return;
    const n = this.room.heroes.indexOf(h);
    // Beside you, as far as the ground allows (never into a wall you're standing against).
    useMap(this.room.map), (h.x = me.x), (h.y = me.y), travel(h, n % 2 ? 0.8 : -0.8, 0.3 * n, HERO.radius);
    Object.assign(h, { fx: me.fx, fy: me.fy, kvx: 0, kvy: 0, act: h.act === 'down' ? 'down' : 'idle', actT: h.act === 'down' ? h.actT : 0, tag: f.name, titleOf: f.profile ? shownTitle(f.profile) : undefined });
    this.room.prev.set('h:' + id, [h.x, h.y]);
  }

  /** Take a player's hero out of whichever room has it (not `into`): `from`, or the job's street or a house. */
  private pluck(id: string, into: ArenaRoom, from?: ArenaRoom): [ArenaRoom | undefined, Hero | undefined] {
    for (const r of new Set([from, ...this.rooms.all()])) {
      const i = r && r !== into ? r.heroes.findIndex((x) => x.id === id) : -1;
      if (r && i >= 0) return [r, r.heroes.splice(i, 1)[0]];
    }
    return [undefined, undefined];
  }

  /** A friend arrives in the job (or back after losing their signal: their hero is still here). */
  addFriend(id: string, f: Friend): void {
    if (this.mode !== 'run') return;
    // Already here from the job as it was saved (a reload, a takeover): their kit as their own save has it.
    const had = this.roomOf(id)?.heroes.find((x) => x.id === id);
    if (had && f.profile) return dressKit(had, f.profile), forgetTaken(this.rooms.all(), f.profile);
    if (had) return;
    this.synced.delete(id);
    this.bring(id, f);
  }

  /** A friend gone a minute: their hero leaves the fight. */
  dropFriend(id: string): void {
    for (const r of new Set([this.room, this.outside?.room, ...this.rooms.all()])) {
      const i = r ? r.heroes.findIndex((x) => x.id === id) : -1;
      if (r && i >= 0) r.heroes.splice(i, 1);
    }
  }

  goalText(): string {
    // Following a friend's job: their game's words (it knows their houses).
    if (this.remote) return this.remote.goal;
    return this.run ? goal(this.run, this.fightRoom, sum(this.houses())).text : '';
  }

  /** The caged and the freed in this room's houses, by door (sim/goal.ts). */
  houses(): ReturnType<typeof houseCaptives> {
    if (this.remote) return this.remote.houses;
    return this.run && this.mode === 'run' ? houseCaptives(this.run, this.fightRoom, this.rooms.houses) : [];
  }

  /** Over each house door in the street, who's gone in (for whoever's out there to see). */
  doorMarks(): DoorMark[] {
    if (this.remote) return this.remote.doorMarks;
    return this.mode === 'run' ? this.rooms.marks((h) => (h.id === ME ? this.profile.name : this.coop?.friends.get(h.id)?.name ?? h.tag ?? '')) : [];
  }

  /** The room this player's hero is in on the job (the leader's own, off one). */
  roomOf(id: string): ArenaRoom | undefined {
    return this.mode === 'run' ? this.rooms.roomOf(id) : this.room.heroes.some((h) => h.id === id) ? this.room : undefined;
  }

  /** A room's own number (a new one each time a room is first asked about). */
  keyOf(room: ArenaRoom): number {
    let k = this.keys.get(room);
    if (k === undefined) this.keys.set(room, (k = ++this.roomKey));
    return k;
  }

  /** The whole job to hand on: the street, and every house anyone's been in (with whoever's in them). */
  jobSave(): { room: Record<string, unknown>; houses: SavedHouses } {
    // (An expedition's street goes compact: bigsave.ts.)
    return { room: packRoom(saveRoom(this.rooms.street ?? this.fightRoom), this.run?.job), houses: this.rooms.save() };
  }

  /** Back to Wickhold, at `at` (in front of a door) or the square. */
  /** Back from a job: a step in front of the job board (toward the camera), wherever the board stands. */
  boardFront(): { x: number; y: number } {
    const b = townSpots(this.world).find((s) => s.id === 'board');
    return b ? { x: b.x, y: b.y + 1 } : { x: 24.1, y: 14.8 };
  }

  enterTown(at?: { x: number; y: number }, out = false): void {
    this.mode = 'town';
    this.outside = null;
    this.startKit = null;
    this.rooms.reset(null);
    this.place(this.townRoom(), at);
    // (Seen from behind in the low view: you arrive looking up the town, not at the lens. Out of a door you face the street.)
    if (LAYOUT.vale && !out) Object.assign(this.hero, { fx: 0, fy: -1 });
  }

  private townRoom(): ArenaRoom {
    return Object.assign(new ArenaRoom(this.world.day, { map: townMap(this.world), furniture: townProps() }), { dread: SET_BACK });
  }

  enterYard(): void {
    this.outside = null;
    this.rooms.reset(null);
    this.mode = 'yard';
    this.place(Object.assign(new ArenaRoom(this.world.day, { squire: true }), { dread: SET_BACK }));
    this.hero.calmHound = true;
    // Empty but for the two straw dummies until you ask Squire Pell; your relic keeps its light here (sim/practice.ts).
    clearPractice(this.room);
    keepLight(this.room, this.hero);
  }

  /** The yard's straw men (sim/practice.ts): set going `pick` (and the yard's own go back on the rack). */
  practice(pick: Pick): boolean {
    return this.mode === 'yard' && !!letOut(this.room, pick);
  }
  /** Everything back on the rack. */
  clearPractice(): void {
    if (this.mode === 'yard') clearPractice(this.room);
  }
  /** The same practice again, from the start. */
  practiceAgain(): boolean {
    return this.mode === 'yard' && !!practiceAgain(this.room);
  }
  /** The practice going on, and its small line ("BLOCKED 8 OF 10"). */
  get drill() {
    return this.mode === 'yard' ? practiceOf(this.room) : null;
  }

  /** Sorts of goblin met on a job or in the wood (within sight), kept on the hero for the yard's straw men. */
  private metAt = -1;
  private noteMet(): void {
    if ((this.mode !== 'run' && this.mode !== 'wood') || Math.abs(this.room.time - this.metAt) < 1 || !this.room.heroes.length) return;
    this.metAt = this.room.time;
    const h = this.room.heroes.find((x) => x.id === ME), p = this.profile;
    if (!h || p === this.scratch) return;
    let grew = false;
    for (const e of this.room.enemies) {
      const k = e.act === 'dead' || Math.hypot(e.x - h.x, e.y - h.y) > 9 ? null : sortKey(e);
      if (k && !(p.met ??= []).includes(k)) p.met.push(k), (grew = true);
    }
    if (grew) store(this.save);
  }

  /** Up the stair for a shift on the wall: out of the town's room online, as the yard is (watchmode.ts). */
  enterWatch(): void {
    this.mode = 'watch';
  }
  /** Back down the stair, where you stood. */
  leaveWatch(): void {
    if (this.mode === 'watch') this.mode = 'town';
  }

  /** The pastime being played (shared/pastimes.ts), or null. */
  pastime: PastimeId | null = null;
  /** Sit down at the millpond, step up to the butts, sit at the Rat's table or its knife line, take the hammer at the anvil: the hero goes to its spot, and the town hears it once (townpresence.ts). Only in the pastime's own place. */
  enterPastime(id: PastimeId): void {
    if (this.mode !== 'town' || this.room.map.name !== placeOf(id)) return;
    const h = this.hero, sp = spotOf(id);
    // (Out in the street, where the seat stands in the town being played: the new town moves it, town-layout.md.)
    // (The bigger rooms move the Rat's tables and the anvil: shared/bighalls.ts.)
    const [sx, sy] = this.room.map.name === 'WICKHOLD' ? townPoint(sp.seat[0], sp.seat[1]) : this.room.map.hall ? bigSeat(id, sp.seat) : [sp.seat[0], sp.seat[1]];
    Object.assign(h, { x: sx, y: sy, fx: sp.face[0], fy: sp.face[1], moving: false });
    this.pastime = id;
    this.mode = 'pastime';
  }
  /** Up from the bank or off the line: back in town where you sat, and the town hears that once too. */
  leavePastime(): void {
    if (this.mode === 'pastime') this.mode = 'town';
    this.pastime = null;
  }

  /**
   * Go in through a door: a Wickhold building, or a cottage or barn on a job. On a job only you go in
   * (your friends go in and out on their own: jobrooms.ts); following a friend's job, their game decides.
   */
  enter(b: Block): void {
    if (this.remote || !b.door || b.ruined || (b.burning ?? -1) >= 0) return;
    if (this.mode === 'run') return this.goIn(ME, b);
    const out = this.room, h = this.hero, inside = new ArenaRoom(this.world.day, { map: townInterior(b.door, this.world) });
    inside.exitOpen = true;
    inside.dread = SET_BACK;
    out.heroes.splice(out.heroes.indexOf(h), 1);
    this.outside = { room: out, door: b, hero: h };
    this.place(inside, inside.map.hero, h, false);
  }

  /** On a job: player `id` goes in at door `b` (alone; the small goblins after them follow). */
  private goIn(id: string, b: Block): void {
    const street = this.rooms.street, h = street?.heroes.find((x) => x.id === id), inside = h && this.run ? this.rooms.goIn(this.run, h, b) : null;
    if (!inside || id !== ME) return;
    this.outside = { room: street!, door: b, hero: h! };
    this.room = inside;
    this.roomKey++;
  }

  /** On a job: player `id` walks out of the house they're in, into the street. */
  private comeOut(id: string): void {
    const h = this.rooms.roomOf(id)?.heroes.find((x) => x.id === id), street = h ? this.rooms.comeOut(h) : null;
    if (!street || id !== ME) return;
    this.outside = null;
    this.room = street;
    this.roomKey++;
  }

  /** Back out of the door you came in by. */
  leave(): void {
    if (this.mode === 'run') return this.comeOut(ME);
    // (Out the way the door faces: half a tile out from its spot, never into the house behind it, 2026-11-16.)
    const o = this.outside!, inner = this.hero, d = doorOut(o.door, 0.5), [px, py] = pushDir(o.door), h = o.hero;
    this.outside = null;
    this.room = o.room;
    this.room.heroes.push(h);
    // Dressed again from the save: what you bought, put on or swapped inside comes out with you (the
    // street's hero was left as it went in, and would otherwise be saved back over it).
    this.equip(h, inner);
    Object.assign(h, { x: d.x, y: d.y, fx: -px, fy: -py, hp: Math.max(1, inner.hp), relic: inner.relic, act: 'idle', actT: 0, kvx: 0, kvy: 0, rollQueuedAt: -9, attackQueuedAt: -9, relicQueuedAt: -9, grabQueuedAt: -9 });
    syncSeen(h, this.lastIntent);
    this.room.prev.set('h:' + ME, [h.x, h.y]);
    this.roomKey++;
  }

  /** Today's board, with the chapter's story mission on it until it's done. */
  jobs(): Job[] {
    // The day's expedition (THE BARROWFIELDS) at the foot of the board, its own posting.
    // Then Hangman's Wood, the first of the atlas's curated places (docs/plans/atlas.md), posted the same way in Greyhollow.
    // Then Fenmere, the second (shared/fen.ts).
    // Then the Open Cut, the first instance (shared/instances.ts): Rakehead's rows down to the Haulier.
    const list = [...board(this.world.day, workDone(this.world, 'sewers')), expedition(this.world.day), hangmansWood(this.world.day), fenmere(this.world.day), openCut(this.world.day)];
    // The Doorkeepers in the great barn, a boss hunt, from late in chapter 1 (shared/bossjobs.ts).
    if (barnPosted(this.world)) list.splice(list.length - 4, 0, barnHunt(this.world.day));
    // Hero quests (shared/heroquests.ts): what this hero hasn't opened yet is off their board, and their own
    // posting for the quest in hand goes at the top.
    const p = this.profile, mine = questJob(p, QUESTW.post), open = list.filter((j) => { const g = gateOf(j); return !g || isOpen(p, g); });
    const all = mine ? [mine, ...open] : open;
    return this.world.storyDone.includes(CHAPTER_1.mission.id) ? all : [CHAPTER_1.mission, ...all];
  }

  /** Floor 1 of a new run down, on a fresh seed (the room's own Rng decides everything in it). */
  deepJob(): Job {
    const seed = (Date.now() / 1000 + this.profile.runs * 7919) >>> 0;
    return deepFloor(1, seed, DEEP_WORDS.floor(1));
  }

  /** The way down at the sewer grate, alone: the Deep's first floor, the kit taken down kept on the save (shared/deepkit.ts). */
  enterDeep(): void {
    if (this.mode !== 'town' || this.run || this.result) return;
    this.startJob(this.deepJob());
    this.deepJoin(this.run!.job);
  }

  /**
   * Down in the Deep on this job (leading, alone or following): my own snapshot at the way down, once,
   * and my floor kept with the party's. A save still holding an older run is settled first, as dropped.
   */
  private deepJoin(job: Job): void {
    const p = this.profile, seed = deepSeedOf(job);
    if (p.deep && p.deep.seed !== seed) this.dropDeep();
    // My snapshot, and the run stamped with the world's clock for the boards (shared/deepboard.ts).
    if (!p.deep) (p.deep = setOut(p, seed)), store(this.save), this.give({ deepStart: seed });
    if ((this.remote || this.coop?.company) && !p.deep.party) (p.deep.party = true), store(this.save);
    if ((job.floor ?? 0) > p.deep.floor) {
      p.deep.floor = job.floor!;
      this.deepAsk = this.deepThere = false;
      this.deepVote = 0;
      store(this.save);
    }
    // The deepest floor I've ever reached, with friends or alone: it opens the Deep skill (shared/deepskill.ts).
    if (reachFloor(p, job.floor ?? 0)) store(this.save);
  }

  /**
   * My hero walking into an open floor's way out: the checkpoint asks me (each player their own), and the
   * mark moves here, so leaving or dropping out from now on counts as leaving here.
   */
  private deepEdge(): void {
    const run = this.run, d = this.profile.deep, e = this.room.map.exit, h = this.room.heroes.find((x) => x.id === ME);
    if (!run || !d || !isDeep(run.job) || run.job.floor !== d.floor) return;
    const there = !!e && !!h && this.room.exitOpen && !this.outside && h.act !== 'down' && inArea(e, h.x, h.y);
    if (there && !this.deepThere) (markHere(d, this.profile, run.gold), store(this.save), (this.deepAsk = true));
    // Out of THE HAULIER's floor (its way out opens with him down): a hero quest's kill (shared/heroquests.ts).
    if (there && !this.deepThere && run.job.arena === 'haulier') this.questEnd({ job: run.job, won: true, rescued: 0, dens: 0, haulier: true });
    this.deepThere = there;
  }

  /** A job's end (or the Haulier's floor), as the quest in hand counts it; one done is said back in town (main.ts). */
  private questEnd(f: QuestFacts): void {
    const was = JSON.stringify(this.profile.quests), fin = questCount(this.profile, f);
    if (fin) this.questPop = fin;
    if (JSON.stringify(this.profile.quests) !== was) store(this.save);
  }

  /** GO DEEPER at a checkpoint: my vote. Alone, down at once; in a party, once everyone still in has chosen it. */
  deeper(): void {
    const run = this.run, fl = run?.job.floor;
    if (this.mode !== 'run' || !run || !fl || !isDeep(run.job) || this.result) return;
    // (At a fork the way on is a curse: shared/deepmarks.ts. Going deeper there is taking one: deepMark.)
    const d = this.profile.deep;
    if (forksAt(fl) && !d?.forked?.includes(fl)) return;
    this.deepAsk = false;
    this.deepVote = fl;
    if (this.remote || this.deepWaiting()) this.hostNote = DEEP_WORDS.waiting;
    else if (!this.remote) this.descend();
  }

  /**
   * At a floor's end in the Deep (shared/deepmarks.ts): a blessing taken (every tenth floor), or one of the three
   * ways on taken with its curse (every fifth), which is going deeper too. Each only once a floor, and only of
   * those offered there.
   */
  deepMark(id: MarkId): void {
    const d = this.profile.deep, fl = this.run?.job.floor;
    if (!d || !fl || fl !== d.floor || !isDeep(this.run!.job)) return;
    if (isCurse(id)) {
      if (!forksAt(fl) || d.forked?.includes(fl) || !cursesAt(d.seed, fl).includes(id)) return;
      // (The way's boon comes with its curse: shared/deepmarks.ts WAYS.)
      Object.assign(d, { marks: [...(d.marks ?? []), id, WAYS[id]], forked: [...(d.forked ?? []), fl] });
      store(this.save);
      return this.deeper();
    }
    if (!blessesAt(fl) || d.blessed?.includes(fl) || !blessingsAt(d.seed, fl).includes(id)) return;
    Object.assign(d, { marks: [...(d.marks ?? []), id], blessed: [...(d.blessed ?? []), fl] });
    store(this.save);
  }

  /** A hero's player's name as this screen knows it (me, a friend I lead, or the tag the room sends). */
  heroName(h: Hero): string {
    return h.id === ME ? this.profile.name : this.coop?.friends.get(h.id)?.name ?? h.tag ?? '';
  }

  /** Leading: a friend still in the job who hasn't chosen GO DEEPER on this floor (one down or gone doesn't hold it up). */
  private deepWaiting(): boolean {
    const fl = this.run?.job.floor ?? 0;
    for (const [id, f] of this.coop?.friends ?? []) {
      if (!f.profile || f.gone || this.coop?.away(id)) continue;
      const fh = (this.roomOf(id) ?? this.room).heroes.find((x) => x.id === id);
      if (fh?.act === 'down') continue;
      if ((f.intent.deep ?? 0) < fl) return true;
    }
    return false;
  }

  /** The next floor, the same run (its gold, kills, each player's kit taken down). The leader's room only. */
  private descend(): void {
    const run = this.run, d = this.profile.deep;
    if (!run || !d) return;
    this.deepAsk = this.deepThere = false;
    this.deepVote = 0;
    this.openTest = false;
    d.floor++;
    store(this.save);
    Object.assign(run, { job: deepFloor(d.floor, d.seed, DEEP_WORDS.floor(d.floor)), index: 0, roads: {}, downs: 0 });
    run.party = 1 + [...(this.coop?.friends.values() ?? [])].filter((f) => f.profile && !f.gone).length;
    // (Each hero's curses and blessings go with it, so the new floor's first tick has them: shared/deepmarks.ts.)
    const marks = new Map(this.room.heroes.map((h) => [h.id, h.marks]));
    this.place(runRoom(run), undefined, this.hero);
    this.rooms.reset(this.room);
    this.bigPage();
    for (const h of this.room.heroes) if (marks.get(h.id)?.length) (h.marks = [...marks.get(h.id)!]), refreshHealth(h);
    // A blessing of a relic use back each floor.
    relicBack(this.room.heroes);
  }

  /** LEAVE at a checkpoint: up the ladder with everything found below. In a party the rest go on without me. */
  leaveDeep(): void {
    if (this.mode !== 'run' || !this.run || !isDeep(this.run.job) || this.result) return;
    this.deepAsk = this.deepThere = false;
    this.deepUp = true;
    if (this.remote || this.coop?.company) this.leaveJob();
    else this.finish('won');
  }

  /** `area`: start at this room of the job (the quick-start's ?area=, to look at an instance's later area). */
  /** (`area`, `way`: a test link straight to an instance's area, and which way at a fork: main.ts ?cut=N&area=N&way=N.) */
  /** `ready`: its ground is already made, so no loading page (walking out of the gate: gateout.ts). */
  startJob(job: Job, party = 1, area = 0, way?: number, ready = false): void {
    this.eatMeal(job);
    this.followers.clear();
    this.mode = 'run';
    this.outside = null;
    this.rooms.reset(null);
    this.run = newRun(job);
    this.run.party = party;
    this.run.index = Math.max(0, Math.min(job.rooms - 1, area));
    if (way !== undefined) this.run.way = way;
    // The party's average level, fixed for the job: the goblins and the loot go by it (shared/threat.ts LEVEL_SCALE).
    this.run.level = partyLevel([this.profile.level, ...[...(this.coop?.friends.values() ?? [])].filter((f) => f.profile && !f.gone).map((f) => f.profile!.level)]);
    this.run.began = Date.now();
    this.jobKey = soloJob();
    this.place(runRoom(this.run));
    this.rooms.reset(this.room);
    // The page over the map while it is built, and the party gets in (loadpage.ts).
    if (!ready) loading.ask(job.title || job.place.name, job.seed + this.run.index);
    // A coin in the well: you set out blessed.
    if (this.profile.wish) (this.hero.blessedUntil = 20), (this.profile.wish = false), store(this.save);
  }

  /** My hero rested at the Field Barn (leading, alone, or a guest of a friend's job): the trainer's errand done, and paid. */
  private heardBarn(ev: FightEvent[]): void {
    if (this.mode !== 'run') return;
    // A material taken up on the land is the whole party's: everyone adds one, and it is kept (shared/materials.ts).
    let took = false;
    for (const e of ev) if (e.k === 'mat') (addMat((this.profile.mats ??= {}), e.what, e.n), (took = true));
    // A fishing rod from a chest, mine: onto the rack at the pond (shared/rods.ts).
    for (const e of ev) if (e.k === 'rod' && e.id === ME && !(this.profile.rods ??= []).includes(e.rod)) (this.profile.rods.push(e.rod), (took = true));
    if (took) this.keep();
    // Every shelter rested at is found for good: the keeper's road and the gate's offer.
    if (this.run?.job.roam) for (const e of ev) if (e.k === 'rested' && e.id === ME && !(this.profile.shelters ??= []).includes(e.station)) (this.profile.shelters.push(e.station), this.keep());
    // A death on the north fields counts toward every bounty held, whoever struck (shared/bounties.ts).
    if (this.run?.job.roam) {
      let any = false;
      for (const e of ev) if (e.k === 'death') any = countDeath(this.profile, this.room.enemies.find((x) => Math.abs(x.x - e.x) < 0.01 && Math.abs(x.y - e.y) < 0.01)?.pack, e.kind) || any;
      if (any) this.keep();
    }
    if (!heardBarn(ev, ME, !!this.run?.job.roam)) return;
    const paid = fieldsDone(this.profile);
    if (paid) (this.keep(), paidToast(paid));
  }

  /** Advance with this frame's intent; returns the events (for effects and sound). */
  step(dt: number, intent: Intent): FightEvent[] {
    // Following a friend's job: their room is drawn here; nothing runs in this browser.
    if (this.mode === 'run' && !this.startKit) this.startKit = kitOf(this.profile);
    // Down in the Deep, leading or following: my snapshot, and my floor kept with the party's (shared/deepkit.ts).
    if (this.mode === 'run' && this.run && isDeep(this.run.job)) this.deepJoin(this.run.job);
    // (Handed the job on while out of sight, and a frame came before the page said it's back.)
    if (this.handed) return this.backAsGuest(), [];
    if (this.remote) {
      this.noteMet();
      const got = this.stepRemote();
      for (const e of got) if (e.k === 'bought' && e.id === ME) this.spent(e);
      return this.heardBarn(got), this.checkNote(), got;
    }
    intent = this.own(intent);
    // Back to lead after a reload: the room waits for a friend to answer (nobody does: the job's gone).
    if (this.holdUntil && this.waiting()) return [];
    // Under the loading page nothing runs: the hero stands where they came in (loadpage.ts).
    if (loading.holding()) return [];
    const h = this.hero;
    // The wood holds the world still for a lesson's card, a freeze-frame, a word of praise.
    if (this.mode === 'wood' && this.wood?.hold && this.holding(intent, dt)) return [];
    // Your class and kit are your hero's: changed at the smith and the relic-wright, never mid-fight.
    intent = { ...intent, classSeq: h.seen.cls, weaponSeq: h.seen.weapon, augmentSeq: h.seen.augment };
    // The relic you carry is chosen in town and kept the whole job (docs/design/relics.md): no change on one.
    if (this.mode !== 'town' && intent.gearOp === GEAR.carry && intent.gearSeq !== h.seen.gear) intent = { ...intent, gearSeq: h.seen.gear };
    // No fighting in town: no blows, guard, relics or grabs; rolls, dashes and blinks still work.
    // The works' crew walk on Wickhold's wall clock, the same on every screen (townclock.ts).
    if (this.mode === 'town') onClock(this.room.map.npcs, this.room.time);
    if (this.mode === 'town' && this.walkOverride) intent = { ...intent, ...this.walkOverride, rollSeq: h.seen.roll };
    if (this.mode === 'town') intent = { ...intent, attack: false, block: false, attackSeq: h.seen.attack, blockSeq: h.seen.block, relicSeq: h.seen.relic, grabSeq: h.seen.grab, potionSeq: h.seen.potion, reload: false, reloadSeq: h.seen.reload ?? 0, elementSeq: h.seen.element ?? 0, signSeq: h.seen.sign ?? 0, deepSeq: h.seen.deep ?? 0 };
    // The wood: only what Hew has taught you so far; nothing at all during the cutscene.
    if (this.mode === 'wood') {
      const t = this.taught(), cut = (this.wood?.cut ?? -1) >= 0;
      intent = {
        ...intent, gearSeq: h.seen.gear, openSeq: h.seen.open,
        ...(cut ? { mx: 0, my: 0 } : {}),
        ...(t.includes('attack') ? {} : { attack: false, attackSeq: h.seen.attack }),
        ...(t.includes('roll') ? {} : { rollSeq: h.seen.roll }),
        ...(t.includes('block') ? {} : { block: false, blockSeq: h.seen.block }),
        ...(t.includes('relic') ? {} : { relicSeq: h.seen.relic, relicPickSeq: h.seen.relicPick }),
        ...(t.includes('potion') ? {} : { potionSeq: h.seen.potion, beltSeq: h.seen.belt }),
        ...(t.includes('grab') ? {} : { grabSeq: h.seen.grab }),
        ...(t.includes('element') ? {} : { elementSeq: h.seen.element ?? 0 }),
        ...(t.includes('sign') ? {} : { signSeq: h.seen.sign ?? 0 }),
        deepSeq: h.seen.deep ?? 0,
      };
    }
    this.room.setIntent(ME, intent);
    this.lastIntent = intent;
    // (The leader's own hero has no lag: its blows are judged at once. A friend's is theirs: sim/lagcomp.ts.)
    if (h.lag) h.lag = 0;
    // Leading a party: each friend's latest input, in whichever room they're in (their old presses matched first, so none fires).
    for (const [id, f] of this.coop?.friends ?? []) {
      const r = this.roomOf(id) ?? this.room, fh = r.heroes.find((x) => x.id === id);
      if (!fh) continue;
      if (!this.synced.has(id) && f.intent !== null) (this.synced.add(id), syncSeen(fh, f.intent));
      r.setIntent(id, { ...f.intent, classSeq: fh.seen.cls, weaponSeq: fh.seen.weapon, augmentSeq: fh.seen.augment });
      fh.lag = f.lag ?? 0;
    }
    // The other rooms run on beside yours (the street while you're in, any house a friend's in; their kills still pay); then yours.
    // Each run room tagged for the item ledger, and what landed in a kit minted to its hero (client/ledgermint.ts).
    if (this.mode === 'run' && this.run) this.mint.watch([this.room, ...this.rooms.live()], this.jobKey, this.run.index, performance.now() / 1000);
    const here = this.room, stepped = new Map<ArenaRoom, FightEvent[]>();
    for (const r of this.mode === 'run' ? this.rooms.live() : this.outside ? [this.outside.room] : []) {
      if (r === here) continue;
      const e = r.advance(dt);
      stepped.set(r, e);
      if (this.run) tally(this.run, r, e, ME);
      this.followers.step(r);
    }
    const ev = here.advance(dt);
    stepped.set(here, ev);
    this.stepped = stepped;
    this.followers.step(here);
    if (this.mode === 'run' && this.run) tally(this.run, here, ev, ME);
    // (The run only changes on the room's events: the tally's kept when there were some.)
    if (this.mode === 'run' && this.run && [...stepped.values()].some((e) => e.length)) this.bankIt(this.run);
    this.growing();
    // Wickhold keeps the shared day: the light turns with the clock, the same on every screen.
    if (this.mode === 'town' && !this.outside) this.room.map.theme = townLight(this.townTheme ??= this.room.map.theme, townPhase());
    // The yard's straw men: drills counted, a fall started over, nothing to pick up (sim/practice.ts).
    if (this.mode === 'yard') stepPractice(here, ev, ME);
    this.noteMet();
    if (this.mode === 'wood' && this.wood) return this.stepWoodFrame(h, ev, dt);
    this.keepGear(h);
    for (const e of ev) if ((e.k === 'spend' || e.k === 'bought') && e.id === ME) this.spent(e);
    this.heardBarn(ev);
    // Walk up into a door (or into a side way, its way) to go in; out by the way you came in to come back out.
    const door = this.near()?.door;
    if (door && pushingInto(door, h, intent)) this.enter(door);
    else if (this.outside && inArea(this.room.map.exit, h.x, h.y)) this.leave();
    // Out of the yard by walking out of its gate (pushing down into it), never by being knocked into it.
    else if (this.mode === 'yard' && inArea(this.room.map.exit, h.x, h.y) && intent.my > 0.3 && h.act !== 'hurt' && h.act !== 'stun' && h.act !== 'down') this.enterTown(this.doorOf('hall'), true);
    // Your friends go in and out on their own; a house set alight with anyone in throws them out as it falls.
    if (this.mode === 'run') (this.friendDoors(), this.outOfTheFire(), this.indoors.cries());
    if (this.mode === 'run' && this.run) {
      const street = this.fightRoom;
      street.exitOpen = goal(this.run, street, sum(this.houses())).done || this.openTest;
      // Beaten: a slow fade from where you fell (main.ts), then town.
      if (this.run.failed) {
        this.beatenAt ??= this.room.time;
        if (this.room.time - this.beatenAt >= FADE_OUT) (this.beatenAt = null), this.finish('beaten');
      }
      else if (!this.outside && this.room.exitOpen) {
        // The way on takes the whole party, standing in it together; at a fork, the road they stand in.
        // (An instance's fork: the way the party voted for, sim/fork.ts; it walks out by that one.)
        const voted = forkOf(this.room.map) ? this.room.map.roads![this.run.way ?? -1] : undefined;
        const road = forkOf(this.room.map) ? (voted && this.together(voted.area) ? voted : undefined) : this.room.map.roads?.find((r) => this.together(r.area));
        // The Deep: a floor's end is each player's checkpoint; the leader takes everyone down once all have chosen.
        if (isDeep(this.run.job)) {
          this.deepEdge();
          if (this.deepVote === this.run.job.floor && !this.deepWaiting()) this.descend();
        } else if (!this.run.job.roam && (road || (!forkOf(this.room.map) && this.together(this.room.map.exit)))) {
          if (isFinal(this.run)) this.finish('won');
          else {
            this.run.index++;
            if (road) this.run.roads[this.run.index] = road.road;
            // An instance's gate is a checkpoint: the wipes count from here (sim/checkpoint.ts).
            // (The way voted for stays: the next map is that way's, sim/instanceroom.ts.)
            // (A territory's next map the same: docs/design/territories.md, "Bigger, stitched".)
            if (this.run.job.instance || this.run.job.land) Object.assign(this.run, { downs: 0, wipeAt: undefined, stretch: 0, check: undefined });
            // The goblins ahead are counted for whoever's still with you.
            this.run.party = 1 + [...(this.coop?.friends.values() ?? [])].filter((f) => f.profile && !f.gone).length;
            this.place(runRoom(this.run), undefined, h);
            this.rooms.reset(this.room);
            this.bigPage();
          }
        }
      }
    }
    this.checkNote();
    return ev;
  }

  /** An instance's checkpoint lines over my hero (checknotes.ts). */
  private checkNote(): void {
    const say = this.mode === 'run' ? this.checks.note(this.run, this.room, ME, this.together(this.room.map.exit)) : null;
    if (say) this.hostNote = say;
  }

  /** A house set alight from outside falling in: everyone still in it out in the street (sim/houseburn.ts). */
  private outOfTheFire(): void {
    const out: string[] = [];
    for (const [b, r] of this.rooms.houses) if (r.blaze?.fallen && (b.burning ?? -1) >= 0) out.push(...players(r.heroes).map((h) => h.id));
    for (const id of out) this.comeOut(id);
  }

  /**
   * Leading a job: each friend walks up into a door to go in, and out the bottom of a house to come
   * out, the same as you do, wherever you are.
   */
  private friendDoors(): void {
    const moves: [string, Block | null][] = [];
    for (const r of this.rooms.all()) for (const fh of players(r.heroes)) {
      if (fh.id === ME) continue;
      const i = this.coop?.friends.get(fh.id)?.intent ?? NO_INTENT;
      if (fh.act === 'down' || fh.out || this.coop?.away(fh.id)) continue;
      if (r !== this.rooms.street) {
        if (inArea(r.map.exit, fh.x, fh.y)) moves.push([fh.id, null]);
        continue;
      }
      const b = doorPushed(r.map, fh, i);
      if (b) moves.push([fh.id, b]);
    }
    for (const [id, b] of moves) b ? this.goIn(id, b) : this.comeOut(id);
  }

  /**
   * Leave the job now, for town. Alone, it's lost (driven back: half the gold). Following a friend,
   * they carry on without you. Leading one, your friends take it on from here and carry on.
   */
  leaveJob(): void {
    if (this.mode !== 'run' || !this.run || this.result) return;
    const g = this.remote;
    if (g) {
      g.leave();
      this.remote = null;
      this.run = g.run ?? this.run;
      return this.finish('left', true, true);
    }
    const c = this.coop, party = !!c?.company;
    if (party) (c!.handOver(), (this.coop = null));
    this.finish('left', false, party);
  }

  /**
   * Out of one roaming land into the next (shared/landlinks.ts): leading or alone, the run takes the other land's job
   * and its first map, the party with it (each friend is brought into the new room, as through a territory's gate), the
   * loading page over it. `at`: a named way or shelter to arrive at; none is the way in. A friend's leader chooses.
   */
  crossLand(land: LandId, at?: string): void {
    const run = this.run;
    if (this.mode !== 'run' || !run?.job.roam || this.remote || this.result) return;
    const h = this.hero;
    Object.assign(run, { job: { ...landJob(land, this.world.day), at }, index: 0, rest: undefined, downs: 0, wipeAt: undefined, stretch: 0, check: undefined });
    run.party = 1 + [...(this.coop?.friends.values() ?? [])].filter((f) => f.profile && !f.gone).length;
    this.place(runRoom(run), undefined, h);
    this.rooms.reset(this.room);
    // (The party's save is of the land just left: a new one now, so nobody taking the job on lands back there.)
    this.coop?.saveNow();
    this.bigPage();
  }

  /** Test hook (scripts/deep-online.cjs): this room's way out opens now, as if its goal were done; till the room changes. */
  private openTest = false;
  openForTest(): void {
    this.openTest = true;
  }

  /** Test hook: end the run now (won or lost), as if its last room were done. */
  endForTest(won: boolean): void {
    if (this.run) this.finish(won ? 'won' : 'beaten');
  }

  /** Leading a party: set out, and this browser runs the job for everyone in it. */
  /** Can this job be set out on with this many? (A story mission needs a party, online.) */
  canTake(job: Job, party: number): boolean {
    return job.objective !== 'story' || !this.link?.online || party >= STORY_PARTY;
  }

  setOut(told?: ReturnType<Parties['setOut']>): void {
    // (`told`: the party was already told where to go, at the start of the setting-out beat: setout.ts.)
    const mine = this.parties?.current(), job = this.parties?.myJob;
    if (!told && mine && job && !this.canTake(job, mine.members.length)) return;
    const go = told ?? this.parties?.setOut();
    if (!go) return;
    // (One job's socket at a time: anything still open from before goes.)
    this.coop?.close();
    this.remote?.close();
    this.remote = null;
    // The room runs on whoever has the best link (shared/hostpick.ts): not me, so I follow them, still
    // the party's leader, as any friend would.
    if (go.host && go.host !== this.profile.id) return this.startRemote(new CoopGuest(go.room, this.profile.id, go.host, () => this.profile, go.job));
    this.hostSeen = this.profile.id;
    this.coop = new CoopHost(go.room, this.profile.id, this.profile.name, this, go.members);
    this.startJob(go.job, go.members.length);
    this.jobKey = go.room;
    keepSession({ code: go.room, lead: '', job: go.job, hero: this.profile.id });
    this.stepDown(go.job);
  }

  /**
   * Leading, and the relay says a friend leads now (this page was frozen or away long enough for them
   * to take the job on): follow them, in the job as they have it, rather than run a second one.
   */
  private stepDown(job: Job): void {
    const c = this.coop!;
    c.onRefused = (lead) => {
      if (this.coop !== c) return;
      c.close();
      this.coop = null;
      this.startRemote(new CoopGuest(c.room, this.profile.id, lead, () => this.profile, job));
    };
  }

  /** Back after a reload in a job with friends: lead it again from the job as this page left it, or follow. */
  resume(s: Session): void {
    const kept = s.lead ? null : keptJob();
    if (kept) return this.leadFrom(s.code, JSON.parse(kept), 'host');
    this.startRemote(new CoopGuest(s.code, this.profile.id, s.lead, () => this.profile, s.job));
  }

  /**
   * Hosting with friends and this page out of sight (hidehost.ts): the job to the friend first in line,
   * my hero left in it, and back in sight I follow them. Whether it went.
   */
  handOn(): boolean {
    const c = this.coop;
    if (this.mode !== 'run' || !c?.company || !this.run || this.result || !c.firstInLine()) return false;
    const to = c.handOver(true)!, job = this.run.job;
    this.coop = null;
    this.handed = { code: c.room, lead: to, job };
    // (A reload meanwhile follows them too, rather than leading again from this page's own save.)
    keepSession({ code: c.room, lead: to, job, hero: this.profile.id });
    return true;
  }

  /** Back in sight after handing the job on: a guest of whoever has it now. */
  backAsGuest(): void {
    const h = this.handed;
    if (!h) return;
    this.handed = null;
    this.startRemote(new CoopGuest(h.code, this.profile.id, h.lead, () => this.profile, h.job), true);
  }

  /** The fish kept for this job (shared/fishmeal.ts), sent on the input while it runs. */
  mealOn: HeroMeal | null = null;
  /** The kept meal still owes this trip its share (a trip to the valley, until it counts). */
  private mealDue = false;
  /** Setting out: the kept fish goes with you, a job of it spent; none kept, none. */
  private eatMeal(job?: Job): void {
    // (Already out on a job, as when a dropped guest follows again: the same meal, nothing more spent.)
    if (this.mode === 'run') return;
    const m = this.profile.meal;
    this.mealOn = m && m.left > 0 ? { fish: m.fish, oz: m.oz } : null;
    // (Out of the gate on foot it is spent when the trip comes to count, at its end: a page reloaded on a short one had lost it.)
    this.mealDue = !!m && job?.land === 'valley';
    if (!m || this.mealDue) return;
    m.left -= 1;
    if (m.left <= 0) delete this.profile.meal;
    this.keep();
  }

  /** Follow a friend's job (they lead): their room is drawn here as it comes. `told`: say who hosts once known. */
  startRemote(g: CoopGuest, told = false): void {
    this.eatMeal();
    this.handed = null;
    this.hostSeen = told ? null : g.lead;
    // (One job's socket at a time: a follower before this one, or a job led here, closes.)
    if (this.remote && this.remote !== g) this.remote.close();
    this.coop?.close();
    this.coop = null;
    this.mode = 'run';
    this.outside = null;
    this.rooms.reset(null);
    this.remote = g;
    this.holdUntil = 0;
    this.jobKey = g.code;
    // The end, heard while this page is hidden, is kept at once (a phone may kill the page before it's back).
    g.onEnd = (e) => bankEnd(this.profile.id, g.code, e);
    // Until the leader's room arrives: the job as it was posted.
    this.run = newRun(g.job);
    loading.ask(g.job.title || g.job.place.name, g.job.seed + this.run.index);
    keepSession({ code: g.code, lead: g.lead, job: g.job, hero: this.profile.id });
  }

  /** The leader's gone: take their job on from the last whole job they sent, and lead it. */
  private takeOver(g: CoopGuest): void {
    // Their `me` is them again; mine is me.
    const o = JSON.parse(g.save!.split('"me"').join(`"${g.lead}"`).split(`"${g.myId}"`).join('"me"')) as JobSave;
    g.close();
    this.leadFrom(g.code, { ...o, members: o.members.map(([id, name]) => [id === 'me' ? g.myId : id, name]) }, 'take');
    // They went home (LEAVE): their hero goes with them, not left standing in the way.
    const f = g.left ? this.coop?.friends.get(g.lead) : undefined;
    if (f) (f.gone = true), this.dropFriend(g.lead);
    if (this.coop) (this.hostSeen = this.profile.id), (this.hostNote = PW.youHostNow);
  }

  /**
   * Online play went off (the month's Redis budget is used up): no parties gathering, and whatever job
   * is on goes on in this browser alone, the room running here as in the one-file build. Leading: the
   * friends are let go. Following: this page takes the job on from the leader's last whole job (or,
   * with none heard yet, the job is lost, as when a leader never comes).
   */
  playAlone(): void {
    this.parties?.quit();
    this.parties = null;
    this.holdUntil = 0;
    this.coop?.cutOff();
    if (this.remote) this.remote.cut = true;
  }

  /** Run the party's job here from a whole-job save, and lead it (if the relay agrees: else follow). */
  private leadFrom(code: string, o: JobSave, want: 'host' | 'take'): void {
    this.remote = null;
    this.mode = 'run';
    this.followers.clear();
    this.run = o.run;
    // The street and every house anyone's been in, as they were; you're wherever your hero was.
    const street = loadRoom(unpackRoom(o.room, o.run.job));
    this.rooms.load(street, o.houses);
    if (!this.rooms.roomOf(ME)) Object.assign(street.join(ME), street.map.hero), this.equip(street.heroes.find((x) => x.id === ME)!);
    this.room = this.rooms.roomOf(ME)!;
    // My kit as my save has it (newer than the job's save: a pickup in its last moments stays mine, and isn't on the floor again).
    dressKit(this.hero, this.profile);
    forgetTaken(this.rooms.all(), this.profile);
    this.jobKey = code;
    this.holdUntil = want === 'host' ? performance.now() / 1000 + HOLD : 0;
    const door = this.rooms.doorOf(this.room);
    this.outside = door ? { room: street, door, hero: this.hero } : null;
    this.roomKey = Math.max(this.roomKey, o.key ?? 0) + 2;
    this.synced.clear();
    this.coop = new CoopHost(code, this.profile.id, this.profile.name, this, o.members, want);
    keepSession({ code, lead: '', job: o.run.job, hero: this.profile.id });
    this.stepDown(o.run.job);
    // (Taken on because online play went off: nobody's coming.)
    if (FULL) this.playAlone();
  }

  private stepRemote(): FightEvent[] {
    const g = this.remote!, now = performance.now() / 1000;
    g.awake(now);
    // Their room once it has me in it (until then, the town stands still behind the wait).
    if (g.room?.heroes.some((x) => x.id === ME)) {
      (this.room = g.room), (this.run = g.run ?? this.run);
      if (g.kitSeq !== this.kitSeen) (this.kitSeen = g.kitSeq), this.keepRemoteGear(this.hero);
      // The Deep, following: my own checkpoint as I walk into the way out (the leader takes us down).
      if (this.run && isDeep(this.run.job)) (this.deepJoin(this.run.job), this.deepEdge());
    }
    // (Only the leader's word goes in the tally, when a new one comes: not the job as posted, while I wait to get back in.)
    if (g.run && g.run !== this.bankedRun) this.bankIt((this.bankedRun = g.run));
    const ev = g.take();
    this.growing();
    // Someone else hosts now (a takeover, a hidden host's hand-on): said once over my hero, by name.
    if (g.lead !== this.hostSeen && g.leadName) (this.hostSeen = g.lead), (this.hostNote = PW.hostMoved(g.leadName));
    if (g.shouldTake(now)) return this.takeOver(g), ev;
    if (g.ended) {
      g.close();
      this.remote = null;
      this.run = g.ended.run;
      this.finish(g.ended.won ? 'won' : 'beaten', true, true);
    } else if (g.lost(now)) this.dead();
    return ev;
  }

  /** This player's tally for the job, kept on this device as it changes (jobbank.ts: only used if the server's out of reach). */
  private bankIt(run: Run): void {
    if (this.jobKey && this.profile.id) bankJob(this.profile.id, { job: this.jobKey, run, party: !!(this.remote || (this.coop && this.coop.members.length > 1)) });
  }

  /** Leading again after a reload and the room held: still nobody? Then the party's gone. */
  private waiting(): boolean {
    if (!this.coop || [...this.coop.friends.values()].some((f) => f.profile)) return (this.holdUntil = 0), false;
    if (performance.now() / 1000 > this.holdUntil) this.dead();
    return true;
  }

  /**
   * The job can't be got back into (its leader gone and nobody took it on; back to lead it and nobody
   * answered): home, and what it owes me comes from the leader's record (settle).
   */
  private dead(): void {
    this.coop?.close();
    this.remote?.close();
    this.coop = this.remote = null;
    this.holdUntil = 0;
    forgetSession();
    this.run = null;
    this.enterTown(this.boardFront());
    void this.settle();
  }

  /**
   * Whatever a job still owes this hero (it ended while they were away, or fell apart under them):
   * the leader's record on the server, or (that out of reach, or a job alone) this device's tally.
   * Paid once: the job goes in the hero's save as paid in the same store as the gold.
   */
  async settle(): Promise<void> {
    const p = this.profile, id = p.id;
    if (!id || this.settling) return;
    this.settling = true;
    try {
      const list = ONLINE ? await owedTo(id) : null;
      // (Moved on meanwhile: another hero, or out on a job. It waits for next time.)
      if (this.profile !== p || this.mode !== 'town' || this.run || this.result) return;
      const paid = new Set(p.paid ?? []), bank = banked(id);
      for (const o of list ?? []) if (paid.has(o.job)) dropOwed(id, o.job);
      const due = (list ?? []).find((o) => !paid.has(o.job));
      // This device's own: a job alone (never on the server), or any when the server's out of reach.
      const mine = bank && !paid.has(bank.job) && (!bank.party || list === null) ? bank : null;
      if (bank && (!mine || due?.job === bank.job)) unbank(id);
      const pay: { job: string; run: Run; end?: How; party: boolean } | null = due ? { job: due.job, run: due.run, end: due.run.end, party: true } : mine && { job: mine.job, run: mine.end?.run ?? mine.run, end: mine.end ? (mine.end.won ? 'won' : 'beaten') : undefined, party: mine.party };
      if (!pay) return void (p.deep && (this.dropDeep(), store(this.save)));
      this.jobKey = pay.job;
      // Nothing earned: let it go quietly.
      if (!pay.end && !pay.run.gold && !pay.run.xp) return void ((p.paid = [...paid, pay.job].slice(-12)), this.dropDeep(), store(this.save), unbank(id), ONLINE && dropOwed(id, pay.job));
      this.run = pay.run;
      this.finish(pay.end ?? 'dropped', true, pay.party);
    } finally {
      this.settling = false;
    }
  }

  /** Out of the Deep with no run left to pay (a reload, nothing banked): as at the last checkpoint passed. */
  private dropDeep(): void {
    const p = this.profile;
    if (!p.deep) return;
    p.gold += endDeep(p.deep, p, 'early', 0).gold;
    p.deep = undefined;
  }

  /**
   * Every player in the room (not the squire, not anyone down, not a friend who's gone quiet) stands in
   * `a`, and nobody who could walk is still indoors (they come out to go on with you).
   */
  together(a: Area | null): boolean {
    if (this.mode === 'run' && this.rooms.indoors().some((x) => x.act !== 'down' && !this.coop?.away(x.id))) return false;
    const ps = this.room.heroes.filter((x) => x.id !== 'squire' && x.act !== 'down' && !this.coop?.away(x.id));
    // (Someone in it and everyone near it, not everyone in it: shared/gather.ts.)
    return !!a && gathered(a, ps);
  }

  /** In front of a Wickhold building's door. */
  private doorOf(door: string): { x: number; y: number } | undefined {
    const b = townMap(this.world).blocks.find((x) => x.door === door);
    return b && doorOut(b, 0.5);
  }

  /**
   * The run's over, `how` (see How). `followed`: it was a friend's job (they write it on the board, not
   * you). `withParty`: a job with friends (going early keeps the pot as it was; alone, the job's lost).
   */
  private finish(how: How, followed = false, withParty = false): void {
    this.beatenAt = null;
    this.openTest = false;
    // (LEAVE at a Deep checkpoint in a party goes home through leaveJob: a job done all the same.)
    const run = this.run!, p = this.profile, w = this.world, won = how === 'won' || (isDeep(run.job) && this.deepUp), key = this.jobKey;
    const party = this.coop ? this.coop.members.map(([id, name]) => (id === p.id ? p.name : name)) : [p.name];
    // Leading: everyone's told how it went (each friend's game pays them from the run), each hero named on its board.
    if (!followed) nameBoard(run, ME, p, this.coop?.members);
    this.coop?.end(won, run);
    forgetSession();
    this.coop?.close();
    this.coop = null;
    this.holdUntil = 0;
    // Paid already (a reload in the middle of paying it): never twice.
    if (key && p.paid?.includes(key)) return void ((this.run = null), unbank(p.id), this.enterTown(this.boardFront()));
    // The Deep (shared/deepkit.ts): up at a checkpoint keeps it all; gone early, as at the last checkpoint; dead, as at the way down.
    const deepEnd: 'out' | 'early' | 'dead' | null = isDeep(run.job) && p.deep ? (won || this.deepUp ? 'out' : how === 'beaten' ? 'dead' : 'early') : null;
    // (The deepest floor reached goes on the board whatever the end, with the gold banked: shared/deepboard.ts.)
    const claim = deepEnd && p.deep ? { s: p.deep.seed, f: p.deep.floor, p: !!p.deep.party || withParty } : null;
    const deep = deepEnd && p.deep ? { end: deepEnd, ...endDeep(p.deep, p, deepEnd, run.gold) } : undefined;
    if (isDeep(run.job)) (p.deep = undefined), (this.deepAsk = this.deepThere = this.deepUp = false), (this.deepVote = 0);
    // Driven back (or gone home from a job alone): half the gold. Gone early from a party: what was picked up while with them.
    const half = !deep && !won && !(run.job.roam && (how === 'left' || how === 'beaten')) && !(withParty && (how === 'left' || how === 'dropped'));
    // Driven back in the Ransom Coat: all of it, not half.
    const ransom = half && p.armor?.hungry === 'ransom';
    // A bigger party: more pay and a better treasure; experience shared out so it's a little more, not a multiple (shared/pace.ts).
    const crowd = Math.max(1, run.party ?? 1), bonus = 1 + PARTY.reward * (crowd - 1);
    // Each one lost to a fire takes a share off the job's pay (shared/tuning.ts HOUSEBURN).
    const spared = 1 - Math.min(HOUSEBURN.lostMost, (run.lost ?? 0) * HOUSEBURN.lostCut);
    // The way taken at a fork (layout 4): a share more or less of the pay, more for each one saved down it (shared/waypay.ts).
    const way = wayGot(run.job, run.roads, run.saved), wayPay = won && way ? way.pay : 0;
    const gold = deep ? deep.gold : won ? run.gold + Math.round(run.job.reward * rewardMult(w) * bonus * spared * Math.max(0, 1 + wayPay)) : ransom ? 0 : half ? Math.round(run.gold / 2) : run.gold;
    if (ransom) p.gold = 0;
    // The Want grows with every job finished in hungry gear, and with what it killed.
    const hungry = this.hungryWorn();
    p.want += hungry.reduce((s, it) => s + (HUNGRY[it.hungry as HungryId]?.want ?? FALL.want), 0) + (hungry.length ? run.kills * WANT.perKill : 0);
    // TOUCHED and TURNING gear grows it a little too, for every job it's worn on (shared/costs.ts).
    p.want += [p.arms[p.weapon], p.armor, p.legs, ...wornList(p.worn), ...p.rings].reduce((s, it) => s + (it ? TIER_WANT[it.quality] ?? 0 : 0), 0);
    // Each hungry piece worn gets hungrier by the job's size (shared/hunger.ts, jobunits.ts).
    feedKit(p, jobUnits(run.job, won ? 'won' : how));
    // The first hungry piece home: the church's and the Keeping Room's quests (shared/wanterrands.ts).
    hungryHome(p);
    // A job worn hungry: a share of a deed on the hungry road (shared/titles.ts).
    if (wearsHungry(p) && (won || how === 'beaten')) deed(p, 'under', 1 / DEED.hungryJobs);
    // Each vowed piece worn grows by the same, if the hero ends the job clean (shared/vowgrow.ts).
    growKit(p, jobUnits(run.job, won ? 'won' : how));
    const xp = jobXp(run.xp, won, crowd), rescued = won ? run.rescued : 0;
    p.gold += gold;
    // A few steps out of the gate and back is not a job: the meal, the church's light, the weapons' elements and the town's day are as they were.
    const brief = how === 'left' && run.job.land === 'valley' && this.fightRoom.time < BRIEF;
    if (!brief) p.runs++;
    // (The kept meal's share of a trip to the valley: eatMeal.)
    if (this.mealDue && !brief && p.meal && --p.meal.left <= 0) delete p.meal;
    this.mealDue = false;
    // Each job finished wears an element on the weapons in hand down by one (shared/edges.ts).
    const spent = brief ? [] : tickEdges(Object.values(p.arms));
    // The recap's counts, before the deep relic and the treasure go in the pack (recaptally.ts).
    const recap = recapOf(run, this.mode === 'run' ? this.fightRoom : null, p, this.startKit, won, ME);
    this.startKit = null;
    const levels = gainXp(p, xp);
    if (levels) this.levelPop = p.level;
    // Grown on the way home (the job's pay): lit up back in Wickhold.
    if (levels > this.grown) this.levelSeq += levels - this.grown;
    this.grown = 0;
    // No relic at a job's end (docs/design/relics.md): a great boss's first kill gives its own in the room.
    const relics: RelicItem[] = [], relic: RelicItem | undefined = undefined;
    // The board's Doorkeepers hunt won: kept on the hero, so the thread goes on past it (shared/bossjobs.ts).
    noteHunt(p, run.job, won);
    // The church's light: one job less (any job, won or not).
    const lit = p.lit ?? 0;
    if (lit > 0 && !brief) p.lit = lit - 1;
    // The treasure at the end: yours alone. What won't fit in the pack is sold on the spot.
    const found = won && !deep ? treasure(run.job, p.cls, p.id, p.runs, crowd, (run.sides ?? 0) + (way?.treasure ?? 0), run.level ?? 1) : [], kept = found.slice(0, Math.max(0, bagSize(p) - p.bag.length)), sold = found.slice(kept.length);
    p.bag.push(...kept);
    p.gold += sold.length * TREASURE_SOLD;
    // A full fall on the land: carried to the healer's, a quarter of the purse paid (shared/healfee.ts).
    const carriedHome = run.job.roam && how === 'beaten', fee = carriedHome ? healFee(p.gold) : 0;
    p.gold -= fee;
    this.result = { won, how, half, job: run.job, gold, xp, rescued, levels, relic, relics, treasure: kept, sold, lost: run.lost ?? 0, ledoff: run.ledoff ?? 0, netlost: run.netlost ?? 0, way: way ? wayLine(way) : undefined, lit: lit > 0 ? p.lit : undefined, recap, deep: deep && { end: deep.end, floor: deep.floor, lost: deep.lost } };
    // A trip out of the gate is a plain return: no result screen, no penalty (docs/design/outside-the-gate.md).
    if (run.job.roam && (how === 'left' || how === 'beaten')) this.result = null;
    this.run = null;
    // Paid: marked so in the same store as the pay (the give below), then the tallies let go.
    if (key) p.paid = [...(p.paid ?? []), key].slice(-12);
    this.give({
      stats: { jobs: won ? 1 : 0, saved: rescued, kills: run.kills, dens: run.dens, butchers: run.butchers ?? 0, gold, raised: mine(run.raised, ME), falls: mine(run.falls, ME), carried: mine(run.carried, ME), teamkills: mine(run.teamkills, ME), rescueHits: run.rescueHits?.[ME] ?? 0, rescueKills: run.rescueKills?.[ME] ?? 0 }, rescued, dens: run.dens, days: brief ? 0 : 1,
      story: won && run.job.objective === 'story' ? run.job.id : undefined,
      deed: won && !followed ? { title: run.job.title, place: run.job.place.name, party } : undefined,
      ...(claim && deep ? { deep: { ...claim, g: deep.gold } } : {}),
      // The longest streak this job, for its board (shared/streak.ts).
      ...((run.board?.[ME]?.streak ?? 0) > 0 ? { streak: run.board![ME].streak } : {}),
    });
    for (const s of spent) toast(EDGEW.gone(s.el, s.grade), { kind: 'quest' });
    // The quest in hand counts this job, whoever's it was (a run joined counts: Kyle, 2026-11-13).
    this.questEnd({ job: run.job, won, rescued, dens: run.dens ?? 0 });
    unbank(p.id);
    if (ONLINE && key && !key.startsWith('solo-')) dropOwed(p.id, key);
    this.enterTown(carriedHome ? this.doorOf('infirmary') ?? this.boardFront() : run.job.roam && how === 'left' ? this.gateSpot() : this.boardFront());
    if (carriedHome) healToast(fee);
  }

  /** The nearest thing to use where the hero stands: a person, a door, a spot in the open. */
  near(): Near | null {
    const h = this.hero, map = this.room.map, all: (Near & { x: number; y: number; reach?: number })[] = [];
    for (const n of map.npcs ?? []) {
      if (n.pose || n.mute) continue;
      const at = npcAt(n, this.room.time);
      all.push({ x: at.x, y: at.y, label: n.name, talk: n.talk as SpotId, arg: n.arg, npc: n, reach: n.reach });
    }
    for (const b of map.blocks) {
      if (!b.door || b.ruined || (b.burning ?? -1) >= 0) continue;
      const d = doorAt(b), name = b.label ?? NAMES[b.door.split(':')[0]] ?? 'THE BUILDING';
      all.push(b.locked ? { x: d.x, y: d.y, label: name + ' (BARRED)', talk: 'locked', key: b.door } : { x: d.x, y: d.y, label: 'ENTER ' + name, door: b });
    }
    if (this.mode === 'town' && !this.outside) for (const s of townSpots(this.world)) all.push({ x: s.x, y: s.y, label: s.label, talk: s.id, key: s.key });
    if (this.mode === 'yard') all.push({ x: RACK.post.x, y: RACK.post.y, label: 'THE STRAW MEN', talk: 'practice' });
    // Another player beside you in town: TRADE (tradeui.ts). Their hero's id is 'o:' and their id.
    if (this.mode === 'town') for (const o of this.townmates()) if (o.id.startsWith('o:')) all.push({ x: o.x, y: o.y, label: TRADEW.spot(o.tag ?? ''), trade: { id: o.id.slice(2), name: o.tag ?? '' } });
    // Maeve's hound by the lodge's fire, and a Ranger's own wherever it's at heel and all's quiet (petting.ts, petwhen.ts).
    const pets = petSpots(this.mode === 'town' ? this.outside?.door.door : null, h, ownPetOk(h, this.room, this.mode));
    for (const s of pets) if (!s.last) all.push({ x: s.x, y: s.y, label: s.label, pet: s.pet, reach: s.reach });
    for (const c of this.room.chests) if (c.state === 'shut') all.push({ x: c.x, y: c.y, label: c.chained ? 'A CHAINED CHEST' : 'OPEN THE CHEST', chest: c.id });
    // Another player is offered for a trade only when there's nothing else here to use: someone standing at a stall
    // never takes the vendor's place (Kyle, 2026-11-17: "trading is annoying a bit if another player is in front of a
    // merchant"). So the people, doors and spots first, then the players.
    let best: Near | null = null, bd = SPOT_REACH;
    for (const players of [false, true]) {
      if (best) break;
      for (const n of all) {
        if (!!n.trade !== players) continue;
        const d = Math.hypot(n.x - h.x, n.y - h.y) * (n.door ? 1.4 : 1) - (n.reach ?? 0);
        if (d <= bd) (bd = d), (best = n);
      }
    }
    // Your own hound, at heel: only when there's nothing else here to use.
    for (const s of pets) if (!best && s.last && Math.hypot(s.x - h.x, s.y - h.y) - s.reach <= SPOT_REACH) best = { label: s.label, pet: s.pet };
    return best;
  }

  /**
   * Buy into the pack: a weapon of kind `kit` (your class's), armor of `armor` weight, or a ring.
   * Fine (green) at the smith, Forged (blue) from the trader. Null: too poor, or the pack is full.
   */
  buy(quality: 'fine' | 'forged', kit: WeaponId = this.profile.weapon, slot: 'weapon' | 'armor' | 'ring' = 'weapon', armor?: ArmorKind): Item | null {
    const p = this.profile, cost = SHOP[quality];
    if (p.gold < cost || bagFull(p) || (slot === 'weapon' && !CLASS_KITS[p.cls].includes(kit))) return null;
    p.gold -= cost;
    // At your level, as the stalls' stock is (shared/itemlevel.ts; Kyle, 2026-11-15).
    const item = raise(rollGear(new Rng(p.runs * 131 + p.gold * 7 + 5), p.cls, quality, slot, kit, armor), dropLevel(p.level));
    p.bag.push(item);
    this.hero.bag = [...p.bag];
    store(this.save);
    return item;
  }

  /** Buy a potion for the belt (Agne, Gannet, Moll, Ivo). False: too poor, or the belt is full. */
  buyPotion(id: PotionId): boolean {
    const p = this.profile, cost = POTIONS[id].price;
    if (p.gold < cost || p.belt.length >= POTION.belt) return false;
    p.gold -= cost;
    p.belt.push(id);
    this.hero.belt = [...p.belt];
    store(this.save);
    return true;
  }

  /** Hungry gear spends gold in a fight: the job's first, then the purse at home. */
  /** A purchase the room made for me: the coin gone, and a sack of charcoal into the satchel (sim/pack.ts GEAR.coal). */
  private spent(e: { n: number; what?: string }): void {
    if (e.what === 'charcoal') addMat((this.profile.mats ??= {}), 'charcoal');
    this.spend(e.n);
  }

  private spend(n: number): void {
    const run = this.run, p = this.profile, fromRun = Math.min(n, run?.gold ?? 0);
    if (run) run.gold -= fromRun;
    p.gold = Math.max(0, p.gold - (n - fromRun));
    store(this.save);
  }

  /** The hungry pieces this hero wears. */
  hungryWorn(): Item[] {
    const p = this.profile, held = p.arms[p.weapon];
    return [held, p.armor, ...p.rings].filter((x): x is Item => !!x && x.quality === 'hungry');
  }

  /** The crossroads (shared/crossroads.ts): a ripe vowed piece given up, or kept and fallen. Returns the piece that
   *  takes its place (a fresh vowed one, or the fallen one), and the amends step crossed (-1 for none). */
  crossroads(it: Item, give: boolean): { next: Item | null; step: number } {
    const p = this.profile, was = p.penance ?? 0;
    const next = give ? giveRipe(p, it, new Rng(p.runs * 173 + Math.round(was * 11) + p.level)) : fallWith(p, it);
    // A deed on that road, for its titles (shared/titles.ts).
    if (next) deed(p, give ? 'church' : 'under');
    this.equip(this.hero, this.hero);
    store(this.save);
    return { next, step: stepCrossed(was, p.penance ?? 0) };
  }

  /** At the church: give a hungry piece up, wherever it is. The Want falls hard, amends grow, and a clean hero
   *  is handed a vowed piece for that slot, where the given one was (docs/design/holy-gear.md). */
  giveUp(it: Item): { vowed: Item | null; step: number } | undefined {
    const p = this.profile;
    if (it.quality !== 'hungry') return;
    const worn = p.arms[p.weapon] === it ? 'hand' : p.armor === it ? 'armor' : p.rings.includes(it) ? 'ring' : 'bag';
    for (const k of Object.keys(p.arms) as WeaponId[]) if (p.arms[k] === it) (delete p.arms[k]), (p.weapon = CLASS_KITS[p.cls][0]);
    if (p.armor === it) p.armor = null;
    p.rings = p.rings.filter((r) => r !== it);
    p.bag = p.bag.filter((r) => r !== it);
    p.want = Math.max(0, p.want - WANT.giveUp);
    // Amends, kept for good (shared/amends.ts); Odric says a word at a step.
    const was = p.penance ?? 0;
    p.penance = was + amendsOf(it);
    deed(p, 'church');
    // Clean after the give: a vowed piece for that slot, worn where the hungry one was (shared/vowed.ts).
    const rolled = isCorrupt(p) ? null : rollVowed(new Rng(p.runs * 131 + Math.round(p.penance * 7) + p.want), p.cls, slotOf(it), it.armor);
    const vowed = rolled && raise(rolled, dropLevel(p.level));
    if (vowed) {
      if (worn === 'hand') (p.arms = { [vowed.kit!]: vowed }), (p.weapon = vowed.kit!);
      else if (worn === 'armor') p.armor = vowed;
      else if (worn === 'ring') p.rings.push(vowed);
      else p.bag.push(vowed);
    }
    this.equip(this.hero, this.hero);
    store(this.save);
    return { vowed, step: stepCrossed(was, p.penance) };
  }

  /** While the wood holds: true to stay held. A card waits for a tap or a key (its press goes nowhere);
   *  a freeze-frame waits for the very move it asks for, which then goes through as the world restarts. */
  private holding(intent: Intent, dt: number): boolean {
    const w = this.wood!, hold = w.hold!, h = this.hero;
    hold.t += dt;
    const pressed = intent.attackSeq !== h.seen.attack || intent.rollSeq !== h.seen.roll || intent.blockSeq !== h.seen.block || intent.relicSeq !== h.seen.relic || (hold.need === 'element' && (intent.elementSeq ?? 0) !== (h.seen.element ?? 0)) || (hold.need === 'sign' && (intent.signSeq ?? 0) !== (h.seen.sign ?? 0));
    // Still talking: a tap or a key finishes the line first.
    if ((hold.need === 'continue' || hold.need === 'move' || hold.need === 'element' || hold.need === 'sign') && (this.continued || pressed) && this.typing()) {
      this.finishTyping();
      this.continued = false;
      Object.assign(h.seen, { attack: intent.attackSeq, roll: intent.rollSeq, block: intent.blockSeq, relic: intent.relicSeq, element: intent.elementSeq ?? h.seen.element, sign: intent.signSeq ?? h.seen.sign });
      return true;
    }
    let done = false;
    if (hold.need === 'time') done = hold.t >= hold.until;
    else if (hold.need === 'continue') done = this.continued || (hold.t > 0.6 && pressed);
    else if (hold.need === 'move') done = hold.t > (hold.kind === 'act' ? 0.1 : 0.6) && (Math.hypot(intent.mx, intent.my) > 0.3 || this.continued);
    else if (hold.need === 'roll') done = intent.rollSeq !== h.seen.roll;
    else if (hold.need === 'block') done = intent.blockSeq !== h.seen.block || intent.block;
    else if (hold.need === 'attack') done = intent.attackSeq !== h.seen.attack;
    // The Bitter's card: the press that drinks it (the frame goes on with it, so it's drunk).
    else if (hold.need === 'potion') done = intent.potionSeq !== h.seen.potion || this.continued;
    // The element card: a press of ELEMENT goes on and switches as the world restarts (or a tap on the card).
    else if (hold.need === 'element') done = (intent.elementSeq ?? 0) !== (h.seen.element ?? 0) || this.continued;
    // A MARK or MEND card: the press goes on and goes off as the world restarts.
    else if (hold.need === 'sign') done = (intent.signSeq ?? 0) !== (h.seen.sign ?? 0) || this.continued;
    this.continued = false;
    if (!done) return true;
    release(w);
    // A card's key press only dismissed it.
    if (hold.need === 'continue') Object.assign(h.seen, { attack: intent.attackSeq, roll: intent.rollSeq, block: intent.blockSeq, relic: intent.relicSeq });
    return hold.need === 'continue';
  }

  /** The card's own button (or Enter): go on. */
  /** A tap on the wood's strip of words: that line's done, on to the next. */
  skipCaption(): void {
    const c = this.wood?.caption;
    if (c && this.mode === 'wood') c.until = Math.min(c.until, this.room.time);
  }

  continueHold(): void {
    this.continued = true;
  }
  private continued = false;
  /** Set by the lesson view: is a line still typing, and finish it. */
  typing: () => boolean = () => false;
  finishTyping: () => void = () => {};

  /** The wood's own rules after the room's: the lessons, the cutscene, the relic, the road. */
  private stepWoodFrame(h: Hero, ev: FightEvent[], dt: number): FightEvent[] {
    const w = this.wood!, cut = w.cut;
    stepWood(w, this.room, ev, dt);
    if (cut >= 0 && w.cut < 0 && !this.woodReplay) (this.profile.cutSeen = true), store(this.save);
    // Out of the Stoker: the javelin, on the RELIC button at once.
    if (w.relic && !h.found.some((r) => r.kind === 'javelin')) {
      const jav = makeRelic(new Rng(7), 'javelin');
      h.found = [jav];
      h.relicItem = jav.id;
      h.relics = abilitiesOf(this.profile.cls, 'javelin', this.profile.skill);
      if (!knows(h, 'skill')) h.relic = 'javelin';
    }
    // Practice throws in the wood are free: the javelin is topped up after every step, so it never fades
    // here and every hero reaches Wickhold with it full (the lore keeper, 2026-11-05).
    for (const r of h.found) r.charge = relicMax(r);
    if (w.done) this.finishWood();
    return ev;
  }

  /** Every piece this hero owns, worn or packed, for the forge. */
  gearList(): Item[] {
    const p = this.profile, held = p.arms[p.weapon];
    return [...(held ? [held] : []), ...(p.armor ? [p.armor] : []), ...(p.legs ? [p.legs] : []), ...wornList(p.worn), ...p.rings, ...p.bag];
  }

  /** Swap one piece for its changed copy, wherever it is (profile and hero alike). */
  private replace(old: Item, next: Item): void {
    const p = this.profile, h = this.hero, swap = (xs: Item[]) => xs.map((x) => (x === old ? next : x));
    for (const o of [p, h] as { arms: Partial<Record<WeaponId, Item>>; armor: Item | null; legs?: Item | null; worn?: Worn; rings: Item[]; bag: Item[] }[]) {
      for (const k of Object.keys(o.arms) as WeaponId[]) if (o.arms[k] === old) o.arms[k] = next;
      if (o.armor === old) o.armor = next;
      if (o.legs === old) o.legs = next;
      swapWorn(o.worn, old, next);
      o.rings = swap(o.rings);
      o.bag = swap(o.bag);
    }
    refreshHealth(h);
    store(this.save);
  }

  /**
   * Halvard's forge: the next plus, paid in gold and steel and saved before the hammer comes down, so a
   * quit or a refresh at the anvil keeps the plain plus. There's no other way to it: every plus is
   * struck by the hero (anvilmode.ts adds the temper after). Returns the piece as it is now.
   */
  levelUp(it: Item): Item | null {
    const p = this.profile, cost = nextLevel(it);
    if (!cost || p.gold < cost.gold || p.steel < cost.steel || !hasMats(p.mats, cost.mats)) return null;
    p.gold -= cost.gold;
    p.steel -= cost.steel;
    spendMats((p.mats ??= {}), cost.mats);
    const next = { ...it, level: (it.level ?? 0) + 1 };
    this.replace(it, next);
    return next;
  }
  /** Struck well at the anvil (shared/forgestrike.ts): a little more on top of the upgrade just paid for. */
  temper(it: Item, add: number): Item {
    if (add <= 0 || !this.gearList().includes(it)) return it;
    const next = { ...it, temper: Math.round(((it.temper ?? 0) + add) * 1000) / 1000 };
    this.replace(it, next);
    return next;
  }

  /** Halvard: melt a packed piece down for steel (never a hungry one). */
  melt(it: Item): boolean {
    const p = this.profile, i = p.bag.indexOf(it);
    if (i < 0 || it.quality === 'hungry' || isVowed(it)) return false;
    p.bag.splice(i, 1);
    this.hero.bag = [...p.bag];
    p.steel += STEEL[it.quality];
    store(this.save);
    return true;
  }

  /** Halvard: sell a packed piece for gold (never a hungry one). */
  sell(it: Item): boolean {
    const p = this.profile, i = p.bag.indexOf(it), n = sellValue(it);
    if (i < 0 || n <= 0) return false;
    p.bag.splice(i, 1);
    this.hero.bag = [...p.bag];
    p.gold += n;
    store(this.save);
    return true;
  }

  /** Give a packed piece to a town work: it counts for more than it would sell for. */
  giveGear(it: Item, id: WorkId): boolean {
    const p = this.profile, i = p.bag.indexOf(it), n = giveValue(it);
    if (i < 0 || n <= 0 || !workOpen(this.world, id)) return false;
    p.bag.splice(i, 1);
    this.hero.bag = [...p.bag];
    this.give({ works: { [id]: n }, stats: { given: n } });
    return true;
  }

  /** Ivo: reroll modifier `k` on a green, blue or purple piece. */
  rerollMod(it: Item, k: number): boolean {
    const p = this.profile;
    if (p.gold < REROLL || it.quality === 'plain' || it.quality === 'hungry' || isVowed(it) || !it.mods?.[k]) return false;
    p.gold -= REROLL;
    this.replace(it, reroll(new Rng(p.runs * 97 + p.gold * 13 + k), it, k, p.cls));
    return true;
  }

  /** The room changed what's in hand, in the pack, or carried: the hero's save follows. */
  /** Following a friend's job: what my hero picks up, drinks or puts on there is mine to keep. */
  /** (Kit as keepkit.ts keeps it: a weapon swapped from the pack, a relic carried, the Mage's element too.) */
  private keepRemoteGear(h: Hero): void {
    this.keepNoting(h, true);
  }

  private keepGear(h: Hero): void {
    this.keepNoting(h, false);
  }

  /** The room's word on my kit into my save; a relic it brought (a pickup, mine or in the leader's room) gets its moment. */
  /** Relic moments not yet told this session: one relic is never announced twice (Kyle, 2026-11-12: "a
   *  million relic notifications"), whatever keeps finding it new. */
  private announced = new Set<string>();
  private unannounced(news: RelicMoment[]): RelicMoment[] {
    const out = news.filter((n) => !this.announced.has(n.item.id));
    for (const n of out) this.announced.add(n.item.id);
    return out;
  }

  private keepNoting(h: Hero, copy: boolean): void {
    const k = keepKitNoting(this.profile, h, copy);
    if (!k.changed) return;
    const news = this.unannounced(k.news);
    // A relic won (a great boss's first kill: docs/design/relics.md): the Roll names the first in the world to win it.
    const won = news.filter((n) => n.item.from);
    for (const n of won) {
      const was = this.world.firstRelics?.[n.item.kind];
      Object.assign(n, { first: was ?? this.profile.name, mine: !was });
    }
    if (won.length) this.give({ relics: won.map((n) => n.item.kind) });
    // Mother Isolde's quest for it, if that's the one she sent you for, ends (shared/relicquests.ts).
    if (won.length) endQuest(this.profile, this.world.day);
    this.relicNews.push(...news);
    store(this.save);
  }

  /** A relic looked at in the pack: no longer NEW. */
  seeRelic(id: string): void {
    if (seeRelic(this.profile, id)) store(this.save);
  }

  /** Carry a relic you own into your next job (by its id; '' none). */
  carry(id: string): void {
    const p = this.profile;
    if (id && !p.relics.some((r) => r.id === id)) return;
    p.relic = id;
    this.relicsChanged();
  }

  /** The save's kit changed under the hero (a trade, a piece GONE: client/ledger.ts): dress it again and keep it. */
  refit(): void {
    this.equip(this.hero, this.hero);
    store(this.save);
  }

  /** The church changed this hero's relics or light (relicchurch.ts): dress the hero again and keep it. */
  relicsChanged(): void {
    this.equip(this.hero, this.hero);
    store(this.save);
  }

  /** The relic-wright fits an element to a relic (or takes it off, free). */
  fitAugment(r: RelicId, el: Augment): boolean {
    const p = this.profile, cost = el ? SHOP.augment : 0;
    // Found relics come with their element or none (shared/relicitems.ts): only the class skills take one.
    if (p.gold < cost || !SKILL_CHOICES[p.cls].includes(r)) return false;
    p.gold -= cost;
    p.augments[r] = el;
    this.hero.augments[r] = el;
    store(this.save);
    return true;
  }

  /**
   * What this hero does to the shared world: applied here at once, sent to the world server, and on
   * the hero's own line. (The council's week closes the same way online or off: story.ts settle.)
   */
  give(c: Omit<Contribution, 'hero'>): void {
    const p = this.profile, before = this.townKey();
    const full: Contribution = { ...c, hero: { id: p.id, name: p.name, cls: p.cls } };
    // Online the world server rolls the nights for raids (everyone sees the same one); off it, this browser does.
    contribute(this.world, full, Date.now(), !this.link?.online);
    for (const [k, n] of Object.entries(c.stats ?? {})) p.stats[k as keyof typeof p.stats] += n ?? 0;
    store(this.save);
    void this.link?.send(full);
    if (this.townKey() !== before) this.rebuildTown();
  }

  /** A change to the world made here (a statue bid: statuebuy.ts), kept, and the town rebuilt if it shows. */
  changeWorld(change: () => void): void {
    const before = this.townKey();
    change();
    store(this.save);
    if (this.townKey() !== before) this.rebuildTown();
  }

  /** The council's week, looked at now (each frame): past its close, it's decided here too, online or off. */
  settleCouncil(): void {
    const before = this.townKey();
    if (!settle(this.world, Date.now())) return;
    store(this.save);
    if (this.townKey() !== before) this.rebuildTown();
  }

  /** The world as the server has it now (another player's gift, a vote, the next day). */
  syncWorld(w: WorldState): void {
    const before = this.townKey();
    // (The statue as the world has it, or none: never a bid this screen put up and the world turned away.)
    this.save.world = { ...this.world, ...w, statue: w.statue };
    // A statue bid out with the world: won, or paid back (statuebuy.ts).
    settleBids(this, w);
    store(this.save);
    if (this.townKey() !== before) this.rebuildTown();
  }

  /** What shapes the town: houses lit, the council's choices, the works finished. */
  private townKey(): string {
    const w = this.world;
    return JSON.stringify([housesFor(w.rescued), w.flags, WORK_ORDER.map((k) => workDone(w, k)), w.statue?.n ?? 0]);
  }

  /** The town rebuilt around you (outside, or the street you'll step back out into). */
  private rebuildTown(): void {
    if (this.mode !== 'town') return;
    if (!this.outside) return this.place(this.townRoom(), { x: this.hero.x, y: this.hero.y });
    const town = this.townRoom(), h = town.join(ME), door = this.outside.door.door;
    this.equip(h);
    town.heroes.splice(town.heroes.indexOf(h), 1);
    this.outside = { room: town, door: town.map.blocks.find((b) => b.door === door) ?? this.outside.door, hero: h };
  }

  /** Gold to the Last Lantern. */
  donate(n: number): boolean {
    // The Ransom Coat won't let you give.
    if (this.profile.gold < n || this.profile.armor?.hungry === 'ransom') return false;
    this.profile.gold -= n;
    this.profile.want = Math.max(0, this.profile.want - n * WANT.perGold);
    // A gift at the Lantern counts toward the church's titles (shared/titles.ts).
    deed(this.profile, 'church', n / DEED.goldPerDeed);
    this.give({ lantern: n, stats: { given: n } });
    return true;
  }

  /** Gold to a town work. */
  fund(id: WorkId, n: number): boolean {
    // Never more than it still needs; never to a stage whose turn hasn't come.
    n = Math.min(n, WORKS[id].need - workProgress(this.world, id));
    if (n <= 0 || this.profile.gold < n || !workOpen(this.world, id)) return false;
    this.profile.gold -= n;
    this.give({ works: { [id]: n }, stats: { given: n } });
    return true;
  }

  /** A coin in the well: the next job starts blessed. */
  wish(): boolean {
    const p = this.profile;
    if (p.gold < SHOP.wish || p.wish) return false;
    p.gold -= SHOP.wish;
    p.wish = true;
    store(this.save);
    return true;
  }

  /**
   * Knucklebones with Dicer Moll: two dice each, high roll takes the pot. Ties go to Moll, unless
   * you're a Rogue (it takes one to know one). Returns the dice and whether you won.
   */
  dice(bet: number): { you: number[]; moll: number[]; won: boolean } | null {
    const p = this.profile;
    if (p.gold < bet || bet <= 0 || wearsVowed(p, 'swornoff')) return null;
    const r = new Rng(p.id.length * 7919 + p.dice * 104729 + p.gold * 31 + p.runs);
    p.dice++;
    const roll = () => [1 + r.int(6), 1 + r.int(6)], you = roll(), moll = roll(), a = you[0] + you[1], b = moll[0] + moll[1];
    const won = a > b || (a === b && p.cls === 'ROGUE');
    p.gold += won ? bet : -bet;
    store(this.save);
    return { you, moll, won };
  }

  /** Knacks are taken and given back anywhere out of a fight: in town (the job's end is shown there too). */
  get knacksOpen(): boolean {
    return this.mode === 'town';
  }

  /** Take one of the two knacks on offer (shared/chains.ts). */
  pickPerk(id: PerkId): void {
    if (!this.knacksOpen || !takePerk(this.profile, id)) return;
    this.equip(this.hero, this.hero);
    store(this.save);
  }

  /** Give every knack back, free: each comes back as a pick. */
  resetPerks(): void {
    if (!this.knacksOpen || !this.profile.perks.length) return;
    resetPerks(this.profile);
    this.equip(this.hero, this.hero);
    store(this.save);
  }

  /** Your vote at the council (it decides once enough heroes have voted). */
  /** Pay your trainer to teach you your class skill, or your dodge's leave-behind (once your level allows). */
  learn(what: Learned): void {
    const p = this.profile;
    if (!learnLesson(p, what)) return;
    const h = this.hero;
    h.learned = p.learned;
    if (what === 'skill') h.relic = h.relics[0];
    store(this.save);
  }

  /** Pay your trainer to teach you your class's Deep skill (shared/deepskill.ts); it's on its button at once. */
  learnDeep(): void {
    const p = this.profile;
    if (!learnDeepSkill(p)) return;
    this.hero.deepSkill = deepSkillFor(p);
    store(this.save);
  }

  /** Pay your trainer to teach you another of your class's skills (shared/skillteach.ts); you carry it at once. */
  learnSkill(r: RelicId): void {
    const p = this.profile;
    if (!learnSkill(p, r)) return;
    const h = this.hero;
    h.learned = p.learned;
    this.chooseSkill(r);
    store(this.save);
  }

  /** Carry another of your class's skills (once taught; free, at the trainer). */
  chooseSkill(r: RelicId): void {
    const p = this.profile, h = this.hero;
    if (!SKILL_CHOICES[p.cls].includes(r) || !knowsSkill(p, r)) return;
    const was = h.relics[0];
    p.skill = r;
    h.relics = abilitiesOf(p.cls, h.relics[1], r);
    if (h.relic === was) h.relic = r;
    h.augments[r] = p.augments[r] ?? '';
    store(this.save);
  }

  /** Pay the trainer for the next rank of a drill (if you can afford it and your level allows). */
  buyDrill(id: DrillId): void {
    const p = this.profile;
    if (!buyDrill(p, id)) return;
    const h = this.hero;
    h.drills = p.drills;
    refreshHealth(h);
    store(this.save);
  }

  /** My input as it goes to the room: with the levels I've grown counted in. */
  own(i: Intent): Intent {
    return { ...i, levelSeq: this.levelSeq, ...(this.deepVote ? { deep: this.deepVote } : {}), ...(this.profile.deep?.marks ? { marks: this.profile.deep.marks } : {}), ...(this.mode === 'run' && this.mealOn ? { meal: packMeal(this.mealOn) } : {}), ...(Object.keys(this.lootPicks).length ? { loot: this.lootPicks } : {}) };
  }

  /** On a job: a level surely earned (kills and rescues so far) is lit now, in the room, for everyone to see. */
  private growing(): void {
    if (!this.run || this.mode !== 'run') return;
    const due = dueLevels(this.profile, this.run.xp, Math.max(1, this.run.party ?? 1));
    if (due > this.grown) (this.levelSeq += due - this.grown), (this.grown = due);
  }

  vote(choice: string): void {
    this.give({ vote: choice, voter: device() });
  }
}

/** A friend's hero takes their press counters as already seen (so nothing pressed in town fires). */
function syncSeen(h: Hero, i: Intent): void {
  Object.assign(h.seen, { attack: i.attackSeq, block: i.blockSeq, roll: i.rollSeq, weapon: i.weaponSeq, relic: i.relicSeq, relicSwap: i.relicSwapSeq, relicPick: i.relicPickSeq, augment: i.augmentSeq, cls: i.classSeq, take: i.takeSeq, grab: i.grabSeq, gear: i.gearSeq, potion: i.potionSeq, belt: i.beltSeq ?? 0, open: i.openSeq, level: i.levelSeq ?? 0, reload: i.reloadSeq ?? 0, element: i.elementSeq ?? 0, sign: i.signSeq ?? 0, deep: i.deepSeq ?? 0 });
}

/** This browser, as one voter (all its heroes share it): made once, kept. */
export function device(): string {
  try {
    let d = localStorage.getItem('relic-device');
    if (!d) localStorage.setItem('relic-device', (d = 'd' + Math.random().toString(36).slice(2, 14)));
    return d;
  } catch {
    return 'dnostorage';
  }
}
