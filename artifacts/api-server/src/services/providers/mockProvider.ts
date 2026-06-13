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
  "The ball did WHAT?!",
  "History was made in 90 minutes...",
  "They called it impossible. Watch this.",
  "Football fans will argue about this forever.",
  "No replay needed — you saw it right.",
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
  "Champions League has never seen a moment like this",
  "Messi vs Ronaldo — the debate ended here",
  "The goalkeeper just became a legend",
  "This free kick broke the internet in 2 minutes",
  "Football brainrot at its absolute peak",
  "The craziest goal in 50 years of football",
  "This is what happens when football goes insane",
  "Viral football moment that nobody saw coming",
];

const HASHTAG_POOLS: Record<string, string[]> = {
  messi: ["#messi", "#goat", "#argentina", "#leomessi", "#messidribble"],
  ronaldo: ["#ronaldo", "#cr7", "#portugal", "#siuuu", "#cristiano"],
  goalkeeper: ["#goalkeeper", "#gkgoal", "#savedestined", "#glovesoff", "#keeper"],
  penalty: ["#penalty", "#penaltyshootout", "#nervesofiron", "#penaltykick"],
  worldcup: ["#worldcup2026", "#fifaworldcup", "#worldcupfinal", "#worldcup"],
  champions: ["#championsleague", "#ucl", "#championsleaguefinal", "#uclgoal"],
  goal: ["#goal", "#goaaal", "#screamer", "#topbins", "#crazygol"],
  chaos: ["#footballchaos", "#madness", "#footballcrazy", "#brainrot"],
  fan: ["#pitchinvasion", "#footballfan", "#stadiumcrazy"],
  brainrot: ["#footballbrainrot", "#brainrotfootball", "#chaosball", "#footballmemes"],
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
    "World Cup opening ceremony performer accidentally plays the wrong national anthem",
    "Host country scores in the first 8 seconds of the World Cup final",
    "VAR review takes 18 minutes and reverses the World Cup winning goal",
    "Player forgets which team he is on and scores in the wrong net in extra time",
    "World Cup final referee gets hit by the ball and deflects it into the goal",
    "Both captains refuse to shake hands and the FIFA president trips on the way to stop them",
    "Underdog team beats the 7-time champions 5-0 in the World Cup group stage",
    "World Cup final penalty taker slips during run-up, kicks the ball backward and scores",
    "Goalkeeper for the losing team scores in the 120th minute to force penalties",
    "World Cup final paused for 3 minutes because a drone lands on the pitch",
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
    "Messi scores in the 91st minute of every World Cup knockout game he ever plays",
    "Messi dribbles from the halfway line, nutmegs 4 players and chips the keeper",
    "Messi plays his last ever professional match and scores directly from the kickoff",
    "Messi's free kick hits the top corner so perfectly the net barely moves",
    "Messi signs for his childhood team aged 40 and scores on his return",
    "Messi plays an entire World Cup match with 37 degree fever and scores twice",
    "Messi receives a pass in his own half and the stadium goes silent knowing what's coming",
  ],
  ronaldo: [
    "Ronaldo's bicycle kick in the Champions League final hits the top corner from 25 yards",
    "Ronaldo scores a hat-trick with three different body parts in 8 minutes",
    "Ronaldo's free kick bends so far it goes around the wall and the goalkeeper",
    "Ronaldo jumps 88 cm to head a cross from outside the six-yard box",
    "Ronaldo comes on as a substitute in the 80th minute and scores 4 goals",
    "Ronaldo's penalty technique is so perfect the goalkeeper guesses right and still can't save it",
    "Ronaldo celebrates a goal so hard he pulls a muscle running to the corner flag",
    "Ronaldo scores in his 200th international appearance with a scissor kick overhead",
    "Ronaldo single-handedly wins a World Cup group stage game playing with a broken wrist",
    "Ronaldo argues with VAR review display screen and somehow gets the decision reversed",
    "Ronaldo's SIUUU celebration causes a mild earthquake in the stadium",
    "Ronaldo scores from the center circle after the goalkeeper comes off his line 3 millimeters",
    "Ronaldo sends 7 defenders the wrong way with a single step over before scoring",
    "Ronaldo's shot is so powerful it tears a hole in the net and rolls 50 yards behind the goal",
    "Ronaldo retires, unretires and then scores the winning goal at age 44",
  ],
  champions: [
    "Champions League final goes to penalties after a 5-5 draw at the Nou Camp",
    "Last-minute header wins the Champions League final for the first-time winners",
    "Champions League referee makes 3 controversial decisions in 5 minutes during the final",
    "Champions League final delayed 40 minutes because the ball is not inflated correctly",
    "Substitute enters at 90+4 minutes and scores a hat-trick in extra time",
    "Champions League anthem plays but the stadium crowd drowns it out completely",
    "Champions League final played in a thunderstorm with lightning hitting the pitch",
    "Two red cards in the first 15 minutes turn the Champions League final into 9v9",
    "Champions League final scoreless until the 120th minute then 4 goals in 3 minutes",
    "Champions League goalkeeper saves a penalty by catching the ball with one hand",
    "Champions League final streaker runs the full length of the pitch with ball control",
    "Champions League trophy gets dropped and dented as the captain lifts it",
    "Both teams in the Champions League final wear the same color by mistake",
    "Champions League final winner scored by a player who signed for the club 48 hours earlier",
    "Champions League goal disallowed, then re-awarded, then disallowed again by VAR",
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
    "Goalkeeper dives the wrong way for a penalty and still somehow saves it with his foot",
    "Goalkeeper gets a yellow card for time wasting while his team is losing 4-0",
    "Goalkeeper headbutts the crossbar saving a free kick and plays on immediately",
    "Goalkeeper wears glasses on the pitch for the first time and keeps a clean sheet",
    "Goalkeeper makes a save so good the opposing striker starts applauding from the ground",
    "Goalkeeper argues so aggressively with the referee that 3 of his own players try to stop him",
    "Goalkeeper accidentally saves a shot with his ponytail and celebrates it",
  ],
  crazygols: [
    "Ball deflects off the referee, the linesman flag, and both corner flags before going in",
    "Goal scored from 3 meters behind the halfway line with a miskick that loops over everyone",
    "Bicycle kick goal scored by a player who was about to be substituted off",
    "Ball is kicked by a fan in the crowd, re-enters the pitch and goes into the goal",
    "Own goal scored by the world's best defender from 40 yards trying to clear a throw-in",
    "Goal scored simultaneously by two players with the same surname on the same team",
    "Ball bounces off the pitch sprinkler head and loops into the top corner",
    "Goal scored by a player looking in completely the wrong direction at the moment of contact",
    "Hat-trick scored in 3 minutes 33 seconds — all three goals from outside the box",
    "Player trips over the ball at the edge of the area, falls over and the ball rolls in",
    "Goalkeeper takes a goal kick so poorly it lands directly in his own net",
    "Goal scored in the 7th second of the match from the kickoff before the defense has moved",
    "Ball hits both posts, the crossbar, and then bounces up and over the line off a diving goalkeeper",
    "Free kick bounces off the wall, the goalkeeper's face and into the goal",
    "Defender attempts a back-pass to the keeper but it bobbles over both their feet and in",
  ],
  brainrot: [
    "Football player teleports across the pitch using unknown physics and scores",
    "Football ball develops consciousness mid-match and chooses its own team",
    "Entire football pitch gets tilted 45 degrees and goals still get scored",
    "Football match played in zero gravity with realistic crowd reactions",
    "Football referee turns into a VAR screen and makes calls from inside his own face",
    "Football match scored by a player who stopped existing at the moment of the goal",
    "Football stadium has no top, players score into outer space",
    "Ball moves backward through time to undo a disallowed goal",
    "Goalkeeper has 6 arms and still concedes from a header",
    "Football pitch is made of glass and players can see the commentators below",
    "Football match paused because the laws of physics filed a complaint",
    "All 22 players swap bodies at halftime and the score stays the same",
    "Football scored with a ball that is simultaneously in three different places",
    "Stadium crowd is entirely made of copies of the same person reacting differently",
    "Offside rule becomes sentient and starts calling itself on players mid-run",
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
    if (lower.includes(kw) || (kw === "champions" && lower.includes("champion"))) {
      extra.forEach((t) => tags.add(t));
    }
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
  const title = weightedPick(TITLE_TEMPLATES, lower, ["goal", "final", "impossible", "crazy", "champion"]);
  return {
    title,
    hook,
    hashtags: buildHashtags(input),
    promptVariants: buildVariantPrompts(input),
  };
}

function getIdeasPool(topic: string): string[] {
  const lower = topic.toLowerCase();
  if (lower.includes("messi") || lower.includes("leo")) return IDEA_POOLS["messi"]!;
  if (lower.includes("ronaldo") || lower.includes("cr7")) return IDEA_POOLS["ronaldo"]!;
  if (lower.includes("champion")) return IDEA_POOLS["champions"]!;
  if (lower.includes("world cup") || lower.includes("worldcup") || lower.includes("fifa")) return IDEA_POOLS["worldcup"]!;
  if (lower.includes("goalkeeper") || lower.includes("goalie") || lower.includes("keeper")) return IDEA_POOLS["goalkeeper"]!;
  if (lower.includes("brainrot") || lower.includes("chaos") || lower.includes("crazy goal")) return IDEA_POOLS["brainrot"]!;
  if (lower.includes("crazy") || lower.includes("insane") || lower.includes("goal")) return IDEA_POOLS["crazygols"]!;
  return IDEA_POOLS["default"]!;
}

const BATCH_VARIATIONS = [
  "slow motion cinematic version",
  "from the goalkeeper's perspective",
  "crowd reaction angle",
  "alternative timeline version",
  "director's cut with commentary",
  "midnight World Cup final atmosphere",
  "penalty shootout version",
  "last 10 seconds only",
  "AI-enhanced 8K documentary style",
  "brainrot chaos edit",
  "pitch-level camera angle",
  "aerial drone shot",
  "black and white cinematic",
  "neon lights stadium version",
  "rain-soaked dramatic version",
  "extra time golden goal moment",
  "celebrations from the dugout",
  "crowd silence followed by eruption",
  "trophy lift moment",
  "legends watching from the stands",
  "VAR review dramatic zoom",
  "commentator breakdown version",
  "fan cam reaction cut",
  "locker room pre-match build-up",
  "managers' faces only edit",
  "substitutes bench reaction",
  "referee close-up drama",
  "ball tracking physics view",
  "opposite end camera angle",
  "stadium fly-through opening shot",
  "retro 80s broadcast filter",
  "4K slo-mo contact frame",
  "tactical overhead map overlay",
  "mascot reaction cut",
  "press conference aftermath",
  "celebration deep zoom",
  "pre-goal buildup only",
  "post-match tearful interview",
  "night game neon stadium version",
  "sunrise morning match filter",
  "crowd wave surreal cut",
  "tunnel entrance dramatic walk",
  "captain armband close-up",
  "shirt swap cinematic moment",
  "boots and turf macro shot",
  "penalty spot singular focus",
  "crossbar resonance slow-mo",
  "net ripple maximum zoom",
  "goalkeeper hands ultra close-up",
  "last-frame freeze shot",
];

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
        const varied =
          results.length >= shuffled.length
            ? idea.replace(/World Cup/g, topic).replace(/football/gi, `${topic} football`)
            : idea;
        results.push(varied);
      }
    }
    return results.slice(0, count);
  }

  async generateBatch(input: string, count: number): Promise<ContentPack[]> {
    return Array.from({ length: count }, (_, i) => {
      const variation = BATCH_VARIATIONS[i % BATCH_VARIATIONS.length] ?? "alternative version";
      const variant = `${input} — ${variation}`;
      return makePack(variant);
    });
  }
}
