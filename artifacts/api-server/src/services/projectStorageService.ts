import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, "../../../data");
const PROJECTS_FILE = path.join(DATA_DIR, "projects.json");

export interface ProjectPackItem {
  title: string;
  hook: string;
  hashtags: string[];
  promptVariants: Array<{ type: string; label: string; prompt: string }>;
  viralScore: number;
  rankExplanation: string;
}

export interface Project {
  id: string;
  name: string;
  input: string;
  createdAt: string;
  packCount: number;
  packs: ProjectPackItem[];
}

export type ProjectSummary = Omit<Project, "packs">;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(PROJECTS_FILE)) {
    fs.writeFileSync(PROJECTS_FILE, "[]", "utf-8");
  }
}

function readAll(): Project[] {
  ensureDataDir();
  try {
    const raw = fs.readFileSync(PROJECTS_FILE, "utf-8");
    return JSON.parse(raw) as Project[];
  } catch {
    return [];
  }
}

function writeAll(projects: Project[]): void {
  ensureDataDir();
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify(projects, null, 2), "utf-8");
}

export function listProjects(): ProjectSummary[] {
  return readAll().map(({ packs: _packs, ...summary }) => summary);
}

export function getProject(id: string): Project | null {
  return readAll().find((p) => p.id === id) ?? null;
}

export function saveProject(data: { name: string; input: string; packs: ProjectPackItem[] }): Project {
  const all = readAll();
  const project: Project = {
    id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: data.name,
    input: data.input,
    createdAt: new Date().toISOString(),
    packCount: data.packs.length,
    packs: data.packs,
  };
  all.unshift(project);
  writeAll(all);
  return project;
}

export function deleteProject(id: string): boolean {
  const all = readAll();
  const idx = all.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  all.splice(idx, 1);
  writeAll(all);
  return true;
}
