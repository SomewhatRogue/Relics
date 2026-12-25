/**
 * Barrowby (docs/design/valley-map.md): a village that shut its doors from the inside, and a church nailed up from the outside.
 * The way in is from the south, over a rise with the tower dead ahead, through the carts across the street, onto the green.
 * The green (GREEN) is kept open for the bell: three ways in, a cross and a capstan to fight round, nothing tall to its south.
 * Tall things stand in two rows, the open band between them, so the camera is never long behind a roof.
 */
import type { Round } from '../../arena.js';
import type { Place } from '../place.js';
import { solids, type Thing } from '../things.js';
import { bar, burnt, church, house, PLANS } from './barrowbyplans.js';

type P = [number, number];
const run = (k: Thing['k'], x: number, y: number, x2: number, y2: number): Thing => ({ k, x, y, x2, y2 });
const line = (half: number, ...p: P[]) => ({ half, pts: p.map(([x, y]) => ({ x, y })) });
const b = (k: string, x: number, y: number, more: Partial<Thing> = {}): Thing => ({ k: `barrowby.${k}`, x, y, ...more });

/** The ground the bell will be held on. */
export const GREEN = { x: 375, y: 559.5, w: 18, h: 17.5 };
/** Where the bell hangs and where its rope is made fast. */
export const TOWER = { x: 384, y: 547 }, CAPSTAN = { x: 391.4, y: 565 };

/** Small things, drawn a neighbourhood at a time (one mesh each: a village of them one by one was sixty draws). */
export const SETS: Thing[][] = [
  // The churchyard: its wall, the way in under a roof, the wall broken where the rope goes over, stones leaning.
  [
    run('wall', 371, 558.5, 375, 558.5), b('lych', 377.7, 558.5), run('wall', 380.4, 558.5, 386.2, 558.5), run('wall', 391.6, 558.5, 409, 558.5), run('wall', 409, 558.5, 409, 556.3), run('wall', 409, 551.1, 409, 543.6), run('wall', 371, 545, 371, 558.5),
    run('hedge', 371.4, 544.8, 380, 544.6), run('hedge', 405.6, 544.4, 409, 543.8), b('rubble', 389, 559.2, { seed: 2 }),
    ...([[372, 555.4], [372, 551.4], [376, 550.6], [376.8, 554], [390.6, 555.2], [393.6, 557.3], [396, 555], [399.2, 557.3], [402, 555.3], [404.8, 557.3], [408, 557]] as P[]).map(([x, y], i) => b('grave', x, y, { seed: i, t: Math.sin(i * 2.3) * 0.25 })), b('mound', 397.6, 555.6), b('mound', 375.4, 556.2, { t: 0.2 }),
  ],
  // The green: the market cross, the capstan, the pump and its trough, a pond, what they are eating.
  [b('cross', 387.2, 571.6), b('capstan', CAPSTAN.x, CAPSTAN.y), b('pump', 380.4, 583.2), b('pond', 377, 577.4), b('carcass', 375.9, 565.2, { t: 0.3 }), b('sacks', 396.4, 566.4, { s: 0.8, seed: 3 })],
  // The street: carts and tables dragged across it, a cart being loaded, washing nobody took in.
  [
    b('tipped', 381.9, 604.4, { t: 0.08 }), b('goods', 389.9, 602.6, { t: -0.1 }), b('barrel', 388.7, 603.8), run('fence', 364.6, 608.2, 370.6, 608.6), run('fence', 374, 608.6, 380.4, 607.4), b('bed', 368, 605.8, { seed: 1 }), b('bed', 376.8, 605.6, { seed: 2 }),
    { k: 'cart', x: 391, y: 586, t: 0.25 }, b('sacks', 391, 586, { s: 0.62, seed: 1, t: 1 }), b('sacks', 393.9, 588.6, { s: 0.8, seed: 2 }), b('washing', 374.6, 587, { x2: 381, y2: 586.4 }), b('wood', 377.6, 595.6), b('bed', 369.4, 592, { seed: 3 }), b('bed', 374.6, 591.4, { seed: 4 }), run('fence', 365, 588.6, 372.6, 587.8), b('goods', 401.2, 594.8, { s: 0.8, seed: 1, t: 0.4 }),
  ],
  // West: an orchard, beds gone to seed, the cellar door.
  [run('hedge', 349, 577.4, 356.4, 576.8), run('fence', 364.4, 573.6, 371, 574.8), b('bed', 367.4, 577.2, { seed: 5 }), b('bed', 354.2, 592.6, { seed: 6 }), b('barrel', 368.6, 558.2), b('barrel', 369.4, 557.3, { s: 0.9 }), b('hatch', 365.4, 557.4), b('wood', 350.8, 587), run('hedge', 348.8, 608.4, 357.6, 607.4), b('chair', 357.2, 560.2, { t: 0.6 })],
  // East: the yard behind the burnt house, the lane by the grain loft.
  [run('fence', 395.6, 574.6, 402, 573.6), run('fence', 405, 573.4, 408.4, 573), b('bed', 400.6, 576.8, { seed: 7 }), b('washing', 399.4, 565.8, { x2: 405.8, y2: 565.2, seed: 1 }), b('sacks', 414.2, 561.2, { seed: 4 }), b('barrel', 418.6, 560.4), b('trough', 405.6, 580.6), run('hedge', 416, 572.6, 425, 571.6), b('wood', 422, 561.6)],
  // The way in: hedges running at the tower, then open fields, someone's handcart, a chair set out on the rise to watch it from.
  [run('hedge', 378.8, 666, 379.4, 649.6), run('hedge', 389.8, 664, 388.8, 649.4), run('fence', 387.4, 626.6, 398, 626.2), { k: 'post', x: 390.1, y: 612.3 }, b('barrow', 380.6, 621.4, { t: -0.5 }), b('chair', 388, 681.2, { t: Math.PI - 0.15 }), ...[[379.4, 633.4], [374.4, 637.6], [379, 642.4], [369.6, 633.6], [368.6, 643]].map(([x, y]): Thing => ({ k: 'stook', x, y }))],
];

const OWN: NonNullable<Place['solid']> = {
  ...Object.fromEntries(Object.keys(PLANS).map((k) => [`barrowby.${k}`, house(k)])), 'barrowby.church': church, 'barrowby.burnt': burnt,
  'barrowby.set': (out, o) => out.push(...solids(SETS[o.seed!], OWN)),
  // (The rope is over your head but for its last yard, where the capstan is.)
  'barrowby.rope': () => {},
  'barrowby.lych': (out, o) => (bar(out, o, -2.3, -1, -2.3, 1), bar(out, o, 2.3, -1, 2.3, 1)),
  ...Object.fromEntries(([['grave', 0.32], ['cross', 1.75], ['capstan', 1.3], ['sacks', 1.1], ['barrel', 0.6]] as const).map(([k, r]) => [`barrowby.${k}`, (out: Round[], o: Thing) => void out.push({ kind: 'rock', x: o.x, y: o.y, r: r * (o.s ?? 1) })])),
  'barrowby.pump': (out, o) => bar(out, o, -1.5, 0, 1.5, 0, 0.6), 'barrowby.trough': (out, o) => bar(out, o, -1.4, 0, 1.4, 0, 0.6), 'barrowby.wood': (out, o) => bar(out, o, -1.3, 0, 1.3, 0, 0.6),
  'barrowby.tipped': (out, o) => bar(out, o, -1.7, 0, 1.6, 0, 0.7), 'barrowby.goods': (out, o) => bar(out, o, -1, 0, 1, 0, 0.7), 'barrowby.carcass': (out, o) => bar(out, o, -0.8, 0, 0.8, 0, 0.6), 'barrowby.barrow': (out, o) => bar(out, o, -0.7, 0, 0.7, 0, 0.6),
  'barrowby.washing': (out, o) => out.push({ kind: 'rock', x: o.x, y: o.y, r: 0.2 }, { kind: 'rock', x: o.x2!, y: o.y2!, r: 0.2 }),
};

export const BARROWBY: Place = {
  name: 'Barrowby', own: [{ x: 348, y: 540, w: 79, h: 75 }, { x: 372, y: 615, w: 24, h: 112 }], open: [GREEN], solid: OWN,
  things: [
    b('church', TOWER.x, TOWER.y, { far: true }), b('bell', TOWER.x, TOWER.y, { far: true }), b('rope', TOWER.x, TOWER.y + 4, { x2: CAPSTAN.x, y2: CAPSTAN.y }),
    b('low', 353.4, 602, { t: 0.05 }), b('long', 373, 600.2), b('tall', 392.7, 595.6), b('burnt', 404.9, 588.4), b('ell', 420.4, 583, { t: -0.05 }), b('lean', 352.8, 583, { t: 0.06 }), b('ale', 363.8, 553), b('loft', 416.8, 556.6, { t: -0.05 }),
    // (Fallen stones in two corners a body could be pushed into: by the churchyard's gate, and where its hedge meets the tower.)
    { k: 'rock', x: 374.6, y: 559.5, s: 0.62, seed: 1 }, { k: 'rock', x: 379.1, y: 543.2, s: 0.62, seed: 2 },
    { k: 'fire', x: 377.6, y: 568.4 }, ...SETS.map((s, i): Thing => ({ k: 'barrowby.set', seed: i, x: Math.min(...s.map((o) => o.x)), y: Math.min(...s.map((o) => o.y)), x2: Math.max(...s.map((o) => o.x)), y2: Math.max(...s.map((o) => o.y)) })),
    // Dark wood behind the church, two yews in its yard, the orchard, trees set back from the way in.
    ...([['oak', 357, 537, 0.85], ['oak', 370, 533, 0.95], ['ash', 380, 536, 1], ['oak', 393, 532, 0.9], ['ash', 403, 536, 0.95], ['oak', 414, 535, 0.95], ['ash', 422, 545, 0.9], ['thorn', 374.4, 547.4, 1], ['thorn', 407, 547.6, 0.8], ['thorn', 351.4, 572, 0.9], ['thorn', 353.7, 568.4, 0.75], ['thorn', 350.6, 565, 0.85], ['ash', 421, 566, 0.9], ['ash', 349.6, 592, 0.8],
      ['ash', 373.6, 700, 1], ['thorn', 377.6, 684, 0.9], ['ash', 395, 690, 1.05], ['oak', 397.6, 668, 0.85], ['thorn', 376.6, 669, 0.8]] as const).map(([k, x, y, s], i): Thing => ({ k, x, y, s, seed: i })),
    ...([[372.4, 604.6], [380.6, 598], [360, 604.4], [357.8, 580], [370.4, 566], [396.4, 583], [409, 594], [414.6, 569.6], [410.4, 561], [372.6, 580.4], [387.6, 557.4], [394.4, 552.6], [370.4, 584], [405, 596], [382, 616.4], [390.4, 620], [381.2, 649.6], [391.4, 656], [377.8, 675], [390.4, 698], [376.4, 712], [392, 716]] as P[]).map(([x, y], i): Thing => ({ k: 'bush', x, y, s: 0.65 + (i % 4) * 0.13, seed: i })),
  ],
  roads: [
    line(1.5, [384, 733.2], [382.6, 714], [385.4, 694], [384.6, 676], [383.6, 656], [384.6, 636], [384, 611]), line(2, [384, 611], [386.2, 603.4], [386, 594], [384.6, 584], [383.6, 576], [381, 566], [377.7, 559.6]), line(0.9, [377.7, 560], [377.8, 556], [384, 553.6]), line(0.9, [383, 573], [384.6, 566.4], [388.8, 560.8], [388.5, 557], [386, 553.4]),
    line(1.1, [361.8, 615.6], [361.8, 598], [361.6, 588], [360.4, 576], [361.4, 570.6], [374.2, 570.6]), line(1, [359.8, 574], [358.6, 562.4], [366, 561.4], [373, 562.4], [377.2, 561.4]), line(1.1, [412.2, 595.2], [412.3, 580], [411.6, 570], [411.3, 555], [408.4, 553.5], [392, 552.9]), line(1.1, [411.2, 571], [402, 570], [395, 569.6]), line(0.9, [397.5, 602.2], [397.5, 584], [393.6, 577.6], [385.4, 580.4]),
  ],
  fields: [{ x: 400, y: 585.6, w: 9.4, h: 5.8, mat: 'mud' }, { x: 373.8, y: 564.2, w: 7, h: 6.4, mat: 'mud' }, { x: 388.4, y: 562.6, w: 6.4, h: 5, mat: 'mud' }, { x: 366, y: 604.4, w: 13.4, h: 2.8, mat: 'mud' }, { x: 367, y: 590, w: 10, h: 3.4, mat: 'mud' }, { x: 386.4, y: 628, w: 16, h: 20, mat: 'crop' }, { x: 346, y: 650, w: 31.6, h: 12, mat: 'crop' }, { x: 373.6, y: 575.4, w: 6.8, h: 4, mat: 'mud' }],
  // (The second takes the crest off the last fold before the village: it drew a black line across the road.)
  hills: [{ x: 384, y: 688, r: 46, h: 8 }, { x: 384, y: 633, r: 15, h: -1.05 }], flats: [{ x: 386, y: 574, r: 46 }],
  // (Each ring of them clear all the way round: where on it they stand turns with how many packs the valley has.) Loading the cart; at their meat by the fire; hauling the rope; emptying the grain loft; stripping the orchard.
  packs: [{ x: 385.4, y: 589, who: ['fodder', 'fodder', 'lunger'] }, { x: 377.6, y: 568.4, who: ['fodder', 'archer', 'fodder'] }, { x: CAPSTAN.x, y: CAPSTAN.y, who: ['shield', 'fodder', 'fodder', 'lunger'], spread: 3 }, { x: 411.6, y: 566, who: ['fodder', 'archer', 'fodder'], spread: 1.8 }, { x: 359.8, y: 572, who: ['fodder', 'fodder'], spread: 1.8 }],
};
