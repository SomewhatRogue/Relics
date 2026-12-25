/**
 * Crisp figures (docs/design/crisp-figures.md): the characters of the 2.5D view drawn at twice the world's pixels.
 * On with `?crisp` in the address, kept for the tab; `?crisp=0` puts it away. Off, nothing here is ever made.
 */
import { BOXFIGS } from '../look';
import { HD } from '../hdlook';
import { ALWAYS, ROUTE1 } from '../route1';
import { STREET } from '../streetkit';

const KEY = 'relic.crisp';
function asked(): boolean {
  if (typeof location === 'undefined') return false;
  const q = new URLSearchParams(location.search).get('crisp');
  try {
    if (q !== null) sessionStorage.setItem(KEY, q === '0' ? '0' : '1');
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return q !== null && q !== '0';
  }
}

export const CRISP = asked() && ROUTE1 && !BOXFIGS && !HD && !STREET;
ALWAYS.on = CRISP;
/** The crisp figures' own layer (0 to 4 are the world's: actors3d.ts, hazards3d.ts, xray3d.ts), and one nothing draws. */
export const CRISP_LAYER = 5, UNDRAWN_LAYER = 6;
/** The world's pixel grid (layer.ts sets it): pixels a tile, and the half pixel an odd width or height puts it over. */
export const GRID = { ppu: 20, ox: 0, oy: 0 };
