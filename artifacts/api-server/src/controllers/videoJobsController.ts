import { type Request, type Response } from "express";
import { createVideoJob, listVideoJobs, getVideoJob, deleteVideoJob, type VideoJobPlatform } from "../services/videoJobsService.js";

const VALID_PLATFORMS: VideoJobPlatform[] = ["runway", "kling", "sora", "luma"];

export async function handleCreateVideoJob(req: Request, res: Response): Promise<void> {
  const { input, title, hook, promptVariant, platform } = req.body ?? {};

  if (typeof input !== "string" || input.trim().length < 3) {
    res.status(400).json({ error: "input must be a non-empty string (min 3 chars)." });
    return;
  }
  if (typeof title !== "string" || title.trim().length < 2) {
    res.status(400).json({ error: "title is required." });
    return;
  }
  if (typeof hook !== "string" || hook.trim().length < 2) {
    res.status(400).json({ error: "hook is required." });
    return;
  }
  if (
    !promptVariant ||
    typeof promptVariant.type !== "string" ||
    typeof promptVariant.label !== "string" ||
    typeof promptVariant.prompt !== "string"
  ) {
    res.status(400).json({ error: "promptVariant with type, label, and prompt is required." });
    return;
  }
  if (!VALID_PLATFORMS.includes(platform)) {
    res.status(400).json({ error: `platform must be one of: ${VALID_PLATFORMS.join(", ")}.` });
    return;
  }

  try {
    const job = createVideoJob({
      input: input.trim(),
      title: title.trim(),
      hook: hook.trim(),
      promptVariant,
      platform,
    });
    res.json(job);
  } catch (err) {
    req.log.error({ err: String(err) }, "Video job creation failed");
    res.status(500).json({ error: "Failed to create video job. Please try again." });
  }
}

export async function handleListVideoJobs(_req: Request, res: Response): Promise<void> {
  try {
    res.json(listVideoJobs());
  } catch (err) {
    _req.log.error({ err: String(err) }, "Failed to list video jobs");
    res.status(500).json({ error: "Failed to load video jobs." });
  }
}

export async function handleGetVideoJob(req: Request, res: Response): Promise<void> {
  const id = String(req.params["id"] ?? "");
  try {
    const job = getVideoJob(id);
    if (!job) { res.status(404).json({ error: "Video job not found." }); return; }
    res.json(job);
  } catch (err) {
    req.log.error({ err: String(err) }, "Failed to get video job");
    res.status(500).json({ error: "Failed to load video job." });
  }
}

export async function handleDeleteVideoJob(req: Request, res: Response): Promise<void> {
  const id = String(req.params["id"] ?? "");
  try {
    const deleted = deleteVideoJob(id);
    if (!deleted) { res.status(404).json({ error: "Video job not found." }); return; }
    res.json({ success: true, message: "Video job deleted." });
  } catch (err) {
    req.log.error({ err: String(err) }, "Failed to delete video job");
    res.status(500).json({ error: "Failed to delete video job." });
  }
}
