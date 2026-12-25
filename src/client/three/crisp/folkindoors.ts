/** Who is met indoors (shared/bighalls.ts, townhalls.ts): the trainers, those who sell, those who mend, and who drinks at the Drowned Rat. As folkwho.ts. */
import { CUTS, hemmed, type Person } from './folkcuts';

const WATCH = { COAT: 'soot', SKIRT: 'soot', BRIGHT: 'blood', HOSE: 'umber', LINEN: 'wool' } as const;
const CHURCH = { COAT: 'soot', SKIRT: 'soot', LINEN: 'bleached' } as const;

export const INDOORS: Record<string, Person> = {
  // Four words where forty would do: the biggest arms in town, folded.
  'HALVARD THE SMITH': { build: 'broad', face: { big: true, old: true }, hair: 'none', beard: 'full', sleeves: 'rolled', skirt: CUTS.tunic, wears: ['bib', 'belt', 'mallet'], stand: 'folded', colours: { skin: 'tan', hair: 'iron', COAT: 'ash', SKIRT: 'soot', APRON: 'umber', LINEN: 'ash', HOSE: 'soot' } },
  // Nervous, and a little in love with it: a relic held up to his eyeglasses.
  'IVO THE RELIC-WRIGHT': { build: 'thin', face: { specs: true }, hair: 'mop', skirt: CUTS.longcoat, sleeves: 'rolled', wears: ['bib', 'pouch'], tools: ['relic'], legs: 'shoes', stand: 'relic', colours: { hair: 'brown', COAT: 'blue', SKIRT: 'blue', APRON: 'umber', LINEN: 'linen' } },
  // Field surgeon: sleeves up, a stained apron, and a sergeant's stance under the veil.
  'MOTHER ISOLDE': { build: 'matron', face: { big: true }, hair: 'none', hat: 'veil', sleeves: 'rolled', skirt: hemmed(CUTS.gown, 'BRIGHT'), wears: ['bib', 'belt', 'satchel'], legs: 'boots', stand: 'hips', colours: { skin: 'ruddy', COAT: 'linen', SKIRT: 'linen', OVER: 'wine', HAT: 'bleached', APRON: 'bleached', BRIGHT: 'wine', LINEN: 'bleached' } },
  // Gentle, unshockable: a bowl and a cloth.
  'SISTER AGNE': { build: 'woman', face: { soft: true }, hair: 'none', hat: 'veil', skirt: CUTS.gown, wears: ['apron'], tools: ['bowl'], legs: 'shoes', stand: 'bowl', colours: { COAT: 'wool', SKIRT: 'wool', OVER: 'slate', HAT: 'bleached', APRON: 'bleached', LINEN: 'bleached' } },
  // Twenty-six, the reeve because everyone older is dead: a dead man's tall hat and long coat, and the book.
  'REEVE HOLLIS': { build: 'thin', face: { soft: true }, hair: 'lank', hat: 'reeve', skirt: CUTS.longcoat, wears: ['chain', 'belt'], tools: ['ledger', 'quill'], legs: 'boots', stand: 'ledger', colours: { hair: 'chestnut', COAT: 'wine', SKIRT: 'wine', HAT: 'soot', BRIGHT: 'bark', LINEN: 'bleached', HOSE: 'soot' } },
  // Dry, impatient, likes animals more than people: wolf over her shoulders, the long bow over that.
  'HUNTRESS MAEVE': { build: 'woman', face: { old: true }, hair: 'plait', skirt: CUTS.smock, wears: ['fur', 'belt', 'bow', 'pouch'], legs: 'boots', stand: 'folded', gait: 'march', colours: { skin: 'tan', hair: 'grey', COAT: 'moss', SKIRT: 'moss', PATCH: 'bark', BRIGHT: 'rust', HOSE: 'bark' } },
  // Old soldier, says little: both hands on a greatsword stood on its point.
  'MASTER COLE': { build: 'broad', face: { old: true, big: true }, hair: 'crop', beard: 'tash', skirt: hemmed(CUTS.smock, 'LEATHER'), wears: ['plates', 'belt'], tools: ['blade'], legs: 'boots', stand: 'blade', colours: { skin: 'tan', hair: 'white', COAT: 'wine', SKIRT: 'wine', HOSE: 'soot' } },
  // Charming, a liar: a hood with nothing in it, and your coin going over his knuckles.
  WHISPER: { build: 'thin', face: {}, hair: 'crop', beard: 'goatee', hat: 'deep', skirt: CUTS.tunic, wears: ['belt', 'cloak', 'sword'], tools: ['coin'], legs: 'boots', stand: 'coin', colours: { hair: 'black', COAT: 'dusk', SKIRT: 'dusk', OVER: 'soot', HAT: 'soot', HOSE: 'soot' } },
  // Brilliant, frightened of nearly everything: the tall hat gone soft at the point, the blue robe, hands that will not keep still.
  'MAGISTER VELL': { build: 'thin', face: { old: true }, hair: 'lank', beard: 'long', hat: 'tall', sleeves: 'wide', skirt: hemmed(CUTS.robe, 'STEEL'), wears: ['mantle', 'belt'], legs: 'shoes', stand: 'frets', colours: { skin: 'old', hair: 'white', COAT: 'ink', SKIRT: 'ink', HAT: 'ink', OVER: 'blue' } },
  // A robe too long and an armful of his master's reading.
  'APPRENTICE LIS': { build: 'lad', face: { soft: true }, hair: 'long', sleeves: 'wide', skirt: { ...CUTS.robe, out: 0.33 }, wears: ['mantle', 'satchel'], tools: ['scroll'], legs: 'shoes', stand: 'scroll', colours: { hair: 'fair', COAT: 'blue', SKIRT: 'blue', OVER: 'ink', BRIGHT: 'rust' } },
  // The Old Quarter's grinder in a tower robe: his leather over it, and a blade with the fire just put on.
  'OLD MERREN': { build: 'bent', face: { old: true, patch: true }, hair: 'ring', beard: 'long', sleeves: 'rolled', skirt: CUTS.robe, wears: ['bib', 'belt'], tools: ['edge'], legs: 'shoes', stand: 'edge', gait: 'old', colours: { skin: 'old', hair: 'white', COAT: 'dusk', SKIRT: 'dusk', APRON: 'umber' } },
  // A cheerful cheat, honest about it: a head of curls, gold at her ears, the cup going.
  'DICER MOLL': { build: 'woman', face: { soft: true }, hair: 'curls', sleeves: 'shirt', skirt: { ...CUTS.dress, out: 0.33 }, wears: ['jerkin', 'sash', 'hoops', 'beads'], tools: ['cup'], legs: 'boots', stand: 'dice', colours: { skin: 'tan', hair: 'red', COAT: 'bark', SKIRT: 'moss', BRIGHT: 'rust', LINEN: 'bleached' } },
  // Gossip, soft heart, hard cudgel.
  'BARKEEP GANNET': { build: 'stout', face: { big: true }, hair: 'ring', beard: 'chops', sleeves: 'rolled', skirt: CUTS.tunic, wears: ['bib', 'belt', 'mallet'], tools: ['mug'], legs: 'shoes', stand: 'mug', colours: { skin: 'ruddy', hair: 'brown', COAT: 'brick', SKIRT: 'brick', APRON: 'linen', LINEN: 'linen' } },
  NETTLE: { build: 'bent', face: { patch: true }, hair: 'lank', hat: 'hood', skirt: CUTS.longcoat, wears: ['belt', 'pouch', 'keys', 'scarf'], legs: 'boots', stand: 'huddled', gait: 'old', colours: { skin: 'fair', hair: 'black', COAT: 'bark', SKIRT: 'bark', HAT: 'moss', BRIGHT: 'moss' } },
  'A DRUNK': { build: 'man', face: { big: true }, hair: 'mop', beard: 'short', skirt: CUTS.rag, wears: ['belt'], tools: ['mug'], legs: 'shoes', stand: 'drinks', gait: 'old', colours: { skin: 'ruddy', hair: 'brown', COAT: 'olive', SKIRT: 'olive', HOSE: 'ash' } },
  'A CARD SHARP': { build: 'thin', face: {}, hair: 'lank', beard: 'tash', hat: 'floppy', sleeves: 'shirt', skirt: CUTS.tunic, wears: ['jerkin', 'sash'], tools: ['knife'], legs: 'boots', stand: 'hip', colours: { hair: 'black', COAT: 'plum', SKIRT: 'dusk', HAT: 'soot', BRIGHT: 'ochre', LINEN: 'bleached', HOSE: 'soot' } },
  'A WATCHMAN OFF DUTY': { build: 'broad', face: { big: true }, hair: 'crop', beard: 'short', sleeves: 'rolled', skirt: CUTS.smock, wears: ['belt', 'tabard'], tools: ['mug'], stand: 'drinks', gait: 'march', colours: { ...WATCH, hair: 'chestnut', skin: 'tan' } },
  // Kind, worn thin: black to the ground, gold down the front, his hands shut on whatever it is.
  'FATHER ODRIC': { build: 'thin', face: { old: true }, hair: 'ring', skirt: CUTS.gown, sleeves: 'wide', wears: ['stole', 'belt', 'mantle'], legs: 'shoes', stand: 'clasped', gait: 'old', colours: { ...CHURCH, skin: 'old', hair: 'grey', BRIGHT: 'ochre', OVER: 'soot' } },
  'VERGER OSWIN': { build: 'bent', face: { old: true }, hair: 'ring', hat: 'skull', skirt: CUTS.robe, sleeves: 'wide', wears: ['belt', 'keys'], tools: ['snuffer'], legs: 'shoes', stand: 'snuffer', gait: 'old', colours: { ...CHURCH, skin: 'old', hair: 'white', HAT: 'soot', COAT: 'ash', SKIRT: 'ash' } },
  MARTA: { build: 'matron', face: { soft: true }, hair: 'none', hat: 'kerchief', skirt: CUTS.gown, wears: ['shawl', 'apron'], legs: 'shoes', stand: 'prays', colours: { skin: 'tan', COAT: 'umber', SKIRT: 'umber', OVER: 'slate', HAT: 'linen', APRON: 'ash' } },
  'SQUIRE PELL': { build: 'lad', face: { soft: true }, hair: 'crop', skirt: CUTS.tunic, wears: ['belt', 'plates', 'sword'], legs: 'boots', stand: 'hilt', gait: 'march', colours: { hair: 'fair', COAT: 'blue', SKIRT: 'blue', LINEN: 'bleached', HOSE: 'ash' } },
  // Corporal for life: at his map, a helm on and nowhere to go.
  'CORPORAL BRISK': { build: 'man', face: {}, hair: 'crop', beard: 'full', hat: 'helm', skirt: CUTS.smock, wears: ['tabard', 'belt', 'sword'], tools: ['plan'], stand: 'points', gait: 'march', colours: { ...WATCH, hair: 'brown' } },
  'QUARTERMASTER NELL': { build: 'matron', face: { big: true }, hair: 'bun', skirt: CUTS.dress, sleeves: 'rolled', wears: ['jerkin', 'belt', 'keys'], tools: ['ledger', 'quill'], legs: 'boots', stand: 'ledger', colours: { skin: 'dark', hair: 'iron', COAT: 'blue', SKIRT: 'dusk', BRIGHT: 'brick', LINEN: 'linen' } },
  // Disagrees with Maeve about string: a stave over his knee and the knife going down it.
  'BOWYER TEMS': { build: 'thin', face: { old: true }, hair: 'ring', beard: 'goatee', sleeves: 'rolled', skirt: CUTS.tunic, wears: ['bib', 'belt', 'pouch'], tools: ['blank', 'knife'], legs: 'boots', stand: 'shaves', colours: { skin: 'brown', hair: 'grey', COAT: 'olive', SKIRT: 'olive', APRON: 'clay' } },
  // Writes down everything that goes in or out.
  'KEEPER EDDA': { build: 'crone', face: { old: true, specs: true }, hair: 'bun', skirt: CUTS.gown, wears: ['mantle', 'belt', 'keys'], tools: ['ledger', 'quill'], legs: 'shoes', stand: 'ledger', gait: 'old', colours: { skin: 'old', hair: 'grey', COAT: 'slate', SKIRT: 'slate', OVER: 'soot', BRIGHT: 'moss' } },
  'ALDER BRAM': { build: 'bent', face: { old: true }, hair: 'ring', beard: 'full', skirt: CUTS.longcoat, wears: ['mantle', 'belt'], tools: ['cane'], legs: 'shoes', stand: 'cane', gait: 'old', colours: { skin: 'old', hair: 'white', COAT: 'olive', SKIRT: 'olive', OVER: 'bark' } },
  'GOODWIFE SELL': { build: 'matron', face: {}, hair: 'none', hat: 'wimple', skirt: CUTS.gown, wears: ['shawl', 'belt', 'keys'], legs: 'shoes', stand: 'folded', colours: { COAT: 'plum', SKIRT: 'umber', OVER: 'sand', HAT: 'linen' } },
  'FARMER JOS': { build: 'stout', face: { big: true }, hair: 'crop', beard: 'chops', hat: 'straw', sleeves: 'rolled', skirt: CUTS.smock, wears: ['belt', 'scarf'], legs: 'wraps', stand: 'hips', colours: { skin: 'tan', hair: 'fair', COAT: 'sand', SKIRT: 'sand', HAT: 'straw', BRIGHT: 'brick', HOSE: 'umber' } },
  // Dorcas, as Kyle said (2026-11-24): cloaked and hooded, dark umber, her face in its shadow, a dull clasp.
  DORCAS: { build: 'crone', face: { old: true }, hair: 'none', hat: 'deep', skirt: CUTS.gown, wears: ['cloak'], legs: 'shoes', stand: 'clasped', gait: 'old', colours: { skin: 'old', COAT: 'umber', SKIRT: 'umber', OVER: 'umber', HAT: 'umber' } },
};
