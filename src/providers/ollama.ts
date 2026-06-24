import type { ProviderConfig } from "../config/schema";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { ChatOllama } from "@langchain/ollama";

export async function createOllamaModel(
  config: ProviderConfig,
): Promise<BaseChatModel> {
  const baseUrl =
    config.apiBase?.replace(/\/+$/, "") || "http://localhost:11434";
  return new ChatOllama({
    baseUrl,
    model: config.defaultModel || "llama3.2",
    temperature: 0.3,
  });
}
