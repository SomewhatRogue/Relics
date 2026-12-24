/**
 * What each trainer says to a hero who isn't theirs (Kyle, 2026-12-08: "I'd like if each trainer has a sort of
 * character to them. They don't just say no not you, you're not one of mine... gruff instructions or say you smell
 * like dog or something"; the wizard may stay flustered). A line for each class that might walk in: a true piece of
 * fighting advice from the trainer's own craft, and a jab. Written by the lore keeper, through the line editor.
 * `TAIL` is added only for a hero who hasn't yet met their own trainer ({who}, {where}: that trainer and their place).
 */
import type { HeroClass } from '../shared/tuning';

type Others = Partial<Record<HeroClass, string>>;

export const ELSEWHERE: Record<HeroClass, Others> = {
  WARRIOR: {
    RANGER: "Draw it right back before you loose, every time. That's all I know about bows, and it's most of what there is.",
    ROGUE: "You've no shield, so don't stand under a blow the way mine do, move first and cut after. And Pell's purse stays on Pell.",
    MAGE: 'Whatever it is you throw, hold it till the white flash, then let go. Arms like wet string, the pair of them.',
    HEALER: "Red on the ground you can block. Striped you walk out of, same as mine do, and you don't stop to pray on it first.",
  },
  RANGER: {
    WARRIOR: "You can't jump in all that iron, so when the ground goes striped under you, start walking and start early. The whole wood can hear you clank anyway, you'll not be surprising anybody.",
    ROGUE: "Whatever you're holding, let it go on the white flash and no sooner, it's the same with a bow. And you smell of the Drowned Rat, the dog's gone round the far side of the fire.",
    MAGE: "You've no shield, so when something big swings at you, do what the dog does and get out from under it. The dog's never read a book in its life and it worked that out.",
    HEALER: "If one of them's got a horn at its belt, hit that one first, before it blows and you've twice the pack on you. And mind your hem going out, the pups had the last robe that came in here.",
  },
  ROGUE: {
    WARRIOR: "Keep a Bitter where your hand finds it without looking, and drink it before you're on your knees, not after. There's a great deal of you to bleed, and I'd hate to see it wasted on a floor.",
    RANGER: "The one with the horn at its belt, that's where your first arrow goes, before it gets the thing to its mouth and the room fills up. And keep the dog's nose out of my coat, there's a pie in there.",
    MAGE: "When that javelin of yours goes dark, it's the church that recharges it, at the altar, and Mother Isolde's price is the price. I've tried, and I can talk the watch out of its boots.",
    HEALER: "Whatever you swing, hold it till the white flash and then let go, it's all in the timing, same as lifting a purse. I've had a look at yours, by the way, and you can keep it.",
  },
  MAGE: {
    WARRIOR: "No, no, not those boots, not on the chalk, I've only just redone the sums. You block the red ones, I'm told, I've never once stayed to see, so do go and block something, somewhere else.",
    RANGER: "That's a dog, isn't it, and it's looking at the circle, no, no, not in here. If it bites anyone, Sister Agne has the Bitter at the infirmary, I keep four myself, now out, please, the pair of you.",
    ROGUE: "You came in and the door never made a sound, I don't like that, nobody likes that. Your sort hits hardest from behind, it's well known, so you'll stay in front of me, please, just there, until you leave.",
    HEALER: "Is that thing lit? No, don't tell me, I'd rather not know, only keep it off my papers, and don't swing it, please, why must your people always swing it.",
  },
  HEALER: {
    WARRIOR: "You great ox. When your javelin goes dark, bring it up to me at the altar and bring gold with it, I've spent enough linen on your sort already.",
    RANGER: "I can stitch a bite, but not what a butcher leaves of an archer who stood there aiming, so jump when it swings and shoot when it's done. You'd think from that far back you'd come home with fewer holes.",
    ROGUE: "Agne makes that Bitter to be drunk, not carried home, so drink it when you're hurt and not when you're flat on your arse wishing you had. I've never yet stitched one of your sort that held still for it.",
    MAGE: "Burn what you kill out there, because the gorging ones eat their own dead and get up the better for it, and there's no eating ash. It's the one use I've found for your sort, so be useful.",
  },
};

export const ELSE_TAIL: Record<HeroClass, string> = {
  WARRIOR: "It's {who} you want, at {where}.",
  RANGER: "Go and bother {who}, at {where}, I've dogs to feed.",
  ROGUE: '{who} takes your sort, at {where}. That one was free.',
  MAGE: 'You want {who}, at {where}, not me, never me. Mind the door.',
  HEALER: "{who}'s the one for you, at {where}. Off you go.",
};
