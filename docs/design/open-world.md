# The valley: Relic as one open world

Kyle, 2026-12-24: "I'm fine with you taking what had been as an mvp and building this the right way if that's better. Most of the maps are
interesting and built out but not necessarily made for this and were made with more constraints. I think we should be thinking about this as a
bigger world project / openworld potentially."

**Kyle, later the same day: he likes it, and wants everything remade: the art in one new style at true size (valley-look.md, first piece in), and
full new maps and story (valley-map.md). Where this page's sizes, regions or order differ from those two, they are right.**

A proposal by Claude Opus 5.6. Names are the bible's; how the places lie to each other is new and goes to
the lore keeper (the bible says the way from Lowfurrow to the Copperdeep is never named or mapped).

## The idea

One valley, no loading screens. You walk out of Wickhold's north gate and everything you can see, you can walk to. Seen through the low view
(docs/design/low-view.md). Kyle's focus of 2026-12-23 is what it is for: the joy of discovery, story, and finding better things.

- **The town is at the south end and the world goes north.** The camera never turns, so walking out is looking at where you're going, and every
  door, face and landmark is built to be seen from the south. Coming home is the way station's quick travel.
- **Always something ahead.** From any open ground you can see one or two landmarks and one small thing that wants a look.
- **It remembers.** A camp cleared, a station lit, a bridge mended and a chest opened stay that way for you.
- **Places, not postings.** A job, a boss or an instance has a door in the world, found by walking or by a word in town. The board becomes news of
  what's out there. Past the door, today's map and today's camera, so those stay as they are.

## The ground

About 400 tiles wide and 640 deep, some six times the three lands today put together (84x144, 90x150, 96x160). At 4.4 tiles a second that's
about two and a half minutes end to end without stopping. Grown a region at a time, each finished before the next.

| Region | Where | For | Seen from afar | Has already |
| --- | --- | --- | --- | --- |
| Wickhold | South edge | Home | The Lantern | Town as it is, its lanes opened out |
| The Barrowfields | North of the gate | Levels 1 to 4 | The tithe barn, a burning mill | The North Fields, Lowfurrow, Tollan's Farm |
| Greyhollow | North west | 3 to 7 | The great oak | The High Wood, Hangman's Wood, Sallow Carr |
| Fenmere | North east, the river | 5 to 8 | The mill town over the water | The Fen, Fennick Ford |
| Copperdeep | Far north, high ground | 7 and up | The headframe, then Coldscar on its crag | The Shafts, the Open Cut, Coldscar (the atlas) |

Danger is by place, not by your level: you can walk somewhere too hard for you, and you can see that it is.

## What is kept, what is rebuilt

| Kept | Rebuilt |
| --- | --- |
| The fight: classes, weapons, goblins, bosses, all the rules and their tests | How ground is made and drawn: pieces that come and go round you |
| Online play, saves, gear, relics, the forge, trading | The land itself, laid for the low view |
| Quests, people, story, voices, sounds | Trips that start the land afresh each time: it remembers instead |
| Jobs, instances, the Deep, behind their doors | The four lands and six territory maps: left behind, their story beats kept |
| The crisp figures, the item screens to come | The land map, which fills in as you walk |

**Still a web page.** The link you text a friend is worth more than what another engine would give, and the fight and online play are the most
tested part of the game.

## Why today's maps can't simply be joined

- A land is made whole, in one go: 3.3 to 3.7 s in the test browser (no graphics card), which is what the screen between lands hides.
- Its floor is one picture, 20 by 8 pixels a tile, drawn for a tilted view: close to the low camera it is stretched. At 20 by 20 the whole valley
  would be some 400 MB of picture. So: pieces of 32 by 32 tiles, about 1.6 MB each, built a little a frame, the nearest 40 or so kept.
- Every goblin is in the room from the start. They already doze past 30 tiles; in the valley a camp is only put down when someone is near.
- What already works: a 150x150 test map with 150 goblins ran cheaper than Fenmere (2026-11-11), and friends are only sent what's near them.

## Friends

The party shares one valley, the leader's, and can split up in it. First version: friends only, as now. A party spread across the valley is more
work for the phone that runs it, which makes the game server (docs/design/game-server.md) matter more. Strangers in the same valley need it.

## Slices

0. **Prove it.** An empty valley at full size, grass and trees only, walked end to end in the low view on the test page. Done when no frame
   while walking builds for more than 8 ms in the slowed browser, memory stays flat, and two players far apart both see right. If it fails, the
   fallback is today's stitched maps with the join hidden.
1. **Out of the gate with no screen:** Wickhold and the first 128 tiles of the Barrowfields as one ground.
2. **The Barrowfields, laid by hand:** the best of three maps, about 30 things to find, five landmarks, the first of the lost pieces.
3. **It remembers,** and the map fills in.
4. **Doors:** jobs and the first instance found in the world.
5. **Greyhollow, Fenmere, Copperdeep,** one at a time, each with its chapter.

The live game stays as it is until slice 3 is better than it. The crisp figures carry on beside this, a slice at a time.

## For Kyle

1. Friends only at first? (Going ahead on yes.)
2. Does the world remember for each player, or for the party's leader? Going ahead on: each player keeps what they found; in a party you see the leader's.

Claude Opus 5.6
