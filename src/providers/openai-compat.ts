import type { ProviderConfig } from "../config/schema";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { ChatOpenAI } from "@langchain/openai";

export async function createOpenAICompatModel(
  config: ProviderConfig,
): Promise<BaseChatModel> {
  const baseUrl =
    config.apiBase?.replace(/\/+$/, "") || "http://localhost:8080/v1";
  return new ChatOpenAI({
    apiKey: config.apiKey || "not-needed",
    model: config.defaultModel || "",
    temperature: 0.3,
    streaming: true,
    configuration: {
      baseURL: baseUrl,
    },
  });
}
