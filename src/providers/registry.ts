import type { ProviderFactory } from "./base";
import { createOpenAIModel } from "./openai";
import { createAnthropicModel } from "./anthropic";
import { createGeminiModel } from "./gemini";
import { createOllamaModel } from "./ollama";
import { createOpenAICompatModel } from "./openai-compat";
import {
  providerLabels,
  providerEnvVars,
  defaultModels,
} from "../config/defaults";

export const providerFactories: Record<string, ProviderFactory> = {
  openai: {
    id: "openai",
    label: providerLabels["openai"]!,
    envVar: providerEnvVars["openai"]!,
    defaultModel: defaultModels["openai"]!,
    requiresApiKey: true,
    createModel: createOpenAIModel,
  },
  anthropic: {
    id: "anthropic",
    label: providerLabels["anthropic"]!,
    envVar: providerEnvVars["anthropic"]!,
    defaultModel: defaultModels["anthropic"]!,
    requiresApiKey: true,
    createModel: createAnthropicModel,
  },
  gemini: {
    id: "gemini",
    label: providerLabels["gemini"]!,
    envVar: providerEnvVars["gemini"]!,
    defaultModel: defaultModels["gemini"]!,
    requiresApiKey: true,
    createModel: createGeminiModel,
  },
  ollama: {
    id: "ollama",
    label: providerLabels["ollama"]!,
    envVar: providerEnvVars["ollama"]!,
    defaultModel: defaultModels["ollama"]!,
    requiresApiKey: false,
    createModel: createOllamaModel,
  },
  "openai-compat": {
    id: "openai-compat",
    label: providerLabels["openai-compat"]!,
    envVar: providerEnvVars["openai-compat"]!,
    defaultModel: defaultModels["openai-compat"]!,
    requiresApiKey: false,
    createModel: createOpenAICompatModel,
  },
};

export function getProviderFactory(
  providerId: string,
): ProviderFactory | undefined {
  return providerFactories[providerId];
}

export function resolveApiKey(providerId: string): string | undefined {
  const factory = getProviderFactory(providerId);
  if (!factory || !factory.envVar) return undefined;
  return process.env[factory.envVar] || undefined;
}
