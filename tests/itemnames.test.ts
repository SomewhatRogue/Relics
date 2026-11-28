// Gear names from their modifiers (shared/itemnames.ts; Kyle, 2026-11-28).
import { describe, expect, it } from 'vitest';
import { gearName } from '../src/shared/itemnames';
import { itemName } from '../src/shared/loot';

describe('gear names', () => {
  it('dress a piece by its tier and modifiers', () => {
    const m = [{ id: 'tough' }, { id: 'foot' }];
    expect(gearName('plain', [], 'HELM')).toBe('HELM');
    expect(gearName('fine', m, 'HELM')).toBe('HELM');
    expect(gearName('forged', m, 'HELM')).toBe('STOUT HELM');
    expect(gearName('tolmouth', m, 'HELM')).toBe('HELM OF THE ANVIL');
    expect(gearName('touched', m, 'GAUNTLETS')).toBe('STOUT GAUNTLETS OF THE ROAD');
    expect(gearName('turning', [{ id: 'spell' }, { id: 'thrift' }], 'WAND', 'EMBER')).toBe('EMBER WAND OF THE CANDLE END');
  });
  it('show in itemName with the level after', () => {
    const it = { slot: 'head', armor: 'heavy', quality: 'forged', traits: [], mods: [{ id: 'health', v: 4 }], level: 2 } as const;
    expect(itemName({ ...it, traits: [], mods: [...it.mods] })).toBe('HALE HELM +2');
  });
});
