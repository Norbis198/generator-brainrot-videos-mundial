const HOOKS = [
  "POV: This happened in a World Cup final...",
  "Nobody expected this moment...",
  "This 5 seconds changed football forever...",
  "This should NOT be possible",
  "Wait for the ending...",
  "The stadium went absolutely silent...",
  "One moment. One chance. One legend.",
  "Football just broke its own rules...",
  "You will never see this again...",
  "This changed everything in 3 seconds...",
];

function containsAny(input: string, terms: string[]): boolean {
  const lower = input.toLowerCase();
  return terms.some((t) => lower.includes(t));
}

export function generateHook(input: string): string {
  if (containsAny(input, ["messi", "ronaldo"])) {
    return "POV: This happened in a World Cup final...";
  }
  if (containsAny(input, ["last minute", "final", "world cup"])) {
    return "This 5 seconds changed football forever...";
  }
  if (containsAny(input, ["fan", "pitch", "runs onto"])) {
    return "Nobody expected this moment...";
  }
  if (containsAny(input, ["impossible", "crazy", "insane", "chaos"])) {
    return "This should NOT be possible";
  }
  if (containsAny(input, ["goalkeeper", "goalie", "keeper"])) {
    return "Wait for the ending...";
  }
  const index = Math.floor(Math.random() * HOOKS.length);
  return HOOKS[index];
}
