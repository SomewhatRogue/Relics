# Aiming in the low view

Kyle, 2026-12-24: "distance of attacks will become more important ... a good tradeoff by weapon type", and it "will make targeting even more important."
Weapons now reach differently (`src/shared/vale/reach.ts`, reach.md). So who you are aiming at, and whether you can reach them, must never be a guess.

## What it should feel like

Walk toward trouble and the right goblin is already marked. Hold attack and you hit that one. Flick to change. One look at the mark says too far, in
reach, or too close.

## The rules

1. **A soft mark, always.** With nothing chosen, the game marks the foe it would hit: the one best placed by how near it is to the way you are facing
   (or pushing the stick), then distance, then whether it is hurting someone now. It is sticky: it does not hop between two as good as each other.
   Melee looks out to about 6 tiles; a bow or a staff to its weapon's reach and a little over.
2. **A hard lock, when you ask.** Tap a foe (a finger's width, 44 pixels, not 1.4 tiles: at 20 tiles a goblin is small) or press the lock key on a laptop
   (Tab; the wheel button). It stays till it dies, gets out of range for 2 seconds, or you tap it again. Every class, not only the Mage.
3. **Flick to change.** While something is locked, a quick sideways flick of the right thumb anywhere clear of the buttons moves the lock to the next foe
   that way on the screen. On a laptop Tab again, or the mouse past it. Tab held, or round them all, lets go.
4. **The mark tells you the reach.** Three shapes, not only three colours: closed ring in reach; open, broken ring too far; a ring pressed flat with a
   notch when a longbow is too close to hit hard. Steady gold for a hard lock, pale for a soft one.
5. **Shots lead.** A shot at a marked foe that is walking goes where it will be, by the shot's own speed, no more than a third of a second ahead. Melee does not.
6. **You can still aim yourself.** Dragging off the attack button (past its edge: a thumb slides about on it) aims by hand and beats any mark while held.
7. **A lock never leaves you to who is on you.** One within arm's length while your lock is not: a tap goes at them, a block turns to them, and the mark says so. A held draw still goes where
   you locked, and the lock is there again when they are down. A lock behind a wall gives way in the same way after a second; one off the picture for two seconds is let go.
8. **The room still decides.** This changes only the aim that is sent. The same Intent, the same sim, no new message.

## Done when

- On the phone in the valley, each class walking up the drove with nobody touching the lock hits what a player would expect, 9 shots in 10 (a bot measures it).
- Tapping a goblin at 20 tiles locks it at the first try, 9 in 10.
- The three marks are told apart in a picture at 5, 15 and 25 tiles on the phone, in day and dusk.
- The old maps play as before with `?low=0`.
