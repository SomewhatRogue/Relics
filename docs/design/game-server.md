# A game server: the fight off the phones

Kyle, 2026-11-29: "The single most important thing for this game is how well you can play with friends without
crashing", "limiting lag and latency is my main goal, we've had some big problems if not host". Written by Claude
Fable 5.2 (General chat) after reading the stack as it is. A plan to agree, then build in slices in its own chat.

## Today, and what hurts

The site and the relay (`api/room.ts`, `_relay.ts`) are on Vercel in sfo1. The relay only passes messages; the fight
runs in one player's browser (client/coop.ts CoopHost), and friends draw it and send input (CoopGuest).
- A friend's press goes friend, relay, leader, relay, friend: two trips, the leader's phone in the middle.
- The leader's phone runs the fight for everyone: a slow or busy phone is everyone's lag (the four-phone night,
  2026-11-26), and a leader out of sight hands the whole job on mid-fight (hidehost.ts), the riskiest moment we have.
- Vercel's limits: a socket lives 300 s (swapped every 4 minutes), and friends can land on different instances, who
  then talk through Redis a tenth of a second at a time.
- Cost is not the problem: a four-player job with everyone attacking is about 1,200 Redis commands an hour together
  and 55,000 split (measured 2026-11-29), against a 2M cap.

## The idea: a leader that never leaves

One small always-on server (Node) that holds the relay and, for each party that sets out, a **headless leader**: the
same Game and CoopHost the leader's browser runs today, with no screen and no hero of its own. Every player is a
friend to it.
- One trip each way for everyone; nobody's phone runs the fight; nothing to hand over when a phone locks.
- The code that decides the fight is the same code (src/sim, client/coop.ts): the room still decides everything.
- **What we have stays as the net.** If the server doesn't answer at setting out, the party hosts as it does today
  (shared/hostpick.ts). If it goes quiet mid-job, the friend first in line takes over from its last save, exactly as
  now. If the server is down altogether, pages use Vercel's relay.
- The site, saves, the world, trading and names stay on Vercel and Redis.

## Where it runs, and the bill

Railway (or Render): both have a connector Claude can deploy and read logs through, as with Vercel; Fly.io has none
and can't be reached from Claude's workspace. Railway: $5 a month with $5 of use in it and a **hard limit** that
takes the server offline at a sum Kyle sets, at which the net above takes over. The fight costs about 1.5 ms of
one core a tick at its heaviest (perf-sweep), so one small box holds ten rooms and more. Region: mid-country or
east, chosen by measuring Kyle's party's trips. The server builds from the same commit as the site; a page from
another build is refused by it and hosts the old way.

A rule changes: "online play talks only to `/api/*`" becomes "to `/api/*` and the game server". Kyle's yes needed.

## Slices

0. **Reports that last** (on today's stack): each page's crash, error and connection line (netreport.ts) kept in
   Redis, small, with the device, whether the party was split, who led. Without this nothing after can be judged.
1. **The relay on the server**, behind the `?relay=` the page already takes. The online scripts (town, party, chat,
   lobby, exped, stress, florida) run against it. No change for players yet.
2. **The headless leader**, local first: a Node process that leads a job with no hero. tests and
   scripts/party-online.cjs with it leading; trips measured with JITTER_MS against a browser leader's.
3. **Setting out asks the server to lead**, with the fall-backs above; the bad-night script (slow phones, loss, a
   leader hidden or killed, a phone locked half a minute, a late joiner) must pass both ways.
4. **Kyle's party for a week** behind a switch, the reports compared with the weeks before; then the default.

## Open

- The leader's own delay goes from none to one trip (about 40 to 50 ms): ownhero.ts already draws your own moves
  at once; watch the reports for snaps.
- Expeditions, the Deep and houses off the street (jobrooms.ts): the headless leader runs them as CoopHost does;
  each needs its online script passing in slice 3.
- What the leader's browser does besides the fight (banking the job, the ledger's mint, owed loot: game.ts) needs a
  home: stays with the party's leader's page, told the result by the server.
