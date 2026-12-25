/** How each place's own kinds of thing look (shared/vale/places/): one file a place, its makers spread in here. */
import type { Thing } from '../../../../shared/vale/things';
import type { Ground } from '../../ground';
import type { Geo } from '../geo';
import { BARROWBY, BARROWBY_GLOW } from './barrowby';
import { FINDS_MAKERS } from './finds';
import { lowfurrowGlows, lowfurrowMakers } from './lowfurrow';

/** By kind ('barrowby.church'). A maker sets its own spot first: `g.at(o.x, 0, o.y, o.t ?? 0, o.s ?? 1)`. */
export const MAKERS: Record<string, (g: Geo, o: Thing) => void> = {
  ...lowfurrowMakers,
  ...BARROWBY,
  ...FINDS_MAKERS,
};
/** The light a thing gives, by kind; `at` is how high its ground stands. */
export const GLOWS: Record<string, (o: Thing, at: number) => { light?: Ground['lights'][number]; lamp?: Ground['lamps'][number] }> = {
  ...lowfurrowGlows,
  ...BARROWBY_GLOW,
};
