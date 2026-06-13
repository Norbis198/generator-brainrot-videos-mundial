import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, "../../../data");
const SCHEDULE_FILE = path.join(DATA_DIR, "schedule.json");

export type SchedulePlatform = "tiktok" | "youtube_shorts" | "instagram_reels" | "twitter";
export type ScheduleStatus = "draft" | "scheduled" | "published";

export interface ScheduleItem {
  id: string;
  title: string;
  hook: string;
  hashtags: string[];
  input: string;
  viralScore: number;
  promptVariants: Array<{ type: string; label: string; prompt: string }>;
  scheduledAt: string;
  platform: SchedulePlatform;
  status: ScheduleStatus;
  notes: string;
  createdAt: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(SCHEDULE_FILE)) fs.writeFileSync(SCHEDULE_FILE, "[]", "utf-8");
}

function readAll(): ScheduleItem[] {
  ensureDataDir();
  try { return JSON.parse(fs.readFileSync(SCHEDULE_FILE, "utf-8")) as ScheduleItem[]; }
  catch { return []; }
}

function writeAll(items: ScheduleItem[]): void {
  ensureDataDir();
  fs.writeFileSync(SCHEDULE_FILE, JSON.stringify(items, null, 2), "utf-8");
}

export function addScheduleItem(data: Omit<ScheduleItem, "id" | "createdAt">): ScheduleItem {
  const all = readAll();
  const item: ScheduleItem = {
    id: `sch-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...data,
    createdAt: new Date().toISOString(),
  };
  all.push(item);
  all.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  writeAll(all);
  return item;
}

export function listScheduleItems(): ScheduleItem[] {
  return readAll().sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
}

export function getScheduleItem(id: string): ScheduleItem | null {
  return readAll().find((i) => i.id === id) ?? null;
}

export function updateScheduleItem(id: string, patch: Partial<Pick<ScheduleItem, "status" | "scheduledAt" | "platform" | "notes">>): ScheduleItem | null {
  const all = readAll();
  const idx = all.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  all[idx] = { ...all[idx]!, ...patch };
  all.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  writeAll(all);
  return all.find((i) => i.id === id) ?? null;
}

export function deleteScheduleItem(id: string): boolean {
  const all = readAll();
  const idx = all.findIndex((i) => i.id === id);
  if (idx === -1) return false;
  all.splice(idx, 1);
  writeAll(all);
  return true;
}

// iCal export
export function exportIcs(): string {
  const items = readAll();
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ViralPitch//Football Shorts//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  for (const item of items) {
    const dt = new Date(item.scheduledAt);
    const fmt = (d: Date) =>
      d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${item.id}@viralpitch`);
    lines.push(`DTSTART:${fmt(dt)}`);
    lines.push(`DTEND:${fmt(new Date(dt.getTime() + 30 * 60 * 1000))}`);
    lines.push(`SUMMARY:${item.title.replace(/,/g, "\\,")}`);
    lines.push(`DESCRIPTION:${item.hook.replace(/,/g, "\\,")} | Platform: ${item.platform} | Score: ${item.viralScore}`);
    lines.push(`STATUS:${item.status === "published" ? "COMPLETED" : "CONFIRMED"}`);
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

// CSV export
export function exportCsv(): string {
  const items = readAll();
  const header = "id,title,hook,scheduledAt,platform,status,viralScore,hashtags,input";
  const rows = items.map((i) =>
    [i.id, `"${i.title}"`, `"${i.hook}"`, i.scheduledAt, i.platform, i.status, i.viralScore, `"${i.hashtags.join(" ")}"`, `"${i.input}"`].join(",")
  );
  return [header, ...rows].join("\n");
}
