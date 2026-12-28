import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import type { LanguageModelV4 } from "@ai-sdk/provider";
import { env } from "@/lib/env";

export type AIProvider = "openrouter" | "openai" | "anthropic";

export interface AIConfiguration {
  provider: AIProvider;
  apiKey: string;
  model: string;
  fallbackModel: string;
}

const defaultModels: Record<AIProvider, string> = {
  openrouter: "nvidia/nemotron-3.5-super-vl:free",
  openai: "gpt-4o-mini",
  anthropic: "claude-3-5-haiku-latest",
};

export function createAIModel(configuration: AIConfiguration): LanguageModelV4 {
  if (!configuration.apiKey) throw new Error("AI_NOT_CONFIGURED");

  switch (configuration.provider) {
    case "openrouter": {
      const provider = createOpenRouter({ apiKey: configuration.apiKey });
      const models = configuration.fallbackModel ? [configuration.model, configuration.fallbackModel] : undefined;
      return provider(configuration.model, models ? { extraBody: { models } } : undefined);
    }
    case "openai":
      return createOpenAI({ apiKey: configuration.apiKey })(configuration.model);
    case "anthropic":
      return createAnthropic({ apiKey: configuration.apiKey })(configuration.model);
  }
}

export function getAIConfiguration(): AIConfiguration {
  return {
    provider: env.AI_PROVIDER,
    apiKey: env.AI_API_KEY,
    model: env.AI_MODEL || defaultModels[env.AI_PROVIDER],
    fallbackModel: env.AI_FALLBACK_MODEL,
  };
}

export function getConfiguredAIModel(): LanguageModelV4 {
  return createAIModel(getAIConfiguration());
}
