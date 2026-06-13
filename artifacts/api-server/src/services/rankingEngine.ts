import { calculateViralScore } from "./viralScoreEngine.js";

export interface RankResult {
  score: number;
  explanation: string;
}

interface RankableContent {
  title: string;
  hook: string;
  hashtags: string[];
  promptVariants: Array<{ type: string; label: string; prompt: string }>;
}

function scoreCuriosity(title: string, hook: string): number {
  const curiosityTriggers = [
    "?!", "nobody", "impossible", "wait", "you won't", "this should not",
    "pov", "broke", "changed", "never", "ever", "insane", "crazy", "shocking",
  ];
  const combined = `${title} ${hook}`.toLowerCase();
  const hits = curiosityTriggers.filter((t) => combined.includes(t)).length;
  return Math.min(20, hits * 5);
}

function scoreEmotionalImpact(title: string, hook: string): number {
  const emotionWords = [
    "final", "world cup", "legend", "goat", "tears", "last minute",
    "incredible", "history", "greatest", "moment", "glory", "heartbreak",
    "dream", "miracle", "unbelievable", "forever",
  ];
  const combined = `${title} ${hook}`.toLowerCase();
  const hits = emotionWords.filter((w) => combined.includes(w)).length;
  return Math.min(20, hits * 4);
}

function scoreFootballRelevance(content: RankableContent): number {
  const footballTerms = [
    "football", "soccer", "goal", "pitch", "stadium", "world cup", "fifa",
    "messi", "ronaldo", "penalty", "goalkeeper", "referee", "offside",
    "dribble", "tackle", "header", "free kick", "corner", "league",
  ];
  const allText = [
    content.title,
    content.hook,
    ...content.hashtags,
    ...content.promptVariants.map((v) => v.prompt),
  ]
    .join(" ")
    .toLowerCase();

  const hits = footballTerms.filter((t) => allText.includes(t)).length;
  return Math.min(20, hits * 2);
}

function scoreBrainrotFactor(content: RankableContent): number {
  const brainrotTerms = [
    "chaos", "absurd", "brainrot", "meme", "impossible", "glitch",
    "surreal", "physics", "defying", "hyperspeed", "viral", "shock",
    "dopamine", "maximum", "insane", "crazy", "wild",
  ];
  const allText = [
    content.title,
    content.hook,
    ...content.promptVariants.map((v) => v.prompt),
  ]
    .join(" ")
    .toLowerCase();

  const hits = brainrotTerms.filter((t) => allText.includes(t)).length;
  return Math.min(20, hits * 3);
}

function scoreViralPotential(title: string, hook: string, hashtags: string[]): number {
  let score = 0;
  if (title.includes("?") || title.includes("!")) score += 5;
  if (title.split(" ").length >= 5 && title.split(" ").length <= 12) score += 5;
  if (hook.split(" ").length <= 12) score += 5;
  if (hashtags.length >= 6) score += 5;
  return Math.min(20, score);
}

function buildExplanation(
  curiosity: number,
  emotional: number,
  football: number,
  brainrot: number,
  viral: number,
): string {
  const parts: string[] = [];
  if (curiosity >= 15) parts.push("high curiosity hook");
  else if (curiosity >= 8) parts.push("decent curiosity hook");
  if (emotional >= 15) parts.push("strong emotional pull");
  else if (emotional >= 8) parts.push("some emotional weight");
  if (football >= 15) parts.push("very football-specific");
  if (brainrot >= 15) parts.push("maximum brainrot energy");
  else if (brainrot >= 8) parts.push("good brainrot factor");
  if (viral >= 15) parts.push("strong short-form format");
  if (parts.length === 0) parts.push("moderate across all factors");
  return parts.join(", ");
}

export function rankContent(content: RankableContent): RankResult {
  const baseScore = calculateViralScore(content.title);
  const curiosity = scoreCuriosity(content.title, content.hook);
  const emotional = scoreEmotionalImpact(content.title, content.hook);
  const football = scoreFootballRelevance(content);
  const brainrot = scoreBrainrotFactor(content);
  const viral = scoreViralPotential(content.title, content.hook, content.hashtags);

  const rawScore = baseScore * 0.3 + curiosity + emotional + football + brainrot + viral;
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));
  const explanation = buildExplanation(curiosity, emotional, football, brainrot, viral);

  return { score, explanation };
}
