const TITLE_TEMPLATES = [
  "This World Cup moment broke football reality...",
  "The most insane football moment ever recorded",
  "Football just broke reality...",
  "Nobody believed this was real...",
  "This moment ended careers and started legends",
  "The World Cup has never seen anything like this",
  "They said it was impossible. Then this happened.",
  "Football history changed in 3 seconds",
];

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function containsAny(input: string, terms: string[]): boolean {
  const lower = input.toLowerCase();
  return terms.some((t) => lower.includes(t));
}

export function generateTitle(input: string): string {
  const trimmed = capitalize(input.trim());

  if (trimmed.length >= 6 && trimmed.length <= 60) {
    if (containsAny(input, ["fan", "runs onto", "pitch"])) {
      return `Fan runs onto the pitch and scores?!`;
    }
    if (containsAny(input, ["messi", "ronaldo"])) {
      return `Messi vs Ronaldo in the World Cup final nobody forgot`;
    }
    if (containsAny(input, ["goalkeeper", "goalie", "keeper", "own box"])) {
      return `Goalkeeper scores from his own box in the World Cup`;
    }
    if (containsAny(input, ["last minute", "last-minute"])) {
      return `The last-minute goal that shook the entire World Cup`;
    }
    if (containsAny(input, ["world cup", "worldcup"])) {
      return `${trimmed} — the World Cup moment nobody will forget`;
    }
  }

  const index = Math.floor(Math.random() * TITLE_TEMPLATES.length);
  return TITLE_TEMPLATES[index];
}
