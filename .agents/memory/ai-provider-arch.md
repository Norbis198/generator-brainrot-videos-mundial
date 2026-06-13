---
name: AI Provider Architecture
description: How the AI abstraction layer works and the auto-detection logic
---

## Rule
All AI calls go through `getAIProvider()` in `artifacts/api-server/src/services/aiProvider.ts`. Controllers never import OpenAI or Gemini directly.

## Auto-detection (AI_PROVIDER=auto, the default)
1. OPENAI_API_KEY set → OpenAIProvider
2. GEMINI_API_KEY set → GeminiProvider
3. Neither set → MockProvider (no error, no config needed)

## Adding a new provider
Create a class in `services/providers/<name>Provider.ts` implementing the `AIProvider` interface (name, generateContentPack, generateIdeas, generateBatch), then register it in the switch statement in `aiProvider.ts`.

**Why:** User explicitly required provider-agnostic architecture. Claude, Grok, local models are stubs for future implementation.

## Prompt versioning
All prompts in `services/prompts/v1.ts`. PROMPT_VERSION env var controls which version is active (only v1 implemented).
