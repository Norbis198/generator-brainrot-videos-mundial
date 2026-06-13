import type { AIProvider, ContentPack } from "../ai/types.js";

const CORE = "ultra realistic, football stadium crowd, cinematic lighting, broadcast camera angles, 8k detail, emotional reaction, fast paced action, viral short format";

const HOOKS = [
  "POV: This happened in a World Cup final...",
  "Nobody expected this moment...",
  "This 5 seconds changed football forever...",
  "This should NOT be possible",
  "Wait for the ending...",
  "The stadium went completely silent...",
  "One moment. One legend. One chance.",
  "Football just broke its own rules...",
  "You will never see this again...",
  "This changed everything in 3 seconds...",
  "The goalkeeper is NOT supposed to do this...",
  "Every fan in the stadium lost their mind...",
  "This ref just ended his own career...",
  "The commentator literally could not speak...",
  "55,000 people all screamed at the same time...",
];

const TITLE_TEMPLATES = [
  "This World Cup moment broke football reality...",
  "The most insane football moment ever recorded",
  "Football just defied all known physics...",
  "Nobody believed this was real at first",
  "This moment ended careers and started legends",
  "The World Cup has never seen anything like this",
  "They said it was impossible. Then this happened.",
  "Football history changed in exactly 3 seconds",
  "The goal that made the whole world stop scrolling",
  "This is why football is the greatest sport alive",
  "The referee's face said everything after this",
  "Every football fan alive will remember where they were",
];

const HASHTAG_POOLS: Record<string, string[]> = {
  messi: ["#messi", "#goat", "#argentina", "#leomessi"],
  ronaldo: ["#ronaldo", "#cr7", "#portugal", "#siuuu"],
  goalkeeper: ["#goalkeeper", "#gkgoal", "#savedestined", "#glovesoff"],
  penalty: ["#penalty", "#penaltyshootout", "#nervesofiron"],
  worldcup: ["#worldcup2026", "#fifaworldcup", "#worldcupfinal"],
  goal: ["#goal", "#goaaal", "#screamer"],
  chaos: ["#footballchaos", "#madness", "#footballcrazy"],
  fan: ["#pitchinvasion", "#footballfan"],
};

const BASE_HASHTAGS = ["#football", "#soccer", "#worldcup", "#shorts", "#viral", "#aivideo", "#sportsedit", "#brainrot"];

const IDEA_POOLS: Record<string, string[]> = {
  default: [
    "Fan runs onto the pitch and scores a header against the World Cup champions",
    "Goalkeeper launches a 90-meter free kick that wins the World Cup final",
    "Messi and Ronaldo face off in a penalty shootout that lasts 23 rounds",
    "Referee accidentally scores an own goal and nobody notices for 10 minutes",
    "Substitute goalkeeper enters at 89 minutes and saves four penalties in a row",
    "Ball hits three posts and the crossbar before going in off the goalkeeper's back",
    "Player scores directly from kickoff in the World Cup final with a bicycle kick",
    "Entire stadium goes dark mid-match but the ball is still in the net when lights return",
    "Dog runs onto pitch, dribbles past two defenders and assists a goal",
    "VAR overrules a goal scored 47 years ago and changes a historic scoreline",
    "Commentator is so shocked he speaks in three different languages mid-sentence",
    "Player celebrates a goal before realizing it was an own goal",
    "Goalkeeper scores from his own box and then saves a penalty in the same minute",
    "World Cup mascot accidentally trips the leading scorer during warmup",
    "Ball gets stuck in the crossbar netting and referee awards a goal to both teams",
    "Free kick curves so dramatically it goes out and comes back in from outside the stadium",
    "Player scores a hat-trick in 4 minutes 12 seconds and then gets substituted",
    "Manager runs onto the pitch to celebrate and gets a yellow card, then a red card",
    "Corner kick is so powerful it loops directly into the far top corner",
    "Penalty taker does a full 360-degree spin before shooting and scores",
    "Linesman flags for offside on a goal that was scored from the goalkeeper's own half",
    "Goalkeeper punches the ball so hard it goes over the bar at the opposite end and scores",
    "Both teams score in the final second of extra time to make it 4-4 in the World Cup final",
    "Player accidentally backheels a pass that goes in off the post from 40 yards",
    "Stadium roof opens mid-match and the ball gets caught in a wind gust and scores",
  ],
  worldcup: [
    "World Cup final goes to a 7th penalty after both teams score 6 each",
    "Messi scores a bicycle kick in the last second of the World Cup final",
    "Host nation goalkeeper saves 5 penalties to win the World Cup on home soil",
    "World Cup trophy falls off the podium as the winning captain lifts it",
    "Player scores from the halfway line with his weak foot in the 120th minute",
    "Commentator cries live on air as underdog wins first-ever World Cup",
    "Substitute scores 30 seconds after coming on to win the World Cup final",
    "World Cup ball deflects off a corner flag and goes directly into the net",
    "Team down to 9 men wins the World Cup semi-final on penalties",
    "All 4 penalty shootout takers score in the exact same corner of the goal",
  ],
  messi: [
    "Messi scores from 45 yards with his weaker right foot in the World Cup final",
    "Messi dribbles past an entire team in the rain and scores with his left knee",
    "Messi teleports past 7 defenders and scores with a shot that curves 3 meters",
    "Messi and Ronaldo play together for one match and score 5 goals each",
    "Messi comes out of retirement aged 47 to play in the 2038 World Cup",
    "Messi scores a free kick from behind the corner flag",
    "Messi's son makes his World Cup debut and immediately faces his father's Argentina",
    "Messi wins the World Cup 3 times in a row and then walks into the sunset",
  ],
  goalkeeper: [
    "Goalkeeper saves 8 penalties in a row to win the World Cup for his country",
    "Goalkeeper scores from his own penalty area with a drop kick in extra time",
    "Goalkeeper runs the full length of the pitch and scores a header in stoppage time",
    "Goalkeeper dribbles past 5 outfield players before scoring a chip from 30 yards",
    "Two goalkeepers score in the same match for the first time in World Cup history",
    "Goalkeeper makes a save with his face and celebrates like it was intentional",
    "Goalkeeper comes out for a corner and ends up 80 yards from his goal for 10 minutes",
    "Goalkeeper pulls off a triple save in 2 seconds that defies known physics",
  ],
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function weightedPick<T>(arr: T[], input: string, keywords: string[]): T {
  const lower = input.toLowerCase();
  const hasKeyword = keywords.some((k) => lower.includes(k));
  return hasKeyword ? arr[Math.floor(Math.random() * Math.min(5, arr.length))] : pickRandom(arr);
}

function buildHashtags(input: string): string[] {
  const tags = new Set(BASE_HASHTAGS);
  const lower = input.toLowerCase();
  for (const [kw, extra] of Object.entries(HASHTAG_POOLS)) {
    if (lower.includes(kw)) extra.forEach((t) => tags.add(t));
  }
  return Array.from(tags);
}

function buildVariantPrompts(input: string): ContentPack["promptVariants"] {
  const base = `${input.trim()}, ${CORE}`;
  return [
    {
      type: "cinematic_broadcast",
      label: "Cinematic Broadcast",
      prompt: `${base}, ESPN/Sky Sports live broadcast style, slow motion instant replay, dramatic sports commentary atmosphere, elite professional sports footage quality, sweeping stadium aerial shots, dynamic zoom cuts, lens flares on floodlights, emotional close-ups on players and fans`,
    },
    {
      type: "viral_brainrot_chaos",
      label: "Viral Brainrot Chaos",
      prompt: `${base}, chaotic meme energy, absurd physics-defying moments, surreal internet culture aesthetic, hyperspeed edit cuts, viral short style with maximum shock factor, glitch transitions, dopamine-hit pacing, neon color grading, reality-bending football chaos`,
    },
    {
      type: "hyper_realistic_world_cup",
      label: "Hyper-Realistic World Cup",
      prompt: `${base}, documentary-grade realism, official FIFA World Cup broadcast look, natural fluid motion, authentic crowd wave reactions, pitch-level camera perspective, real stadium atmosphere, journalism-quality sports photography, golden hour stadium lighting`,
    },
  ];
}

function makePack(input: string): ContentPack {
  const lower = input.toLowerCase();
  const hook = weightedPick(HOOKS, lower, ["messi", "ronaldo", "world cup", "final", "goalkeeper"]);
  const title = weightedPick(TITLE_TEMPLATES, lower, ["goal", "final", "impossible", "crazy"]);
  return {
    title,
    hook,
    hashtags: buildHashtags(input),
    promptVariants: buildVariantPrompts(input),
  };
}

function getIdeasPool(topic: string): string[] {
  const lower = topic.toLowerCase();
  if (lower.includes("messi") || lower.includes("leo")) return IDEA_POOLS["messi"] ?? IDEA_POOLS["default"]!;
  if (lower.includes("world cup") || lower.includes("worldcup") || lower.includes("fifa")) return IDEA_POOLS["worldcup"] ?? IDEA_POOLS["default"]!;
  if (lower.includes("goalkeeper") || lower.includes("goalie") || lower.includes("keeper")) return IDEA_POOLS["goalkeeper"] ?? IDEA_POOLS["default"]!;
  return IDEA_POOLS["default"]!;
}

export class MockProvider implements AIProvider {
  readonly name = "mock";

  async generateContentPack(input: string): Promise<ContentPack> {
    return makePack(input);
  }

  async generateIdeas(topic: string, count: number): Promise<string[]> {
    const pool = getIdeasPool(topic);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);

    const results: string[] = [];
    while (results.length < count) {
      const idea = shuffled[results.length % shuffled.length];
      if (idea) {
        const varied = results.length >= shuffled.length
          ? idea.replace(/World Cup/g, topic).replace(/football/gi, `${topic} football`)
          : idea;
        results.push(varied);
      }
    }
    return results.slice(0, count);
  }

  async generateBatch(input: string, count: number): Promise<ContentPack[]> {
    const variations = [
      `${input} — slow motion cinematic version`,
      `${input} — from the goalkeeper's perspective`,
      `${input} — crowd reaction angle`,
      `${input} — alternative timeline version`,
      `${input} — director's cut with commentary`,
      `${input} — midnight World Cup final atmosphere`,
      `${input} — penalty shootout version`,
      `${input} — last 10 seconds only`,
      `${input} — AI-enhanced 8K documentary style`,
      `${input} — brainrot chaos edit`,
      `${input} — pitch-level camera angle`,
      `${input} — aerial drone shot`,
      `${input} — black and white cinematic`,
      `${input} — neon lights stadium version`,
      `${input} — rain-soaked dramatic version`,
      `${input} — extra time golden goal moment`,
      `${input} — celebrations from the dugout`,
      `${input} — crowd silence followed by eruption`,
      `${input} — trophy lift moment`,
      `${input} — legends watching from the stands`,
    ];

    return Array.from({ length: count }, (_, i) => {
      const variant = variations[i % variations.length] ?? input;
      return makePack(variant);
    });
  }
}
