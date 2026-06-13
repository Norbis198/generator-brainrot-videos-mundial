# AI Viral Football Shorts Generator (ViralPitch)

Creator tool that transforms a football idea into a full viral content pack: AI video prompts, hook, title, hashtags, viral score, batch variations, and an idea factory.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/football-shorts run dev` — run the frontend (auto-assigned port)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (artifacts/api-server)
- Frontend: React + Vite + TailwindCSS + shadcn/ui (artifacts/football-shorts)
- Storage: JSON file (artifacts/api-server/data/history.json) — no database
- AI SDKs: openai, @google/genai
- API codegen: Orval (from OpenAPI spec in lib/api-spec/openapi.yaml)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for all API contracts
- `lib/api-client-react/` — generated React Query hooks (do not edit manually)
- `lib/api-zod/` — generated Zod schemas (do not edit manually)
- `artifacts/api-server/src/services/aiProvider.ts` — AI provider factory (getAIProvider)
- `artifacts/api-server/src/services/providers/` — OpenAI, Gemini, Mock provider adapters
- `artifacts/api-server/src/services/prompts/v1.ts` — versioned LLM prompt templates
- `artifacts/api-server/src/services/ai/` — types, JSON validator, rate limiter, cache
- `artifacts/api-server/src/services/rankingEngine.ts` — viral score ranking with explanation
- `artifacts/football-shorts/src/pages/Home.tsx` — main generator + batch section
- `artifacts/football-shorts/src/pages/IdeaFactory.tsx` — /ideas page

## Architecture decisions

- **Provider-agnostic AI layer**: All AI calls go through `getAIProvider()` in `aiProvider.ts`. Controllers never import OpenAI or Gemini directly. Adding a new provider means creating a new file in `providers/` and registering it in the factory.
- **Auto-detect mode**: `AI_PROVIDER=auto` (default) checks for `OPENAI_API_KEY` first, then `GEMINI_API_KEY`, then falls back to `MockProvider`. No keys needed to run the app.
- **MockProvider as default**: The app is fully functional without any API keys. MockProvider generates rich, varied football content from curated template pools.
- **JSON validation with retry**: AI responses are parsed, type-checked, and retried once on failure. Malformed JSON (code fences, trailing commas) is auto-repaired before retry.
- **Prompt versioning**: All LLM prompts live in `services/prompts/v1.ts`. Set `PROMPT_VERSION=v2` to prepare a new version without breaking the running app.
- **OpenAI json_object constraint**: OpenAI's `json_object` response mode requires a root object (not array). Ideas and batch endpoints use `{"ideas":[...]}` / `{"packs":[...]}` wrappers.

## Product

- **Generate**: Enter a football idea → get 3 AI video prompt variants (cinematic broadcast, viral brainrot chaos, hyper-realistic World Cup), a hook, a clickable title, hashtags, and a viral score
- **Batch Generator**: Generate 5/10/20 variations of one idea, ranked by viral score with sort controls (Viral Score / Brainrot / Cinematic)
- **Idea Factory** (`/ideas`): Generate 1/20/50 viral football short ideas for any topic; click "Use This" to send an idea to the main generator
- **History**: Last 10 generations stored in JSON, click to restore

## User preferences

- Provider architecture must be kept — all AI calls go through the abstraction layer
- App must work without API keys (MockProvider as default)
- No database — JSON file storage only
- Football/soccer/World Cup focus only — not generic

## Gotchas

- After editing any backend service, restart the `artifacts/api-server: API Server` workflow to rebuild and reload
- After editing `lib/api-spec/openapi.yaml`, always run codegen before typechecking the frontend
- `data/history.json` path is resolved relative to the compiled `dist/` output — the `storageService.ts` uses `__dirname` to navigate back to `data/`
- OpenAI `json_object` mode requires the LLM response to be a JSON object (not array) — always wrap arrays in an object key

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
