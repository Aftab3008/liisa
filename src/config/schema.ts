import { z } from "zod";

export const providerConfigSchema = z.object({
  apiKey: z.string().optional(),
  apiBase: z.string().optional(),
  defaultModel: z.string().optional(),
});

export type ProviderConfig = z.infer<typeof providerConfigSchema>;

export const configSchema = z.object({
  providers: z.record(z.string(), providerConfigSchema).default({}),
  defaultProvider: z.string().optional(),
  lastSession: z.string().optional(),
});

export type LiisaConfig = z.infer<typeof configSchema>;
