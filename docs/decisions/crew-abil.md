# Crew log: the long draw and the Rogue unseen (branch crew-abil)

Kyle's yes to both is in docs/design/far-and-near.md. On the valley's maps only.

## 2026-12-24

**The long draw** (numbers `shared/ranger.ts` LONG_DRAW, rules `sim/longdraw.ts`).
- Hold the longbow past its full draw **while standing still**: 0.35 s after the flash the view goes in and she is rooted; 1.65 s later a second flash, the same flash, says the
  long shot is ready. With the stick pushed the bow is only drawn, and she walks as today, so nobody is rooted by accident on the run.
- 52 tiles, twice an ordinary arrow's 26. It flies twice as fast and lands 1.25 times a full draw; on the second flash 1.2 times again, with the sure crit and the blinding any
  perfect arrow has. Let go early it is an ordinary full arrow. Held on it tires as the bow always has, but counted from the second flash. A dodge or a hit loses it.
- **It is the bow's own hold, not a new act.** `sight` is the act's own clock when the view went in, so a friend's screen, a hand-over and the drawing read the same thing.
- Goblins were asleep past 42 tiles, so an arrow would have gone through statues: a Ranger looking down an arrow wakes them out to 64, and for 8 s after it flies.
- **The camera still never turns** (`three/longview3d.ts`). It is put on the arrow's line, the lens narrows, and the picture is slid across, so nothing is seen from behind. From about 50
  degrees off north the view fades into the old lifted one, moved out along the arrow with her still in it. It stays 0.8 s to watch the shot go.
- **Turning it** (`client/longaim.ts`): thumb or mouse nudges, as if the arrow were a pole 420 pixels long. A hand that has not moved leaves it to the mark. Whoever the ring is on, the
  arrow is at.

**Unseen** (numbers `shared/skillkit.ts` UNSEEN, rules `sim/unseen.ts`, where `shared/vale/cover.ts`).
- Any Rogue, 2 s in cover without striking or being hit. It lasts till they strike, throw, use a skill that strikes, or lose any health. Quiet: a dash, Shadow Step, Vanish, a smoke bomb, a
  drink. A foe awake within 3 tiles and facing them holds the count at its last leaf.
- **Cover is one function**, `coverAt`: standing corn 0.3 inside its edge and off the trodden ways, a bush of 0.75 or more, long grass. `vale/grass.ts` grows its corn by the same sums.
- **Long grass is new.** What grew was knee high and hid nobody. About 1 part in 22 of the land now stands 1.4 tiles, in patches, never on a road, a field, a levelled place or at a trunk's foot.
- It counts as out of Vanish (`vanished` says both). A knife thrown out of it lands as an ambush **or** a backstab, whichever is the more, not the two multiplied: 30 by 2.2 by 2.5
  from eight tiles was too much. Of a fan of knives, only the middle one.
- **Whoever lost them** goes where it saw them last, looks about for 6 s, and goes back to rest; a boss looks for good. Without that they stood like posts, as Vanish has no limit here.
- Lurkers, the shield line, the horn, a called camp, pack rushes and bosses' choice of hero asked who was near and not who was seen: they leave out the unseen now.

**Found on the way.** A field set to `undefined` is never sent, so a friend's screen kept the old value: a Rogue who struck out of a Vanish looked vanished there till it ran out. Fixed for
Vanish; the new fields end as `null`.

**Measured** (`npx tsx scripts/abil.ts`, 12 seeds, an average player, the real map; nobody fell).

| | Cleared in | First blood | Damage a second from the start |
| --- | --- | --- | --- |
| Longbow at a camp of five, 45 tiles off, level 3: today | 17.9 s | 6.6 s | 12.1 |
| with the long draw | 29.6 s (one seed not done in 60) | 4.5 s | 8.0 |
| the same at level 1: today, with | 20.5, 35.9 s | 7.0, 4.6 s | 9.4, 5.9 |
| Daggers into the reapers by the rye, level 3: today | 14.2 s | 6.7 s | 8.7 |
| going unseen first | 16.7 s | 9.5 s | 7.3 (17.8 from first blood, today 17.3) |
| the same at level 1: today, with | 15.4, 17.6 s | 7.2, 9.7 s | 7.2, 6.2 |

On one goblin at 18 tiles, on the beat every time: 47.5 a second today, 37.2 with the long draw. A phone player who never touches the arrow strikes the one marked 20 times in 20 at 34 and
at 45 tiles, wandering about its patch (`tests/longaim.test.ts`).

**The old maps** play to the byte as they did at 92b096e2 (every scene of `tests/perfparity.scenes.ts`, hashed every 5 ticks, both ways). Three tests fail here and failed there too:
`perfparity.sim` (field-hunt, tick 475), `exped` (waves as packs), `hempen` (staff Mage, clear time). `rarity` failed once in the whole run and passes by itself, both here and there.

Checks: `tests/longdraw`, `longaim`, `longview`, `unseen`, `abilwire`. Pictures: `node scripts/abil-look.cjs draw|hide`. Bots: `sim/bot/abilsee.ts`.

Claude Opus 5.6

**After its check** (Claude Opus 5.6, Dec 24). Nothing had to be fixed first; these were put right: the ring speaks for an unseen Rogue's tap, not the hold they are not making (it said in reach at 5.9 tiles, a tap
reaches 1.65 and gives them away); the arrow turns as far to the right as to the left on a phone, where ATTACK is by the edge of the glass (`FINE.swing`); no edge warning for a goblin that has lost you; an unseen hero
keeps a pale line, so you can find your own on dark grass; her hound is not drawn while the view is in down the arrow. Left: a long shot due east or south shows little of what it is aimed at; in the old view
(`&low=0`) the draw roots her with no view to show for it.
