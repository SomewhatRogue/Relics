# Guardrails

## 2026-12-15: the hard rules as checks, and a verification skill

Kyle asked to run the agent-guardrails audit (from Lauren Tan's talk on trusting agents) on Relic and
put the first changes in.

- `scripts/guards.mjs`, `npm run guards`, a CI step before tsc. It fails on: an em dash in any text file
  (tests that check a line has none are fine); `Math.random` in `src/sim` or `src/shared` code;
  `src/shared` importing `src/client` or a value from `src/sim`, `src/sim` importing `src/client`, browser
  APIs in either; an outside URL in `src/`. Comments are skipped for the code rules. Two exceptions in
  `ALLOW`, with reasons: `heroId` (progress.ts) and `drawNames` (names.ts). The repo passed clean; a planted
  file trips all five rules.
- `.claude/skills/verify-relic/SKILL.md`: how to launch, the hooks, a feature map (the query that opens
  every place), and turning a vague report into a reproduction. `scripts/verify.cjs` opens any query on a
  phone and a laptop and brings back shots, state and page errors (exit 1 on errors). Tried on
  `?hero=WARRIOR&land=tollan` and the forge panel: both clean.
- CLAUDE.md: `npm run guards` in the checking order and the loop, and the skill named there.

Not done, for Kyle to call: the code carries about 930 history comments ("Kyle, 2026-11-05: ...") that
repeat what the decision logs hold; the talk bans such comments. Files over 200 lines (77 of 1,617) are
left soft: a hard cap would block every chat's small edits to the shared files.

(Claude Opus 5.5)

Found on the way: CI on main has been red since at least 2026-12-09, so nothing it checks is holding.
Failing before this push and still failing: `perfparity.sim.test.ts` (field-hunt differs by tick 475),
`hempen.test.ts` (staff d4 doesn't win alone), `exped.test.ts` (the Barrowfields packs). New in this run,
with no game code changed: `rarity.test.ts` (1.2585, bar 1.25), likely tied to the date. The guards step
passes. Owners per the board (Gear: rarity; the perf and boss tests' chats) should get main green; until
then a red CI tells no one anything. (Claude Opus 5.5)
