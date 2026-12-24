/** The ground's height past a piece's edge: level where people walk, rising into hills beyond. Drawing only, since nobody walks there. */
const smooth = (k: number) => k * k * (3 - 2 * k);
export function hillAt(w: number, h: number, x: number, z: number): number {
  const north = Math.max(0, -4 - z), side = Math.max(0, -3 - x, x - w - 3), south = Math.max(0, z - h - 4);
  const roll = Math.sin(x * 0.09 + 1.3) * 0.5 + Math.sin(z * 0.11 + x * 0.05) * 0.35 + Math.sin(x * 0.23 - z * 0.17) * 0.15;
  const up = 10.5 * smooth(Math.min(1, north / 46)) + 7 * smooth(Math.min(1, side / 40)) + 2 * smooth(Math.min(1, south / 40));
  return up + roll * Math.min(1, (north + side + south) / 14) * 1.8;
}
