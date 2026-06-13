import { logger } from "../../lib/logger.js";
import type { ContentPack, PromptVariant } from "./types.js";

// ── JSON repair ───────────────────────────────────────────────────────────────

export function repairJSON(raw: string): string {
  let s = raw.trim();

  // Strip markdown code fences
  const fenceMatch = s.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) s = fenceMatch[1].trim();

  // Trim to first { or [
  if (!s.startsWith("{") && !s.startsWith("[")) {
    const firstBrace = s.indexOf("{");
    const firstBracket = s.indexOf("[");
    const start =
      firstBrace === -1
        ? firstBracket
        : firstBracket === -1
          ? firstBrace
          : Math.min(firstBrace, firstBracket);
    if (start !== -1) s = s.slice(start);
  }

  // Trim after last } or ]
  if (!s.endsWith("}") && !s.endsWith("]")) {
    const lastBrace = s.lastIndexOf("}");
    const lastBracket = s.lastIndexOf("]");
    const end = Math.max(lastBrace, lastBracket);
    if (end !== -1) s = s.slice(0, end + 1);
  }

  // Remove trailing commas before } or ]
  s = s.replace(/,(\s*[}\]])/g, "$1");

  return s;
}

function tryParse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return JSON.parse(repairJSON(raw));
  }
}

// ── Type guards ───────────────────────────────────────────────────────────────

function isPromptVariant(v: unknown): v is PromptVariant {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o["type"] === "string" &&
    typeof o["label"] === "string" &&
    typeof o["prompt"] === "string"
  );
}

export function isContentPack(obj: unknown): obj is ContentPack {
  if (typeof obj !== "object" || obj === null) return false;
  const o = obj as Record<string, unknown>;
  return (
    typeof o["title"] === "string" &&
    typeof o["hook"] === "string" &&
    Array.isArray(o["hashtags"]) &&
    (o["hashtags"] as unknown[]).every((h) => typeof h === "string") &&
    Array.isArray(o["promptVariants"]) &&
    (o["promptVariants"] as unknown[]).length === 3 &&
    (o["promptVariants"] as unknown[]).every(isPromptVariant)
  );
}

export function isIdeasResponse(
  obj: unknown,
): obj is { ideas: string[] } {
  if (typeof obj !== "object" || obj === null) return false;
  const o = obj as Record<string, unknown>;
  return (
    Array.isArray(o["ideas"]) &&
    (o["ideas"] as unknown[]).every((i) => typeof i === "string")
  );
}

export function isPacksResponse(
  obj: unknown,
): obj is { packs: ContentPack[] } {
  if (typeof obj !== "object" || obj === null) return false;
  const o = obj as Record<string, unknown>;
  return (
    Array.isArray(o["packs"]) &&
    (o["packs"] as unknown[]).every(isContentPack)
  );
}

// ── Retry parser ─────────────────────────────────────────────────────────────

export async function parseWithRetry<T>(
  callFn: () => Promise<string>,
  validator: (obj: unknown) => obj is T,
  context: string,
): Promise<T> {
  let lastRaw = "";
  let lastError: unknown;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      lastRaw = await callFn();
      const parsed = tryParse(lastRaw);
      if (validator(parsed)) return parsed;
      const keys =
        typeof parsed === "object" && parsed !== null
          ? Object.keys(parsed as object).join(", ")
          : typeof parsed;
      throw new Error(`Response failed schema validation. Keys: ${keys}`);
    } catch (err) {
      lastError = err;
      if (attempt === 1) {
        logger.warn(
          {
            context,
            attempt,
            error: String(err),
            rawSnippet: lastRaw.slice(0, 200),
          },
          "AI response validation failed, retrying",
        );
      }
    }
  }

  logger.error(
    { context, error: String(lastError), rawSnippet: lastRaw.slice(0, 500) },
    "AI response failed validation after 2 attempts",
  );
  throw new Error(
    `${context}: invalid AI response after 2 attempts — ${String(lastError)}`,
  );
}
