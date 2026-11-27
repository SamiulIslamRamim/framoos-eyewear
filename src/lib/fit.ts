export function frameFit(total: number) {
  if (total < 135) return "SMALL FIT";
  if (total > 144) return "LARGE FIT";
  return "MEDIUM FIT";
}
export const templeStamp = (lensWidth: number, bridge: number, temple: number) =>
  `${lensWidth}-${bridge}-${temple}`;