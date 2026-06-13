import { OpenAIProvider } from "./providers/openaiProvider.js";
import { GeminiProvider } from "./providers/geminiProvider.js";
import { MockProvider } from "./providers/mockProvider.js";
import type { AIProvider } from "./ai/types.js";
import { AIConfigError } from "./ai/types.js";
import { logger } from "../lib/logger.js";

let _instance: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (_instance) return _instance;

  const providerName = (process.env["AI_PROVIDER"] ?? "auto").toLowerCase();

  _instance = resolveProvider(providerName);
  logger.info({ provider: _instance.name }, "AI provider active");
  return _instance;
}

function resolveProvider(providerName: string): AIProvider {
  switch (providerName) {
    case "openai":
      if (!process.env["OPENAI_API_KEY"]) {
        logger.warn("AI_PROVIDER=openai but OPENAI_API_KEY is not set — falling back to mock provider");
        return new MockProvider();
      }
      return new OpenAIProvider();

    case "gemini":
      if (!process.env["GEMINI_API_KEY"]) {
        logger.warn("AI_PROVIDER=gemini but GEMINI_API_KEY is not set — falling back to mock provider");
        return new MockProvider();
      }
      return new GeminiProvider();

    case "auto": {
      if (process.env["OPENAI_API_KEY"]) {
        logger.info("OPENAI_API_KEY detected — using OpenAI provider");
        return new OpenAIProvider();
      }
      if (process.env["GEMINI_API_KEY"]) {
        logger.info("GEMINI_API_KEY detected — using Gemini provider");
        return new GeminiProvider();
      }
      logger.info("No AI API keys detected — using mock provider");
      return new MockProvider();
    }

    case "mock":
      return new MockProvider();

    case "claude":
    case "grok":
    case "local":
      throw new AIConfigError(
        `Provider "${providerName}" is planned but not yet implemented. Supported today: openai, gemini, mock.`,
      );

    default:
      throw new AIConfigError(
        `Unknown AI_PROVIDER: "${providerName}". Supported: openai, gemini, mock, auto.`,
      );
  }
}

export function resetProvider(): void {
  _instance = null;
}
