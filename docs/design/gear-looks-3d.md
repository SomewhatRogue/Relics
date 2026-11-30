# Gear you can see, on the jointed figures

Kyle, 2026-11-29: "lets fix heroe looks ditto armor pieces", after asking whether armour can change the look and keep
the pixel style. Gear looks (docs/design/gear-looks.md, docs/design/paper-doll.md) is in on the flat figures; the
2.5D view's jointed figures (docs/decisions/jointed-figures.md) ignore it. This puts the same pieces on them.

## What shows

The same reading as the flat figures (`shared/gearlook.ts`: `wornLook`, `legsLook`, `headLook`, `handsLook`,
`feetLook`, `ringLook`), so a friend's packed look, a kept look and a swap mid-fight all show the same. By weight:

- **Body**: heavy, plate pauldrons on both shoulders and a plate gorget; medium, a mail mantle over the shoulders and
  neck; light, a leather collar and leather bracers.
- **Legs**: heavy, greaves with a knee cop; medium, mail on the shins; light, leather wraps.
- **Head**: heavy, a closed helm with a slit; medium, a mail coif round an open face in shadow; light, a leather hood.
  A worn head piece replaces the look's own head (a hat, a hood, a helm, bare); none worn, the look's head shows.
- **Hands**: plate gauntlets, mail mittens, leather gloves. **Feet**: plate sabatons, shod boots, leather boots.
- **Ring**: a glint on the off hand in the tier's colour.

Tier tints every piece through the weapons' own table (`client/weaponlook.ts` `tintNum`), as the flat overlays do:
plain dull iron and plain leather, fine bright steel, forged dark steel; the cursed tiers blacken, and turning and
hungry plate carries the green veins, glowing. Named pieces show as their weight and tier for now (their own shapes
are `namedarmour.ts` on the flat figures: a later slice).

## How

- `three/armour3d.ts`: `wornOf(hero)`, `wornKey`, and `dress(figure, worn)`, adding each piece to the pivot it moves
  with (shoulders, forearms, head, shins, the neck on the body), each pivot's pieces fused in one draw (`bake3d.ts`).
- Your hero (`actors3d.ts`) and other players (`people3d.ts`) are dressed when made; the pool key carries `wornKey`,
  so a change of gear rebuilds the figure. The hero cards stay in the look alone.
- Drawing only. The room never reads it.

## Slices

1. Body, legs, head, hands, feet and the ring by weight and tier, every class. (This change.)
2. The named pieces' own shapes.
