/**
 * The relay as an always-on server (docs/design/game-server.md, slice 1): the very server api/room.ts hands to
 * Vercel, listening by itself on PORT. One process, so a party is never split over instances and a socket is
 * never cut at 300 s. With REDIS_URL set it shares rooms with Vercel's instances like one more of them (a player
 * who falls back to `/api/room` still meets the rest); without it, rooms live in this process alone.
 * Built to one file (`npm run build:server`) so the host needs no dev tools: `node server/dist/relay.cjs`.
 */
import type { Socket } from 'node:net';
import server from '../api/room.js';

const PORT = Number(process.env.PORT ?? 8791);
const log = (o: Record<string, unknown>) => console.log(JSON.stringify({ relay: 1, ...o }));

// A restart (a new build going live): cut every socket at once, so each page's reconnect starts now and lands on
// the new build, instead of waiting ten seconds to notice a dead line.
const open = new Set<Socket>();
server.on('connection', (s) => (open.add(s), s.on('close', () => open.delete(s))));
process.on('SIGTERM', () => {
  log({ ev: 'stopping', sockets: open.size });
  for (const s of open) s.destroy();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
});

server.listen(PORT, () => log({ ev: 'listening', port: PORT, region: process.env.RAILWAY_REPLICA_REGION ?? null, shared: !!(process.env.REDIS_URL ?? process.env.KV_URL) }));
