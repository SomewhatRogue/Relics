// The worn four: head, hands, feet, neck (docs/design/paper-doll.md; Kyle 2026-11-28).
import { beforeEach, describe, expect, it } from 'vitest';
import { Game } from '../src/client/game';
import { moveOf } from '../src/client/packmoves';
import { keepKit } from '../src/client/keepkit';
import { SHARE, budget } from '../src/shared/budget';
import { gearStats, rollGear } from '../src/shared/gear';
import { TREASURE, itemName } from '../src/shared/loot';
import { modPool } from '../src/shared/mods';
import { Rng } from '../src/shared/rng';
import { cleanItem } from '../src/shared/trade';
import { WORN_SLOTS } from '../src/shared/worn';
import { GEAR, applyGear } from '../src/sim/pack';
import { statsOf } from '../src/sim/gearstats';

const store = new Map<string, string>();
(globalThis as unknown as { localStorage: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
beforeEach(() => store.clear());

describe('the worn four', () => {
  it('roll with their names, weights, pools and a share of the points', () => {
    const rng = new Rng(9);
    expect(itemName(rollGear(rng, 'ROGUE', 'fine', 'head', undefined, 'light'))).toContain('HOODED CLOAK');
    expect(itemName(rollGear(rng, 'WARRIOR', 'fine', 'head', undefined, 'heavy'))).toContain('HELM');
    expect(itemName(rollGear(rng, 'WARRIOR', 'fine', 'hands', undefined, 'heavy'))).toContain('GAUNTLETS');
    expect(itemName(rollGear(rng, 'RANGER', 'fine', 'feet', undefined, 'light'))).toContain('BOOTS');
    const neck = rollGear(rng, 'MAGE', 'forged', 'neck');
    expect(itemName(neck)).toContain('AMULET');
    expect(neck.armor).toBeUndefined();
    for (const s of WORN_SLOTS) {
      const it = rollGear(rng, 'HEALER', 'forged', s);
      const pool = modPool(s, 'HEALER', undefined, it.armor);
      for (const m of it.mods ?? []) expect(pool).toContain(m.id);
      expect(budget('forged', s, it.armor)).toBeCloseTo(budget('forged', 'legs', it.armor) * (SHARE[s]! / SHARE.legs!), 5);
    }
    // Weapons still drop most; the slot weights still add up.
    expect(TREASURE.slots.reduce((t, [, p]) => t + p, 0)).toBeCloseTo(1, 5);
  });

  it('add their modifiers to what you wear', () => {
    const helm = { slot: 'head', armor: 'heavy', quality: 'fine', traits: [], mods: [{ id: 'health', v: 5 }], level: 0 } as const;
    const base = gearStats(undefined, null), on = gearStats(undefined, null, [], null, 'WARRIOR', [{ ...helm, traits: [], mods: [...helm.mods] }]);
    expect(on.health - base.health).toBeCloseTo(5, 5);
  });

  it('go on from the pack, come off into it, count in the fight and stay in the save', () => {
    const g = new Game();
    g.create('WARRIOR', 'stray');
    g.skipWood();
    const h = g.hero, rng = new Rng(4);
    const helm = { ...rollGear(rng, 'WARRIOR', 'fine', 'head', undefined, 'heavy'), mods: [{ id: 'health' as const, v: 6 }] };
    const boots = rollGear(rng, 'WARRIOR', 'fine', 'feet', undefined, 'heavy');
    h.bag = [helm, boots];
    expect(moveOf(h, 'bag:0', 'head')).toEqual([GEAR.equip, 0]);
    expect(moveOf(h, 'bag:0', 'feet')).toBeNull();
    expect(moveOf(h, 'bag:1', 'feet')).toEqual([GEAR.equip, 1]);
    const before = statsOf(h).health;
    applyGear(h, GEAR.equip, 0, []);
    expect(h.worn?.head).toBe(helm);
    expect(statsOf(h).health - before).toBeCloseTo(6, 5);
    // A second helm swaps the first into the pack.
    const helm2 = rollGear(rng, 'WARRIOR', 'fine', 'head', undefined, 'heavy');
    h.bag.push(helm2);
    applyGear(h, GEAR.equip, h.bag.length - 1, []);
    expect(h.worn?.head).toBe(helm2);
    expect(h.bag).toContain(helm);
    // Kept in the save.
    expect(keepKit(g.profile, h, true)).toBe(true);
    expect(g.profile.worn?.head?.quality).toBe(helm2.quality);
    // Dragged off into the pack.
    const m = moveOf(h, 'head', 'bag')!;
    expect(m).toEqual([GEAR.unwear, WORN_SLOTS.indexOf('head')]);
    applyGear(h, m[0], m[1], []);
    expect(h.worn?.head).toBeUndefined();
    expect(h.bag).toContain(helm2);
  });

  it('can be traded between browsers', () => {
    const it = { ...rollGear(new Rng(2), 'ROGUE', 'fine', 'hands', undefined, 'light'), ledger: 'abc12345' };
    expect(cleanItem(it)?.slot).toBe('hands');
    expect(cleanItem({ ...it, armor: 'gold' })).toBeNull();
  });
});
