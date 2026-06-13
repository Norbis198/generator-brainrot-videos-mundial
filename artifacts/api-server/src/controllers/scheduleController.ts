import { type Request, type Response } from "express";
import {
  addScheduleItem, listScheduleItems, getScheduleItem,
  updateScheduleItem, deleteScheduleItem, exportIcs, exportCsv,
  type SchedulePlatform, type ScheduleStatus,
} from "../services/scheduleService.js";

const VALID_PLATFORMS: SchedulePlatform[] = ["tiktok", "youtube_shorts", "instagram_reels", "twitter"];
const VALID_STATUSES: ScheduleStatus[] = ["draft", "scheduled", "published"];

export async function handleAddScheduleItem(req: Request, res: Response): Promise<void> {
  const { title, hook, hashtags, input, viralScore, promptVariants, scheduledAt, platform, notes } = req.body ?? {};

  if (typeof title !== "string" || title.trim().length < 2) {
    res.status(400).json({ error: "title is required." }); return;
  }
  if (typeof hook !== "string" || hook.trim().length < 2) {
    res.status(400).json({ error: "hook is required." }); return;
  }
  if (!Array.isArray(hashtags)) {
    res.status(400).json({ error: "hashtags must be an array." }); return;
  }
  if (typeof input !== "string" || input.trim().length < 2) {
    res.status(400).json({ error: "input is required." }); return;
  }
  if (typeof scheduledAt !== "string" || isNaN(Date.parse(scheduledAt))) {
    res.status(400).json({ error: "scheduledAt must be a valid ISO date string." }); return;
  }
  if (!VALID_PLATFORMS.includes(platform)) {
    res.status(400).json({ error: `platform must be one of: ${VALID_PLATFORMS.join(", ")}.` }); return;
  }

  try {
    const item = addScheduleItem({
      title: title.trim(),
      hook: hook.trim(),
      hashtags,
      input: input.trim(),
      viralScore: Number(viralScore) || 0,
      promptVariants: Array.isArray(promptVariants) ? promptVariants : [],
      scheduledAt,
      platform,
      status: "scheduled",
      notes: typeof notes === "string" ? notes : "",
    });
    res.json(item);
  } catch (err) {
    req.log.error({ err: String(err) }, "Failed to add schedule item");
    res.status(500).json({ error: "Failed to save schedule item. Please try again." });
  }
}

export async function handleListScheduleItems(_req: Request, res: Response): Promise<void> {
  try {
    res.json(listScheduleItems());
  } catch (err) {
    _req.log.error({ err: String(err) }, "Failed to list schedule items");
    res.status(500).json({ error: "Failed to load schedule." });
  }
}

export async function handleGetScheduleItem(req: Request, res: Response): Promise<void> {
  const id = String(req.params["id"] ?? "");
  try {
    const item = getScheduleItem(id);
    if (!item) { res.status(404).json({ error: "Schedule item not found." }); return; }
    res.json(item);
  } catch (err) {
    req.log.error({ err: String(err) }, "Failed to get schedule item");
    res.status(500).json({ error: "Failed to load schedule item." });
  }
}

export async function handleUpdateScheduleItem(req: Request, res: Response): Promise<void> {
  const id = String(req.params["id"] ?? "");
  const { status, scheduledAt, platform, notes } = req.body ?? {};

  if (!id) { res.status(400).json({ error: "ID is required." }); return; }

  const patch: Record<string, unknown> = {};
  if (status !== undefined) {
    if (!VALID_STATUSES.includes(status)) {
      res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(", ")}.` }); return;
    }
    patch["status"] = status;
  }
  if (scheduledAt !== undefined) {
    if (typeof scheduledAt !== "string" || isNaN(Date.parse(scheduledAt))) {
      res.status(400).json({ error: "scheduledAt must be a valid ISO date string." }); return;
    }
    patch["scheduledAt"] = scheduledAt;
  }
  if (platform !== undefined) {
    if (!VALID_PLATFORMS.includes(platform)) {
      res.status(400).json({ error: `platform must be one of: ${VALID_PLATFORMS.join(", ")}.` }); return;
    }
    patch["platform"] = platform;
  }
  if (typeof notes === "string") patch["notes"] = notes;

  if (Object.keys(patch).length === 0) {
    res.status(400).json({ error: "No valid fields to update." }); return;
  }

  try {
    const updated = updateScheduleItem(id, patch as Parameters<typeof updateScheduleItem>[1]);
    if (!updated) { res.status(404).json({ error: "Schedule item not found." }); return; }
    res.json(updated);
  } catch (err) {
    req.log.error({ err: String(err) }, "Failed to update schedule item");
    res.status(500).json({ error: "Failed to update schedule item." });
  }
}

export async function handleDeleteScheduleItem(req: Request, res: Response): Promise<void> {
  const id = String(req.params["id"] ?? "");
  try {
    const deleted = deleteScheduleItem(id);
    if (!deleted) { res.status(404).json({ error: "Schedule item not found." }); return; }
    res.json({ success: true, message: "Schedule item deleted." });
  } catch (err) {
    req.log.error({ err: String(err) }, "Failed to delete schedule item");
    res.status(500).json({ error: "Failed to delete schedule item." });
  }
}

export async function handleExportIcs(_req: Request, res: Response): Promise<void> {
  try {
    const ics = exportIcs();
    res.setHeader("Content-Type", "text/calendar; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="viralpitch-schedule.ics"');
    res.send(ics);
  } catch (err) {
    _req.log.error({ err: String(err) }, "Failed to export iCal");
    res.status(500).json({ error: "Failed to export schedule." });
  }
}

export async function handleExportCsv(_req: Request, res: Response): Promise<void> {
  try {
    const csv = exportCsv();
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="viralpitch-schedule.csv"');
    res.send(csv);
  } catch (err) {
    _req.log.error({ err: String(err) }, "Failed to export CSV");
    res.status(500).json({ error: "Failed to export schedule." });
  }
}
