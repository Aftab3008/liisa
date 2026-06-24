import { createContext, useContext } from "react";
import type { TuiState, TuiAction } from "./types";

export interface TuiContextValue {
  state: TuiState;
  dispatch: React.Dispatch<TuiAction>;
}

export const TuiContext = createContext<TuiContextValue | null>(null);

export function useTuiContext(): TuiContextValue {
  const ctx = useContext(TuiContext);
  if (!ctx) throw new Error("useTuiContext must be used within <TuiProvider>");
  return ctx;
}
