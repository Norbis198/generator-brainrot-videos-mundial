import { type Request, type Response } from "express";
import { getAIProvider } from "../services/aiProvider.js";
import { rankContent } from "../services/rankingEngine.js";
import { saveProject, listProjects, getProject, deleteProject } from "../services/projectStorageService.js";

const DEFAULT_PACK_COUNT = 50;

export async function handleGenerateProject(req: Request, res: Response): Promise<void> {
  const { name, input, count } = req.body ?? {};

  if (typeof name !== "string" || name.trim().length < 2) {
    res.status(400).json({ error: "name must be a string with at least 2 characters." });
    return;
  }

  if (typeof input !== "string" || input.trim().length < 3) {
    res.status(400).json({ error: "input must be a string with at least 3 characters." });
    return;
  }

  const packCount = count != null ? Number(count) : DEFAULT_PACK_COUNT;
  if (!Number.isInteger(packCount) || packCount < 1 || packCount > 100) {
    res.status(400).json({ error: "count must be an integer between 1 and 100." });
    return;
  }

  try {
    const provider = getAIProvider();
    const rawPacks = await provider.generateBatch(input.trim(), packCount);

    const packs = rawPacks.map((pack) => {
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

    packs.sort((a, b) => b.viralScore - a.viralScore);

    const project = saveProject({ name: name.trim(), input: input.trim(), packs });

    res.json(project);
  } catch (err) {
    req.log.error({ err: String(err) }, "Project generation failed");
    res.status(500).json({ error: "Project generation failed. Please try again." });
  }
}

export async function handleGetProjects(_req: Request, res: Response): Promise<void> {
  const summaries = listProjects();
  res.json(summaries);
}

export async function handleGetProject(req: Request, res: Response): Promise<void> {
  const id = String(req.params["id"] ?? "");
  if (!id) {
    res.status(400).json({ error: "Project ID is required." });
    return;
  }
  const project = getProject(id);
  if (!project) {
    res.status(404).json({ error: "Project not found." });
    return;
  }
  res.json(project);
}

export async function handleDeleteProject(req: Request, res: Response): Promise<void> {
  const id = String(req.params["id"] ?? "");
  if (!id) {
    res.status(400).json({ error: "Project ID is required." });
    return;
  }
  const deleted = deleteProject(id);
  if (!deleted) {
    res.status(404).json({ error: "Project not found." });
    return;
  }
  res.json({ success: true, message: "Project deleted." });
}
