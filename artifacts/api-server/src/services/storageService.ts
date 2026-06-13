import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, "../../../data");
const HISTORY_FILE = path.join(DATA_DIR, "history.json");
const MAX_HISTORY = 10;

export interface HistoryEntry {
  id: string;
  timestamp: string;
  input: string;
  selectedPrompt: string;
  promptVariants: Array<{ type: string; label: string; prompt: string }>;
  hook: string;
  title: string;
  hashtags: string[];
  viralScore: number;
  videoUrl: string | null;
  status: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(HISTORY_FILE)) {
    fs.writeFileSync(HISTORY_FILE, "[]", "utf-8");
  }
}

export function getHistory(): HistoryEntry[] {
  ensureDataDir();
  try {
    const raw = fs.readFileSync(HISTORY_FILE, "utf-8");
    return JSON.parse(raw) as HistoryEntry[];
  } catch {
    return [];
  }
}

export function saveEntry(
  entry: Omit<HistoryEntry, "id" | "timestamp">,
): HistoryEntry {
  ensureDataDir();
  const history = getHistory();

  const newEntry: HistoryEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };

  const updated = [newEntry, ...history].slice(0, MAX_HISTORY);
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(updated, null, 2), "utf-8");

  return newEntry;
}

export function clearHistory(): void {
  ensureDataDir();
  fs.writeFileSync(HISTORY_FILE, "[]", "utf-8");
}
