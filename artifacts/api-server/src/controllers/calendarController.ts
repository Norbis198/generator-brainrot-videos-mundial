import { type Request, type Response } from "express";
import { getAIProvider } from "../services/aiProvider.js";

const IDEAS_PER_DAY = 3;

export async function handleGenerateCalendar(req: Request, res: Response): Promise<void> {
  const { topic, days } = req.body ?? {};

  if (typeof topic !== "string" || topic.trim().length < 2) {
    res.status(400).json({ error: "topic must be a string with at least 2 characters." });
    return;
  }

  if (days !== 7 && days !== 30) {
    res.status(400).json({ error: "days must be either 7 or 30." });
    return;
  }

  try {
    const provider = getAIProvider();
    const totalIdeas = (days as number) * IDEAS_PER_DAY;
    const ideas = await provider.generateIdeas(topic.trim(), totalIdeas);

    const startDate = new Date();
    const calendar = Array.from({ length: days as number }, (_, i) => {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      const dayIdeas = ideas.slice(i * IDEAS_PER_DAY, i * IDEAS_PER_DAY + IDEAS_PER_DAY);
      return {
        day: i + 1,
        date: date.toISOString().split("T")[0]!,
        ideas: dayIdeas,
      };
    });

    res.json({
      topic: topic.trim(),
      days,
      startDate: startDate.toISOString().split("T")[0]!,
      calendar,
    });
  } catch (err) {
    req.log.error({ err: String(err) }, "Calendar generation failed");
    res.status(500).json({ error: "Calendar generation failed. Please try again." });
  }
}
