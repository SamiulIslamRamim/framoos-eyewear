export type FitSize = "SMALL FIT" | "MEDIUM FIT" | "LARGE FIT";

export function suggestFit({
  lensWidth,
  bridge,
  temple,
}: {
  lensWidth: number;
  bridge: number;
  temple: number;
}): FitSize {
  // Lens width is the primary signal.
  let score = lensWidth < 50 ? 0 : lensWidth <= 54 ? 1 : 2;

  // Bridge + temple catch edge cases.
  const bridgeScore = bridge < 17 ? 0 : bridge <= 19 ? 1 : 2;
  const templeScore = temple < 140 ? 0 : temple <= 145 ? 1 : 2;
  const secondary = (bridgeScore + templeScore) / 2;

  if (score === 1) {
    // Medium by lens width, but edges can nudge.
    if (secondary <= 0.25 && lensWidth <= 51) score = 0;
    if (secondary >= 1.75 && lensWidth >= 53) score = 2;
  } else if (score === 0 && secondary >= 1.75 && lensWidth >= 48) {
    score = 1;
  } else if (score === 2 && secondary <= 0.25 && lensWidth <= 56) {
    score = 1;
  }

  return (["SMALL FIT", "MEDIUM FIT", "LARGE FIT"] as const)[score];
}

// Backward-compatible name used by older code paths.
export const frameFit = (total: number) => {
  if (total < 135) return "SMALL FIT" as const;
  if (total > 144) return "LARGE FIT" as const;
  return "MEDIUM FIT" as const;
};

export const frameWidthCalc = (lensWidth: number, bridge: number) => lensWidth * 2 + bridge;

export const templeStamp = (lensWidth: number, bridge: number, temple: number) =>
  `${lensWidth}-${bridge}-${temple}`;

export const mmToIn = (mm: number) => mm / 25.4;
export const fmtMm = (mm: number) => `${mm} mm`;
export const fmtIn = (mm: number) => `${(mm / 25.4).toFixed(2)} in`;
