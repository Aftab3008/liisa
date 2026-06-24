import { readFileSync, writeFileSync } from "node:fs";
import { configSchema, type LiisaConfig, type ProviderConfig } from "./schema";
import { getConfigPath, ensureLiisaDir } from "../utils/paths";
import { log } from "../utils/logger";

let cachedConfig: LiisaConfig | null = null;

export function loadConfig(): LiisaConfig {
  if (cachedConfig) return cachedConfig;

  ensureLiisaDir();

  try {
    const raw = readFileSync(getConfigPath(), "utf-8");
    const parsed = JSON.parse(raw);
    const result = configSchema.safeParse(parsed);

    if (result.success) {
      cachedConfig = result.data;
      return result.data;
    }

    log("warn", "Config validation failed, resetting", result.error.issues);
  } catch {
    log("info", "No config found, creating default");
  }

  cachedConfig = { providers: {} };
  saveConfig(cachedConfig);
  return cachedConfig;
}

export function saveConfig(config: LiisaConfig): void {
  ensureLiisaDir();
  writeFileSync(getConfigPath(), JSON.stringify(config, null, 2));
  cachedConfig = config;
}

export function getProviderConfig(providerId: string): ProviderConfig | null {
  const config = loadConfig();
  return config.providers[providerId] ?? null;
}

export function setProviderConfig(
  providerId: string,
  providerConfig: ProviderConfig,
): void {
  const config = loadConfig();
  config.providers[providerId] = providerConfig;
  saveConfig(config);
}

export function getDefaultProvider(): string | null {
  const config = loadConfig();
  return config.defaultProvider ?? null;
}

export function setDefaultProvider(providerId: string): void {
  const config = loadConfig();
  config.defaultProvider = providerId;
  saveConfig(config);
}

export function getLastSession(): string | null {
  const config = loadConfig();
  return config.lastSession ?? null;
}

export function setLastSession(sessionId: string): void {
  const config = loadConfig();
  config.lastSession = sessionId;
  saveConfig(config);
}

export function anyProviderConfigured(): boolean {
  const config = loadConfig();
  return Object.keys(config.providers).length > 0;
}

export function clearConfigCache(): void {
  cachedConfig = null;
}
