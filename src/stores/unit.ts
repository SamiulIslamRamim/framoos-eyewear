import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type MeasureUnit = "mm" | "in";

type S = {
  unit: MeasureUnit;
  setUnit: (unit: MeasureUnit) => void;
  toggle: () => void;
};

export const useUnit = create<S>()(
  persist(
    (set) => ({
      unit: "mm",
      setUnit: (unit) => set({ unit }),
      toggle: () => set((s) => ({ unit: s.unit === "mm" ? "in" : "mm" })),
    }),
    { name: "framoos-unit", storage: createJSONStorage(() => localStorage), skipHydration: true }
  )
);

export const formatMeasure = (mm: number, unit: MeasureUnit) =>
  unit === "in" ? `${(mm / 25.4).toFixed(2)} in` : `${mm} mm`;
