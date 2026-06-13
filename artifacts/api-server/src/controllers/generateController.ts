import { type Request, type Response } from "express";
import { getAIProvider } from "../services/aiProvider.js";
import { buildPromptVariants, buildSelectedPrompt } from "../services/promptEngine.js";
import { generateHook } from "../services/hookEngine.js";
import { generateTitle } from "../services/titleEngine.js";
import { generateHashtags } from "../services/hashtagEngine.js";
import { calculateViralScore } from "../services/viralScoreEngine.js";
import { generateVideo } from "../services/videoService.js";
import { saveEntry } from "../services/storageService.js";
import { validateGenerateInput } from "../utils/validation.js";
import { AIConfigError } from "../services/ai/types.js";

export async function handleGenerate(req: Request, res: Response): Promise<void> {
  const validation = validateGenerateInput(req.body?.input);
  if (!validation.valid) {
    res.status(400).json({ error: validation.error });
    return;
  }

  const input = validation.value!;

  let promptVariants: Array<{ type: string; label: string; prompt: string }>;
  let hook: string;
  let title: string;
  let hashtags: string[];

  try {
    const provider = getAIProvider();
    const pack = await provider.generateContentPack(input);
    promptVariants = pack.promptVariants;
    hook = pack.hook;
    title = pack.title;
    hashtags = pack.hashtags;
  } catch (err) {
    if (err instanceof AIConfigError) {
      req.log.warn({ err: err.message }, "AI provider not configured, using templates");
    } else {
      req.log.error({ err: String(err) }, "AI provider failed, falling back to templates");
    }
    promptVariants = buildPromptVariants(input);
    hook = generateHook(input);
    title = generateTitle(input);
    hashtags = generateHashtags(input);
  }

  const selectedPrompt = buildSelectedPrompt(input);
  const viralScore = calculateViralScore(input);
  const videoResult = await generateVideo(selectedPrompt);

  const entry = saveEntry({
    input,
    selectedPrompt,
    promptVariants,
    hook,
    title,
    hashtags,
    viralScore,
    videoUrl: videoResult.videoUrl,
    status: videoResult.status,
  });

  res.json({
    input: entry.input,
    selectedPrompt: entry.selectedPrompt,
    promptVariants: entry.promptVariants,
    hook: entry.hook,
    title: entry.title,
    hashtags: entry.hashtags,
    viralScore: entry.viralScore,
    videoUrl: entry.videoUrl,
    status: entry.status,
    message: videoResult.message,
  });
}
