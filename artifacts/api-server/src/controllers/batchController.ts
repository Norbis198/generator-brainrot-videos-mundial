import { type Request, type Response } from "express";
import { getAIProvider } from "../services/aiProvider.js";
import { rankContent } from "../services/rankingEngine.js";
import { AIConfigError } from "../services/ai/types.js";

export async function handleGenerateBatch(req: Request, res: Response): Promise<void> {
  const { input, count } = req.body ?? {};

  if (typeof input !== "string" || input.trim().length < 3) {
    res.status(400).json({ error: "input must be a string with at least 3 characters." });
    return;
  }

  const parsedCount = Number(count);
  if (!Number.isInteger(parsedCount) || parsedCount < 1 || parsedCount > 100) {
    res.status(400).json({ error: "count must be an integer between 1 and 100." });
    return;
  }

  try {
    const provider = getAIProvider();
    const packs = await provider.generateBatch(input.trim(), parsedCount);

    const rankedPacks = packs.map((pack) => {
      const rank = rankContent(pack);
      return {
        title: pack.title,
        hook: pack.hook,
        hashtags: pack.hashtags,
        promptVariants: pack.promptVariants,
        viralScore: rank.score,
        rankExplanation: rank.explanation,
      };
    });

    rankedPacks.sort((a, b) => b.viralScore - a.viralScore);

    res.json({
      input: input.trim(),
      count: rankedPacks.length,
      packs: rankedPacks,
    });
  } catch (err) {
    if (err instanceof AIConfigError) {
      res.status(503).json({
        error: "AI provider not configured. Set AI_PROVIDER and the corresponding API key.",
      });
      return;
    }
    req.log.error({ err: String(err) }, "Batch generation failed");
    res.status(500).json({ error: "Batch generation failed. Please try again." });
  }
}
