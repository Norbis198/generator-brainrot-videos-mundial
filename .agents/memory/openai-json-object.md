---
name: OpenAI json_object Constraint
description: OpenAI response_format json_object mode requires a root JSON object, not an array
---

## Rule
When using `response_format: { type: "json_object" }` with OpenAI, the model MUST return a JSON object at the root level. It CANNOT return a JSON array directly.

**Why:** OpenAI enforces this constraint — the API call will fail or return garbage if you ask for an array with json_object mode.

## How to apply
Always wrap array responses in an object:
- Ideas: `{"ideas": [...]}` — extract `.ideas` after parsing
- Batch packs: `{"packs": [...]}` — extract `.packs` after parsing
- The prompts in `services/prompts/v1.ts` already instruct the model to use these wrappers.

Gemini uses `responseMimeType: "application/json"` which supports both, but we use the same wrapper format for consistency.
