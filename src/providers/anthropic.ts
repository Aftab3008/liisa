import { ChatAnthropic } from "@langchain/anthropic";
import type { ProviderConfig } from "../config/schema";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";

export async function createAnthropicModel(
  config: ProviderConfig,
): Promise<BaseChatModel> {
  return new ChatAnthropic({
    apiKey: config.apiKey,
    model: config.defaultModel || "claude-sonnet-4-20250514",
    temperature: 0.3,
    streaming: true,
  });
}
