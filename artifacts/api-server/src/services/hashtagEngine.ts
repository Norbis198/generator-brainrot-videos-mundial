const BASE_HASHTAGS = [
  "#football",
  "#soccer",
  "#worldcup",
  "#shorts",
  "#viral",
  "#aivideo",
  "#sportsedit",
  "#brainrot",
];

const CONDITIONAL_HASHTAGS: Record<string, string[]> = {
  messi: ["#messi", "#goat", "#argentina"],
  ronaldo: ["#ronaldo", "#cr7", "#portugal"],
  "world cup": ["#fifa", "#worldcup2026", "#worldcupfinal"],
  worldcup: ["#fifa", "#worldcup2026", "#worldcupfinal"],
  goalkeeper: ["#goalkeeper", "#goalkeepergoal", "#gkgoal"],
  goalie: ["#goalkeeper", "#goalkeepergoal", "#gkgoal"],
  "last minute": ["#lastminute", "#dramafootball", "#injury_time"],
  penalty: ["#penalty", "#penaltyshootout", "#nerves"],
  fan: ["#pitchinvasion", "#footballfan", "#fanreaction"],
  chaos: ["#footballchaos", "#footballcraziest", "#madness"],
  goal: ["#goal", "#goaaal", "#footballgoal"],
};

export function generateHashtags(input?: string): string[] {
  const tags = new Set<string>(BASE_HASHTAGS);

  if (input) {
    const lower = input.toLowerCase();
    for (const [keyword, extraTags] of Object.entries(CONDITIONAL_HASHTAGS)) {
      if (lower.includes(keyword)) {
        extraTags.forEach((t) => tags.add(t));
      }
    }
  }

  return Array.from(tags);
}
