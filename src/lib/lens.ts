export const LENS_TYPES = [
  { key: "WHITE", label: "White Lens" },
  { key: "BLUECUT", label: "BlueCut" },
  { key: "PHOTOCHROMIC", label: "Photochromic" },
  { key: "PHOTO_BLUECUT", label: "Photo + BlueCut" },
] as const;

export const LENS_POWERS = [
  { key: "ZERO", label: "Zero / Non Power" },
  { key: "SINGLE_VISION", label: "Distance / Single Vision" },
  { key: "BIFOCAL", label: "Bifocal / Moon or D Lens" },
  { key: "PROGRESSIVE", label: "Progressive / Multifocal" },
] as const;

export type LensPriceMap = Record<string, Record<string, number>>;