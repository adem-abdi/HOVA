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

function withFallback(primary: LanguageModelV4, fallback: LanguageModelV4): LanguageModelV4 {
  return {
    ...primary,
    async doGenerate(options) {
      try {
        return await primary.doGenerate(options);
      } catch {
        return fallback.doGenerate(options);
      }
    },
    async doStream(options) {
      try {
        return await primary.doStream(options);
      } catch {
        return fallback.doStream(options);
      }
    },
  } as LanguageModelV4;
}

export function createAIModel(configuration: AIConfiguration): LanguageModelV4 {
  if (!configuration.apiKey) throw new Error("AI_NOT_CONFIGURED");

  switch (configuration.provider) {
    case "openrouter": {
      const provider = createOpenRouter({ apiKey: configuration.apiKey });
      const primary = provider(configuration.model);
      return configuration.fallbackModel ? withFallback(primary, provider(configuration.fallbackModel)) : primary;
    }
    case "openai": {
      const provider = createOpenAI({ apiKey: configuration.apiKey });
      const primary = provider(configuration.model);
      return configuration.fallbackModel ? withFallback(primary, provider(configuration.fallbackModel)) : primary;
    }
    case "anthropic": {
      const provider = createAnthropic({ apiKey: configuration.apiKey });
      const primary = provider(configuration.model);
      return configuration.fallbackModel ? withFallback(primary, provider(configuration.fallbackModel)) : primary;
    }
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
