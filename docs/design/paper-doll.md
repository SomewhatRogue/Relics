# The paper doll: more pieces, worn where they go, and seen on you

Kyle, 2026-11-28, after Riteborn's posts: "I'd like the items layout to look more like this as far as pieces and where
they go. I also want changing armor, helmet etc to change your character look", and its item card "is a much better
way to show item attributes and stats". Picks: all four new pieces (helmet, boots, gloves, amulet), the helmet "more
like a cloak top, or show cloak or helm as the option, since a lot of classes just have a hood"; looks by weight and
tier first. Written by Claude Opus 5.5 (General chat).

## The pieces

| Slot | Light | Medium | Heavy | Leans to |
| --- | --- | --- | --- | --- |
| HEAD | HOOD (drawn as a cloak's top) | MAIL COIF | HELM | health, toughness; a hood stamina and dodge |
| BODY | LEATHERS | MAIL SHIRT | PLATE | as now |
| HANDS | GLOVES | MAIL MITTENS | GAUNTLETS | damage, quickness, crit, block |
| LEGS | as now | | | |
| FEET | BOOTS | SHOD BOOTS | SABATONS | speed, dodge recharge, stamina |
| NECK | PENDANT (no weight) | | | spell power, healing, cheaper spells, crit, health |
| RINGS | two, as now | | | |

Each is a share of a body piece's points (legs and head a half, hands and feet two fifths, the pendant three fifths), so
a full kit is stronger but no one piece outweighs the body. Only the BODY sets the armour's weight (speed, dodge, how
much a blow takes); the rest give their modifiers. Treasure rolls them too, weapons still most often.

## Where they go (the pack)

A paper doll round the hero, as Riteborn's: HEAD over the hero, NECK beside it, BODY in the middle, HAND on the left
and the RELIC on the right, HANDS and a RING each side of the waist, LEGS under the body, FEET at the bottom, the potion
BELT under all. The pack's squares beside it as now.

## The card

Riteborn's: the name in its tier's colour, the kind under it ("RARE HELMET"), a dotted rule, the base line (ARMOUR,
ITEM LEVEL), a rule, each modifier on its own line in blue, a rule, then **IF YOU EQUIP THIS (VS WORN)** with every
number that changes, a green up arrow or a red down one, and the flavour line last. Side by side with what's worn.

## How you look

The BODY's weight and tier dress the hero: leathers, mail or plate over the class's clothes, trimmed by tier (iron, then
the tier's colour on its edges, gold for touched and turning, black and red for hungry). HEAD: a hood, a coif or a
helm (an option: SHOW HOOD / HELM off keeps the class's own head). HANDS, LEGS and FEET colour the limbs by weight.
Both views (drawn into the hero's art, so the 2.5D cards carry it).

## Slices

1. Rules: the slots, their rolls, names and points, what they add (gearStats), wearing and taking off (sim/pack.ts),
   saved with the hero. Tests. **In, 2026-11-28.**
2. The pack's paper doll and the new card. **In, 2026-11-28:** the doll as above (BODY sits right of the hero, the
   hero's picture is the middle); the card has the compare inside it, what's worn there now folded under WORN NOW.
3. The look on the hero (body, head, hands, legs, feet), the head option. **In, 2026-11-28** (client/wornlook.ts:
   hood, coif, helm; gloves, mittens, gauntlets; boots, shod boots, sabatons; SHOW / HIDE on the head's card).
4. Their pictures in the pack (**in**, client/wornicons.ts) and on the floor (next).

## Names (lore keeper, 2026-11-28)

HOOD not HOODED CLOAK (a cloak reads as a body piece); MAIL MITTENS; PENDANT not AMULET (an amulet is a charm, and
anything with power in Wickhold is a relic or the church's: a pendant carries modifiers only, and never touches the
Want unless it's hungry). The hands' square says GLOVES (HANDS beside HAND misreads). The card's header: IF YOU WEAR
THIS INSTEAD. Mail and plate for head, hands and feet are Halvard's remelted steel or pre-war, like the rest. For
Kyle: a hero reaches Wickhold in Hew's boots (story bible), so a starting HEW'S BOOTS could come later.
