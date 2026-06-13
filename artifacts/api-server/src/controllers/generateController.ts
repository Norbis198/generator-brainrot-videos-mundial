import { type Request, type Response } from "express";
import { buildPromptVariants, buildSelectedPrompt } from "../services/promptEngine.js";
import { generateHook } from "../services/hookEngine.js";
import { generateTitle } from "../services/titleEngine.js";
import { generateHashtags } from "../services/hashtagEngine.js";
import { calculateViralScore } from "../services/viralScoreEngine.js";
import { generateVideo } from "../services/videoService.js";
import { saveEntry } from "../services/storageService.js";
import { validateGenerateInput } from "../utils/validation.js";

export async function handleGenerate(req: Request, res: Response): Promise<void> {
  const validation = validateGenerateInput(req.body?.input);

  if (!validation.valid) {
    res.status(400).json({ error: validation.error });
    return;
  }

  const input = validation.value!;

  const promptVariants = buildPromptVariants(input);
  const selectedPrompt = buildSelectedPrompt(input);
  const hook = generateHook(input);
  const title = generateTitle(input);
  const hashtags = generateHashtags(input);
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
