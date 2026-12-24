# The crew, phone: the upright lens, the slim bars, marks at the edge

## 2026-12-24: slice 1

- **The upright lens (`lowview.ts` TALL).** Horizon 15.5% down the screen to 27.5%; hero's feet 55% to 62.5%, just over the thumbs' buttons
  (`phoneband.ts` CLUSTER_H). Moving the picture down alone left the mill's sails under the bars, so the lens is also wider (60 to 64 degrees) and
  closer in (16 to 12.8 tiles behind): what is near keeps its size, the far land takes less height. The camera is a little lower (7.5 to 5.7).
  A goblin at 20 tiles measures 27 to 28 px, as before; the hero 116 px (was 101). The price is 7.4 tiles across at the hero, where it was 8.5.
- **Lifted**, the hero stands higher (47% to 44%), so more of what is behind shows over the thumbs.
- **Sideways (SIDE)** had the same fault, worse: horizon 11% to 23%, hero's feet 68% to 74% (sideways the thumbs are at the sides). The laptop's
  numbers (WIDE) are untouched.
- **The bars, upright and low only (`lowhud.css`, behind `body.lowview`).** One row 38 px tall where it was 66: the face cropped to its middle, health with
  the hearts at its end, stamina under it, the three corner icons in their own outline without plates. Every touch is still 44 px. Your own name is off
  (it was already blank on a job). The place's name sits close under the row at the left, kept to 150 px; a thread shows whole for 6 seconds, then tucks
  to one line, and a tap brings it back. What is on you (blessed, warded) shows at the right, under the icons. The boss plate, tip, party card and chat peek move up with it; the prompt sits under the hero's feet, left of the buttons.
- **Marks at the edge (`edgewarn.ts`, `edgewarndraw.ts`).** A foe after *your* hero (whoever it aimed at, else whoever is nearest it) and off the screen is a
  steel wedge at the edge, ember once it winds up, bigger and flashing in the last 0.35 s. Four at most, nearest first. Coming: within 22 tiles.
  Swinging or drawing: within 34. In the low view these stand in for the red points and the "3 CHASING" count (`chasers.ts`), which the bars were covering.
- **Behind you is marked over the thumbs' buttons, under your hero**, not at the foot of the glass: that strip is under the palms. Buttons are measured
  from the page, so any class's set, a sideways phone and a laptop's key row all keep clear.
- To see them: `node scripts/edge-look.cjs --port=N` (foes held left, right and behind; walking back; three ahead for size).

Claude Opus 5.6
