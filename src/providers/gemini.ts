import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import type { ProviderConfig } from "../config/schema";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";

export async function createGeminiModel(
  config: ProviderConfig,
): Promise<BaseChatModel> {
  return new ChatGoogleGenerativeAI({
    apiKey: config.apiKey,
    model: config.defaultModel || "gemini-2.5-flash",
    temperature: 0.3,
    streaming: true,
  });
}
