# Copy pass 4: the humanizer pass (2026-12-14)

Kyle asked for a one-time pass over Relic's player-facing writing with the humanizer stack
(blader/humanizer v5 for words, structural-humanizer for shape, grounded in the StoryScope study),
after liking three sample edits. Kyle's go-ahead covers the small edits in other chats' words files below.

## What was read

All 1,080 prose strings in `src/` (about 18,700 words), pulled out with a tokenizer. The mechanical
scanners found almost nothing: no em dashes, no "it's not X, it's Y", one "deep dive". The writing is
already plain and specific, so the pass is small on purpose. Instructions, labels and tips were left
alone (already plain). Lines in `docs/kyle-copy-ok.txt` and the class-card blurbs (Kyle's own words)
were not touched.

## The five lines changed

| File | Who | Tell removed | Now |
|---|---|---|---|
| `client/rumours.ts` | a rumour | stated lesson ("Take a friend"), stock "too quiet" | My da walked home through Hangman's Wood every night for twenty years, and all he ever said about it was that it was quiet. Then one night he didn't come home. Mam still leaves the back door off the latch. |
| `client/questwords.ts` | Whisper, Rogue's board line | same skeleton as the other classes' board lines | Your name's on the board in Hollis's hand, and he'll be stood by it all morning waiting to see if you can read. |
| `client/keepingwords.ts` | Dorcas, the Keeping's greet | a line that explains the scene's meaning | Come in, duck, mind the step, it's wet, and the kettle's on, and put that down before you drop it. |
| `shared/mendlines.ts` | Dunn, lanes cleared | stock "matters more than you'd think" | Lanes are clear enough to run down now. The night they came over the wall it took me a quarter hour to get from the gate to the east stretch, and I've never forgiven the carts. |
| `shared/mendlines.ts` | Perrin, evening | quiet reverent closer | Sit, if you like. Wenna's gone home, so you'll get some peace. |

## Looked at and kept

- Odric's Lantern line ("it does the giver good, more than you'd think"): it reads like filler but is a
  quiet hint at what the Lantern feeds on (story bible, "What only we know"). Kept.
- The rumours' short kicker endings: house voice (prose-notes.md, jokes land at the end). Kept.
- Two tips in `client/main.ts` say relics come from DEEP jobs' butchers; relics.md now has them won
  from bosses once each. Possibly stale; not copy, so left for the Relics chat to check.

## Checks

One lore-keeper and line-editor review (a Sonnet reviewer following both briefs; the named agents
weren't available in this session): ON THEME, no giveaways; the line editor joined the Keeping's
greet into one run. Note from it: Wenna is the joke in both of Perrin's bench lines; don't add a third.
`npm run check` clean; the touched tests (keeping, errandtalk, publicworks, mend, heroquests) pass.

Signed: Claude Opus 5.5
