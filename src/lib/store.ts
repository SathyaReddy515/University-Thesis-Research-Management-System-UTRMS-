import { create } from "zustand";

interface AppState {
  activeThesis: any | null;
  reportsCache: any | null;
  setActiveThesis: (thesis: any) => void;
  setReportsCache: (reports: any) => void;
  clearCache: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeThesis: null,
  reportsCache: null,
  setActiveThesis: (thesis) => set({ activeThesis: thesis }),
  setReportsCache: (reports) => set({ reportsCache: reports }),
  clearCache: () => set({ activeThesis: null, reportsCache: null }),
}));
