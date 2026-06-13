function containsAny(input: string, terms: string[]): boolean {
  const lower = input.toLowerCase();
  return terms.some((t) => lower.includes(t));
}

export function calculateViralScore(input: string): number {
  let score = 40;

  if (containsAny(input, ["messi", "ronaldo", "world cup", "worldcup"])) {
    score += 20;
  }

  if (containsAny(input, ["goal", "final", "last minute", "last-minute"])) {
    score += 15;
  }

  if (containsAny(input, ["fan", "chaos", "impossible", "crazy", "insane"])) {
    score += 10;
  }

  score += Math.floor(Math.random() * 16);

  return Math.max(0, Math.min(100, score));
}
