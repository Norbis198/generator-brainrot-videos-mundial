import { getHistory } from "./storageService.js";
import { listProjects } from "./projectStorageService.js";

const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for",
  "of", "with", "by", "from", "is", "it", "this", "that", "his", "her",
  "their", "my", "your", "our", "be", "been", "are", "was", "were",
  "he", "she", "they", "we", "you", "i", "me", "him", "us", "them",
  "who", "what", "which", "when", "where", "how", "all", "both", "each",
  "few", "more", "most", "other", "some", "such", "than", "then",
  "too", "very", "just", "so", "up", "do", "did", "does",
]);

const FOOTBALL_CATEGORIES: Record<string, string[]> = {
  "World Cup": ["world cup", "worldcup", "fifa", "wc2026", "world cup 2026"],
  "Messi": ["messi", "leo messi", "lionel"],
  "Ronaldo": ["ronaldo", "cr7", "cristiano"],
  "Champions League": ["champions league", "ucl", "champion"],
  "Goalkeepers": ["goalkeeper", "goalie", "keeper", "gk", "gloves"],
  "Crazy Goals": ["crazy goal", "insane goal", "bicycle kick", "overhead", "volley", "screamer"],
  "Football Brainrot": ["brainrot", "chaos", "absurd", "impossible", "meme"],
  "Penalties": ["penalty", "shootout", "spot kick", "penalties"],
  "Transfers": ["transfer", "signing", "contract", "fee"],
  "Free Kicks": ["free kick", "freekick", "set piece"],
};

export interface AnalyticsData {
  totalGenerated: number;
  topKeywords: Array<{ keyword: string; count: number }>;
  highestScoringIdeas: Array<{ idea: string; score: number }>;
  topCategories: Array<{ category: string; count: number }>;
}

function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOP_WORDS.has(w));
}

function detectCategory(text: string): string[] {
  const lower = text.toLowerCase();
  const hits: string[] = [];
  for (const [cat, terms] of Object.entries(FOOTBALL_CATEGORIES)) {
    if (terms.some((t) => lower.includes(t))) {
      hits.push(cat);
    }
  }
  return hits.length > 0 ? hits : ["General Football"];
}

export function getAnalytics(): AnalyticsData {
  const history = getHistory();
  const projects = listProjects();

  const keywordFreq: Record<string, number> = {};
  const categoryFreq: Record<string, number> = {};
  const scoredIdeas: Array<{ idea: string; score: number }> = [];

  for (const entry of history) {
    const text = `${entry.input} ${entry.title} ${entry.hook}`;
    for (const kw of extractKeywords(text)) {
      keywordFreq[kw] = (keywordFreq[kw] ?? 0) + 1;
    }
    for (const cat of detectCategory(text)) {
      categoryFreq[cat] = (categoryFreq[cat] ?? 0) + 1;
    }
    scoredIdeas.push({ idea: entry.input, score: entry.viralScore });
  }

  for (const project of projects) {
    const text = `${project.name} ${project.input}`;
    for (const kw of extractKeywords(text)) {
      keywordFreq[kw] = (keywordFreq[kw] ?? 0) + 1;
    }
    for (const cat of detectCategory(text)) {
      categoryFreq[cat] = (categoryFreq[cat] ?? 0) + 1;
    }
  }

  const topKeywords = Object.entries(keywordFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([keyword, count]) => ({ keyword, count }));

  const topCategories = Object.entries(categoryFreq)
    .sort((a, b) => b[1] - a[1])
    .map(([category, count]) => ({ category, count }));

  const highestScoringIdeas = [...scoredIdeas]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  const totalGenerated = history.length + projects.reduce((s, p) => s + p.packCount, 0);

  return { totalGenerated, topKeywords, highestScoringIdeas, topCategories };
}
