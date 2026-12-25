/**
 * Who lives in Wickhold, out of doors: each by name, known by outline alone twelve tiles off, and dressed out of what the town has left.
 * Who they are is from docs/lore (story-bible.md, voice.md) and what they say (townui.ts CHAT); what Kyle had already said yes to is kept
 * (Hester's madder and gold, the watch in red, Rowan's plum hat, Judd's cap and leather). Those met indoors are folkindoors.ts.
 */
import { CUTS, hemmed, type Person } from './folkcuts';

/** The watch: a red front with a gilt edge over a dark coat, a steel cap. */
const WATCH = { COAT: 'soot', SKIRT: 'soot', BRIGHT: 'blood', HOSE: 'umber', BOOT: 'bark', LINEN: 'wool' } as const;

export const OUTDOORS: Record<string, Person> = {
  // Seventy-one winters, and salty: bent over a thorn stick, a mustard shawl, white hair in a bun.
  'OLD WENNA': { build: 'crone', face: { old: true }, hair: 'bun', skirt: hemmed(CUTS.gown, 'COAT'), wears: ['shawl', 'apron'], tools: ['cane'], legs: 'shoes', patches: [[0.55, 2.2], [0.7, -0.9]], stand: 'cane', gait: 'old', colours: { skin: 'old', hair: 'white', COAT: 'violet', SKIRT: 'dusk', APRON: 'ash', OVER: 'ochre', PATCH: 'wool' } },
  // Broad in the beam, sleeves up, a linen coif: at the well, whatever it tastes of.
  'GOODWIFE MAB': { build: 'matron', face: { big: true }, hair: 'none', hat: 'wimple', sleeves: 'rolled', skirt: { ...CUTS.dress, out: 0.33 }, wears: ['apron', 'belt'], tools: ['drawn', 'hauled'], legs: 'boots', patches: [[0.6, 2.4]], stand: 'hips', colours: { skin: 'ruddy', COAT: 'moss', SKIRT: 'umber', APRON: 'dun', HAT: 'bleached' } },
  // Fearless because he doesn't know better: his dad's helm, a sword of two laths.
  TAM: { build: 'child', face: { soft: true, ears: false }, hair: 'mop', hat: 'pot', skirt: { ...CUTS.tunic, to: 0.4, torn: 0.06 }, wears: ['belt', 'cape'], tools: ['lath'], legs: 'wraps', patches: [[0.5, 0.5]], stand: 'lath', gait: 'scamper', colours: { hair: 'chestnut', COAT: 'fern', OVER: 'wine', HOSE: 'dun', LINEN: 'dun' } },
  // News in rhyme, half of it wrong: a feather longer than his arm, and the lute.
  'ROWAN THE BARD': { build: 'thin', face: { ears: false }, hair: 'lank', beard: 'goatee', hat: 'feather', skirt: hemmed(CUTS.tunic, 'BRIGHT'), wears: ['belt', 'cape'], tools: ['lute'], legs: 'boots', stand: 'hip', colours: { hair: 'chestnut', COAT: 'teal', SKIRT: 'teal', OVER: 'plum', HAT: 'plum', BRIGHT: 'straw', HOSE: 'dusk', LINEN: 'bleached' } },
  // As she was: madder edged in gold, a pale apron, grey hair and a bun; now with cloth over her arm.
  'HESTER THE TAILOR': { build: 'woman', face: { old: true }, hair: 'bun', skirt: hemmed({ ...CUTS.gown, out: 0.36 }, 'GOLD'), wears: ['apron', 'tape', 'belt'], tools: ['bolt'], legs: 'shoes', stand: 'sews', colours: { skin: 'fair', hair: 'grey', COAT: 'madder', SKIRT: 'madder', APRON: 'linen', BRIGHT: 'blue', LINEN: 'bleached' } },
  // Buys anything, and is frightened of some of it: round, buttoned up, the balance held off him.
  'TOBIN THE PAWNBROKER': { build: 'stout', face: { specs: true }, hair: 'ring', beard: 'chops', hat: 'skull', skirt: CUTS.coat, wears: ['mantle', 'belt', 'pouch', 'keys'], tools: ['scales'], legs: 'shoes', stand: 'scales', colours: { skin: 'ruddy', hair: 'grey', COAT: 'olive', SKIRT: 'olive', OVER: 'umber', HAT: 'soot', HOSE: 'ash' } },
  // In from the camp at the gate with all she has on her back.
  'DESSA THE TRADER': { build: 'woman', face: {}, hair: 'none', hat: 'wrap', sleeves: 'rolled', skirt: { ...CUTS.smock, to: 0.56 }, wears: ['pack', 'sash', 'pouch', 'hoops'], legs: 'boots', stand: 'straps', colours: { skin: 'brown', COAT: 'sand', SKIRT: 'umber', HAT: 'plum', BRIGHT: 'ochre', OVER: 'slate', HOSE: 'dun', PATCH: 'sand' } },
  // Third night on the east wall: no helm, a plait down her back, the long watch cloak.
  'ORLA OF THE WATCH': { build: 'woman', face: {}, hair: 'plait', skirt: CUTS.smock, wears: ['tabard', 'belt', 'cloak', 'plates'], tools: ['spear'], stand: 'spear', gait: 'march', colours: { ...WATCH, hair: 'black', skin: 'tan', OVER: 'slate' } },
  // He opens it, and he shuts it: wide hat, wide feet, the halberd between you and the gate.
  'GATE GUARD': { build: 'broad', face: { big: true }, hair: 'crop', beard: 'full', hat: 'kettle', skirt: CUTS.smock, wears: ['tabard', 'belt', 'cape', 'keys'], tools: ['halberd'], stand: 'halberd', gait: 'march', colours: { ...WATCH, hair: 'brown', skin: 'ruddy', OVER: 'umber' } },
  // Burned out of the north lane: a blanket and a hurt head.
  'GOODMAN TULL': { build: 'man', face: {}, hair: 'lank', beard: 'short', hat: 'bandage', skirt: CUTS.rag, wears: ['blanket'], legs: 'wraps', stand: 'huddled', colours: { hair: 'brown', COAT: 'ash', SKIRT: 'umber', OVER: 'dun', PATCH: 'brick', LINEN: 'bleached' } },
  "TULL'S WIFE": { build: 'woman', face: { soft: true }, hair: 'none', hat: 'hood', skirt: { ...CUTS.dress, torn: 0.05 }, wears: ['shawl'], tools: ['baby'], legs: 'shoes', patches: [[0.5, 0.4], [0.62, -2.5]], stand: 'baby', colours: { COAT: 'slate', SKIRT: 'bark', OVER: 'brick', HAT: 'brick', LINEN: 'linen' } },
  'A TULL': { build: 'small', face: { soft: true }, hair: 'mop', skirt: CUTS.rag, wears: ['blanket'], legs: 'wraps', stand: 'huddled', gait: 'scamper', colours: { hair: 'fair', COAT: 'dun', SKIRT: 'dun', OVER: 'ash', PATCH: 'wool' } },
  // Slow, flat, and the practical part last: an earth smock, a cap down to his eyes, the spade. One man, by the church and by the grate.
  'GRAVEDIGGER COBB': { build: 'man', face: { old: true, big: true }, hair: 'lank', beard: 'short', hat: 'slouch', skirt: { ...CUTS.smock, to: 0.56 }, wears: ['belt', 'slate'], tools: ['spade', 'dead'], legs: 'wraps', patches: [[0.6, 0.5], [0.7, 2.8]], stand: 'rest', colours: { skin: 'tan', hair: 'iron', COAT: 'umber', SKIRT: 'umber', HAT: 'bark', HOSE: 'soot', LINEN: 'ash', PATCH: 'dun' } },
  COBB: { build: 'man', face: { old: true, big: true }, hair: 'lank', beard: 'short', hat: 'slouch', skirt: { ...CUTS.smock, to: 0.56 }, wears: ['belt'], tools: ['crate', 'lamp', 'tablet'], legs: 'wraps', patches: [[0.6, 0.5]], stand: 'rest', colours: { skin: 'tan', hair: 'iron', COAT: 'umber', SKIRT: 'umber', HAT: 'bark', HOSE: 'soot', LINEN: 'ash', PATCH: 'dun' } },
  // The big one with the burnt ear, that's Dunn: and his boots let the rain in.
  'SERGEANT DUNN': { build: 'broad', face: { big: true, burnt: true }, hair: 'none', beard: 'tash', skirt: hemmed(CUTS.smock, 'LEATHER'), wears: ['tabard', 'belt', 'plates', 'sword', 'cape'], legs: 'wraps', stand: 'hilt', gait: 'march', colours: { ...WATCH, skin: 'ruddy', hair: 'iron', OVER: 'wine', BOOT: 'umber' } },
  // Her mother's garden, and black for him: a straw hat like a cartwheel, a trug of what she has saved.
  'WIDOW PERRIN': { build: 'woman', face: { old: true, soft: true }, hair: 'bun', hat: 'straw', skirt: CUTS.gown, wears: ['apron'], tools: ['trug', 'sickle'], legs: 'shoes', stand: 'trug', gait: 'old', colours: { skin: 'old', hair: 'grey', COAT: 'soot', SKIRT: 'soot', APRON: 'moss', HAT: 'straw', BRIGHT: 'blood', OVER: 'fern' } },
  // Dull blades are a gift to the other fellow: a lad in a man's coat, at the stone.
  'RECRUIT WAT': { build: 'lad', face: { soft: true }, hair: 'mop', skirt: CUTS.smock, sleeves: 'rolled', wears: ['belt', 'scarf'], tools: ['block', 'whetted', 'stonebit'], stand: 'rest', colours: { ...WATCH, hair: 'fair', COAT: 'slate', SKIRT: 'slate' } },
  // Quiet tonight, he said: a lantern out before him, and his mother's scarf.
  'WATCHMAN HOB': { build: 'stout', face: { big: true }, hair: 'crop', beard: 'chops', hat: 'kettle', skirt: CUTS.smock, wears: ['tabard', 'belt', 'scarf'], tools: ['spear', 'lantern'], stand: 'lantern', gait: 'march', colours: { ...WATCH, hair: 'red', skin: 'ruddy' } },
  // New spear, new boots.
  'WATCHMAN PIKE': { build: 'thin', face: {}, hair: 'crop', beard: 'tash', hat: 'helm', skirt: CUTS.tunic, wears: ['tabard', 'belt'], tools: ['pike'], legs: 'boots', stand: 'pike', gait: 'march', colours: { ...WATCH, hair: 'black', BOOT: 'clay' } },
  // Leather over his shirt, a flat cap, a beard going grey: the plan under his arm and a finger for whoever has stopped.
  'FOREMAN JUDD': { build: 'stout', face: { big: true }, hair: 'crop', beard: 'full', hat: 'flat', sleeves: 'shirt', skirt: CUTS.tunic, wears: ['jerkin', 'belt', 'mallet'], tools: ['plan'], stand: 'points', colours: { skin: 'tan', hair: 'iron', COAT: 'bark', SKIRT: 'bark', HAT: 'slate', LINEN: 'linen', HOSE: 'ash' } },
  // The rod, the hat hung down round his ears, a beard with weed in it.
  'OLD PENNOCK': { build: 'bent', face: { old: true }, hair: 'lank', beard: 'long', hat: 'floppy', skirt: { ...CUTS.smock, to: 0.5 }, wears: ['satchel'], tools: ['rod'], legs: 'boots', patches: [[0.6, 2.7], [0.5, -0.6]], stand: 'fishes', gait: 'old', colours: { skin: 'old', hair: 'white', COAT: 'slate', SKIRT: 'slate', HAT: 'olive', BOOT: 'soot', PATCH: 'sand' } },
  // Keeps the butts: his bow stood by him, a feather's worth of green, and one leg of ash wood.
  ABEL: { build: 'man', face: { old: true }, hair: 'topknot', beard: 'short', skirt: CUTS.tunic, wears: ['belt', 'quiver', 'cape'], tools: ['stave'], legs: 'peg', stand: 'stave', colours: { skin: 'tan', hair: 'grey', COAT: 'moss', SKIRT: 'moss', OVER: 'umber', HOSE: 'bark' } },
  // Halvard's man at the anvil: bald, bearded, arms like hams.
  // The yard's two, on the ropes the straw men hang by.
  'THE WATCH': { build: 'man', face: {}, hair: 'crop', beard: 'short', hat: 'kettle', skirt: CUTS.smock, wears: ['tabard', 'belt'], stand: 'ropes', gait: 'march', colours: { ...WATCH, hair: 'brown', skin: 'tan' } },
  'A SMITH': { build: 'broad', face: { big: true }, hair: 'none', beard: 'full', sleeves: 'rolled', skirt: CUTS.tunic, wears: ['bib', 'belt'], tools: ['hammer', 'tongs'], stand: 'hips', colours: { skin: 'tan', hair: 'black', COAT: 'ash', SKIRT: 'soot', APRON: 'umber', LINEN: 'ash', HOSE: 'soot' } },
  'A WASHERWOMAN': { build: 'matron', face: { soft: true }, hair: 'bun', hat: 'kerchief', sleeves: 'rolled', skirt: { ...CUTS.dress, out: 0.32 }, wears: ['apron'], tools: ['bucket', 'basket', 'sheet'], legs: 'shoes', stand: 'hips', colours: { skin: 'ruddy', hair: 'red', COAT: 'slate', SKIRT: 'dusk', APRON: 'linen', HAT: 'brick' } },
  'A WOODCUTTER': { build: 'broad', face: {}, hair: 'crop', beard: 'full', hat: 'knit', sleeves: 'rolled', skirt: CUTS.tunic, wears: ['jerkin', 'belt'], tools: ['axe', 'logs'], stand: 'hips', colours: { hair: 'red', COAT: 'olive', SKIRT: 'olive', HAT: 'rust', HOSE: 'umber' } },
  'A CARTER': { build: 'man', face: { old: true }, hair: 'crop', beard: 'chops', hat: 'straw', skirt: CUTS.smock, wears: ['belt', 'scarf'], tools: ['cart', 'sack'], legs: 'wraps', stand: 'hip', colours: { skin: 'tan', hair: 'brown', COAT: 'dun', SKIRT: 'dun', HAT: 'sand', BRIGHT: 'blue', LINEN: 'sand' } },
  'A POTBOY': { build: 'lad', face: { soft: true }, hair: 'mop', sleeves: 'rolled', skirt: CUTS.tunic, wears: ['apron', 'belt'], tools: ['broom'], legs: 'shoes', stand: 'rest', colours: { hair: 'red', COAT: 'slate', SKIRT: 'slate', APRON: 'linen', HOSE: 'dun' } },
  'A SWEEPER': { build: 'woman', face: {}, hair: 'none', hat: 'kerchief', skirt: { ...CUTS.dress, to: 0.62 }, wears: ['apron'], tools: ['broom'], legs: 'boots', patches: [[0.6, 2.9]], stand: 'rest', colours: { skin: 'dark', COAT: 'ash', SKIRT: 'umber', APRON: 'dun', HAT: 'brick' } },
  'A HAULER': { build: 'broad', face: {}, hair: 'crop', beard: 'short', hat: 'skull', sleeves: 'rolled', skirt: CUTS.tunic, wears: ['belt', 'jerkin'], tools: ['plank'], stand: 'hips', colours: { skin: 'brown', hair: 'black', COAT: 'dun', SKIRT: 'umber', HAT: 'ash', HOSE: 'ash' } },
  'A DIGGER': { build: 'man', face: {}, hair: 'lank', beard: 'short', hat: 'hood', skirt: CUTS.smock, wears: ['belt'], tools: ['spade'], legs: 'wraps', stand: 'rest', colours: { hair: 'brown', COAT: 'olive', SKIRT: 'olive', HAT: 'bark', HOSE: 'soot' } },
  // Hew, in the wood: soot to the elbows, a white beard, a burner's leather apron.
  HEW: { build: 'bent', face: { old: true, big: true }, hair: 'ring', beard: 'long', sleeves: 'rolled', skirt: CUTS.smock, wears: ['bib', 'belt'], tools: ['cane'], stand: 'cane', gait: 'old', colours: { skin: 'tan', hair: 'white', COAT: 'soot', SKIRT: 'soot', APRON: 'umber', LINEN: 'ash' } },
};
