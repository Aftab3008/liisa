import chalk from "chalk";

export const theme = {
  brand: chalk.hex("#F97316"), // Warm Orange/Amber accent
  accent: chalk.hex("#FDBA74"), // Soft peach/amber highlight
  success: chalk.hex("#10B981"), // Emerald green
  error: chalk.hex("#EF4444"), // Rose red
  warn: chalk.hex("#F59E0B"), // Amber warning
  dim: chalk.dim,
  bold: chalk.bold,
  muted: chalk.hex("#64748B"), // Slate gray
};

export const prefix = {
  liisa: theme.brand("◈"),
  success: theme.success("✓"),
  error: theme.error("✗"),
  warn: theme.warn("⚠"),
  info: theme.accent("ℹ"),
  input: theme.bold("❯"),
};
