# The townsfolk as crisp figures (crew slice "folk"): decisions

## 2026-12-24: everyone in town, indoors and out, the freed, and the yard's two

- **One body, dressed by a list** (`folkshape.ts`): a build (`folkkit.ts` BUILDS: thin, broad, stout, bent, a crone, a child), a face, hair, a beard, a hat, a cut of skirt or
  coat (`folkcuts.ts`), what is worn over it (`folkwear.ts`), what they work with (`folktools.ts`), and their colours by name off one shelf of dyes (`folkpaint.ts`: browns, greys,
  faded greens; one bright thing a person). A new person is four lines in `folkwho.ts` or `folkindoors.ts`.
- **Nothing of today's figure is made for them.** Heroes and goblins are read off today's; a townsperson's poses are all their own keys, which is most of what is saved. Standing is
  `folkkeys.ts` (thirty ways), the trades `folkwork.ts`, the rest (sat, playing, knelt, led, dead) and the walks `folkacts.ts`, which one is `folkmoves.ts`.
- **Cloth with no sums.** Skirts, aprons and cloaks are part of the one mesh: each point is shared between bones (`share`), eight for a skirt, that go with the thighs, the shins and one spring a
  person (`folkhang.ts`). It drapes over a lap, opens to a stride and swings late, for no second mesh and no steps.
- **Known by outline.** Wenna bent over a stick, Mab in a coif at the rope, Tam in his dad's helm with two laths for a sword, Rowan's feather and lute, Tobin and his balance, Dessa under her
  pack, Orla's plait and long cloak, the Gate Guard's kettle hat and halberd, Dunn bald with one ear burnt, Hob's lantern, Pike's pike and new boots, Perrin's cartwheel of a hat, Pennock's rod, Abel's bow.
- **Kept, because Kyle had said yes to it or the game says it:** Hester's madder edged in gold, pale apron, grey bun; the watch in red and gilt; Rowan's plum hat; Judd's cap and leather; Vell's hat and
  robe; Dorcas cloaked and hooded; Merren in a tower robe (his grinder's leather over it); Dunn's burnt ear (voice.md).
- **Made up here, for Kyle to say no to:** Abel's wooden leg and topknot, Merren's and Nettle's eye patches, Tull's hurt head, Tull's wife with a baby, Perrin in black, Hollis's fallen felt hat,
  Maeve grey-haired. The two Cobbs are one man, in the same clothes, with other work.
- The brief's Sister Isolde, Captain Hollis and Moll are the game's Mother Isolde, Reeve Hollis and Dicer Moll. Halvard is the one indoors; the man at the anvil outside is A SMITH.
- **Nobodies** (`folkcrowd.ts`) are dressed by a number made of their name and where the map puts them, the freed by their own number, so everyone online meets the same person. A few came back hurt: a wooden leg, a
  sling, a bandage.
- **They turn to you** inside two and a half tiles, the head first, and the free hand says something. Whoever is at work only looks up. It is your own hero they mind, on your screen: paint only.
- **Each worker faces what they work at** (`folkfacing.ts`), looked up on the map. The new town's paths walk the smith and the woodcutter in from the other side, and today's figures hammer with
  their backs to the anvil there.
- **Far off** (16 tiles) they are a second, lighter cut with the small parts left out, and step 9 or 5 times a second instead of 20; off the screen nobody is posed. No shadow of their own: one dark patch each, all in one draw.
- First tried, dropped: a knitted cap that came to a point (a helmet, then a gnome), a tall black hat for Hollis (a stage magician), hair on end in tufts (cat's ears), a ring of white hair all the way round (a headband),
  Dessa in clay (bare skin at twelve tiles), and chains and strings thinner than a pixel (black specks).
- Sheets with no browser: `scripts/hero-soft.sh folk:town` (`indoors`, `crowd`, `work`, `walk`, `freed`, `row`; `--only=NAME`, `--far`). `tests/crisp-folk.test.ts`.
- **Cost, an upright phone's size** (test browser, no graphics card, other jobs running, one turn each, against the commit this began from): the square from where you arrive 75 draws a frame against
  159, its middle 67 against 154, the pond 112 against 235. Triangles go up an eighth: 203,000 against 177,000, 198,000 against 177,000, 210,000 against 190,000. The code that poses them takes 0.8 to 1.0 ms a
  frame (the middle one of about twenty) against 0.5 to 0.6. That browser draws two or three frames a second, so everyone steps on every one of them there and the far ones save nothing: it is the
  dear end. Today's 3,361 parts for the renderer to walk are gone. Fifteen people were on that screen, not the twenty-five the brief allows for. Not measured on a phone.
- A person takes about 10 ms to cut out in both sizes, in node here, the first time they are seen: one or two are made a frame, so a square fills over its first moments rather than stopping the game.
- Known: other players in town are still today's heroes on this branch: `people3d.ts` never hands them to the crisp layer. The Keeping Room's goblin, a false prisoner, the netted and the eaten are still today's. Nobody sits in the pews or at the Rat's
  tables: the map only says where they stand.

Claude Opus 5.6
