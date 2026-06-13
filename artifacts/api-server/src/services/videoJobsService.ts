import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, "../../../data");
const JOBS_FILE = path.join(DATA_DIR, "video-jobs.json");

export type VideoJobStatus = "queued" | "processing" | "ready" | "failed";
export type VideoJobPlatform = "runway" | "kling" | "sora" | "luma";

export interface VideoJob {
  id: string;
  input: string;
  title: string;
  hook: string;
  promptVariant: { type: string; label: string; prompt: string };
  platform: VideoJobPlatform;
  status: VideoJobStatus;
  progressPercent: number;
  estimatedSeconds: number;
  videoUrl: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

// Simulated progress based on wall-clock time since creation (no background process needed)
const PROGRESS_STAGES = [
  { maxSec: 6,  status: "queued"     as VideoJobStatus, pct: 0   },
  { maxSec: 18, status: "processing" as VideoJobStatus, pct: 35  },
  { maxSec: 30, status: "processing" as VideoJobStatus, pct: 70  },
  { maxSec: 42, status: "ready"      as VideoJobStatus, pct: 100 },
];

export function computeJobStatus(job: VideoJob): VideoJob {
  if (job.status === "failed") return job;
  const elapsedSec = (Date.now() - new Date(job.createdAt).getTime()) / 1000;
  for (const stage of PROGRESS_STAGES) {
    if (elapsedSec < stage.maxSec) {
      return { ...job, status: stage.status, progressPercent: stage.pct };
    }
  }
  return { ...job, status: "ready", progressPercent: 100 };
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(JOBS_FILE)) fs.writeFileSync(JOBS_FILE, "[]", "utf-8");
}

function readAll(): VideoJob[] {
  ensureDataDir();
  try { return JSON.parse(fs.readFileSync(JOBS_FILE, "utf-8")) as VideoJob[]; }
  catch { return []; }
}

function writeAll(jobs: VideoJob[]): void {
  ensureDataDir();
  fs.writeFileSync(JOBS_FILE, JSON.stringify(jobs, null, 2), "utf-8");
}

export function createVideoJob(data: {
  input: string;
  title: string;
  hook: string;
  promptVariant: VideoJob["promptVariant"];
  platform: VideoJobPlatform;
}): VideoJob {
  const all = readAll();
  const now = new Date().toISOString();
  const job: VideoJob = {
    id: `vj-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    input: data.input,
    title: data.title,
    hook: data.hook,
    promptVariant: data.promptVariant,
    platform: data.platform,
    status: "queued",
    progressPercent: 0,
    estimatedSeconds: 42,
    videoUrl: null,
    errorMessage: null,
    createdAt: now,
    updatedAt: now,
  };
  all.unshift(job);
  // Keep latest 100 jobs
  if (all.length > 100) all.splice(100);
  writeAll(all);
  return computeJobStatus(job);
}

export function listVideoJobs(): VideoJob[] {
  return readAll().map(computeJobStatus);
}

export function getVideoJob(id: string): VideoJob | null {
  const job = readAll().find((j) => j.id === id) ?? null;
  return job ? computeJobStatus(job) : null;
}

export function deleteVideoJob(id: string): boolean {
  const all = readAll();
  const idx = all.findIndex((j) => j.id === id);
  if (idx === -1) return false;
  all.splice(idx, 1);
  writeAll(all);
  return true;
}
