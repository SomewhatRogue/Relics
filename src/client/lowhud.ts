/**
 * The top of the screen in the low view (lowview.ts): says on the page that it is on (`body.lowview`), so lowhud.css can slim
 * the bars on a phone held upright, where the horizon and what stands on it sit just under them. Off, today's HUD is untouched.
 */
import './lowhud.css';

let was = false;
export function lowHud(on: boolean): void {
  if (on !== was) document.body.classList.toggle('lowview', (was = on));
}
