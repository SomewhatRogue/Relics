/** The one-way-out rule for a panel's buttons (the rule itself is written at the top of panels.ts). */
/** `card`: drawn as a card above the row of buttons instead of in it (html, trusted). */
export interface Button { label: string; act: () => void; primary?: boolean; disabled?: boolean; card?: string }

export const isLeave = (b: Button) => !b.card && (b.label === 'CLOSE' || b.label === 'BACK');

/** The buttons with exactly one way out, last: the caller's BACK (a sub-screen) else its CLOSE else our own. */
export function oneWayOut(buttons: Button[], noClose: boolean, hide: () => void): Button[] {
  const rest = buttons.filter((b) => !isLeave(b));
  const out = buttons.filter((b) => b.label === 'BACK' && !b.card).pop() ?? buttons.filter((b) => b.label === 'CLOSE' && !b.card).pop();
  return out ? [...rest, out] : noClose ? rest : [...rest, { label: 'CLOSE', act: hide }];
}
