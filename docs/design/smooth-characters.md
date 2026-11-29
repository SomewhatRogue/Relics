# Smooth characters: a pilot (the Warrior, the knife goblin, the brute)

**Parked 2026-11-28 after slice 1.** Kyle found the smooth puppet (and a 2x pixel version of it) soft, like early-2000s
Flash; today's pixel figures read cooler and edgier. He wants the pixel world's style kept, only more detailed, and will
send mockups. The work is on the branch `smooth-pilot`; see docs/decisions/new-look-characters.md.

Kyle, 2026-11-28, after the pack's icons went smooth: "That looks so much nicer... can we do smooth high res in the
game too?", then "I'd like to see the main warrior replaced with smooth high res. Also one of the goblins and a big
goblin, let's start there." Written by Claude Opus 5.5 (General chat). A pilot behind a switch, judged on his phone
and laptop against today's look before anything else changes.

## What it is

The Warrior, the knife goblin (scrapper) and the brute drawn as smooth, high-resolution art in the style of the
pack's new icons (client/iconvec*.ts): clean dark outlines, gradient shading lit from the upper left, a bright rim
on metal, warm leather, readable at phone size. Everything else (ground, buildings, props, other classes and foes)
stays as it is. Behind `?smooth` in the address; without it nothing changes.

## How (2.5D only)

- **2.5D is the look; the flat view is the weak-phone fallback** (graphics-overhaul.md), so the pilot is 2.5D only.
- **A puppet, not a sprite sheet.** The last try (generated frames, `?chars=sheet`, new-look-characters.md) read as
  flat and was parked. This time each figure is a set of vector parts (head, torso, upper and lower arms, hands,
  legs, feet, weapon, shield, cape) drawn by code, hung on joints and turned by the pose code the game already has
  (the swing, lean, squash, stagger, hit flash, the eight facings: charframe.ts, heropose3d.ts, foepose3d.ts), so
  every move, combo, block, roll and telegraph plays as it does now. Front, back and side drawn; the diagonals from
  those.
- **Drawn at 4x** into its own atlas cell and sampled smoothly (not nearest), on the same folded card at the feet
  (figs3d.ts), lit by the same 3D lights (figmat.ts), with its glow layer for eyes and telegraphs.
- **Gear shows properly.** The Warrior's body weight and tier, the HEAD (hood, coif, helm, with SHOW / HIDE), HANDS,
  LEGS and FEET (docs/design/paper-doll.md) are parts of the puppet, not recolours, so a helm reads as a helm.
- **Goblins** in sickly greens with glowing eyes, as the approved look says; the brute about half again as big, heavy
  and slow-looking.

## Judged by

Kyle plays the training yard and a raid with `?smooth` and without, on the phone and the laptop. Watch for: does it
read at phone size, does it sit right on the pixel world (or look pasted on), does the phone keep its frame rate
with four players. If it wins: the other four classes, the rest of the goblins, then the world. If not, it stays
parked behind its switch like the generated sheets.

## Slices

1. The Warrior's puppet: parts, the rig, idle and walk in four facings, the sword and shield; on its card behind
   `?smooth`. Phone screenshot side by side with today's.
2. The Warrior's fight: every pose the pose code gives (combo, heavy charge and release, block, roll, hit, down),
   the gear parts.
3. The knife goblin and the brute: their puppets, poses, telegraph poses, glowing eyes.
4. Kyle's playtest, then the call.

## Who

A big new topic: its own chat, taking over the parked "New look: characters" row (board) and its files where it
needs them (charframe.ts, chars3d.ts), with figs3d.ts and cards3d.ts as small hook edits. Builder agents per slice,
sonnet, with the files named.

## The style prompt (2026-11-28, after the pilot was turned down)

Kyle's seven reference pictures (other artists' work, for the language only, not copied) are "the exact feel": chunky
pixels, posterized shading in a few flat tones, a muted earthy palette with one strong accent, ragged cloaks, a
planted stance, the weapon held where it shows. What made the pilot soft was gradient shading and smooth or
half-size edges; what makes today's Warrior cool is hard contrast and a graphic outline. The prompt for the Warrior,
waiting on the node in Kyle's ElevenLabs flow "Relic: character style prompt (Warrior)" (`s2pwHAnqvWnrBAAMoFea`,
gpt-image-2.5-sunburst, 190 credits an image; the workspace had 17 left, so nothing has been generated yet):

> Flat solid magenta (#FF00FF) background with nothing else in the picture: no ground, no scenery, no shadow, no text,
> no border. One pixel art game character in the middle, the whole figure, cloak and weapon inside the frame with a
> margin all round.
>
> Medium: hand-placed pixel art about 80 pixels tall, shown enlarged with big crisp square pixels on an even grid. No
> anti-aliasing, no blur, no gradients, no soft airbrushed shading, no painterly texture. Shading is posterized: three
> or four flat tones per material laid in bold, chunky clusters, light from the upper left, a single bright pixel or
> two of highlight on metal edges. Almost no dithering. Outlines are the darkest tone of each material (near-black),
> so the silhouette is sharp and graphic. A limited, muted, earthy palette of about 20 colours: blackened iron in four
> tones, worn dark brown leather and cloth, a deep crimson as the one strong accent, thin lines of dull old gold.
>
> The character: a grim, battle-worn dark fantasy knight, the Warrior of a gritty top-down action RPG. Heroic, stocky
> proportions about six heads tall: broad shoulders, big gauntlets and boots that read at small size. Closed great
> helm with a narrow black visor slit and a short spike on top. Chunky layered plate: big rounded pauldrons, a gorget,
> a dented breastplate, a crimson tabard hanging in a long strip between the legs from a heavy belt, thick greaves and
> sabatons. A long heavy cloak, dark brown outside and crimson inside, ragged and torn at the hem, sweeping out behind
> him to one side as if caught by wind.
>
> Pose and attitude: three-quarter view, turned toward the lower left, standing planted with feet wide and weight on
> the back leg, chest open to the viewer, confident and dangerous. In his right hand a long straight sword held low,
> the blade angled down across the front of his body toward the ground, clearly visible against the body. On his left
> arm a battered crimson heater shield with an old gold chevron, held a little forward. Bold, readable silhouette,
> stylish and edgy, like a character sprite from a modern indie pixel art game.
>
> Intended use: a character sprite sheet reference for a dark, gritty pixel art action RPG.

Next: run it (four takes), Kyle picks or redirects, the prompt is tuned until one is right, then the same prompt
skeleton for a goblin and the brute. How a picked figure gets into the game (shrunk to the grid and cut into parts as
docs/design/new-figures.md did, or redrawn by code from it) comes after.
