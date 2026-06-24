import type { ProviderConfig } from "./schema";

export interface ProviderDefaults {
  openai: ProviderConfig;
  anthropic: ProviderConfig;
  gemini: ProviderConfig;
  ollama: ProviderConfig;
  "openai-compat": ProviderConfig;
}

export const defaultModels: Record<string, string> = {
  openai: "gpt-4o",
  anthropic: "claude-sonnet-4-20250514",
  gemini: "gemini-2.5-flash",
  ollama: "llama3.2",
  "openai-compat": "",
};

export const providerLabels: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  gemini: "Google Gemini",
  ollama: "Ollama (Local)",
  "openai-compat": "OpenAI Compatible (custom endpoint)",
};

export const providerEnvVars: Record<string, string> = {
  openai: "OPENAI_API_KEY",
  anthropic: "ANTHROPIC_API_KEY",
  gemini: "GEMINI_API_KEY",
  ollama: "",
  "openai-compat": "",
};

export const allProviderIds = Object.keys(providerLabels);
