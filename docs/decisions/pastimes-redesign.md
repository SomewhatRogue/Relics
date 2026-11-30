# Fishing and arm-wrestling, redone: decisions

The spec is docs/design/pastimes-redesign.md. Signed Claude Opus 5.5.

## 2026-11-29: slice 0, a fish for the road

- **Kyle:** "Fishing is unpaid but maybe gives you a damage or health or stamina bonus depending on the fish, and the
  amount of buff and duration in missions depends on size. Only one active at once."
- `shared/fishmeal.ts`: the kind sets the stat (pike and perch damage; carp, tench and bream max health; roach, rudd
  and the eel stamina), the size for its kind sets how much (damage +4% to +12%, max health +8 to +30, stamina +8%
  to +25%) and the jobs it lasts (one, two, three). "Duration in missions" read as whole jobs: easy to make it time
  within a job instead.
- Kept on the save (`Profile.meal`), one at a time. A job's start (`Game.startJob`, `startRemote`, not a guest
  following again mid-job) spends one; the fish rides the input that job (`Intent.meal`, as the Deep's marks) and the
  hero takes it on (`sim/deepmarks.ts`), added in `sim/gearstats.ts` (health refitted when it changes).
- The landed card offers KEEP IT or PUT IT BACK, says what it gives and warns when another is kept; the pack's foot
  shows it (`client/mealrow.ts`). Lines through the lore keeper and the line editor.
- The record board stays the town's own Best in Wickhold.
- Tests: `tests/fishmeal.test.ts`.
