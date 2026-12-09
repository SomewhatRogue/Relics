/**
 * Every errand that sends a hero to their own trainer (shared/errands.ts), walked for all five classes with the real
 * Game and the town's own talk (client/townui.ts openSpot): the trainer SAYS something about it in the panel first
 * (the training screen follows from a button), and the errand then moves on. Kyle, 2026-12-08: "you get a quest to
 * talk to a trainer and the trainer doesn't actually say something".
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CLASS_ORDER, type HeroClass } from '../src/shared/weapons';
import { openErrands, openSkillLevel, told, type ErrandId } from '../src/shared/errands';
import { doneQuests, questHeld } from '../src/shared/heroquests';
import { SKILL_STEPS } from '../src/shared/drills';
import { DEEP_SKILL } from '../src/shared/deepskill';
import type { Profile } from '../src/shared/progress';
import { Game } from '../src/client/game';
import { openSpot } from '../src/client/townui';
import { ERRANDW } from '../src/client/errandwords';
import { QUESTW } from '../src/client/questwords';

vi.mock('../src/client/partytoast', () => ({ toast: () => {}, postedToast: () => {} }));
vi.mock('../src/client/errandpaid', () => ({ paidToast: () => {}, giftToast: () => {} }));

const store = vi.hoisted(() => {
  const m = new Map<string, string>();
  const any: unknown = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'length' ? 0 : any), apply: () => any, construct: () => any as object, set: () => true });
  Object.assign(globalThis, {
    localStorage: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) },
    // (Drawing modules ask for a canvas as they load: a stand-in that answers everything and does nothing.)
    document: any,
    window: globalThis,
    matchMedia: () => ({ matches: false, addEventListener: () => {}, addListener: () => {} }),
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
    addEventListener: () => {},
    Image: function () {},
    ImageData: function () {},
  });
  return m;
});
beforeEach(() => store.clear());

const CLASSES: HeroClass[] = ['WARRIOR', 'RANGER', 'ROGUE', 'MAGE', 'HEALER'];
/** Words as spoken: a spoken line is kept in its span's data-say (speech.ts `line`); the typing markup's tags and marks stripped, spaces squeezed. */
const plain = (s: string) => s.replace(/<span data-say="([^"]*)"[^>]*><\/span>/g, (_m, t: string) => t.replace(/&quot;/g, '"')).replace(/<[^>]*>/g, '').replace(/[*~^_]/g, '').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ');

/** A hero in town with the first chain done (told, church, trainer met, yard back) and nothing else open; `set` opens the errand. */
function hero(cls: HeroClass, level: number, set: (p: Profile) => void = () => {}) {
  const g = new Game();
  g.create(cls, 'T');
  g.skipWood();
  const p = g.profile;
  told(p);
  Object.assign(p, { level, gold: 5000 });
  Object.assign(p.errands!, { relic: true, trainer: true, yard: 3, fields: 3, seen: level });
  p.quests = doneQuests(level);
  p.deepBest = 0;
  // (A Cleric's censer is lit at her first meeting; the cold one is its own case below.)
  p.cold = false;
  set(p);
  return { g, p };
}

/** Talk to the hero's trainer once; the first panel shown, and every panel shown. */
function talk(g: Game) {
  const shown: { title: string; text: string; labels: string[] }[] = [];
  const panel = { open: false, show: (title: string, html: string, buttons: { label: string }[] = []) => void shown.push({ title, text: plain(html), labels: buttons.map((b) => b.label) }), hide: () => {} };
  openSpot('trainer', g, panel as never, CLASS_ORDER.indexOf(g.profile.cls));
  return { first: shown[0], shown };
}
const says = (text: string, line: string) => expect(text).toContain(plain(line));
const open = (p: Profile, id: ErrandId) => openErrands(p).includes(id);
const earlier = (id: string) => ['q1', 'q3', 'q4', 'q5', 'q7', 'q9'].filter((x) => x < id) as never[];

describe('every errand that names the trainer is spoken to', () => {
  for (const cls of CLASSES) {
    describe(cls, () => {
      it('trainer: the first meeting is a talk, and the errand clears', () => {
        const { g, p } = hero(cls, 1, (p) => Object.assign(p.errands!, { trainer: false, yard: undefined, fields: undefined }));
        p.quests = { at: null, n: 0, done: [] };
        expect(open(p, 'trainer')).toBe(true);
        const { first } = talk(g);
        says(first.text, ERRANDW.firstVisit[cls]);
        expect(open(p, 'trainer')).toBe(false);
      });

      it('yard (back): the board word after the yard, once', () => {
        const { g, p } = hero(cls, 1, (p) => Object.assign(p.errands!, { yard: 2, fields: undefined }));
        p.quests = { at: null, n: 0, done: [] };
        const { first } = talk(g);
        says(first.text, ERRANDW.firstWork[cls]);
        expect(p.errands!.yard).toBe(3);
      });

      it('back: the first job done, told to the trainer, at level 1, 2 and (levelled on the job) 4', () => {
        for (const level of [1, 2, 4]) {
          const { g, p } = hero(cls, level, (p) => (p.quests = { at: null, n: 0, done: ['q1'], back: 'q1' }));
          expect(open(p, 'back')).toBe(true);
          const { first } = talk(g);
          if (level < 3) says(first.text, ERRANDW.back[cls]);
          else says(first.text, ERRANDW.backLate[cls]);
          expect(open(p, 'back'), `back at ${level}`).toBe(false);
        }
      });

      for (const [qlevel, id] of [[3, 'q3'], [4, 'q4'], [5, 'q5'], [7, 'q7'], [9, 'q9']] as const) {
        it(`quest: ${id} is handed over in words at level ${qlevel}`, () => {
          const { g, p } = hero(cls, qlevel, (p) => (p.quests = { at: null, n: 0, done: earlier(id) }));
          expect(open(p, 'quest')).toBe(true);
          const { first } = talk(g);
          says(first.text, QUESTW.hand[cls]);
          expect(questHeld(p)?.q.id).toBe(id);
          expect(open(p, 'quest')).toBe(false);
        });
      }

      it('quest + the North Gate word at level 3: both said, the errand moves on', () => {
        const { g, p } = hero(cls, 3, (p) => (Object.assign(p.errands!, { fields: undefined }), (p.quests = { at: null, n: 0, done: ['q1'] })));
        expect(open(p, 'quest')).toBe(true);
        const { first } = talk(g);
        says(first.text, ERRANDW.fieldsGive[cls]);
        expect(p.errands!.fields).toBe(1);
        expect(open(p, 'quest')).toBe(false);
      });

      it('fieldsback: the trainer hears of the Field Barn, and a quest handed in the same visit is named', () => {
        const { g, p } = hero(cls, 4, (p) => (Object.assign(p.errands!, { fields: 2 }), (p.quests = { at: null, n: 0, done: ['q1', 'q3'] })));
        expect(open(p, 'fieldsback')).toBe(true);
        const { first } = talk(g);
        says(first.text, ERRANDW.fieldsHeard[cls]);
        expect(questHeld(p)?.q.id).toBe('q4');
        says(first.text, QUESTW.goal(questHeld(p)!.q, 0));
        expect(open(p, 'fieldsback')).toBe(false);
      });

      for (const step of SKILL_STEPS) {
        it(`skill: a new skill open at level ${step.level} is spoken of, with the training a button away`, () => {
          const { g, p } = hero(cls, step.level, (p) => Object.assign(p.errands!, { seen: step.level - 1 }));
          expect(openSkillLevel(p)).toBeGreaterThan(p.errands!.seen);
          expect(open(p, 'skill')).toBe(true);
          const { first } = talk(g);
          says(first.text, ERRANDW.skillNews[cls]);
          expect(first.labels).toContain('TRAINING');
          expect(open(p, 'skill')).toBe(false);
        });
      }

      it('skill with a quest in the same visit (level 5): the skill is named too, not cleared silently', () => {
        const { g, p } = hero(cls, 5, (p) => (Object.assign(p.errands!, { seen: 3 }), (p.quests = { at: null, n: 0, done: ['q1', 'q3', 'q4'] })));
        expect(open(p, 'skill') && open(p, 'quest')).toBe(true);
        const { first } = talk(g);
        says(first.text, QUESTW.hand[cls]);
        says(first.text, ERRANDW.skillNews[cls]);
        expect(open(p, 'skill')).toBe(false);
      });
    });
  }

  it('a Cleric with a cold censer: her coals do not swallow the quest she hands over', () => {
    const { g, p } = hero('HEALER', 4, (p) => ((p.cold = true), (p.quests = { at: null, n: 0, done: ['q1', 'q3'] })));
    const { first } = talk(g);
    says(first.text, QUESTW.hand.HEALER);
    expect(questHeld(p)?.q.id).toBe('q4');
  });

  it('the Deep skill (a Rogue, floor 20): the trainer says so, once', () => {
    const { g, p } = hero('ROGUE', 8, (p) => (p.deepBest = DEEP_SKILL.floor));
    expect(open(p, 'skill')).toBe(true);
    const { first } = talk(g);
    says(first.text, ERRANDW.deepNews.ROGUE!);
    expect(first.labels).toContain('TRAINING');
    expect(open(p, 'skill')).toBe(false);
  });
});
