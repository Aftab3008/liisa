/**
 * LIISA Design System — Deep Space Dark Theme
 * Central color palette and semantic token definitions.
 */
export const palette = {
  bg: {
    base: "#020817",
    surface: "#0A1628",
    elevated: "#0F2040",
    overlay: "#0F172A",
    muted: "#1E293B",
    subtle: "#334155",
  },
  brand: {
    amber: "#F97316",
    amberLight: "#FDBA74",
    cyan: "#06B6D4",
    cyanBright: "#22D3EE",
    emerald: "#10B981",
    emeraldBright: "#34D399",
    rose: "#EF4444",
    roseBright: "#F87171",
    gold: "#FBBF24",
    purple: "#8B5CF6",
  },
  text: {
    primary: "#F8FAFC",
    secondary: "#E2E8F0",
    muted: "#94A3B8",
    subtle: "#64748B",
    ghost: "#475569",
  },

  border: {
    subtle: "#1E293B",
    muted: "#334155",
    default: "#475569",
    accent: "#0891B2",
  },
} as const;

export const statusColors = {
  idle: {
    text: palette.brand.emerald,
    bg: "#064E3B",
    label: "READY",
  },
  thinking: {
    text: palette.brand.purple,
    bg: "#2E1065",
    label: "THINKING",
  },
  streaming: {
    text: palette.brand.cyanBright,
    bg: "#164E63",
    label: "STREAMING",
  },
  "executing-tool": {
    text: palette.brand.gold,
    bg: "#78350F",
    label: "EXECUTING",
  },
  done: {
    text: palette.brand.emerald,
    bg: "#064E3B",
    label: "READY",
  },
  error: {
    text: palette.brand.rose,
    bg: "#7F1D1D",
    label: "ERROR",
  },
} as const;
