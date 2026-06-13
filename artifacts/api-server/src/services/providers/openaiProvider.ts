import OpenAI from "openai";
import type { AIProvider, ContentPack } from "../ai/types.js";
import { AIProviderError, AIConfigError } from "../ai/types.js";
import {
  parseWithRetry,
  isContentPack,
  isIdeasResponse,
  isPacksResponse,
} from "../ai/jsonValidator.js";
import { createRateLimiter } from "../ai/rateLimit.js";
import { createTTLCache, cacheKey } from "../ai/cache.js";
import {
  SYSTEM_PROMPT,
  buildContentPackPrompt,
  buildIdeasPrompt,
  buildBatchPrompt,
} from "../prompts/v1.js";

const CACHE_TTL_MS = 5 * 60 * 1000;
const MODEL = "gpt-4o-mini";

export class OpenAIProvider implements AIProvider {
  readonly name = "openai";

  private client: OpenAI;
  private rateLimiter = createRateLimiter(30);
  private packCache = createTTLCache<ContentPack>(CACHE_TTL_MS);
  private ideasCache = createTTLCache<string[]>(CACHE_TTL_MS);

  constructor() {
    const apiKey = process.env["OPENAI_API_KEY"];
    if (!apiKey) {
      throw new AIConfigError(
        "OPENAI_API_KEY is not set. Add it to your environment secrets.",
      );
    }
    this.client = new OpenAI({ apiKey });
  }

  private async complete(userPrompt: string): Promise<string> {
    await this.rateLimiter.acquire();
    try {
      const response = await this.client.chat.completions.create({
        model: MODEL,
        max_completion_tokens: 8192,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      });
      return response.choices[0]?.message?.content ?? "";
    } catch (err) {
      throw new AIProviderError(this.name, "API call failed", err);
    }
  }

  async generateContentPack(input: string): Promise<ContentPack> {
    const key = cacheKey("pack", input);
    const cached = this.packCache.get(key);
    if (cached) return cached;

    const result = await parseWithRetry<ContentPack>(
      () => this.complete(buildContentPackPrompt(input)),
      isContentPack,
      `${this.name}:generateContentPack`,
    );

    this.packCache.set(key, result);
    return result;
  }

  async generateIdeas(topic: string, count: number): Promise<string[]> {
    const key = cacheKey("ideas", topic, count);
    const cached = this.ideasCache.get(key);
    if (cached) return cached;

    const wrapped = await parseWithRetry<{ ideas: string[] }>(
      () => this.complete(buildIdeasPrompt(topic, count)),
      isIdeasResponse,
      `${this.name}:generateIdeas`,
    );

    this.ideasCache.set(key, wrapped.ideas);
    return wrapped.ideas;
  }

  async generateBatch(input: string, count: number): Promise<ContentPack[]> {
    const wrapped = await parseWithRetry<{ packs: ContentPack[] }>(
      () => this.complete(buildBatchPrompt(input, count)),
      isPacksResponse,
      `${this.name}:generateBatch`,
    );
    return wrapped.packs;
  }
}
