import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAIModel, type AIConfiguration } from "@/lib/ai/provider";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";

const openrouterModel = { provider: "openrouter" };
const openaiModel = { provider: "openai" };
const anthropicModel = { provider: "anthropic" };

vi.mock("@openrouter/ai-sdk-provider", () => ({
  createOpenRouter: vi.fn(() => vi.fn(() => openrouterModel)),
}));
vi.mock("@ai-sdk/openai", () => ({
  createOpenAI: vi.fn(() => vi.fn(() => openaiModel)),
}));
vi.mock("@ai-sdk/anthropic", () => ({
  createAnthropic: vi.fn(() => vi.fn(() => anthropicModel)),
}));

const base: AIConfiguration = {
  provider: "openrouter",
  apiKey: "test-key",
  model: "primary-model",
  fallbackModel: "fallback-model",
};
const withoutFallback = { ...base, fallbackModel: "" };

describe("AI provider factory", () => {
  beforeEach(() => vi.clearAllMocks());

  it("selects OpenRouter and keeps its fallback in provider settings", () => {
    expect(createAIModel(withoutFallback)).toBe(openrouterModel);
    expect(createOpenRouter).toHaveBeenCalledWith({ apiKey: "test-key" });
  });

  it("constructs the fallback with the same OpenRouter provider", () => {
    createAIModel(base);
    expect(createOpenRouter).toHaveBeenCalledTimes(1);
  });

  it("selects OpenAI with the configured model", () => {
    expect(createAIModel({ ...withoutFallback, provider: "openai" })).toBe(openaiModel);
    expect(createOpenAI).toHaveBeenCalledWith({ apiKey: "test-key" });
  });

  it("selects Anthropic with the configured model", () => {
    expect(createAIModel({ ...withoutFallback, provider: "anthropic" })).toBe(anthropicModel);
    expect(createAnthropic).toHaveBeenCalledWith({ apiKey: "test-key" });
  });

  it("rejects an empty API key before constructing a provider", () => {
    expect(() => createAIModel({ ...base, apiKey: "" })).toThrow("AI_NOT_CONFIGURED");
    expect(createOpenRouter).not.toHaveBeenCalled();
    expect(createOpenAI).not.toHaveBeenCalled();
    expect(createAnthropic).not.toHaveBeenCalled();
  });
});
