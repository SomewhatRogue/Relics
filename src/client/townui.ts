/** What each person in Wickhold says and offers, the spots in the open, and the end-of-run results. */
import { setOutNow } from './setout';
import { openTailor } from './clothui';
import { FAMILIES, PATIENTS } from '../shared/interiors';
import { openTrainer } from './trainerui';
import { CHAPTER_1, chapterGoals, councilOpen } from '../shared/story';
import { COUNCILW } from './councilwords';
import { closeNight } from './voteboards';
import { TRAINERS, type SpotId } from '../shared/town';
import { ballot } from '../shared/worldsync';
import { openSquare } from './squareui';
import { CLASS_ORDER, RELICS, TRAITS, itemName, type Item } from '../shared/tuning';
import { device, type Game } from './game';
import { line } from './speech';
import { openStore } from './stores';
import { openShop } from './shops';
import { openShelter } from './shelterui';
import { openVendor } from './vendorui';
import { CHURCH, COAL, TALLY } from './copy';
import { LINES } from '../shared/wood';
import { ORLA } from '../shared/orla';
import type { Panel } from './panels';
import { RUMOURS } from './rumours';
import { openBoard } from './boardui';
import { SHELTERW } from './shelterwords';
import { landJob, territoryPlan } from '../shared/territory';
import { BOARDW } from './boardwords';
import { postedToast, toast } from './partytoast';
import { canGoOut } from '../shared/gatefieldsquest';
import { OUTSIDE } from './gateout';
import { bountyButtons, bountyHtml } from './bountyui';
import { CLASS_NAME } from '../shared/classes';

import { SPEAKER, townSays } from '../shared/townsays';
import { PERRIN } from '../shared/mendlines';
import { dusk } from './streetlife';
import { RELICW } from './relicwords';
import { openStep } from './churchrelics';
import { openAdvocate } from './councilui';
import { openPractice } from './practiceui';
import { openButts, openPond } from './pastimeui';
import { openArmTable, openKnifeBoard } from './ratui';
import { openBest } from './bestui';
import { townVoice, voiceClock } from './voiceplay';
import { metNettle, talkedTo } from '../shared/errands';
import { ERRANDW } from './errandwords';
import { questBack, questHeld } from '../shared/heroquests';
import { QUESTW } from './questwords';
import { coinsHtml } from '../shared/coins';
import { givenUp } from './vowedui';
import { churchVowed } from './shelfui';
import { openKeeping } from './keepingui';
import { wantOpen, wantTalked } from '../shared/wanterrands';
import { WANTQW } from './wanterrandwords';
import { firstMeeting, workBeat } from './firstmeet';
import { ERRAND_PAY, trainerGift } from '../shared/errandpay';
import { paidToast } from './errandpaid';
import { backFromYard } from '../shared/errands';
import { openMerren } from './merrenui';
import { ELSEWHERE, ELSE_TAIL } from './elsewherewords';
import { newsLine, newsOf } from './trainertalk';


const p = (s: string) => `<p>${s}</p>`;
// The quote marks type in with the words, so the end of the line never shows before it's said.
const say = (who: string, s: string) => p(`<b>${who}:</b> ${line(`"${s}"`, who)}`);
const itemLine = (i: Item) => `<b>${itemName(i)}</b>: ${i.traits.map((t) => `${TRAITS[t].name} (${TRAITS[t].text.toLowerCase()})`).join(', ')}`;

export function openSpot(id: SpotId, g: Game, panel: Panel, arg = 0, key = ''): void {
  const pr = g.profile, w = g.world, again = () => openSpot(id, g, panel, arg, key);
  // A way station's keeper on a roaming land (shelterui.ts).
  if ((id as string).startsWith('station:')) return openShelter(g, panel, id.slice(8), () => g.leaveJob());
  if (openSquare(id, g, panel, arg, key)) return;
  if (openStore(id, g, panel) || openShop(id, g, panel)) return;
  if (id === 'tailor') return openTailor(g, panel);
  // Dorcas, in the Keeping Room (keepingui.ts).
  if (id === 'keeping') return openKeeping(g, panel);
  // A class's vendor, at a counter in its place (vendorui.ts); `arg` is the class.
  // Come from Tobin with hungry gear: Nettle knows, and his table opens on SELL QUIETLY (shared/errands.ts).
  if (id === 'vendor' && CLASS_ORDER[arg] === 'ROGUE' && metNettle(g.profile)) return g.keep(), paidToast(ERRAND_PAY.nettle), openVendor(g, panel, arg, 'fence', ERRANDW.nettleMet);
  if (id === 'vendor') return openVendor(g, panel, arg);
  if (id === 'practice') {
    openPractice(g, panel);
  } else if (id === 'board') {
    openBoard(g, panel);
  } else if (id === 'map') {
    // The town hall's map table: the long trips (boardui.ts).
    openBoard(g, panel, 'map');
  } else if (id === 'council') {
    const goals = chapterGoals(w), d = CHAPTER_1.decision, done = w.flags[d.id];
    const status = p(`<b>${CHAPTER_1.name}</b>`) + p(`People brought home: ${goals.rescued} of ${goals.rescuedGoal}. Story mission, ${CHAPTER_1.mission.title}: ${goals.story ? 'done' : 'not yet'}.`);
    if (done) {
      const c = d.choices.find((x) => x.id === done)!;
      return panel.show('REEVE HOLLIS', status + say('Reeve Hollis', `${c.label}. That's what the council said, so that's what we do. Some of them will never forgive the rest. That's councils.`) + p(c.text) + p('What comes next is still being written. Hollis will nail it up when it is.'));
    }
    if (!councilOpen(w)) return panel.show('REEVE HOLLIS', status + say('Reeve Hollis', "Bring six of ours home and ring Barrowby's bell, and I'll call the council. Until then the only thing to decide is who's on the wall tonight, and that's always me."));
    const b = ballot(w), mine = w.ballots[d.id]?.[device()] ?? w.ballots[d.id]?.[pr.id];
    panel.show('THE COUNCIL SITS', status + p(`<b>${d.question}</b>`) + d.choices.map((c) => p(`<b>${c.label}.</b> ${c.text} <span class="dim">(${b.counts[c.id] ?? 0} for)</span>`)).join('') +
      p(COUNCILW.closes(...closeNight(w.councilCloses ?? Date.now()))) + (w.councilTied ? p(COUNCILW.tied) : '') + (mine ? p(COUNCILW.yours) : ''),
      d.choices.map((c) => ({ label: `${mine === c.id ? 'VOTED: ' : 'VOTE: '}${c.label.toUpperCase()}`, primary: mine !== c.id, act: () => (g.vote(c.id), again()) })));
  } else if (id === 'advocate') {
    // Under each vote board, someone arguing for it while the council's undecided; after, the usual talk.
    if (!openAdvocate(g, panel, arg)) openSpot('chat', g, panel, arg);
  } else if (id === 'trainer') {
    // Each class has its own teacher, somewhere in town; only yours will train you.
    const cls = CLASS_ORDER[arg] ?? 'WARRIOR', t = TRAINERS[cls], who = t.name.split(' ').slice(-1)[0];
    const name = who.charAt(0) + who.slice(1).toLowerCase();
    if (cls !== pr.cls) {
      // A line for the class that walked in (elsewherewords.ts); where their own trainer is, only till they've met them.
      const yours = TRAINERS[pr.cls], tail = pr.errands?.trainer ? '' : ' ' + ELSE_TAIL[cls].replace('{who}', title(yours.name)).replace('{where}', yours.where);
      return panel.show(t.name, say(name, (ELSEWHERE[cls][pr.cls] ?? '') + tail));
    }
    // Your own trainer: the first errand's done, and they've heard you've a new skill open (shared/errands.ts).
    // (The first meeting waits for the church; back from the yard, the board's word: shared/errands.ts.)
    const fieldsWas = pr.errands?.fields, first = !!pr.errands?.told && !!pr.errands.relic && !pr.errands.trainer, had = questHeld(pr)?.q.id, back = !!questBack(pr), work = pr.errands?.yard === 2;
    // (A new skill open is news they say first, and talking ends the errand: trainertalk.ts.)
    const news = newsOf(pr);
    if (talkedTo(pr, 'trainer', arg)) g.keep();
    // The first meeting, and the word after your first job, are a talk, not the training screen (Kyle's
    // playtest, 2026-11-13): there's nothing to buy at level 1, so what they say is the point.
    // (A word from them is only that: a CLOSE, no TRAINING button and no skill screen. Kyle, 2026-11-27: "it opens up the
    // skill menu though what it's giving you is go to the job board". Talk again for the training.)
    const head = `${t.name}, ${CLASS_NAME[cls]} TRAINER`;
    // A Cleric's cold censer: Isolde lights it at the Lantern first (on the first meeting, then her word too).
    const relit = pr.cls === 'HEALER' && pr.cold;
    if (relit) (pr.cold = false), g.keep(), (g.hero.cold = false);
    const lit = relit ? p('She takes your censer without asking, carries it to the Lantern, and brings it back lit.') : '';
    // Back from the first job at level 3 or more: their word on it comes first (under 3, the `back` line is the talk).
    const late = back && pr.level >= 3 ? say(name, ERRANDW.backLate[cls]) : '', news1 = newsLine(news, pr) ? say(name, newsLine(news, pr)) : '';
    // A talk is a word and a CLOSE; with news of a skill in it, the training is a button away.
    const learn = { label: 'TRAINING', primary: true, act: () => openTrainer(g, panel, head, name, '') };
    const talk = (s: string, pre = '', post = '') => panel.show(head, lit + late + pre + say(name, s) + post + news1, news ? [learn] : [{ label: 'CLOSE', act: () => panel.hide() }]);
    const training = { label: 'CLOSE', act: () => panel.hide() };
    if (first) {
      // A plain weapon of a kind you've none of, into the pack (shared/errandpay.ts).
      const gift = trainerGift(pr);
      if (gift) (g.hero.bag = [...pr.bag]), g.keep();
      return firstMeeting(g, panel, head, (s) => say(name, s), lit, training, gift);
    }
    if (work && backFromYard(pr)) return g.keep(), workBeat(g, panel, head, (s) => say(name, s), training);
    // Level 3: out the North Gate to rest at the Field Barn; and their word when you're back (shared/gatefieldsquest.ts).
    // (A hero quest handed over on the same visit, as at level 3, is named under it: both are in the goal line.)
    if (fieldsWas === undefined && pr.errands?.fields === 1) {
      const held = questHeld(pr), fresh = (s: string) => `<p><b style="color: var(--kc, #d4a537)">${ERRANDW.fresh}:</b> ${s}</p>`;
      return talk(ERRANDW.fieldsGive[pr.cls], '', fresh(ERRANDW.todo('fields', pr.cls)) + (held && held.q.id !== had ? fresh(QUESTW.goal(held.q, held.n)) : '')), toast(`${ERRANDW.fresh}: ${ERRANDW.small('fields', pr.cls)}`, { kind: 'quest' });
    }
    if (fieldsWas === 2 && pr.errands?.fields === 3) {
      const held = questHeld(pr);
      return talk(ERRANDW.fieldsHeard[pr.cls], '', held && held.q.id !== had ? `<p><b style="color: var(--kc, #d4a537)">${ERRANDW.fresh}:</b> ${QUESTW.goal(held.q, held.n)}</p>` : '');
    }
    // A hero quest handed over just now (shared/heroquests.ts): the trainer's one line for it.
    const handed = !first && !!questHeld(pr) && questHeld(pr)!.q.id !== had;
    // (Her coals are the whole talk only if there's nothing else to say.)
    if (relit && !handed && !back && !news) return panel.show(head, lit + say(name, TALLY.isolde), [{ label: 'CLOSE', act: () => panel.hide() }]);
    if (back && pr.level < 3) return talk(ERRANDW.back[pr.cls]);
    // A quest handed over is a word, not the training screen (its goal line names it).
    if (handed) {
      const held = questHeld(pr)!;
      return talk(QUESTW.hand[pr.cls], '', `<p><b style="color: var(--kc, #d4a537)">${ERRANDW.fresh}:</b> ${QUESTW.goal(held.q, held.n)}</p>`);
    }
    // One spoken line at most: grown since you were last here, or (a Cleric) coals for the censer.
    // (Told of a new skill, or of the job you've done, with nothing else to say: that's a talk, the training a button away.)
    if (news || back) return panel.show(head, lit + late + news1, [learn]);
    const greet = pr.picks > 0 ? TEACH[pr.cls][0] : pr.cls === 'HEALER' && pr.glow > 0 ? COAL.isolde : '';
    openTrainer(g, panel, head, name, greet);
  } else if (id === 'hew') {
    panel.show('HEW', say('Hew', g.wood && g.wood.stage >= 2 ? LINES.north : LINES.later));
  } else if (id === 'orla') {
    panel.show(ORLA.name, say('Orla', ORLA.meet[ORLA.meet.length - 1]));
  } else if (id === 'church') {
    // Hungry gear is given up here, and only here. Odric doesn't ask what it is.
    const hungry = g.gearList().filter((it) => it.quality === 'hungry');
    // The first time in after the wood: one line about Hew (Orla brought the stick; you carry nothing).
    const hew = pr.tally ? say('Father Odric', TALLY.odric) : '';
    // The first hungry piece home: Odric's word on it, once (shared/wanterrands.ts). Talking to him is the quest.
    const want = wantOpen(pr, 'church') ? WANTQW.odric.map((l) => say('Father Odric', l)).join('') + p(WANTQW.odricRule) : '';
    if (want && wantTalked(pr, 'church')) (g.hero.wantSeen = true), g.keep(), paidToast(ERRAND_PAY.church);
    if (pr.tally) (pr.tally = false), g.keep();
    panel.show('FATHER ODRIC', hew + want + say('Father Odric', 'Give what you can spare to the Lantern. It keeps the light burning, and it does the giver good, more than you\'d think.') + (pr.cls === 'HEALER' ? say('Father Odric', COAL.odric) : '') +
      (hungry.length ? say('Father Odric', CHURCH.hungry) : '') +
      p(`Given to the Lantern so far: ${coinsHtml(w.lantern)}.`) + p(`You have ${coinsHtml(pr.gold)}.`),
      [...[20, 100].map((n) => ({ label: `GIVE ${coinsHtml(n)}`, disabled: pr.gold < n || pr.armor?.hungry === 'ransom', act: () => (g.donate(n), townVoice.pray(voiceClock()), again()) })),
        { label: RELICW.churchButton, primary: pr.relics.length > 0, act: () => openStep(g, panel, again) },
        // Amends paid out, and Odric's shelf, for clean heroes (shelfui.ts).
        ...churchVowed(g, panel, again),
        ...hungry.map((it) => ({ label: `LEAVE ${itemName(it)} ON THE STEP`, act: () => { const r = g.giveUp(it); townVoice.rite(voiceClock()); if (r) givenUp(panel, r, again); else again(); } }))]);
  } else if (id === 'yard') {
    panel.show('SQUIRE PELL', say('Squire Pell', "Yard's out back. Straw men, a butcher made of sacking on a chain, and me. Mostly me, getting hit. If you're the sort that heals, I'd take it kindly."), [{ label: 'TO THE YARD', primary: true, act: () => (panel.hide(), g.enterYard()) }]);
  } else if (id === 'fish') {
    // Old Pennock at the millpond, and Abel at the butts: the town's pastimes (pastimeui.ts).
    openPond(g, panel);
  } else if (id === 'range') {
    openButts(g, panel);
  } else if (id === 'arm') {
    // At the Drowned Rat: the arm-wrestling table and the card sharp's knife board (ratui.ts).
    openArmTable(g, panel);
  } else if (id === 'knives') {
    openKnifeBoard(g, panel);
  } else if (id === 'best') {
    openBest(g, panel);
  } else if (id === 'granary') {
    panel.show('FARMER JOS', say('Farmer Jos', 'Every sack in here is a week nobody starves. Barley doesn\'t care who won the war. That\'s the best thing about barley.'));
  } else if (id === 'home') {
    const f = FAMILIES[arg % FAMILIES.length];
    panel.show(f.name, say(title(f.adult), RUMOURS[(arg * 3 + w.day) % RUMOURS.length]) + say(f.child, CHILD[arg % CHILD.length]));
  } else if (id === 'merren') {
    // Old Merren puts an element on your weapon (merrenui.ts).
    openMerren(g, panel);
  } else if (id === 'chat') {
    const who = CHAT[arg] ?? { name: PATIENTS[arg - 10] ?? 'A STRANGER', line: SURVIVOR[(arg + w.day) % SURVIVOR.length] };
    // How the town's coming on (or what the hungry pulled down) comes first, when they've a mind to.
    const said = SPEAKER[arg] ? townSays(w, SPEAKER[arg], dusk() > 0.5) : null;
    panel.show(who.name, say(who.name.split(' ').slice(-1)[0], said ?? who.line) + (arg === 0 ? say('Wenna', RUMOURS[w.day % RUMOURS.length]) : ''));
  } else {
    // The way out into the land (docs/design/outside-the-gate.md): alone, or a party gathered as the board does it.
    const out = landJob(OUTSIDE, w.day), pt = g.parties;
    const gateText = 'Oak and iron, and the hungry on the other side of it. ';
    if (!canGoOut(pr.level)) return panel.show('THE NORTH GATE', p(gateText + ERRANDW.gateShut));
    const bo = { posted: true, day: w.day };
    // In a party of two or more its leader takes everyone out (the set-out beat, as the Deep's grate does: squareui.ts);
    // a member waits on them. GO OUT used to quit the party and go alone (Kyle, 2026-12-01: "I couldn't bring friends
    // with me out the gate").
    const party = (pt?.current()?.members.length ?? 0) > 1, lead = !party || !!pt?.leading;
    const go = () => (party ? (pt!.retarget(out), panel.hide(), setOutNow(g, panel)) : (panel.hide(), pt?.quit(), g.startJob(out)));
    panel.show('THE NORTH GATE', p(gateText + (OUTSIDE === 'valley' ? 'The guard will let you out, and back in again. Jobs are on the board in the square.' : 'The guard will let you out into the north fields, and back in again. Jobs are on the board in the square.')) + (lead ? '' : p(`<small>${BOARDW.gateWait}</small>`)) + bountyHtml(pr, bo), [
      ...(lead ? [{ label: party ? BOARDW.outTogether : 'GO OUT', primary: true, act: go }] : []),
      // A shelter found by resting there: straight out to it, alone (a gathered party goes out the plain way).
      // (The fen's and the high wood's too, each walked on into off the one before's far end: shared/landlinks.ts.)
      ...[out, landJob('fenroam', w.day), landJob('highwood', w.day)].flatMap((j) => (territoryPlan(j).map.stations ?? []).filter((s) => pr.shelters?.includes(s.name)).map((s) => ({ label: SHELTERW.outTo(s.name), act: () => (panel.hide(), pt?.quit(), g.startJob({ ...j, at: s.name })) }))),
      ...(pt && !party ? [{ label: BOARDW.gather, act: () => (pt.gather(out), panel.hide(), postedToast()) }] : []),
      ...bountyButtons(pr, bo, again, () => g.keep()),
    ]);
  }
}

const title = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
/** What each class's trainer says when you've grown, and when you haven't. */
const TEACH: Record<string, [string, string]> = {
  WARRIOR: ['Again. Better. Pick one.', 'Again.'],
  RANGER: ['You came back with all your fingers. Good. Now learn something with them.', 'You breathe like a bull in a barley field. Out on the draw, not in. Come back when you\'ve shot something that shot back.'],
  ROGUE: ['Look at you, still alive. That\'s worth a lesson. A cheap one.', 'I don\'t teach. I let you watch me, and you pay for the seat. Come back with more to pay.'],
  MAGE: ['Yes, yes, sit. No, not there. There. You\'ve grown, I can see it on you. Pick, quickly, before I lose my nerve.', 'Don\'t touch that. Or that. Come back when you\'ve a level more in you.'],
  HEALER: ['Burn me, you\'re still breathing. Good. Choose.', 'Hold still, you great calf. There. Now go and get somebody else\'s blood on you, and come back when you\'ve learned something from it.'],
};

const CHAT: Record<number, { name: string; line: string }> = {
  0: { name: 'OLD WENNA', line: "Seventy-one winters. Saw the walls go up, saw the last bell go into the pot for arrowheads. I'll see the hungry off this valley too, or I'll haunt the lot of you." },
  1: { name: 'TAM', line: "Is it true you can throw a greenie at another greenie? Did it burst? Mam says don't ask about the bursting. Did it, though?" },
  2: { name: 'MARTA', line: 'I pray for the ones still out there. Then I pray you lot walk faster.' },
  3: { name: 'ALDER BRAM', line: 'Every choice this council makes, somebody pays for it. I\'d sooner it was the hungry.' },
  4: { name: 'GOODWIFE SELL', line: 'Farm or refugees. I have heard both argued till the candles gave out, and the candles were the only ones talking sense.' },
  5: { name: 'GATE GUARD', line: 'Gate opens for a job, and shuts behind you whether you\'re through or not. Board is in the square.' },
  6: { name: 'SERGEANT DUNN', line: 'Two of us for a whole wall, and boots that let the rain in. Put coin in the public works and I will find you a proper watch. And boots.' },
  7: { name: 'WATCHMAN HOB', line: 'Quiet tonight. I said that last night and one of them took the Fosters\' goat off the wall. So, not quiet.' },
  8: { name: 'WATCHMAN PIKE', line: 'New spear and new boots, and the same teeth out there. Still, good boots.' },
  13: { name: 'CORPORAL BRISK', line: "Cole says I'll make sergeant when Dunn dies. Dunn says he's not dying till he gets new boots. So that's me, corporal for life." },
  15: { name: PERRIN.name, line: PERRIN.stages[0] },
  16: { name: 'GRAVEDIGGER COBB', line: "I dig and Odric says the words, by name where he knows one." },
  17: { name: 'GOODMAN TULL', line: "Our house stood against the north wall, and some of it is the wall now." },
  18: { name: 'GOODWIFE MAB', line: "It tastes of copper, but it's wet and it's ours." },
  19: { name: 'RECRUIT WAT', line: "Master Cole says a dull blade's a gift to the other fellow, so they get *nothing* from me." },
  14: { name: 'ORLA OF THE WATCH', line: "Third night on the east wall. Something out there whistles when I whistle. I've stopped whistling." },
  11: { name: 'A DRUNK', line: 'Moll cheats. Everyone knows Moll cheats. I keep playing her. What does that make me? Don\'t answer that. Buy me one.' },
};
const CHILD = ['We have a door now. A real one, with a latch. I open it all the time.', 'Did you kill the big one? The one with the chains? Was it heavy?', 'I saw one once, through the wall. It had a spoon. Why did it have a spoon?', "Mam says I can't come with you. Yet."];
const SURVIVOR = ['They kept us in the dark so long I forgot what my hands looked like. Thank you for the candle.', 'My brother is still out at the Copperdeep. They took the ones who could dig. If you go down there...', 'I can hold a pitchfork. When my legs hold me, I will.'];
