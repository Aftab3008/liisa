import { homedir } from "node:os";
import { join, resolve, relative, isAbsolute } from "node:path";
import { existsSync, mkdirSync } from "node:fs";

const LIISA_DIR = join(homedir(), ".liisa");

export function getLiisaDir(): string {
  return LIISA_DIR;
}

export function getConfigPath(): string {
  return join(LIISA_DIR, "config.json");
}

export function getDbPath(): string {
  return join(LIISA_DIR, "liisa.db");
}

export function ensureLiisaDir(): void {
  if (!existsSync(LIISA_DIR)) {
    mkdirSync(LIISA_DIR, { recursive: true });
  }
}

export function isPathSafe(filePath: string): boolean {
  const cwd = resolve(process.cwd());
  const absolutePath = resolve(cwd, filePath);
  const rel = relative(cwd, absolutePath);
  return !rel.startsWith("..") && !isAbsolute(rel);
}
