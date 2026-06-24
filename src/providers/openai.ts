import { ChatOpenAI } from "@langchain/openai";
import type { ProviderConfig } from "../config/schema";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";

export async function createOpenAIModel(
  config: ProviderConfig,
): Promise<BaseChatModel> {
  return new ChatOpenAI({
    apiKey: config.apiKey,
    model: config.defaultModel || "gpt-4o",
    temperature: 0.3,
    streaming: true,
  });
}
