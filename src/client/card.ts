/**
 * The item card and the hero sheet: how a piece fights (its type), what's on it (modifiers, traits),
 * and what it would change against what you wear now, in the numbers the room uses. Green better, red
 * worse. Used by the loot card, chests and the pack.
 */
import { burdenOf } from '../shared/burden';
import { ARMOR } from '../shared/budget';
import type { ArmorKind } from '../shared/mods';
import { CLASS_NAME } from '../shared/classes';
import { PACKW } from './storewords';
import { isWornSlot, wornList, type Worn as WornSet } from '../shared/worn';
import { CLASS_DODGES, CLASS_GUARD, DODGE, guardOf, HUNGRY, type HungryId, LASTS, POTIONS, type PotionId, MODS, MOD_TEXT, PLUS, TIERS, TRAITS, WEAPONS, CHARGE, GUARD, RARE, SPELL, costText, gearStats, ilvlOf, itemName, levelOf, plusOf, temperOf, modFits, slotOf, traitText, type HeroClass, type Item, type Mod, type ModId, type MageKit, type WeaponId } from '../shared/tuning';
import { gradeOf } from '../shared/edges';
import { EDGEW } from './edgewords';
import { CARDW } from './shopwords';
import { itemCol, isUnique, uniqueLine } from './uniquelook';
import { LOOTW } from './lootwords';
import { plusLine, plusPips } from './forgeview';
import { ANVILW } from './pastimewords';
import type { Hero } from '../sim/types';
import { kitRows } from './kitlines';
import { areas } from './guardarea';
import { barWord, barWords } from '../shared/barword';
import { shown as bigNum } from '../shared/shown';
import { rangeOf } from '../shared/dmgrange';
import { ILVL, fitLevel } from '../shared/itemlevel';
import './icard.css';

/** How a weapon fights, as three short labelled rows (TAP, HOLD, PERFECT, and ALSO where there's a
 *  bonus; kitlines.ts), then its GUARD and DODGE areas (guardarea.ts). */
export const weaponHow = (w: WeaponId): string => labelRows(kitRows(w)) + areas(w);
/** Short labelled rows, a label on the left and a few words on the right (TAP / HOLD / PERFECT, GIFT /
 *  COST, EFFECT / LASTS, USE / CHARGE...): the one way the game shows what a thing does. */
export const labelRows = (rows: [string, string][], cls = ''): string =>
  `<div class="kitrows${cls ? ' ' + cls : ''}">${rows.filter(([, v]) => v).map(([l, v]) => `<div><b>${l}</b><span>${v}</span></div>`).join('')}</div>`;
/** How a weight of armor wears for a class, a line for each thing it changes (Kyle: "put each thing on its own
 *  line"), from its burden (shared/burden.ts): a class with no dodge hears nothing about one; a Mage's bar is magic. */
export const armorHow = (a: ArmorKind, cls?: HeroClass): string => {
  const b = burdenOf(cls, a), arm = ARMOR[a], pct = (x: number) => Math.round(x * 100) + '%';
  const rows = [
    b.speed < 1 ? `${pct(1 - b.speed)} slower` : 'Full speed',
    b.swing > 0 ? `${pct(b.swing)} slower attacks and casts` : '',
    !cls || CLASS_DODGES[cls] ? (b.dodge < 1 ? (b.cost > 1 ? 'Shorter dodge, costs more stamina' : 'Shorter dodge') : 'Full dodge') : '',
    arm.taken < 1 ? `${pct(1 - arm.taken)} less damage taken` : 'Full damage taken',
    arm.steady ? "Small goblins can't stagger you" : '',
  ].filter(Boolean);
  return `<div class="kitrows armor"><div><b>${a.toUpperCase()}</b><span>${rows.map((r) => barWords(r, cls)).join('<br>')}</span></div></div>`;
};
/** Rows a kit has no use for: a block it can't hold, a dodge it hasn't got, heals it doesn't give. */
export const shown = (r: Row, w: WeaponId) => {
  const k = WEAPONS[w], cls = k.cls, guard = guardOf(k);
  return !(r.label === 'STRIPED THROUGH BLOCK' && guard !== 'full') &&
    !(r.label === 'DODGE COST' && !CLASS_DODGES[cls]) && !(r.label === 'HEALING GIVEN' && cls !== 'HEALER') &&
    !(r.label === 'LAST BLOW' && k.combo.length < 2) && !(r.label === 'SWING ARC' && !k.combo.some((s) => !s.thrust && !s.shot && s.arc >= 100)) &&
    !(r.label === 'BACKSTAB' && !k.backstab) && !((r.label === 'SPELL POWER' || r.label === 'SPELL COST') && cls !== 'MAGE');
};

export interface Row { label: string; v: number; unit: '' | 's' | '%'; low?: boolean; /** A damage row's range (v is its middle). */ range?: [number, number] }
/** A damage row: the number (the middle) and its range for the weapon, the hero's modifiers already in. */
const dmgRow = (label: string, v: number, kit: WeaponId): Row => ({ label, v: bigNum(v), unit: '', range: rangeOf(v, kit).map(bigNum) as [number, number] });
interface Worn { weapon: WeaponId; item?: Item; armor: Item | null; legs?: Item | null; worn?: WornSet; rings: Item[]; baseHp: number }

/** The numbers that matter, for what's worn. */
export function sheet(w: Worn): Row[] {
  const g = gearStats(w.item, w.armor, w.rings, w.legs ?? null, WEAPONS[w.weapon]?.cls, wornList(w.worn)), k = WEAPONS[w.weapon], first = k.combo[0], last = k.combo[k.combo.length - 1], q = 1 - g.quick;
  return [
    // A Mage's tap spark is a spell, so SPELL POWER counts in it (sim/hero.ts currentSwing).
    dmgRow('HIT', first.dmg * (1 + g.damage) * (1 + (k.cls === 'MAGE' && first.shot ? g.spell : 0)), w.weapon),
    dmgRow('FULL CHARGE', k.heavy.dmgFull * (1 + g.damage), w.weapon),
    { label: 'SWING', v: (first.windup + first.active + first.recover * 1) * q, unit: 's', low: true },
    { label: 'TO FULL CHARGE', v: Math.max(Math.min(k.draw ?? CHARGE.full, CHARGE.floor), (k.draw ?? CHARGE.full) * (1 - g.draw)), unit: 's', low: true },
    { label: 'REACH', v: k.heavy.range * (1 + g.reach), unit: '' },
    // A red blow blocked takes no health; a striped one blocked, the class's share (GUARD.striped).
    { label: 'STRIPED THROUGH BLOCK', v: GUARD.striped.through[k.cls] ?? 1, unit: '%', low: true },
    { label: 'HEALTH', v: bigNum(w.baseHp + g.health), unit: '' },
    { label: 'DAMAGE TAKEN', v: g.taken, unit: '%', low: true },
    { label: 'WALK', v: k.speed * g.speed, unit: '%' },
    { label: 'DODGE COST', v: k.dodge.stamina * DODGE.cost * g.dodgeCost, unit: '', low: true },
    { label: `${barWord(k.cls)} RECOVERY`, v: 1 + g.breath, unit: '%' },
    { label: 'SKILL RECHARGE', v: 1 - g.focus, unit: '%', low: true },
    { label: 'HEALING GIVEN', v: 1 + g.mending, unit: '%' },
    // The new modifiers' own rows (shared/mods.ts), shown only for kits they act on (`shown`).
    dmgRow('LAST BLOW', last.dmg * (1 + g.damage) * (1 + g.finisher), w.weapon),
    { label: 'SWING ARC', v: Math.round(first.arc * (1 + g.arc)), unit: '' },
    { label: 'BACKSTAB', v: (k.backstab ?? GUARD.rearMult) * (1 + g.backstab), unit: '%' },
    { label: 'CRIT CHANCE', v: g.crit, unit: '%' },
    { label: 'SPELL POWER', v: 1 + g.spell, unit: '%' },
    { label: 'SPELL COST', v: (SPELL[w.weapon as MageKit] ?? 0) * (1 - g.thrift), unit: '', low: true },
  ];
}

export const fmt = (r: Row, v = r.v) => (r.range ? `${r.range[0]} TO ${r.range[1]}` : r.unit === 's' ? v.toFixed(2) + ' s' : r.unit === '%' ? Math.round(v * 100) + '%' : String(Math.round(v * 10) / 10));
export const worn = (h: Hero): Worn => ({ weapon: h.weapon, item: h.arms[h.weapon], armor: h.armor, legs: h.legs ?? null, worn: h.worn, rings: h.rings, baseHp: h.baseHp });

/** What you'd wear with `it` on instead (a third ring pushes out the older). */
export function wearing(h: Hero, it: Item): Worn {
  const w = worn(h), s = slotOf(it);
  if (s === 'weapon') return { ...w, weapon: it.kit!, item: it };
  if (s === 'armor') return { ...w, armor: it };
  if (s === 'legs') return { ...w, legs: it };
  if (isWornSlot(s)) return { ...w, worn: { ...w.worn, [s]: it } };
  return { ...w, rings: [...(h.rings.length >= 2 ? h.rings.slice(1) : h.rings), it] };
}

/** A change in a row's own units: "+5", "-3%", "+0.05 s". */
export const delta = (r: Row, d: number) => (r.unit === 's' ? (d > 0 ? '+' : '') + d.toFixed(2) + ' s' : r.unit === '%' ? (d > 0 ? '+' : '') + Math.round(d * 100) + '%' : (d > 0 ? '+' : '') + Math.round(d * 10) / 10);

/** IF YOU WEAR THIS (Riteborn's way, Kyle 2026-11-28): only the numbers that change, a green up arrow where it's
 *  better and a red down one where it's worse, the change and then what it would be. */
export function compare(h: Hero, it: Item): string {
  const a = sheet(worn(h)), b = sheet(wearing(h, it));
  const rows = a.map((r, i) => ({ r, n: b[i] })).filter(({ r, n }) => shown(r, h.weapon) && Math.abs(n.v - r.v) > 1e-3);
  if (!rows.length) return `<div class="cmp vs none"><b class="vh">${CARDW.vs}</b>${CARDW.noChange}</div>`;
  return `<div class="cmp vs"><b class="vh">${CARDW.vs}</b>` + rows.map(({ r, n }) => {
    const good = r.low ? n.v < r.v : n.v > r.v;
    return `<div class="${good ? 'up' : 'down'}"><em>${good ? '&#9650;' : '&#9660;'}</em><span>${r.label}</span><b>${delta(r, n.v - r.v)}</b><i>${fmt(n)}</i></div>`;
  }).join('') + '</div>';
}

/** A modifier's value as shown, grown by the piece's plus (`grow`, shared/forgeplus.ts): "+12%", "+6.6%",
 *  "+0.04 s", "+9"; CHEAPER SPELLS reads as the cut it is ("-12%"). */
export const modValue = (m: Mod, grow = 1) => {
  const neg = m.id === 'thrift', v = (neg ? -m.v : m.v) * grow, sign = v > 0 ? '+' : '';
  const r1 = (x: number) => Math.round(x * 10) / 10;
  return MODS[m.id]?.unit === '%' ? sign + r1(v * 100) + '%' : MODS[m.id]?.unit === 's' ? sign + Math.round(v * 100) / 100 + ' s' : sign + bigNum(v);
};

/** The card: tier, name, how armor wears, what's on it. How a weapon fights is in the gear's WEAPONS panel. `brief` is kept for callers.
 *  A modifier the wearer can't use shows dim, naming the classes it is for (shared/mods.ts); a touched or turning piece's COST is in red. */
export function card(it: Item, h?: Hero, brief = false, vs = ''): string {
  const t = TIERS[it.quality], s = slotOf(it), cls = h ? WEAPONS[h.weapon].cls : it.kit ? WEAPONS[it.kit].cls : undefined;
  // A weapon's TAP / HOLD / PERFECT rows live in the gear's WEAPONS panel now (weaponsabout.ts; Kyle, 2026-11-05: "too cluttered").
  // Legs: modifiers only; the BODY sets the weight (docs/design/gear-levels.md section 4).
  const how = s === 'armor' ? armorHow(it.armor ?? 'light', cls) : '';
  // A weapon's own range, at the top: its first hit with its plus and level in (as gear.ts lifts it), before the hero's modifiers.
  const own = s === 'weapon' && it.kit ? (() => {
    const il = it.ilvl !== undefined ? fitLevel(it.ilvl) - 1 : 0, [lo, hi] = rangeOf(WEAPONS[it.kit].combo[0].dmg * (1 + levelOf(it) * PLUS.damage + il * ILVL.base.damage), it.kit);
    return labelRows([['DAMAGE', `${bigNum(lo)} TO ${bigNum(hi)}`]]);
  })() : '';
  // Whose hands it's judged in: the weapon itself, or what the wearer holds.
  const kit = s === 'weapon' ? it.kit : h?.weapon;
  // "NAME +10%: what it does" and "NAME: what it does" (Kyle's example, before parry went: "STAMINA ON PARRY: parry refills stamina").
  // Each modifier as the piece gives it now, its pluses (and any temper) counted in: what the room uses.
  const grow = 1 + levelOf(it) * PLUS.mods;
  // A modifier for other classes: which (Kyle, 2026-11-28: "class specific perk: {class name}").
  const perkOf = (id: ModId) => (Object.keys(CLASS_NAME) as HeroClass[]).filter((c) => modFits(id, c)).map((c) => CLASS_NAME[c]).join(', ');
  const mods = (it.mods ?? []).map((m) => {
    const use = !cls || !(m.id in MODS) || modFits(m.id, cls, kit);
    return `<div class="tr mod${use ? '' : ' nouse'}"><b>${barWords(MODS[m.id]?.name ?? m.id, cls)} ${modValue(m, grow)}${MOD_TEXT[m.id] ? ':' : ''}</b> ${barWords(MOD_TEXT[m.id] ?? '', cls)}${use ? '' : ` <i>${CARDW.noUse(perkOf(m.id))}</i>`}</div>`;
  });
  const traits = it.traits.map((k) => `<div class="tr"><b>${barWords(TRAITS[k].name, cls)}:</b> ${traitText(k, cls)}</div>`);
  if (it.edge && it.edge.jobs > 0) traits.push(`<div class="tr"><b>${EDGEW.card(it.edge.el, it.edge.jobs, gradeOf(it))}</b></div>`);
  // Its plus as pips, and what the plus adds (forgeview.ts).
  const plus = plusOf(it) ? [`<div class="tr plus"><b>${CARDW.plus(plusOf(it))}</b> ${plusPips(plusOf(it))} ${plusLine(it)}</div>`] : [];
  // Struck well at the anvil (shared/forgestrike.ts): how much more its upgrades count for.
  const tp = it.level ? Math.round((temperOf(it) / it.level) * 100) : 0;
  if (tp > 0) traits.push(`<div class="tr"><b>${ANVILW.cardRow}:</b> ${ANVILW.cardText(tp)}</div>`);
  // The rare three wear their chip filled in; HUNGRY's darkest of all (ui.css).
  const chip = RARE.includes(it.quality) ? ` rare ${it.quality}` : '';
  // Its item level beside the tier (shared/itemlevel.ts): where it dropped, read from its points if it's from before levels.
  // `LV 7 +2`: where it dropped, then Halvard's pluses on top (the name drops its own +2 here).
  const lvp = `LV ${ilvlOf(it)}${plusOf(it) ? ' +' + plusOf(it) : ''}`;
  // Riteborn's card (Kyle, 2026-11-28): the name in its tier's colour, the kind under it, then dotted rules between
  // what it is, what's on it, what wearing it changes, and its own line last.
  const kind = s === 'weapon' ? WEAPONS[it.kit ?? 'sword'].name : PACKW[s === 'armor' ? 'body' : s];
  const rule = '<hr class="dots">', base = (it.bound ? `<div class="tr"><b>SOULBOUND:</b> ${CARDW.bound}</div>` : '') + own + (how ? `<div class="how">${how}</div>` : '');
  const on = [...plus, ...mods, ...traits].join('') + (it.cost ? labelRows([[CARDW.cost, costText(it.cost, cls)]], 'hungry') : '') +
    (it.hungry ? hungryRows(it.hungry as HungryId, cls) : '') + (mods.length + traits.length || it.hungry ? '' : `<div class="tr">Plain. No modifiers.</div>`);
  return `<div class="icard" style="--t:${itemCol(it)}"><div class="card-head" style="--t:${itemCol(it)}"><b>${itemName(it).replace(/ \+\d+$/, '')}</b>` +
    `<div class="kind"><span class="chip${chip}">${isUnique(it) ? LOOTW.title : t.name}</span><span class="kw">${kind}</span><span class="ilv">${lvp}</span></div></div>` +
    rule + (base ? base + rule : '') + on + (vs ? rule + vs : '') + (uniqueLine(it) ? rule + `<div class="uline">${uniqueLine(it)}</div>` : '') + '</div>';
}

/** A potion: EFFECT, LASTS, and THROWN for a flask. */
export const potionRows = (id: PotionId, cls?: HeroClass): string =>
  labelRows([['EFFECT', barWords(POTIONS[id].text, cls)], ['LASTS', LASTS[id] ? `${LASTS[id]} s` : ''], ['USE', POTIONS[id].thrown ? 'Thrown where you aim' : 'Drink']]);
/** Hungry gear's bargain, GIFT then COST, in its red rows. */
export const hungryRows = (id: HungryId, cls?: HeroClass): string =>
  labelRows([['GIFT', barWords(HUNGRY[id].gift, cls)], ['COST', barWords(HUNGRY[id].cost, cls)]], 'hungry');

/** The hero sheet: every number, as worn. */
export const heroSheet = (h: Hero) => '<div class="cmp sheet">' + sheet(worn(h)).filter((r) => shown(r, h.weapon) && !(r.label === 'CRIT CHANCE' && !r.v)).map((r) => `<div><span>${r.label}</span><b>${fmt(r)}</b></div>`).join('') + '</div>';
