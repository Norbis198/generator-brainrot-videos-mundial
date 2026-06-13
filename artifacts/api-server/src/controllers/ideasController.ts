import { type Request, type Response } from "express";
import { getAIProvider } from "../services/aiProvider.js";
import { AIConfigError } from "../services/ai/types.js";

export async function handleGenerateIdeas(req: Request, res: Response): Promise<void> {
  const { topic, count } = req.body ?? {};

  if (typeof topic !== "string" || topic.trim().length < 2) {
    res.status(400).json({ error: "topic must be a string with at least 2 characters." });
    return;
  }

  const parsedCount = Number(count);
  if (!Number.isInteger(parsedCount) || parsedCount < 1 || parsedCount > 50) {
    res.status(400).json({ error: "count must be an integer between 1 and 50." });
    return;
  }

  try {
    const provider = getAIProvider();
    const ideas = await provider.generateIdeas(topic.trim(), parsedCount);

    res.json({
      topic: topic.trim(),
      count: ideas.length,
      ideas,
    });
  } catch (err) {
    if (err instanceof AIConfigError) {
      res.status(503).json({
        error: "AI provider not configured. Set AI_PROVIDER and the corresponding API key.",
      });
      return;
    }
    req.log.error({ err: String(err) }, "Ideas generation failed");
    res.status(500).json({ error: "Ideas generation failed. Please try again." });
  }
}
