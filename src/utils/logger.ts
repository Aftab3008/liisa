import { writeFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";
import { getLiisaDir, ensureLiisaDir } from "./paths";

const LOG_PATH = join(getLiisaDir(), "liisa.log");

let enabled = false;

export function enableLogging(): void {
  ensureLiisaDir();
  enabled = true;
  writeFileSync(LOG_PATH, `[${new Date().toISOString()}] LIISA log started\n`);
}

export function log(
  level: "info" | "warn" | "error",
  message: string,
  data?: unknown,
): void {
  if (!enabled) return;
  const timestamp = new Date().toISOString();
  const line = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
  const extra = data ? `\n${JSON.stringify(data, null, 2)}` : "";
  appendFileSync(LOG_PATH, line + extra + "\n");
}
