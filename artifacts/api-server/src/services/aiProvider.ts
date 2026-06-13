import { OpenAIProvider } from "./providers/openaiProvider.js";
import { GeminiProvider } from "./providers/geminiProvider.js";
import type { AIProvider } from "./ai/types.js";
import { AIConfigError } from "./ai/types.js";
import { logger } from "../lib/logger.js";

let _instance: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (_instance) return _instance;

  const providerName = (process.env["AI_PROVIDER"] ?? "openai").toLowerCase();

  switch (providerName) {
    case "openai":
      _instance = new OpenAIProvider();
      break;
    case "gemini":
      _instance = new GeminiProvider();
      break;
    case "claude":
    case "grok":
    case "local":
      throw new AIConfigError(
        `Provider "${providerName}" is planned but not yet implemented. Supported today: openai, gemini.`,
      );
    default:
      throw new AIConfigError(
        `Unknown AI_PROVIDER: "${providerName}". Set AI_PROVIDER to "openai" or "gemini".`,
      );
  }

  logger.info({ provider: _instance.name }, "AI provider initialized");
  return _instance;
}

export function resetProvider(): void {
  _instance = null;
}
