# Game server: decisions

## 2026-11-29: Railway looked into, the relay made to run alone (slice 1 begun)

Kyle connected Railway (no payment set up yet) and asked that the switch be shown to be clean.

**What Railway's pages say (read today):**
- Sockets: WebSockets pass through and "can stay open indefinitely, even while idle"; no 300 s cut, so no
  4-minute swaps are needed there.
- Plans: a new account has a 30-day trial with $5 of use, no card, no sleeping, a choice of region. After it, the
  Free plan ($1 a month, services sleep after 5 to 10 quiet minutes, Railway picks the region) or Hobby ($5 a month
  with $5 of use in it, never waived, never rolled over). Use is $20 a vCPU-month, $10 a GB-month of memory, $0.05
  a GB sent out, billed for what is used.
- The hard limit: set on the workspace's Usage page; at it "all your workloads will be taken offline". Mail at 75,
  90 and 100 percent.
- Regions: California (`us-west2`), Virginia, Amsterdam, Singapore. Vercel's functions and Redis are in San
  Francisco, so California keeps the trip to Redis short.
- Every push to `main` would redeploy and cut every socket: the service takes watch paths (`server/**`, `api/room.ts`,
  `api/_*.ts`, the package files) so only a change to the relay does. For the fight on the server (slice 2 on) this
  needs more thought: the old build must be let finish its fights (Railway's overlap and draining seconds).
- This workspace cannot reach Railway's hosts itself (the proxy refuses them): Claude deploys and reads logs through
  the connector, and tests a live server from inside Railway or by Kyle's phone.

**What was built:** `server/relay.ts`, twenty lines: the same server api/room.ts gives Vercel, listening on PORT,
cutting its sockets at once on SIGTERM so pages reconnect to the new build. `npm run build:server` makes it one
file (server/dist/relay.cjs, 0.8 MB, runs with no node_modules beside it); `/health` answers for the host's check.
With REDIS_URL it would share rooms with Vercel's instances as one more of them; without, rooms live in it alone.

**Tested here:** scripts/party-online.cjs with `RELAY=ws://127.0.0.1:8795/api/room` (pages served from one port,
every socket to the lone relay on another, as a Vercel page and a Railway relay would be): the two meet in town,
party, set out, land in one room with the same goblins; 23 joins in the relay's log, none refused.

**Found on the way, not ours:** the party script is red in this workspace as `main` stands, with or without
this (7 steps the usual way, 6 through the lone relay, the same ones: "Sam walked", block and creep "jerks back",
the stab's timing, room 2), and just as red at d12ccb93 from before the weekend's walking changes (8 steps). Its
own measured lag reads 410 to 470 ms against the 150 set, so the likeliest cause is this workspace running two
browsers slowly, not the game. Not chased here; it means the script can't judge feel from this workspace, only
whether players meet. Claude Fable 5.2.

## 2026-11-29: the relay live on Railway, probed through its edge

Project `relic`, service `relay`, California (`us-west2`), https://relay-production-15d7a4ff.up.railway.app, on the
trial (no card). Made through the connector: an empty service, its build (`npm run build:server`), start
(`node server/dist/relay.cjs`), `/health` check and watch paths set, then the repo attached. Built and healthy in
about a minute, twice.
- **Pushes did not redeploy it** (a docs push, rightly; a push to server/relay.ts, which the watch paths cover, also
  not). The service is now pinned to a commit (5fef716a) and moved by connecting it again at a new one. Kept that
  way on purpose: nothing a chat pushes can cut a fight.
- **The relay's log lines came out blank** in Railway's log view (it reads a bare JSON line as a record and shows
  only a `message` field): server/relay.ts now puts `relay ` before each, and they read.
- **The probe** (a throwaway Railway function, run from Virginia against the California relay through the public
  address; its service `probe` is still in the project, finished, for Kyle to delete or keep): `/health` 200; two players in one room; 40 pings 74 to 82 ms, median 75 (that is across
  the country and back); 50 messages sent, 50 arrived in order; both sockets held 360 s with the game's 4 s
  heartbeat, neither closed (Vercel cuts at 300), every heartbeat answered.
- **Idle cost:** about 40 MB of memory, no CPU: well under a dollar a month of use.
- **Not yet shown:** a real phone through it (this workspace can't reach Railway's hosts). The link for that:
  `https://relic-lake.vercel.app/?relay=wss://relay-production-15d7a4ff.up.railway.app/api/room`, opened by
  everyone in the party. Claude Fable 5.2.

## 2026-12-01: first real party on the Railway relay (Kyle and two friends, 4:00 to 4:47 pm PT)

Read from the relay's own log (Railway). Three players, three jobs (P2PT6NV2O 4:15, P0L5WV9XT 4:22, P51JYU9HD
4:31 to 4:38), Kyle leading all three.
- **The relay itself was clean:** one process, so never split; no errors, no refused joins, no dropped sockets in
  any job (the only closes in jobs were the page's own 4-minute swaps, still running though Railway doesn't need
  them, each one seamless). CPU at most 3 percent, memory under 70 MB. No Redis behind it, so none of the month's
  Upstash budget was spent.
- **Distance:** Kyle 15 to 25 ms to the relay; both friends 110 to 130 ms (far from California, or a slow line).
  Friends' trip to the leader and back 160 to 250 ms.
- **The leader's patches reached the friends steadily:** 1,050 to 1,290 a minute (about 20 a second). Pauses over
  0.3 s: 7 for one friend, 11 for the other, in about 16 minutes each; snap-backs 3 each.
- **The worst pauses were the leader's, not the line:** three times both friends saw the same long gap in the same
  minute (550 and 590 ms, 800 and 800, 960 and 900 ms), twice in a job's first minutes. A gap both see at once is
  the leader's page pausing its sending (Kyle's machine busy), which only the fight on the server removes. One gap
  of 1.5 s was one friend's alone (his line).
- **Town, before the first job:** one friend's page dropped and rejoined a dozen times in two bursts (4:08 to 4:10,
  4:14 to 4:15), each back within a second; another, four times at 4:13. Not seen in any job. Cause not known from
  the relay's side (an app switch on a phone fits). Claude Opus 5.5.
