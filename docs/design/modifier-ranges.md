# Modifier ranges: what a player feels, and how far gear may push it

Kyle, 2026-11-28: "Look into what is actually meaningful (time to full charge on a strong attack, attack speed
delay, stamina recovery, stamina drain, attack speed, etc) and come up with what modifiers could be and in what
range, to still keep it fun and fair." Research only; nothing here is built yet. Opus 5.5.

## 0. How to read this

- **The room steps 30 times a second** (`src/shared/tuning.ts:8`, `TICK = 1/30`), not 60. Every timing is
  judged in whole ticks of 33 ms, so a change smaller than one tick may move nothing at all. Below, "frames"
  means room ticks.
- **A felt step** is the smallest change a player notices: about 10% of a cycle for timings (and never under
  2 ticks), one fewer hit to kill a common goblin for damage, one more dodge or block from a full bar for
  stamina, one more blow survived for defence.
- **The common goblin** is the scrapper: 36 health, a 0.55 s stab wind-up for 8, walks 3.1 tiles a second,
  flinches at any hit (`tuning.ts:232-235`). The butcher: 260 health, a 1.0 s cleave for 30 and a 1.3 s striped
  slam for 40, walks 2.1 (`tuning.ts:225-230`). Damage spreads 15% either side (`tuning.ts:17`); counts below
  use the base hit.
- **Roll values** are worked from `src/shared/mods.ts:81` (points per modifier: FINE 13, FORGED 8, PRE-WAR 10,
  TOUCHED 9.7, TURNING 12), `MODS[id].per` (`mods.ts:34-54`), the slot shares (`budget.ts:37`) and light
  armour's lift of 9 points on a body piece (`budget.ts:26-32`). Every roll lands 0.8 to 1.2 of its middle
  (`mods.ts:161`). Values are the middle roll at item level 1.
- **Growth**: item level multiplies modifiers by 1.07 a level (`itemlevel.ts:24`): x1.31 at level 5, x1.84 at
  10, x3.62 at 20. Each plus adds 10% (`forgeplus.ts:20`), so +5 is x1.5. A roll that is dead at level 1 can be
  alive by level 8, and by then most caps bind. Both ends matter.

## 1. What a player feels, the base numbers, and the felt step

### Timing

| Thing | Base now (cite) | Felt step | Why |
| --- | --- | --- | --- |
| Swing speed (QUICKNESS) | Sword steps 0.10/0.09/0.16 s wind-up, 0.08 to 0.1 active, 0.2 to 0.36 recover (`weapons.ts:186-188`). Daggers 0.05 wind-up, 0.12 recover (`:234-237`). Greatsword 0.48/0.44 wind-up (`:203-204`). Mace 0.12/0.12/0.2 (`:314-316`). | **About 15% QUICKNESS** | A combo step's recovery is skipped when the next press is already in (`sim/hero.ts:373-376`), so mashing a combo costs wind-up plus active per step, and full recovery only on the last. In ticks per full combo: sword 31 at 0%, 29 at 5% and at 10%, 27 at 15%, 24 at 30%. Spear: 28, 28, 27, 26, 22. Mace: 33, 33, 32, 31, 26. Daggers: 27, 26, 25, 25, 20. So 5% moves the spear and mace not at all, 10% by one tick; 15% is the first value most kits feel. Landed hits also add 0.05 s of hitstop each (`tuning.ts:135`, `hero.ts:216`) that QUICKNESS never shortens, diluting it further. |
| Recovery after the last blow or a heavy | Sword finisher 0.36 s, greatsword overhead 0.6, longbow 0.45, mace smite 0.55 (`weapons.ts:188, 207, 250, 318`) | 0.1 s (3 ticks) | This is the window a goblin's wind-up can land in. QUICKNESS already cuts it (`hero.ts:61`). |
| Time to full charge (CHARGE SPEED) | 0.9 s default (`tuning.ts:95`); longbow 1.7, shortbow 0.5, crossbow 0.72, wand 0.5, staff 0.9, mace 1.2, rapier 1.5 (`weapons.ts:251, 265, 276, 289, 301, 319`) | **0.1 s**: 6% of a longbow, 11% of a staff, 20% of a shortbow or wand | A hold only counts as a hold after 0.18 s (`tuning.ts:95` `start`), and CHARGE SPEED does not shorten that part (`hero.ts:153, 310`). |
| Perfect window | 0.25 s after the flash (`loot.ts:31`); wand 0.12 (`weapons.ts:289`) | 1 tick (0.033 s): 28% of the wand's window | Only knacks touch it now (`sim/knacks.ts:14`). |
| Dodge recharge | Roll 1.1 s, jump 1.0, dash 0.35, blink 2.6, greatsword roll 1.4 (`weapons.ts:98, 107, 211, 242`; `mage.ts:34`) | 0.3 s on a blink, 0.1 s on a jump; nothing on a dash | No modifier or perk changes it (`hero.ts:480`, `client/ownhero.ts:263`). |

### Stamina (MAGIC for a Mage, FAITH for a Cleric)

| Thing | Base now (cite) | Felt step | Why |
| --- | --- | --- | --- |
| Max | 100 for all (`tuning.ts:26`) | +15 | One more scrapper block (19 each), about a third more dash. No modifier exists. |
| Regen | 34 a second; Mage 14; Cleric 12 (`tuning.ts:27, 30`; `cleric.ts:26`) | **+20%** | A roll costs 39; earning it back takes 0.6 s delay + 1.15 s regen = 1.75 s; +20% makes it 1.56 s (11%). The fixed delay dilutes regen. |
| Delay before regen | 0.6 s; Mage 2 s and every cast restarts it; Cleric 2 s; winded 1 s (`tuning.ts:28-34`, `hero.ts:225`) | 0.1 s on 0.6; 0.3 s on 2 | The most felt stamina lever for a Mage and Cleric. No modifier exists. |
| Per swing | Swings cost nothing (the only `spend` is the dodge, `hero.ts:514`; blocks `sim/blockhold.ts:21`, the smite hold `hero.ts:307`, spells `sim/spells.ts:23`) | n/a | A "stamina per swing" modifier would do nothing. |
| Per dodge | Kit cost x1.5 (`tuning.ts:149`): roll 39, jump 33, dash 45, blink 60, greatsword 51; plate x1.3 for Rogue and Ranger, x1.5 for a Mage (`burden.ts:20-26`) | **About 20%** | One more dodge from a full bar: a dash needs 26% less (2 to 3 dashes), a jump 24% (3 to 4), a blink 17% (1 to 2). Smaller cuts only shorten the refill. |
| Per block | 2.4 a point of damage x the kit's guardCost, softened past 12, never over 70 (`tuning.ts:101-114`, `blockhold.ts:21`). Sword: a scrapper stab 19, a butcher cleave 46. Greatsword x3. | **About 13%** | Scrapper blocks a bar: 5, and 6 needs 13% off. Butcher: 2, and 3 needs 28%. |

### Damage, defence, everything else

| Thing | Base now (cite) | Felt step | Why |
| --- | --- | --- | --- |
| Damage | Sword 11 a tap: 4 hits on a scrapper. Spear 10: 4. Greatsword 32: 2. Mace 13: 3. Ranger blade 8: 5. Wand spark 8: 5. Shortbow 13: 3 (`weapons.ts`) | **10 to 15%** | One fewer hit: sword needs 12 (+9%), Ranger blade and wand 9 (+12.5%), greatsword 36 (+13%), spear 12 (+20%). |
| Crit | 1.5x (`drills.ts:36`), and a crit goes through an ironhide's plate (`sim/combat.ts:104-106`) | 8 to 10% chance | About one more crit a combo of three; 5% is one in twenty hits, a 2.5% average. |
| Backstab | Daggers 2.5x from behind, 0.6x head on; others 1.25x (`weapons.ts:241`, `tuning.ts:129`) | 3% on daggers | 7 x 2.5 = 17.5 is three stabs on 36; 18 makes it two. |
| Reach | Sword 1.45 tiles, spear 2.3, greatsword 2.1, mace 1.2, daggers 1.15; a scrapper stabs to 1.35 (`weapons.ts`, `tuning.ts:234`) | 0.15 tiles (10% of a sword) | About half a hero's width (radius 0.32, `tuning.ts:23`). |
| Sweep | Sword 110 degrees, greatsword 210 to 240, mace 100 (`weapons.ts`) | 15 degrees (14% of a sword) | One more goblin caught in a crowd at the edge. |
| Knockback | Sword finisher 7, greatsword 9 to 14, a scrapper weighs 0.6 (`tuning.ts:233`); a slide over 5 into a wall slams (`tuning.ts:178`) | 20% | A slide you can see go further. |
| Health | 100 (`tuning.ts:22`) | +10 | One more scrapper stab (8), a third of a cleave (30). |
| Damage taken | Leathers 1, mail 0.88, plate 0.75 (`budget.ts:16-20`) | 8% less | 13 scrapper stabs to drop a hero become 14. |
| Walk speed | 4.4 x kit: Warrior 3.52, Rogue and Ranger 4.84, Mage 3.08, Cleric 3.26 (`tuning.ts:25`, `weapons.ts`); scrapper 3.1, butcher 2.1 | 6% | The QUICK FEET knack is 6% (`perks.ts:41`), a speed drill 5% (`drills.ts:27`). A Mage is slower than a scrapper. |
| Heals | Mace finisher heals 8, the smite 10, LIGHT 12 (`weapons.ts:316`, `cleric.ts:31`, `skillkit.ts:62`) | +25% (8 to 10) | One scrapper stab mended. |
| Spell power | Wand spark 8 (5 to kill a scrapper), staff hold 24 to 56 (`weapons.ts:286, 300`) | 12.5% | Spark 9 kills in 4. |
| Spell cost | Wand 20, staff 30, spellblade 35 (`mage.ts:11`) | **17%** | One more cast from a full bar: wand 5 to 6 needs 16.7 or less, staff 3 to 4 needs 25. |
| Skill and relic recharge | Stamp 14 s, volley 18, knives 12, fire ring 16, bomb 5, bell 5 (`skillkit.ts:10-62`, `relickit.ts:11-30`) | 10% | 1.4 s on a 14 s skill. Stun lock is already held off: one hero can stop the same goblin once in 6 s (`stuncap.ts`, `STUN_CAP`). |

## 2. Every current modifier: does it clear the felt step, is its cap fair, what it should be

Middle roll at item level 1, by tier FINE / FORGED / PRE-WAR / TOUCHED / TURNING. "Main" is a weapon, a
heavy body piece or a ring (all take the full points); a light body piece adds its lift, about 1.7x on a FINE
and 1.3x higher. "Small" is head and legs (0.5), neck (0.6), hands and feet (0.4). "Stack" is the most a full
TURNING set reaches at level 1 (worked from the pools, `mods.ts:94-128`).

Two things hold for every row:

1. **The caps are not the ceiling.** `gearStats` caps the gear sum (`gear.ts:173`), then adds item level and
   plus lifts to damage, toughness and health past the cap (`gear.ts:174-176`); `statsOf` then adds drills
   (`gearstats.ts:25`), knacks (`gearstats.ts:26, 49-53`) and the streak (`gearstats.ts:29-30`), all uncapped.
   Only the Mage's pace has a true ceiling (`gearstats.ts:32`, `MAGE_PACE.most` 0.1). Proposed caps below are
   for everything together.
2. **FORGED is the weakest per modifier** (8 points against FINE's 13, `mods.ts:81`): it has two modifiers, so
   each is smaller. That is where timing rolls die.

| Modifier | Rolls now (main / small) | Clears the felt step? | Cap now, fair? | Proposal |
| --- | --- | --- | --- | --- |
| QUICKNESS (`quick`) | Weapon 13 / 8 / 10 / 9.7 / 12%; hands 3 to 5%. Stack 20%. | **Near-dead** under 15%: a FORGED 8% moves the spear and mace no tick, a hands 4% nothing anywhere. | 0.3, plus 6% from knacks (`perks.ts:68, 87`). Fair: daggers at +36% still take 2 ticks of wind-up. A Mage in plate loses 0.25 after the cap (`gear.ts:187`). | Points worth less: `per` 1 to **0.65** (weapon 12 to 20%, hands 5 to 7%). Light hands only. Cap **0.3 with knacks counted**. Never shorten the last blow's or a heavy's recovery under 0.2 s (6 ticks), so a scrapper's 0.55 s stab begun mid-combo can still land. |
| CHARGE SPEED (`draw`) | Weapon 19 / 12 / 15 / 14 / 18%; light hands 5 to 8%. Held kits only (`mods.ts:88`). Stack 30%. | Alive on a longbow or staff (FORGED 12% is 0.2 s off a longbow). Weak on a shortbow or wand (0.06 s). | 0.5, plus knacks 12 to 15% (`perks.ts:42, 49, 70, 82, 95`). **Not fair at the top**: a wand at 0.62 total is full in 0.19 s, about when a hold first counts (0.18 s), so every hold lands on or near its perfect, and a wand perfect breaks a goblin's blow for half the magic (`mage.ts:20`). | Cap **0.5 with knacks counted**, and a floor: full charge never under **0.38 s** (start plus 0.2 s). Add the rapier (1.5 s lunge) and the mace (1.2 s smite) to `HELD_KITS`: their hold is their job and neither can roll it on the weapon now. |
| REACH (`reach`) | Weapon 16 / 10 / 12.5 / 12 / 15%. Stack 18% (weapon only). | Alive: 10% is 0.15 tiles on a sword, 1.5 tiles on a longbow. | 0.4. At 0.4 a sword (2.03) reaches as far as a greatsword (2.1). | Keep the rolls. Cap **0.3**, so each kit keeps its length. |
| SWEEP (`arc`) | Weapon 22 / 13 / 17 / 16 / 20%. | Alive (13% is 14 degrees on a sword). | 0.5: a greatsword's 240 becomes a full circle. | Keep the rolls. Cap **0.4** (greatsword 336 degrees). |
| FINISHER (`finisher`) | Weapon 26 / 16 / 20 / 19 / 24%. | Weak but alive: +22% on the sword's third blow is +10% a combo; a scrapper dies to the combo anyway. | 0.8, out of reach from one slot at level 1, reached at level 15 or so. | Keep the rolls. Cap **0.5**. |
| KNOCKBACK (`knock`) | Weapon 32 / 20 / 25 / 24 / 30%; hands 8 to 13%. Stack 50%. | Alive. | **No cap.** With growth it passes +250%: goblins slide out of the next blow's reach, so combos whiff, and wall slams (`tuning.ts:178`) stack free damage. | Cap **0.6**. |
| BACKSTAB (`backstab`) | Weapon and light hands, daggers only: 32 / 20 / 25 / 24 / 30%. Stack 50%. | Alive and cheap: 3% already turns daggers from 3 stabs to 2. | 1.0: daggers from behind at 5x, an ambush 2.2x on top (`tuning.ts:262`). | Cap **0.6** (still two stabs). |
| CRIT CHANCE (`crit`) | Weapon 9 / 5 / 7 / 6 / 8%; light body 15 / 8 / 10 / 8 / 10%; hands 2 to 3.5%; neck 3 to 5%. Stack 41 to 50%. | Hands and neck **dead** alone; weapon FORGED 5% weak. | 0.3, plus drills 21% (`drills.ts:28`) and the streak: 51%+ crits, and each goes through plate. | `per` 1.5 to **1.2** (weapon 7 to 11%). Off the hands. Cap **0.4 with drills counted**. |
| BLOCK (`guard`) | Weapon, heavy body, ring 19 / 12 / 15 / 14 / 18%; head and hands 5 to 10%. Stack 105%. | Main alive (13% is a sixth scrapper block); small alone dead. | 0.6, then EASY BLOCK multiplies (`blockhold.ts:21`): 0.3 of the cost. Fair: a striped blow still gets through, the guard still breaks. Binds by three pieces, so more rolls are wasted. | Keep cap 0.6. Its card line says "blocked hits hurt less", but a block costs no health (`tuning.ts:100`) and BLOCK is read only for stamina (`blockhold.ts:21`): say "blocking costs less stamina". |
| HEALING (`mending`) | Weapon and ring 16 / 10 / 12.5 / 12 / 15%; head and neck 5 to 10%. Stack 74%. | One piece under the felt 25%; a stack clears it. | **No cap** (`lantern.ts:19`, the lantern on top). | `per` 0.8 to **0.6** (13 to 22%). Cap **0.8**. |
| SPELL POWER (`spell`) | Weapon and ring 16 / 10 / 12.5 / 12 / 15%; neck 6 to 10%. Stack 65%. | Alive (12.5% turns a wand from 5 sparks to 4). It never lifts the staff's slash (`hero.ts:58`). | 0.5. Fair. | Keep. |
| CHEAPER SPELLS (`thrift`) | Weapon and ring 13 / 8 / 10 / 10 / 12%; neck 5 to 8%. Stack 52%. | Weak: one more cast wants 17%. | 0.4. Fair (a spell never free, `spells.ts:23`). | `per` 1 to **0.8** (10 to 15%). Keep cap. |
| HEALTH (`health`) | Heavy body and ring 22 / 13 / 17 / 16 / 20; small 5 to 13. Stack 121 to 138. | Alive on main; feet 5 below the felt 10. | **No cap.** With growth and lifts (`gear.ts:169`) a set passes +700 at level 20 +5, while goblins grow 30% health and 15% harm a step (`territory.ts:31`). This is where "unkillable" lives. | Cap **+150 from modifiers**, lifts and drills on top. |
| TOUGHNESS (`tough`) | Heavy body and ring 13 / 8 / 10 / 10 / 12%; small 3 to 6.5%. Stack 41 to 51%. | Main alive; one small piece alone under 8%. | 0.3, then armour's level and plus lifts after the cap (up to +0.2), then THICK SKIN (`perks.ts:40`): plate takes 0.35 of a blow. | Cap **0.4 with the lifts counted**: plate then takes no less than 0.45 with the knack. |
| STAMINA RECOVERY (`breath`) | Body 16 to 44% (light lift), ring 26 / 16 / 20 / 19 / 24%, small 6 to 15%. Stack 134 to 147%. | Main alive (20% felt), small alone weak. | 0.6, binds by three pieces, then drills +39% (`drills.ts:29`) and the Mage's knack +25% (`perks.ts:85`): +124%. With DODGE COST capped, a Rogue earns a dash back every 1.0 s (0.6 delay + 27 / 68). That is the edge. | Cap **0.8 with drills and knacks counted**: a capped Rogue's dash every 1.04 s at best, never faster than once a second. |
| SPEED (`foot`) | Body 8 to 22%, ring 13 / 8 / 10 / 10 / 12%, small 3 to 8%. Stack 60 to 66%. | Alive. | 0.25, then drills 15%, QUICK FEET 6% and the streak multiply on (`gearstats.ts:25, 51`): a Rogue near 7.4 tiles a second, 2.4x a scrapper. Kiting stops being a choice. A Mage is held at +10% anyway (`gearstats.ts:32`), so for a Mage everything past 10% is **dead**. | Cap the whole pace at **+35%** (as `MAGE_PACE` does). Leave SPEED off a Mage's rolls (`modFits`, `mods.ts:134`). |
| DODGE COST (`dodge`) | Light body 21 to 37%, ring 13 to 22%, legs and head 7 to 11%, feet 5 to 9%. Stack 112%. | Light body and ring alive; small pieces alone **under** the felt 20%. A FINE light body nearly caps it alone (37%). | 0.4. Fair with the breath ceiling above. Knacks LIGHT DASH and LIGHT BLINK multiply on (`knacks.ts:20`). | Keep cap 0.4. Small-slot rolls are fine as part of a stack. |
| SKILL RECHARGE (`focus`) | Ring 16 / 10 / 12.5 / 12 / 15%; head and neck 5 to 10%. Stack 56%. | Alive. | 0.4, then QUICK RECHARGE +0.2 past the cap (`perks.ts:45`) and the skill drill x0.76 (`hero.ts:293`): a skill at 30% of its wait, a bomb every 1.5 s. The stun cap stops a lock; the damage still piles. | Cap **0.5 with knacks counted**; the drill stays its own. |
| DAMAGE (`damage`) | Ring 11 / 7 / 8 / 8 / 10%; hands 3 to 4%. Never on a weapon (`mods.ts:11`). Stack 29%. | Rings alive at FINE and TURNING; hands **dead** alone. | 0.5; weapon lifts past it (up to +107% at level 20 +5, `gear.ts:168`) and drills +24%. That is growth meant to match tougher goblins; leave it. | Off medium hands (keep heavy hands). Cap 0.5 on modifiers. |

**Dead now, not modifiers but promised:** the knacks QUICK JUMP and QUICK BLINK ("Jump recharges 20% faster",
`perks.ts:52, 76`) give `fx.dodge`. `withKnacks` adds it to `s.dodge` (`gearstats.ts:50`), but the dodge's cost
was already worked out inside `gearStats` (`gear.ts:189`) and nothing reads `s.dodge` after, and nothing ever
shortened a dodge's recharge (`hero.ts:480`). Both knacks do nothing, the way DODGE RECHARGE did nothing.

## 3. Modifiers worth adding

| New modifier | What it moves | Felt step | Range a roll (middle, main slot) | Cap | Rolls on |
| --- | --- | --- | --- | --- | --- |
| **SECOND WIND** (regen delay) | `HERO.regenDelay`, `magicDelay`, `FAITH.delay` (`hero.ts:225`) | 0.1 s on 0.6; 0.3 s on 2 | 15 to 25% shorter | 40% (a Mage's wait 1.2 s) | Head (light), neck, legs. One of NOT_WITH_SPEED (`mods.ts:166`). Worth most to a Mage and Cleric. |
| **DODGE RECHARGE**, wired this time | the cooldown in `canRoll` (`hero.ts:480`) and the friend's own copy (`client/ownhero.ts:263`) | 0.3 s on a blink, 0.1 s on a jump | 12 to 20% sooner | 35% (blink 1.7 s, jump 0.65 s) | Light body, feet, rings; **Mage and Ranger only** (a dash's 0.35 s is too short to feel). Point QUICK JUMP and QUICK BLINK at it. |
| **ENDURANCE** (max stamina) | `HERO.stamina` (`tuning.ts:26`), read also by `breathCap` (`brandy.ts:13`) and the stand-up refill (`hero.ts:234`) | +15 | +10 to +20 | +40 | Medium and heavy body, legs, neck. Gives a Warrior a sixth block, a Rogue a third dash. |
| **STEADY HOLD** (perfect window) | `releaseWindow` (`knacks.ts:14`), and the longbow's steady time (`tire.after`, `weapons.ts:252`) | 1 tick (0.033 s); 0.5 s of longbow steadiness | +0.03 to +0.05 s; longbow +0.5 s | +0.1 s; longbow +1.5 s | Held kits' weapons and light hands. Kyle's "charge hold time". |
| **STAGGER** (how long your stuns and staggers hold) | a blow's stun and stagger times (`stun` in `weapons.ts`, the shield bash, the flail's daze) | 0.2 s | 15 to 25% longer | 40% | Breaker kits, mace, flail, sword and spear (their bash). The stun cap (`STUN_CAP.every` 6 s) keeps it from locking a goblin. |

Not worth adding now: **stamina per swing** (swings cost none, `hero.ts:514` is the only spend on the hero's
turn); **recovery after a swing** on its own (QUICKNESS already cuts it, and combo steps skip it,
`hero.ts:373-376`); **hurt stagger** for the hero (0.25 s, `tuning.ts:169`, already guarded by `STAGGER.guard`
1 s, `tuning.ts:175`: a cut of 30% is 2 ticks, barely felt).

## 4. What to change first (biggest win first)

1. **One ceiling for everything.** Apply each cap after drills, knacks, streak and the item-level lifts
   (`gearstats.ts:25-30`, `gear.ts:174-176`), at the values in section 2, and give HEALTH (+150), KNOCKBACK (0.6)
   and HEALING (0.8) caps. This is where unkillable, uncatchable and infinite-dodge come from late on.
2. **Make timing rolls clear a tick.** QUICKNESS `per` 0.65, CRIT 1.2, CHEAPER SPELLS 0.8, HEALING 0.6, so a
   FORGED weapon's QUICKNESS is 12% (felt) and not 8% (no tick moved on a spear or mace).
3. **Fix QUICK JUMP and QUICK BLINK** (`perks.ts:52, 76`): add DODGE RECHARGE (Mage and Ranger), wire it in
   `canRoll` and `client/ownhero.ts:263`, and point both knacks at it.
4. **A floor on full charge** of 0.38 s, so a stacked wand cannot land a perfect on every hold; add the rapier
   and mace to `HELD_KITS`.
5. **Trim rolls that can never matter**: SPEED off a Mage (held at +10%), CRIT and medium DAMAGE off the hands,
   and the BLOCK card line.
6. **Add SECOND WIND**, the stamina lever a Mage and Cleric feel most (a 2 s wait), then ENDURANCE.
