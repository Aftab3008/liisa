import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import type { ProviderConfig } from "../config/schema";

export interface ProviderFactory {
  id: string;
  label: string;
  envVar: string;
  defaultModel: string;
  requiresApiKey: boolean;
  createModel(config: ProviderConfig): Promise<BaseChatModel>;
}
