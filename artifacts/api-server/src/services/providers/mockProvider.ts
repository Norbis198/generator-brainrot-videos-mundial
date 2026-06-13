import type { AIProvider, ContentPack } from "../ai/types.js";

// ─── Cinematic core suffix ────────────────────────────────────────────────────
const CORE = "ultra realistic, football stadium crowd, cinematic lighting, broadcast camera angles, 8k detail, emotional reaction, fast paced action, viral short format";

// ─── Hooks ────────────────────────────────────────────────────────────────────
// 60 hooks — varied tone: POV, shock, silence, chaos, nostalgia, philosophy
const HOOKS = [
  // POV hooks
  "POV: You're the goalkeeper. There are 3 seconds left. This is the World Cup final.",
  "POV: You're the only fan who sees what's about to happen. Nobody else in the stadium does.",
  "POV: You're the manager watching this from the bench and you can't breathe.",
  "POV: You're the ball. This is your moment.",
  "POV: You're the commentator and your voice just gave out.",
  "POV: You're in the stands and a stranger just grabbed your arm. Nobody says a word.",
  "POV: The referee's whistle is in his mouth. His hand is trembling.",
  // Shock / disbelief
  "Nobody in that stadium could explain what they just saw.",
  "The goalkeeping coach immediately retired after this.",
  "Football physics don't apply here. They never did.",
  "This 4 seconds cost the best team in the world everything.",
  "The replay shows something nobody noticed in real time.",
  "They had to check the VAR three times because nobody believed it.",
  "This is the moment football stopped making sense.",
  "The entire press box went silent. That never happens.",
  "One camera angle. One impossible truth.",
  "This broke the record that nobody thought could be broken.",
  "The stadium was so loud the ball changed direction.",
  "No replay. No explanation. Just the scoreline.",
  // Time pressure
  "90 minutes. 0-0. Then this.",
  "He had 0.3 seconds to decide. Watch what he decided.",
  "The clock showed 120:00 when this happened.",
  "They needed two goals in one minute. They got both.",
  "Seven seconds. That was all it took.",
  "The match was over. It just didn't know it yet.",
  // Silence / emotion
  "55,000 people went completely silent at the exact same moment.",
  "The commentator put down his microphone and started crying.",
  "Even the opposition fans were on their feet.",
  "He didn't celebrate. He just looked at the sky.",
  "She had been waiting her whole life for this moment.",
  "The stadium sang his name for four minutes straight after this.",
  "Nobody moved. Not the players, not the fans, not the referees.",
  "The winning manager sat down on the pitch and just laughed.",
  // Chaos / absurdity
  "The VAR team watched this for 11 minutes and still couldn't decide.",
  "This is what happens when football decides to be completely unhinged.",
  "Absolute scenes. Maximum chaos. Zero explanation.",
  "The ball had other plans and it did not consult anyone.",
  "This violated at least three laws of physics and one FIFA regulation.",
  "The referee reached for a card and then just stood there.",
  "This is what a 0.0001% probability event looks like in real time.",
  "Nobody was safe. The ball chose violence.",
  // Legendary / nostalgic
  "They will be talking about this for 50 years.",
  "Your grandchildren will ask where you were when this happened.",
  "This is the moment that made an entire generation fall in love with football.",
  "Before this, nobody believed it was possible. After this, nobody talked about anything else.",
  "A player this good only exists once per century.",
  "The greatest moment in football history just got beaten.",
  // Brainrot / internet
  "This video is why football brainrot was invented.",
  "Football said hold my water bottle and then did this.",
  "The algorithm could not explain why this video has 400 million views.",
  "This is what peak football chaos looks like and I need you to stay calm.",
  "Main character energy. Final boss unlocked.",
  "We are so cooked. Football has no rules anymore.",
  "This hit different at 2am. It still hits different now.",
  "The football gods woke up that day and chose chaos.",
  "No laws. No rules. Just football deciding to be art.",
  "Not a drill. Not CGI. Not satire. This actually happened.",
];

// ─── Title templates ──────────────────────────────────────────────────────────
// 65 titles — punchy, clickbait, documentary, emotional, chaotic
const TITLE_TEMPLATES = [
  // Pure shock
  "The moment that made 3 billion people question football reality",
  "This 6-second clip rewrote football history forever",
  "Nobody alive expected this. Not even close.",
  "Football just did something that physically cannot happen",
  "The goal that made scientists question the laws of physics",
  "This is the most insane thing that has ever occurred on a football pitch",
  "Football broke itself and didn't stop to apologize",
  "The moment that split football into before and after",
  // Legendary
  "The greatest footballer alive just became immortal",
  "Once in 100 years. This was it.",
  "Every football fan remembers where they were for this",
  "The game they will teach in football schools forever",
  "Generations from now, people will still argue about this",
  "This single moment is worth 90 minutes of any other sport",
  "The last time anyone underestimated this team",
  "They said it was impossible. He didn't read that memo.",
  // Emotional
  "A nation held its breath. Then screamed for 45 minutes.",
  "From 0-3 down to lifting the trophy — this is why football exists",
  "He hadn't scored in 14 games. Then came the World Cup final.",
  "The stadium was silent for 8 seconds. Then the earth shook.",
  "His father watched from the stands. His son just won the World Cup.",
  "37 years of hurt ended in this single moment",
  "The underdog did it. An entire country is crying right now.",
  "Every tackle, every training session, every sacrifice — for this.",
  // Champions League
  "Champions League has never seen a night like this",
  "The comeback that defied football logic entirely",
  "One shot. One chance. One Champions League trophy.",
  "The trophy was lost for 27 years. They found it here.",
  "Champions League chaos — every camera caught something different",
  // World Cup
  "The World Cup moment that overshadowed everything else",
  "A World Cup final decided in the most impossible way",
  "World Cup history rewritten in the final 30 seconds",
  "The World Cup goal that made football whole again",
  "World Cup drama so intense the broadcast team fell silent",
  // Goalkeeper
  "The goalkeeper just stole the World Cup for his entire nation",
  "Goalkeepers are not supposed to do any of this",
  "This goalkeeper just became the greatest of all time in 40 seconds",
  "A save so good it deserves its own trophy",
  // Chaos / Ref / Brainrot
  "The referee made three decisions in two seconds and all three were wrong",
  "Football chaos at a level never recorded in official statistics",
  "The most unhinged 11 seconds in football broadcasting history",
  "Football brainrot achieved its final form in this match",
  "This is what happens when football has a complete systems failure",
  "VAR watched this 17 times and still wasn't sure",
  "Maximum entropy. Zero coherence. Perfect football.",
  // Messi / Ronaldo
  "Messi vs football itself — football lost",
  "This Messi moment reset the definition of the word impossible",
  "Ronaldo did something only Ronaldo can do and everyone knew it instantly",
  "Ronaldo vs the laws of motion — the laws lost",
  "The debate is over. This clip ended it.",
  "He did it in slow motion and it still looked unreal",
  // Fan / Pitch
  "The fan ran onto the pitch and football changed forever",
  "What happened when a nobody walked onto the pitch at the World Cup",
  // Impossible / historical
  "The goal that never should have existed according to football law",
  "If you didn't see this live, nobody would believe you now",
  "The what-if that actually happened in front of 80,000 witnesses",
  "History said no. Football said yes.",
];

// ─── Hashtag pools ────────────────────────────────────────────────────────────
const HASHTAG_POOLS: Record<string, string[]> = {
  messi:      ["#messi", "#goat", "#argentina", "#leomessi", "#messidribble", "#messifootball", "#la_pulga", "#messigol", "#messimagic"],
  ronaldo:    ["#ronaldo", "#cr7", "#portugal", "#siuuu", "#cristiano", "#ronaldogoal", "#cr7skills", "#ronaldobikegoal"],
  goalkeeper: ["#goalkeeper", "#gkgoal", "#goalie", "#gloves", "#keeper", "#gksave", "#goalkeepergoal", "#bestkeeper"],
  penalty:    ["#penalty", "#penaltyshootout", "#nerves", "#penaltykick", "#pk", "#shootout", "#nervesofsteel"],
  worldcup:   ["#worldcup2026", "#fifaworldcup", "#worldcupfinal", "#worldcup", "#fifaworld", "#wcfinal", "#worldcupgoal"],
  champions:  ["#championsleague", "#ucl", "#championsleaguefinal", "#uclgoal", "#europeanfootball", "#uclnights"],
  goal:       ["#goal", "#goaaal", "#screamer", "#topbins", "#wondergoal", "#worldie", "#crazygol", "#banger"],
  chaos:      ["#footballchaos", "#madness", "#footballcrazy", "#footballmoments", "#unbelievable"],
  fan:        ["#pitchinvasion", "#footballfan", "#stadiumcrazy", "#footballculture", "#fanmoment"],
  brainrot:   ["#footballbrainrot", "#brainrotfootball", "#chaosball", "#footballmemes", "#maxbrainrot"],
  referee:    ["#referee", "#refchaos", "#varcheck", "#badref", "#footballref", "#officiating"],
  historical: ["#footballhistory", "#whatif", "#footballlegend", "#classicfootball", "#footballnostalgia"],
  impossible: ["#impossiblegoal", "#physicdefying", "#whatjusthappened", "#footballmagic"],
};
const BASE_HASHTAGS = ["#football", "#soccer", "#shorts", "#viral", "#aivideo", "#sportsedit", "#footballshorts", "#brainrot", "#foryou", "#fyp"];

// ─── Idea pools ───────────────────────────────────────────────────────────────

const WORLDCUP_IDEAS = [
  // Dramatic finishes
  "World Cup final at 1-1 in the 123rd minute — goalkeeper sprints upfield, meets a corner and headers the winner",
  "Penalty shootout reaches the 14th round when both keepers score consecutive penalties against each other",
  "World Cup semi-final: player scores from inside his own half with his back to the goal while falling over",
  "World Cup final: the winning goal is scored by a different nationality player from the team that wins",
  "The World Cup golden boot winner scores his tournament winner against his own country in a fluke 90th-minute own goal",
  "Team that lost their first three group games somehow wins the entire World Cup",
  "World Cup winner decided by the coin toss that determines which penalty taker goes first — the coin lands standing up",
  "World Cup final ends 0-0 after 120 minutes — first time in history — shootout lasts 2 hours and 19 minutes",
  // Upsets & underdogs
  "Smallest nation ever to qualify eliminates the defending champions 5-0 in the group stage",
  "Average age of the winning World Cup squad is 19 years and 4 months — every single player is a teenager",
  "The World Cup host nation goes out in the first round then watches their own stadium host the final",
  "World Cup dark horse beats the favourites using a tactical system nobody had ever seen before",
  "A 38-year-old substitute enters in the 85th minute of the World Cup final and scores twice",
  // Chaos moments
  "World Cup trophy replica is accidentally given to the losing team and they start celebrating",
  "Thunderstorm hits during the World Cup final, lightning strike grounds a drone, drone falls on the penalty spot",
  "World Cup VAR breaks down for 23 minutes during extra time — referee has to guess based on memory",
  "World Cup final ball is kicked into the VIP box by a goal kick and FIFA president has to throw it back",
  "World Cup anthem plays but the stadium speakers malfunction and play the wrong country's song as a third country scores",
  "Dog that sprinted onto the pitch at the World Cup group stage returns in the final and sits between the posts",
  "World Cup final scoreline changes four times in the last 8 minutes — final result is 4-4 after extra time",
  "Referee awards a free kick to both teams simultaneously, both balls are struck, both go in",
  // Individual brilliance
  "No-name 17-year-old substitute scores a hat-trick in 7 minutes in the World Cup final",
  "Player in his final international career appearance scores a bicycle kick in the 120th minute of the World Cup final",
  "World Cup top scorer breaks the all-time tournament record with a free kick from 38 yards in added time",
  "Player scores with his first touch in senior international football — a scissor kick from outside the box in the final",
  "World Cup winning captain drops the trophy lifting it, it bounces down the stairs, nobody is hurt, everyone laughs",
  // Historic parallels
  "Two brothers face each other in the World Cup final as captains of opposing nations",
  "Son of a World Cup winner from 26 years ago scores the winning goal in the next one against the same opponent",
  "Former World Cup referee is now a manager and his team is in the final — he gets booked by the referee",
  // Tactical insanity
  "World Cup finalist plays with seven defensive players and still wins 3-0 in the final",
  "Entire World Cup winning squad is made up of players from leagues ranked outside the top ten in the world",
  "World Cup winning goal comes from a move that starts with the goalkeeper and involves all 11 players touching the ball",
  // Format moments
  "World Cup introduces golden goal and the first one ever scored is an accidental own goal after 11 seconds of extra time",
  "World Cup group stage last-round all four games finish simultaneously with the exact same scoreline",
  "World Cup qualifying play-off decided on the spin of a wheel after three replays all end level — wheel lands on the wrong team by technical error",
  // Weather / venue chaos
  "World Cup match abandoned at 3-0 due to a sandstorm — replayed from scratch, final score is 3-0 in reverse",
  "World Cup final pitch floods during the penalty shootout and the decisive penalty is kicked through a puddle",
  "Stadium power fails as the ball crosses the line in the World Cup final — goal given, crowd in darkness for 4 minutes",
  // Pre-match drama
  "World Cup finalist's coach resigns three hours before the final — assistant takes over and wins it",
  "Starting 11 for the World Cup final announced incorrectly by the host broadcaster, chaos at team hotel",
  "World Cup final debutant goalkeeper has never played a professional match before this — makes four saves to win it",
  // What-ifs gone real
  "World Cup winner determined by a goal scored in literally the last legal millisecond of the tournament",
  "All six players who missed penalties in the shootout are from the same club team",
  "World Cup final ends with 22 players on the pitch as both red cards were mistakenly rescinded by VAR",
  // Brainrot World Cup
  "World Cup final played in a dome on Mars — first match in zero atmospheric pressure",
  "World Cup trophy contains a live match ball that has been inside it since the first ever tournament",
  "World Cup winners all refuse the trophy and demand a rematch — FIFA has no rule against this",
  "World Cup final streaker turns out to be a certified FIFA official who lost a bet with himself",
  "Ball used in the World Cup final is later auctioned and bought back by the exact player who scored the winning goal with it",
  // Scores and records
  "World Cup record score: 14-0 in the group stage — losing team celebrates a consolation goal like a final winner",
  "World Cup final ends 1-0 — the only goal is ruled offside three times before VAR awards it for a fourth reason",
  "First own goal ever scored in a World Cup final — scored by the winning team's captain in the 89th minute",
  "World Cup final referee gives a red card in extra time and then receives one himself from a linesman for dissent",
  // Goalkeeper-specific World Cup
  "Goalkeeper wins the World Cup golden boot with 3 goals — all from goal kicks in the same shootout",
  "Two goalkeepers both score in the World Cup final from open play on the same day — both their teams lose on penalties",
  // Fan-related World Cup
  "Fan breaks into the World Cup stadium during the final, sits in the press box for 20 minutes before being noticed",
  "World Cup winner's trophy lift caught on a fan's phone from 400 meters away goes more viral than the official broadcast",
  "Entire stadium does the same celebration simultaneously before the goal is officially confirmed by VAR",
];

const MESSI_IDEAS = [
  // Career landmarks
  "Messi scores the 1,000th competitive goal of his career with a backheel flick in a World Cup quarter-final",
  "Messi plays on his birthday in a World Cup final and scores in the 30th, 60th and 90th minutes exactly",
  "Messi's son makes his international debut and Messi nutmegs him in a training session that goes viral",
  "Messi wins his 8th Ballon d'Or after a season where he didn't score a single goal — just assisted every one",
  "Messi scores in every minute from 1 to 90 across a single calendar year of football",
  "Last professional game of Messi's career: he scores, assists two and wins a penalty from the bench as a sub",
  // The dribbles
  "Messi receives the ball facing his own goal 35 yards out and scores without ever looking at the goalkeeper",
  "Messi dribbles past the entire opposing team including the goalkeeper and deliberately stops on the line before scoring",
  "Messi attempts a dribble so complex that football analysts spend six months creating a new language to describe it",
  "Messi dribbles from his own half, sits three defenders down, and chips the keeper who is already on the ground",
  "Messi's dribble in the Champions League final is later recreated by AI and even the simulation doesn't make sense",
  "Messi beats the same defender four times in a straight line without the defender falling over — the defender then applauds",
  // Free kicks
  "Messi's free kick from 34 yards curves around the wall, round the post and back into the net",
  "Messi asks to take a free kick from the halfway line as a joke — referee allows it — it goes in",
  "Messi scores the same free kick in the same spot in the same stadium three World Cups in a row",
  "Messi's free kick hits the post, comes back to him, he controls it and curls it in with the same foot in one motion",
  // Against Ronaldo
  "Messi and Ronaldo play in the same World Cup final on opposite teams — Messi scores the winner in extra time",
  "Messi and Ronaldo are both in the same XI for a charity match and argue about who takes the free kick — Messi takes it and scores — Ronaldo celebrates anyway",
  "The year Messi retires, Ronaldo announces he will retire within 24 hours — he doesn't",
  // Impossible moments
  "Messi scores a goal that is judged to be technically offside from 40 seconds before the ball was kicked",
  "Messi takes a penalty, sends the keeper the right way, and still scores in the opposite corner",
  "Messi scores in literally every country he visits across his entire career without ever trying to",
  "Messi's assist creates a goal from so far away that analysts struggle to classify it as intentional",
  "Messi's shot is so accurate that it hits the exact same divot in the net in two consecutive games",
  // Emotional / nostalgic
  "Messi returns to Barcelona for one final match aged 40 — the entire stadium is crying before he touches the ball",
  "Messi holds up the World Cup trophy for the first time and the planet's collective reaction breaks the internet",
  "Messi scores his 100th international goal in the exact same stadium where he scored his first",
  "Argentina's last match before a World Cup: Messi deliberately plays badly to fool the opposition scouts",
  // World Cup Messi
  "Messi wins the World Cup on his fourth attempt with a goal that his own father witnesses from the stands for the first time",
  "Messi is 2-0 down in the World Cup semi-final at half time and walks out for the second half and smiles",
  "Messi plays the entire World Cup tournament without receiving a single foul — opposition coaches admit they told players not to touch him",
  // Brainrot / absurd
  "Messi telephones the opposing manager before the game, tells him exactly what he's going to do — does it anyway",
  "Messi scores a goal that geometrically should have hit the side netting from every angle — every angle shows it going in",
  "Messi's feet move so fast that the ball tracking system reports a software error",
  "Messi's body heat while sprinting is so intense the pitch thermometer next to the corner flag rises 4 degrees",
  "Messi's low centre of gravity is classified as an unfair advantage by three different national football associations",
  "Messi's shot is simultaneously recorded going left and right by two cameras at exactly the same moment",
  // Specific scenarios
  "Messi scores a hattrick against the team that rejected him at age 13 in his first match against them 30 years later",
  "Messi is 3-0 down with 11 minutes to go in the World Cup final — 3-3 at full time — wins the shootout with the 10th penalty",
  "Messi plays 90 minutes with a dislocated finger, the physio only notices after the final whistle",
  "Messi's pre-match preparation routine is leaked — it involves 27 minutes of silence and a single biscuit",
  // Late career
  "Messi aged 42, playing in the MLS, scores from inside his own half against a team of 20-year-olds",
  "Messi's retirement press conference interrupted by him spontaneously juggling a ball for 14 minutes",
  "Documentary about Messi's training routine reveals he has been doing the same drill since age 8 every single day",
  "The day Messi finally retires the ball tracking company that follows his movement retires its algorithm with him",
];

const RONALDO_IDEAS = [
  // Physical freak moments
  "Ronaldo outjumps the tallest defender in the tournament to head a cross from 6 yards outside the six-yard box",
  "Ronaldo's vertical leap in the Champions League final is officially 78cm — the previous record was 71cm",
  "Ronaldo sprints faster than a youth team player half his age during a charity match at age 39",
  "Ronaldo's resting heart rate is leaked by his club's medical team — sports scientists refuse to believe the number",
  "Ronaldo trains for 6 hours on the day of the World Cup final — steward films the empty stadium session",
  "Ronaldo's physical test at 37 shows he has the biological age of a 21-year-old — the testing company disputes the result",
  // Iconic goals
  "Ronaldo bicycle kick from 26 yards in the Champions League final is voted the greatest goal ever scored",
  "Ronaldo free kick bends the wrong direction — spins back against physics — hits the top right corner from the left side",
  "Ronaldo scores four goals in a Champions League semi-final and celebrates identically each time",
  "Ronaldo scores in the 91st minute, 92nd minute, 93rd, and 94th — all four in different styles",
  "Ronaldo scores a penalty with his eyes closed as a bet with his captain at half time",
  "Ronaldo's toe-poke goal from 35 yards accidentally becomes the most technically perfect goal in Champions League history",
  // Against Messi
  "Ronaldo watches Messi win the World Cup on TV, posts nothing to social media for seven days, then posts a training video",
  "Ronaldo and Messi both score in the same Champions League final but on different teams — extra time decided by a lottery",
  "Ronaldo and Messi share the Champions League golden boot after scoring the same number with the same types of goals",
  // SIUUU moments
  "Ronaldo's SIUUU celebration registers on a seismic sensor in the stadium's foundation",
  "Ronaldo celebrates so hard after scoring in the World Cup semi-final that he sprains his celebration wrist",
  "Ronaldo does the SIUUU three times in a row for the same goal because the crowd asks for an encore",
  "Ronaldo's SIUUU echo lasts 4.7 seconds in the Champions League final stadium — engineers confirm this is a structural record",
  // Penalty drama
  "Ronaldo's penalty technique is so precise that goalkeepers from 8 nations submit formal complaints to FIFA",
  "Ronaldo misses a penalty in the World Cup final and immediately retakes it under a retake ruling — scores",
  "Ronaldo converts his 100th international penalty in the exact same corner as his first, watched by the same goalkeeper",
  "Ronaldo scores a penalty before the goalkeeper has finished setting his stance — referee replays it — same result",
  // World Cup Ronaldo
  "Ronaldo scores a hattrick in the World Cup group stage in a match that ends 3-3 with all three opposition goals being own goals",
  "Ronaldo enters his last World Cup in tears and then scores in every single game",
  "Ronaldo wins the World Cup at age 41 as a squad player and refuses to be given a medal until every teammate gets theirs first",
  "Ronaldo's World Cup final performance is so dominant the opposing coach is hospitalised with stress",
  // Records
  "Ronaldo surpasses 1,000 career professional goals with a missed penalty that is awarded on goal-line technology",
  "Ronaldo scores the 100th goal of the Champions League season across all clubs in the same match as scoring the 99th himself",
  "Ronaldo plays his 1,000th professional game and scores in the 1st and 100th minutes",
  // Club vs Country
  "Ronaldo scores against the same goalkeeper in both a Champions League final and World Cup final in the same year",
  "Ronaldo plays his last ever club match — announces retirement — unretires for one international game — scores — retires again",
  // Absurd / brainrot
  "Ronaldo's free kick is judged by kinesiologists to have no physical reason for bending the direction it does",
  "Ronaldo trains with a full squad of robots calibrated to his own speed — he still scores 8 in the session",
  "Ronaldo's shot is so powerful the ball breaks on impact with the back of the net and play is stopped for 3 minutes",
  "Ronaldo header from a corner goes in off his own ear — he winks at the camera immediately after",
  "Ronaldo's pre-match haircut is considered worthy of a separate press conference by Portuguese football journalists",
  // Emotional
  "Ronaldo holds the Champions League trophy for the last time and gives it straight to the youngest player on the team",
  "Ronaldo scores for Portugal in a World Cup match on the exact same date his father passed away — says nothing after the game",
  "Ronaldo's son watches him score in a Champions League final from the stands aged 4 — footage goes viral without consent",
  "Ronaldo announces his retirement seven seconds after the final whistle of the World Cup final — nobody believes him",
  "Ronaldo waves to a disabled fan in the crowd before every match across his entire career — always the same fan club",
];

const CHAMPIONS_IDEAS = [
  // Iconic UCL nights
  "Champions League comeback: 4-0 down from the first leg, wins 5-0 in the second with no extra time",
  "Champions League final ends 6-5 after extra time — every single goal is scored by a different player",
  "Champions League quarter-final: referee abandons the match at 2-2 due to crowd trouble — replayed a week later, ends 2-2 again",
  "Champions League final decided by a goal scored directly from the kickoff after the trophy has already been brought out",
  "Champions League anthem plays in the stadium for three minutes and nobody has scored yet — the atmosphere is unbearable",
  "Champions League final at the Bernabeu: floodlights go out at 1-1 in the 88th minute — come back on, game resumes, two goals in 90 seconds",
  // Goalkeeping UCL
  "Champions League final goalkeeper saves a penalty, a header and a point-blank shot in 7 consecutive seconds",
  "Champions League record: goalkeeper saves 6 out of 6 penalties in the final shootout and still loses",
  "The Champions League winning goalkeeper has never conceded a single goal in his entire knockout stage run",
  // Drama and chaos
  "Champions League final red card in the 3rd minute — 10 men win it on penalties 6-5",
  "Champions League VAR review takes 14 minutes in the final — overturned goal restored — winning team hadn't celebrated yet",
  "Champions League final: bus carrying the away team arrives 47 minutes late after GPS failure",
  "Both Champions League finalists announce their lineup identically — one coach receives it second and believes it's a mistake",
  "Champions League final commentator is the same man who called the last time these teams met in a final 22 years ago",
  // Record-breaking
  "Youngest player to score in a Champions League final: 16 years and 4 days — it's his debut",
  "Champions League final own goal in the last minute of normal time — player who scored it becomes the hero in extra time",
  "Champions League top scorer scores zero in the final but creates five goals — still gets the MVP award",
  "Champions League final hat-trick: first player in history — done in 9 minutes — comes on as a substitute at half time",
  // Tactical UCL
  "Champions League winners play every single knockout game with ten men after early red cards — win each time",
  "Champions League final tactical switch at half time turns a 3-0 deficit into a 4-3 win after 90 minutes",
  "Champions League winning manager is a 30-year-old in their first managerial season — was a player six months ago",
  // Stars
  "Player makes his Champions League debut in the final — scores in the 89th minute — transferred the day before",
  "Champions League final MVP is a player who hasn't spoken a word to any media for the entire tournament",
  "Champions League record: same player scores the opener and the winning goal in the final — 87 minutes apart",
  // Bizarre UCL
  "Champions League final streaker dribbles past three stewards and shoots at goal — the goalkeeper instinctively saves it",
  "Champions League trophy is temporarily lost after the ceremony — found inside the referee's changing room by accident",
  "Champions League final referee reveals after the game he has never watched a Champions League match before",
  "Champions League final is the first in history where neither team has any player over 26 years old",
  "Champions League final: mascots from both clubs enter the pitch at the same time — one falls over, knocks the other one over",
  // UCL group stage
  "Champions League group stage last day: four teams all tied on every single tiebreaker — decided by a re-draw of the group",
  "Champions League group stage: every single game played in one group ends 3-2 — all six of them",
  // Comeback UCL
  "Champions League semi-final: 5-0 down after the first 15 minutes — wins 6-5 on aggregate after two legs",
  "Champions League comeback begins with the goalkeeper scoring at the right end in the 80th minute — 3-0 becomes 3-3",
  // Penalty UCL
  "Champions League final penalty shootout: every kick is scored — goes to the 16th round before the deciding miss",
  "Champions League final: penalty taker trips on the spot, knees the ball, it bounces in off the crossbar — allowed to stand",
  "Champions League shootout: goalkeeper saves the first four, scores the decisive fifth — ends with a pirouette",
];

const GOALKEEPER_IDEAS = [
  // Saves
  "Goalkeeper triple save in 2 seconds: header, rebound, bicycle kick — dives right, left, right in sequence",
  "Goalkeeper palms away four consecutive corners with his left hand — right hand behind his back the entire time",
  "Goalkeeper makes a save that is registered by Hawkeye as 0.003 millimetres from the line",
  "Goalkeeper saves a shot at 112 km/h — the previous record save was 98km/h — it was his",
  "Goalkeeper catches the ball inside his own goal after it has crossed the line by half a centimetre — the technology disagrees",
  "Goalkeeper saves a penalty that was going into the corner with the top of his head",
  "Goalkeeper saves 9 out of 10 penalties in a shootout — the only one he missed was a coin toss penalty taken by the referee",
  "Goalkeeper punches a long shot over the bar from 22 metres out, then immediately punches the next corner over as well",
  // Goalkeepers scoring
  "Goalkeeper scores from a goal kick that dips, bounces once and goes in — opposition keeper was standing 2m off his line",
  "Goalkeeper scores a penalty in a shootout and then saves the next three — his team wins the World Cup",
  "Goalkeeper scores from a free kick in his own half while taking time-wasting action — referee gives it",
  "Two goalkeepers both score in open play in the same match — both from drop kicks — same minute of each half",
  "Goalkeeper scores an accidental bicycle kick backpass that goes in off the post — it stands",
  "Goalkeeper scores three times across one shootout — the 4th, 6th and 12th kicks — all in the same corner",
  // Goalkeeper dribbles
  "Goalkeeper dribbles from his own area to the halfway line, loses the ball, sprints back and saves the resulting shot",
  "Goalkeeper nutmegs three outfield players in a row then chips the ball back to a defender",
  "Goalkeeper attempts to dribble out of pressure in the 118th minute — beats two men — wins a corner",
  // Chaos goalkeeper
  "Goalkeeper argues with VAR himself using hand signals and somehow reverses the decision",
  "Goalkeeper receives a yellow card for celebrating a save with too much intensity — books himself on the next save too",
  "Goalkeeper gets hit in the face by his own defender's clearance and stays down for 2 minutes — returns and saves the next shot",
  "Goalkeeper headbutts the crossbar mid-dive and plays on for 30 minutes — later X-ray shows nothing",
  "Goalkeeper time-wasting is so theatrical that the opposition strikers begin applauding him",
  "Goalkeeper gets a red card in the 118th minute, outfield player goes in goal, saves the resulting penalty with his chest",
  // History
  "Goalkeeper plays his 1,000th career game in the Champions League final — makes zero saves — clean sheet",
  "Goalkeeper who retired three years ago returns as an emergency loan for a Champions League final — keeps a clean sheet",
  "Oldest goalkeeper in World Cup history: 44 years old, plays full 120 minutes, saves both penalties in the shootout",
  "Youngest goalkeeper in a World Cup final: 17 years old, never concedes, laughs at the post-match trophy lift",
  // Personality
  "Goalkeeper has a full conversation with the opposition striker between the 85th and 87th minutes — saves two shots in that window",
  "Goalkeeper gives a tactical briefing to his own wall before every free kick — it works every time this tournament",
  "Goalkeeper refuses to dive for a penalty — stands still — opposition player hits it straight at him — clean sheet",
  "Goalkeeper wears number 10 for one game by admin error — scores a hat-trick — club offers him the shirt permanently",
  // Impossible saves
  "Goalkeeper dives full length to his left and tips a ball that was going into the right corner — defying body mechanics",
  "Goalkeeper saves from a backheel shot taken from inside the six-yard box with his knee cap",
  "Goalkeeper reacts so fast to a deflection that ball-tracking software logs the save before the shot",
  "Goalkeeper does the splits to save a low corner from a penalty and a header simultaneously in 0.8 seconds",
];

const CRAZYGOLS_IDEAS = [
  // Deflection chaos
  "Ball deflects off the referee, the corner flag, the assistant referee's flag, a pigeon, and then goes in",
  "Goal scored by a player who was being substituted off — he scored while walking toward the touchline",
  "Goal from 65 yards: penalty kick hits the goalkeeper's back, rebounds off the keeper's boot and into the net",
  "Ball hits the crossbar and bounces straight down onto the goalkeeper's head and in",
  "Goal scored after the ball loops over the entire pitch in a crosswind and lands on the penalty spot and rolls in",
  "Player attempts to clear the ball and it deflects off both posts before spinning into the corner",
  "Corner kick goes in directly after deflecting off two players who were both trying to head it clear",
  "Goal kick bounces off the pitch, hits the crossbar and falls in — taken by the defensive goalkeeper",
  // Miskicks / falls
  "Player completely miskicks the ball — it spins wildly, bounces off a defender and loops in off the underside of the bar",
  "Player trips over the ball at the top of the area, falls forward, knocks it with his forehead and it goes in softly",
  "Player attempts an overhead kick, completely misses with his foot, falls over and the ball hits his shin and goes in",
  "Player's attempted clearance is so misjudged that the ball hits both his feet consecutively and goes in",
  // Records and stats
  "Fastest ever goal from kickoff: 2.7 seconds — ball played forward, goalkeeper not yet in position",
  "Goal scored in the 119th minute and 58th second of extra time — 2 seconds left on the clock",
  "Hat-trick in 2 minutes 47 seconds — first of its kind in professional football history",
  "Player scores five goals in a 7-minute spell — team scores seven in a row without the opponent touching the ball",
  "Goal scored 34 seconds after a previous goal is disallowed by VAR — the second goal is then also disallowed",
  // Trick shots gone real
  "Player attempts a rainbow flick to beat a press, it goes over the goalkeeper and into the top corner from 40 yards",
  "Player nutmegs the goalkeeper from a corner — ball goes through the goalkeeper's legs while he dives the right way",
  "Player attempts a backheel with his eyes closed as a warm-up exercise — it goes in — match is live",
  "Player scores a panenka in open play — not a penalty — just decides to chip the goalkeeper in an open game",
  "Player lobs the goalkeeper from 55 yards during an attempted simple pass to a midfielder",
  // Chaos own goals
  "Defender scores an own goal from outside his own penalty area while trying to clear a throw-in",
  "Goalkeeper's clearance bounces off the referee and into the goal — referee awards it after consultation",
  "Two players attempt to head the same ball clear — heads collide — ball goes in",
  "Own goal scored while the entire team is appealing for offside with their hands in the air",
  // Environment
  "Ball hits a puddle near the line, hydroplanes past the keeper and rolls in slowly — crowd waits 4 seconds before erupting",
  "Corner kick caught in a gust of wind, goes over all 22 players on the pitch and lands directly in the net",
  "Ball bounces off a pitch sprinkler head mid-match, goes 12 feet in the air and descends into the top corner",
  "Snow on the pitch causes a pass back to slide past the goalkeeper — scored while the keeper is still moving toward it",
  // Multi-deflection goals
  "Goal involves five consecutive deflections — defender, post, crossbar, goalkeeper's shoulder, second defender",
  "Ball strikes the post twice, the bar once, then bounces off the goalkeeper's knee into the net",
  "Cross deflects off both centre-backs and still finds the top corner — neither player is credited with the goal",
];

const BRAINROT_IDEAS = [
  // Physics violations
  "Football player enters the pitch from the wrong dimension and scores before the laws of physics catch up",
  "Ball develops sentience during a penalty shootout and refuses to go into either goal until it respects both teams equally",
  "Entire football pitch rotates 90 degrees mid-match — goals are scored sideways — referee allows it",
  "Football match played on the ceiling of the stadium — players stick to the surface due to narrative gravity",
  "Ball freezes mid-air in front of the goal — entire stadium waits 11 seconds — ball completes its journey",
  "Football laws of physics file a formal complaint with FIFA during extra time — FIFA overrules them",
  "Football player becomes two players simultaneously in the 83rd minute — one scores, one is offside — debate continues",
  "Football goal scored from the past: player kicks the ball in 1998, it arrives in the net in 2024",
  "Football match paused because reality glitched — VAR reviews the reality — confirms goal",
  "Player scores and simultaneously scores for the other team — quantum goal — FIFA forms a committee",
  // AI / algorithm chaos
  "Football AI algorithm watching the match begins commentating louder than the human commentator and wins awards",
  "VAR becomes self-aware during a World Cup final review and starts giving tactical advice instead",
  "Goal-line technology upgrades itself mid-match and starts making philosophical arguments about what a goal is",
  "Football ball is replaced by an AI-generated replica — original ball sues FIFA for copyright",
  "Football player has entirely predictable movement patterns — AI system draws his future path 4 seconds ahead — still can't stop him",
  // Stadium chaos
  "Entire 80,000-capacity stadium sneezes simultaneously — ball on its way to goal changes direction",
  "Stadium crowd noise reaches a frequency that makes the crossbar vibrate and the ball changes direction",
  "Stadium runs out of seats so fans start sitting on the pitch — referee plays around them",
  "Stadium is so full the weight shifts the stadium foundation — goal posts are now 2.4cm shorter than regulation",
  "Stadium announcer accidentally says the wrong team won — 40,000 fans begin celebrating — result is later reversed to match the announcement",
  // Time / space
  "Football commentator from the future appears on broadcast and spoils the result 40 minutes in advance",
  "Match runs for 127 minutes because nobody tells the referee that extra time has ended",
  "Referee's watch runs backward in the second half — 90-minute game lasts 43 minutes — nobody notices until after",
  "Ball goes out of bounds and a fan kicks it back in — it counts as a throw-in — the throw-in directly leads to a goal",
  "Player is technically offside but is also technically in a different timezone — VAR cannot decide jurisdiction",
  // Surreal player moments
  "Player celebrates before the ball crosses the line — runs back to kick it in — second celebration takes 4 minutes",
  "Player wears the wrong boots and plays the best game of his career — announces he can never wear the right ones again",
  "Player talks to the ball between touches with complete sincerity — ball cooperates at an unusual level",
  "Player is subbed off, re-enters illegally, scores, is sent off, scores again while leaving the pitch",
  "Player's shirt number changes between the 45th and 46th minute — nobody including the player notices",
  // Referee chaos
  "Referee calls full time, then immediately blows for a penalty — nobody knows which came first including the referee",
  "Referee cards himself for dissent in the 89th minute — argument was with his own assistant",
  "Referee awards a goal after blowing the whistle, then reverses it for blowing the whistle, then re-awards it for the goal",
  // Absurd but deadpan
  "The ball is replaced 14 times during a single match — each ball arrives with a different personality",
  "Football commentator begins describing a tackle and doesn't finish the sentence until three matches later",
  "Manager substitutes the wrong player, the right player comes off anyway, both of them stand on the touchline",
  "Ball goes through the goal but not into the net — net isn't attached — goal given — net is quietly retied",
  "Player scores with both feet simultaneously — rules don't cover this — goal is given to the left foot",
];

const FAN_INVASION_IDEAS = [
  "Fan sprints onto the pitch, performs a perfect stepover past the defender and passes to the striker who scores",
  "Fan runs onto the pitch during the World Cup final, takes a free kick before stewards arrive — the kick is replayed and goes in",
  "Fan crawls under the pitch-side advertising boards and appears inside the six-yard box for 12 seconds before anyone notices",
  "Fan dressed as a referee runs onto the pitch and makes an offside call that both teams briefly obey",
  "Fan runs onto the pitch with a birthday cake for the goalkeeper — goalkeeper eats a piece before stewards arrive",
  "Elderly fan walks onto the pitch, is given the ball by a player out of respect, takes one touch and passes it back",
  "Three fans invade simultaneously from different sides — they accidentally form a triangle of pressing on the midfielder",
  "Fan runs onto the pitch, picks up the ball with both hands and walks to the penalty spot — gets a yellow card from the actual referee who is briefly confused",
  "Fan reaches the pitch, sits down in the centre circle and begins meditating — match halted for 4 minutes",
  "Fan manages to get into the team photo after the final and nobody notices until the official print is made",
  "Pitch invader runs directly to the goalkeeper, shakes hands, leaves — goalkeeper has never looked more confused",
  "Fan from the losing side runs onto the pitch at full time and attempts to negotiate with the referee",
  "Fan slides tackle on a steward chasing them — earns hypothetical yellow card from commentator — crowd applauds",
  "Fan from the upper tier throws a scarf onto the pitch — it lands in the goal — commentator awards it",
  "Group of fans run on at the same time but go in opposite directions — cancel each other out — stewards confused",
  "Fan carries a banner onto the pitch that reads 'VAR IS WRONG' as VAR overturns the most recent decision",
  "Fan in full kit including boots runs onto pitch and technically looks like an actual player for 22 seconds",
  "Fan runs onto the pitch and high-fives the same player who missed the penalty — player smiles — it's a moment",
  "Fan steals the ball from a corner and runs with it — nobody catches them — they eventually hand it back from outside the stadium",
  "Fan runs onto pitch during a penalty shootout, stands behind the goalkeeper and guesses every kick correctly",
  "Fan runs onto pitch after own team's own goal, sits on the spot where the ball was, refuses to leave",
  "Fan from the opposition supports runs onto pitch after a disallowed goal — is led off by his own team's captain",
  "Two rival fans run onto the pitch at the same time and end up arguing with each other in the centre circle",
  "Drunk fan walks onto pitch asking for directions — steward points him to the exit — he thanks them and leaves without touching the ball",
  "Fan successfully dribbles away from three stewards for 40 metres before passing to a player who knocks it back to him",
];

const REFEREE_IDEAS = [
  "Referee accidentally scores an own goal from a deflection and has to award it against himself",
  "Referee gives a red card to a player, then a second red card to himself for losing the first red card",
  "Referee blows for full time in the 87th minute — realises 3 minutes later — resumes the game — goal scored in the 3 extra minutes",
  "Referee books the wrong player twice — first booking stands, second is reversed by VAR — first player has zero yellows",
  "Referee waves play on for a clear handball — immediately books the waving hand by reflex",
  "Referee pulls out his yellow card for a foul, drops it, a player picks it up and hands it back — player is shown it",
  "Referee accidentally gives the ball to the wrong team after the goal — teams play for 90 seconds before anyone notices",
  "Referee's watch stops in the 67th minute — doesn't realise until the 103rd — adds 36 minutes stoppage time",
  "Referee is new to the VAR process — checks every single restart decision for 4 minutes each — game lasts 4 hours",
  "Referee abandons the match due to bad weather — immediately sunny — game resumes — weather gets worse — game abandoned again",
  "Referee blows for a foul on his own echo in the empty stadium — awards a free kick to neither team",
  "Referee calls for a coin toss for a kickoff — the coin goes into the goal — he counts it",
  "Referee gives a penalty for a handball that occurred when the player had no arms in the air",
  "Referee reads out the wrong team's lineup before the match — both teams play as described — nobody corrects it",
  "Referee gets hit in the back of the head by a clearance during a VAR review — is unconscious when the review concludes",
  "Referee shows a yellow card to himself for time-wasting after a 9-minute injury stoppage",
  "Referee sends off the ball for dangerous play after it injures two players in one roll",
  "Referee is told by VAR a goal is offside — asks which player — told it is the referee himself who was in an offside position",
  "Referee gives a throw-in to both teams in the same sentence — both teams take one simultaneously",
  "Referee's assistant flag has fallen over — no flags raised the entire second half — six offside decisions missed",
  "Referee blows for offside during a penalty kick — nobody has ever heard of this rule — neither has he",
  "Referee awards a corner when the ball last touched a cloud — he is wrong about this and knows it",
  "Referee mistakenly blows the whistle twice for a free kick — one team plays on, one waits — different goals scored simultaneously",
  "Referee attempts to give a final warning to the captain but gives it to the goalkeeper who is 70 metres away",
  "Referee sends off both managers in the same motion for dissent in the same direction — both men leave immediately without protest",
];

const IMPOSSIBLE_IDEAS = [
  "Player scores from inside his own six-yard box on the full without bouncing — direct long goal from goalkeeper kick height",
  "Ball breaks the net and carries on moving — still counted as a goal when it comes back through the new hole",
  "Player scores five goals in one half with five different parts of his body — foot, knee, chest, shoulder, heel",
  "Player scores in both penalty areas in the same match — plays 45 minutes each side during a friendly — both count",
  "Goal given for a shot that goes through the post rather than between them — net pulls the post inward on impact",
  "Player breaks the all-time international goals record in his first ever international game with a single hattrick",
  "Goal scored while the scorer is technically off the pitch — he had been substituted but wasn't told",
  "Player scores with a shot that is definitively proven to have gone out of play before returning — ruled in",
  "Winning goal in a cup final scored in the 121st minute with the referee's whistle already in his mouth",
  "Goal scored with a ball that is simultaneously on the goal line and 1 metre out — two tracking systems disagree",
  "Player scores from a free kick so far from goal that no precedent exists for the distance in official records",
  "Ball is heading wide by 3 metres but swings back completely at the last moment — goalkeeper had already moved",
  "Goal scored by a player on crutches who entered the pitch to receive medical treatment — ball fell to him",
  "Corner kick goes directly in without touching anyone — deemed a goal — the defending team had formed a wall",
  "Player scores a penalty with the wrong foot by accident and it goes in the same corner his right foot would have targeted",
  "Goalkeeper scores directly from a goal kick in a match where the opposition goalkeeper also scores — both teams win",
  "Player scores a hat-trick in a match where he also scores three own goals — coach considers a substitution",
  "Free kick taken from outside the stadium perimeter after overhit — ball re-enters through spectator gate — goal stands",
  "Goal scored from a kick-off that bounces once and goes in — goalkeeper was celebrating the previous goal",
  "Both teams score in the same second of injury time from opposite ends — the result is a draw — both goals stand",
  "Player scores a goal while being red-carded — goal is allowed, card is allowed, he is escorted off celebrating",
  "Goalkeeper makes a 100-metre run to take a corner and scores directly from it — run was not noticed",
  "Player with a dislocated shoulder scores a diving header in the 119th minute — shoulder relocates on impact",
  "Ball hits both corner flags before going in — no rule covers this — UEFA forms a committee",
  "Player scores from a restart nobody called — picks up the ball after it goes out, takes a quick throw and scores",
];

const HISTORICAL_WHATIF_IDEAS = [
  "What if Maradona's Hand of God goal had been called back — Argentina don't win in 1986 and it reshapes three decades of football",
  "What if the 1970 Brazil squad had played the 2006 Brazil squad — the match that never happened but should have",
  "What if Ronaldo (the original) had not been injured before the 1998 World Cup final — does Brazil beat France?",
  "What if England had won the 1990 World Cup — the next 30 years of football completely unwritten",
  "What if Pelé had played in Europe — does Brazilian football become the dominant tactical system of the 20th century?",
  "What if the 1966 World Cup final had been replayed with modern VAR — does Geoff Hurst's second goal stand?",
  "What if Di Stefano had played for Argentina at the World Cup — history's greatest team that was never assembled",
  "What if the 1974 Netherlands squad had won the World Cup — do they change the format of football forever?",
  "What if Zinedine Zidane had not headbutted Materazzi — France win the 2006 World Cup and Zidane retires as champion",
  "What if Messi had joined Man City at 12 instead of Barcelona — does the same player exist?",
  "What if Roberto Baggio had scored his penalty in 1994 — what does his legacy become instead?",
  "What if Garrincha and Pelé had played different positions in 1958 — do both become legends or does one sacrifice?",
  "What if Ajax had won the 1995 Champions League final and built the squad into a dynasty — do modern tactics exist?",
  "What if the Busby Babes had survived the Munich air disaster — do Manchester United define the 1960s instead of Celtic?",
  "What if Ronaldo R9 had been fully fit for the 2002 World Cup knockout stage — how dominant does Brazil become?",
  "What if England had qualified for the 1994 World Cup — does Graham Taylor's England survive?",
  "What if Colombia had beaten the USA in 1994 — does Andrés Escobar's story end differently?",
  "What if Ronaldinho had stayed at Barcelona another three years — does Messi develop in his shadow or step into it?",
  "What if Beckham's red card against Argentina in 1998 had not happened — does England reach the semi-finals?",
  "What if France had lost in the 2000 European final — does Zidane retire earlier?",
  "What if Germany had lost the 1954 World Cup final — does the Miracle of Bern still define a generation?",
  "What if the Soviet Union had entered every World Cup they boycotted — does world football geography change?",
  "What if Cruyff had played in the 1978 World Cup final instead of retiring from international football — Netherlands win it?",
  "What if the 2010 World Cup golden boot race had ended differently — does Spain still dominate the decade?",
  "What if Messi and Ronaldo had switched clubs at 24 — does Ronaldo win six Ballon d'Ors at Barca instead?",
  "What if Africa had been given more World Cup places in 1982 — which player or nation changed football forever?",
  "What if Italy had qualified for the 2018 World Cup — does the tournament result change or does the bracket simply shift?",
  "What if the 2020 Euro final had been played in Rome instead of London — does Italy still win?",
  "What if Ronaldo's bicycle kick against Juventus had been scored in a World Cup final instead — does it become the greatest goal ever recorded?",
  "What if the 2022 World Cup had used the original host nation and not moved — does Messi still win it?",
];

const DEFAULT_IDEAS = [
  "Player scores a goal and then immediately argues it was offside and tries to cancel his own celebration",
  "Substitute comes on in the 89th minute and immediately scores, scores again in 90+5, gets sent off in 90+8",
  "Entire team performs an offside trap so perfectly that every single player on the opposition is caught simultaneously",
  "Player scores four goals — all disallowed — team still wins 1-0 through an accidental deflection in the 93rd",
  "Two players from opposing teams score at exactly the same moment from opposite ends — match officially continues",
  "Player celebrates a non-existent goal after the ball bounces off the post — the actual goal comes 8 seconds later",
  "Team plays the entire second half with ten men after being given the wrong substitution order",
  "Player scores from a free kick that was awarded against him — referee gave it to the wrong team by accident",
  "Entire squad trains in completely silence for 90 minutes then wins 4-0 — manager refuses to explain it",
  "Ball gets stuck in the roof netting and the resulting drop ball leads directly to the winning goal",
  "Player gets fouled in the box — insists on taking the penalty himself — misses — scores the rebound — referee disallows rebound",
  "Set piece routine involves every single player on the pitch including the goalkeeper — it works first time",
  "Player celebrates every touch during warm-up — becomes distracting — opposition complains — it's allowed",
  "Half-time team talk leaks to the media — it consists entirely of the word 'yes' repeated 14 times",
  "Manager sends instructions onto the pitch via a ball boy — ball boy interprets them incorrectly — it still works",
  "Player scores with his eyes closed, claims he had a vision, team goes along with it in the post-match interviews",
  "Corner kick taken so slowly the wind changes direction — three times — before it arrives in the box",
  "Player scores with his standing foot while jumping to avoid a tackle — neither foot appears intentional",
  "Ball boy returns the wrong ball to play — it is rounder — faster — team scores immediately — nothing is done",
  "Player runs from his own penalty area to celebrate a teammate's goal — sprinting — misses the celebration — runs back",
  "Team wears wrong-colour socks — referee notices in the 63rd minute — they change one sock each to comply",
  "Goalkeeper takes a goal kick and scores with it — claims he was aiming for the winger — nobody believes him",
  "Player scores a screamer and immediately forgets how — never reproduces it — coaches spend three seasons trying",
  "Commentator predicts the exact scoreline before kickoff — correctly — retires immediately after",
  "Player has never scored a penalty in training — takes the World Cup-winning penalty — scores — never takes another one",
  "Team keeps a clean sheet using only three defenders — full-backs are both playing as strikers — nobody explains why",
  "Ball is slightly deflated — nobody notices until it has crossed the line — goal allowed after 40-minute debate",
  "Player scores on his debut, his second game, and his third — then goes 47 consecutive games without a goal",
  "Own goal brings a team level at 3-3 — they then score four more — the own goal was crucial — nobody admits it",
  "Player refuses to celebrate and just walks back to the centre circle — his team scores seven that game",
];

// ─── helpers ─────────────────────────────────────────────────────────────────

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

function shuffled<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

// Topic-aware hook selection: pull from the most contextually relevant subset first
function pickHook(lower: string): string {
  if (lower.includes("world cup") || lower.includes("final")) {
    return pickRandom(HOOKS.slice(0, 7).concat(HOOKS.slice(14, 20)));
  }
  if (lower.includes("goalkeeper") || lower.includes("keeper")) {
    return pickRandom(HOOKS.slice(28, 36));
  }
  if (lower.includes("brainrot") || lower.includes("chaos")) {
    return pickRandom(HOOKS.slice(44, 60));
  }
  if (lower.includes("messi") || lower.includes("ronaldo")) {
    return pickRandom(HOOKS.slice(30, 44));
  }
  return pickRandom(HOOKS);
}

function pickTitle(lower: string): string {
  if (lower.includes("messi")) return pickRandom(TITLE_TEMPLATES.slice(49, 56));
  if (lower.includes("ronaldo")) return pickRandom(TITLE_TEMPLATES.slice(52, 58));
  if (lower.includes("goalkeeper")) return pickRandom(TITLE_TEMPLATES.slice(36, 42));
  if (lower.includes("world cup") || lower.includes("final")) return pickRandom(TITLE_TEMPLATES.slice(30, 36));
  if (lower.includes("champion")) return pickRandom(TITLE_TEMPLATES.slice(24, 30));
  if (lower.includes("brainrot") || lower.includes("chaos")) return pickRandom(TITLE_TEMPLATES.slice(42, 49));
  return pickRandom(TITLE_TEMPLATES);
}

function buildHashtags(input: string): string[] {
  const tags = new Set(BASE_HASHTAGS);
  const lower = input.toLowerCase();
  for (const [kw, extra] of Object.entries(HASHTAG_POOLS)) {
    if (
      lower.includes(kw) ||
      (kw === "champions" && lower.includes("champion")) ||
      (kw === "goal" && lower.includes("goal")) ||
      (kw === "historical" && (lower.includes("history") || lower.includes("what if")))
    ) {
      extra.forEach((t) => tags.add(t));
    }
  }
  return Array.from(tags).slice(0, 14);
}

// More varied cinematic prompts — each type has 3 flavours
const CINEMATIC_STYLES = [
  "ESPN/Sky Sports live broadcast, slow-motion instant replay, dramatic commentary, sweeping aerial stadium shots, dynamic zoom, lens flares on floodlights, emotional close-ups",
  "BBC Match of the Day documentary style, richly graded pitch-level footage, wide establishing stadium shots, player tracking cam, editorial colour science",
  "Amazon Prime all-or-nothing style, intimately lit, locker-room tension aesthetics, handheld camera naturalism, telephoto compression, pre-match shadows",
];
const BRAINROT_STYLES = [
  "chaotic meme energy, surreal internet culture aesthetic, hyperspeed edit cuts, glitch transitions, dopamine-hit pacing, neon colour grading, reality-bending chaos",
  "TikTok vertical crop composition, zoom-punch cuts, loud crowd audio, oversaturated colour, spinning text overlay, maximum scroll-stopping energy",
  "viral brainrot chaos aesthetic, absurd physics, compression artefacts as style, distorted crowd audio, 4× speed alternating with sudden freeze-frames",
];
const REALISTIC_STYLES = [
  "documentary-grade realism, official FIFA World Cup broadcast look, natural fluid motion, authentic crowd wave reactions, pitch-level perspective, journalism-quality sports photography, golden hour stadium lighting",
  "photojournalist style, grain texture, candid player expressions, 200mm telephoto compression, unscripted moments, deep-shadow stadium tunnels, raw emotional authenticity",
  "National Geographic sports edition, extreme close-up of grass blades, sweat particles in super-slow-motion, 1000fps phantom camera, biometric heart-rate visual overlay, absolute silence before the crowd erupts",
];

function buildVariantPrompts(input: string): ContentPack["promptVariants"] {
  const base = `${input.trim()}, ${CORE}`;
  return [
    {
      type: "cinematic_broadcast",
      label: "Cinematic Broadcast",
      prompt: `${base}, ${pickRandom(CINEMATIC_STYLES)}`,
    },
    {
      type: "viral_brainrot_chaos",
      label: "Viral Brainrot Chaos",
      prompt: `${base}, ${pickRandom(BRAINROT_STYLES)}`,
    },
    {
      type: "hyper_realistic_world_cup",
      label: "Hyper-Realistic World Cup",
      prompt: `${base}, ${pickRandom(REALISTIC_STYLES)}`,
    },
  ];
}

function makePack(input: string): ContentPack {
  const lower = input.toLowerCase();
  return {
    title: pickTitle(lower),
    hook: pickHook(lower),
    hashtags: buildHashtags(input),
    promptVariants: buildVariantPrompts(input),
  };
}

// ─── Idea pool selection & blending ──────────────────────────────────────────

function getPrimaryPool(topic: string): string[] {
  const l = topic.toLowerCase();
  if (l.includes("messi") || l.includes("leo")) return MESSI_IDEAS;
  if (l.includes("ronaldo") || l.includes("cr7")) return RONALDO_IDEAS;
  if (l.includes("champions league") || l.includes("ucl") || l.includes("champions")) return CHAMPIONS_IDEAS;
  if (l.includes("world cup") || l.includes("worldcup") || l.includes("fifa")) return WORLDCUP_IDEAS;
  if (l.includes("goalkeeper") || l.includes("goalie") || l.includes("keeper")) return GOALKEEPER_IDEAS;
  if (l.includes("brainrot") || l.includes("surreal") || l.includes("absurd") || l.includes("chaos")) return BRAINROT_IDEAS;
  if (l.includes("crazy goal") || l.includes("crazygol") || l.includes("screamer") || l.includes("wonder goal")) return CRAZYGOLS_IDEAS;
  if (l.includes("fan") || l.includes("invasion") || l.includes("pitch invasion")) return FAN_INVASION_IDEAS;
  if (l.includes("referee") || l.includes("ref ") || l.includes("var")) return REFEREE_IDEAS;
  if (l.includes("impossible") || l.includes("unbelievable")) return IMPOSSIBLE_IDEAS;
  if (l.includes("history") || l.includes("what if") || l.includes("historical")) return HISTORICAL_WHATIF_IDEAS;
  return DEFAULT_IDEAS;
}

// Return a secondary pool that complements the primary — avoids returning the same pool twice
function getSecondaryPool(primary: string[]): string[] {
  const all = [WORLDCUP_IDEAS, CRAZYGOLS_IDEAS, IMPOSSIBLE_IDEAS, GOALKEEPER_IDEAS, BRAINROT_IDEAS, DEFAULT_IDEAS];
  const others = all.filter((p) => p !== primary);
  return pickRandom(others);
}

// ─── Batch variation strings ──────────────────────────────────────────────────
// 100 diverse cinematic variations for batch generation
const BATCH_VARIATIONS = [
  // Camera angles
  "from the goalkeeper's perspective — first person view",
  "aerial drone circling the stadium at golden hour",
  "pitch-level wide angle — blades of grass in foreground",
  "telephoto compression shot from opposite end of stadium",
  "handheld documentary cam running alongside the player",
  "helmet cam on the decisive player",
  "broadcast multi-angle replay split screen",
  "VAR review screen POV — analyst's desk perspective",
  "goalpost camera — ball visible coming toward lens",
  "corner flag camera — low and wide",
  "steward's vantage from tunnel entrance",
  "manager close-up — technical area drama",
  "substitutes bench reaction — bench players only",
  "opposite dugout reaction — opposition seeing it live",
  "press photographer pit — burst mode silhouettes",
  "stadium roof aerial — 80,000 fans from above",
  // Atmosphere / mood
  "midnight Champions League final atmosphere",
  "rain-soaked pitch in driving storm",
  "golden hour warm stadium light",
  "fog covering the pitch at pitch level",
  "snow on the touchlines — winter classic",
  "floodlit night game — pure artificial drama",
  "sun setting directly behind the goal",
  "empty stadium echo — pandemic-era atmosphere",
  "standing ovation stadium wave starting from lower tier",
  "stadium going dark — power cut moment",
  "post-match confetti still falling",
  "trophy ceremony light — golden spotlights",
  // Player states
  "celebration deep zoom — the exact face in that moment",
  "before the shot — the last moment before contact",
  "slow motion contact frame — 1000fps on impact",
  "net ripple maximum zoom — fabric physics only",
  "eyes-closed shot — player has no idea it went in",
  "wrong-celebration version — celebrating the wrong thing",
  "stunned silence version — team didn't expect this",
  "emotional collapse version — player falls to knees",
  "shirt removal celebration — chaos erupts",
  "teammate pile-on — underneath the pile view",
  // Edit styles
  "black and white with single colour highlight",
  "retro 1980s VHS broadcast filter",
  "desaturated except for the ball — tracked in colour",
  "extreme slow motion — 4 seconds takes 40 on screen",
  "hyperspeed cut version — entire 90 minutes in 60 seconds",
  "looping GIF aesthetic — 3-second perfect loop",
  "heatmap overlay — player movement trails visible",
  "tactical overhead map — positions visible",
  "glitch art transition style",
  "neon colour grading — cyberpunk stadium version",
  "documentary chapter card opening — title card and all",
  "vintage film grain simulation",
  "broadcast graphics version — live scoreboard, logos",
  "ball tracking line visible throughout",
  // Emotional narratives
  "last game of career version",
  "first professional game version — debut nerves visible",
  "comeback from injury version — emotional return",
  "dedicate to deceased relative — tribute armband",
  "underdog story version — nobody believed version",
  "legend versus the youngster",
  "captain taking responsibility version",
  "missed the previous penalty — redemption version",
  "17-year-old debut version — too young to fear",
  "37-year-old last tournament version — time running out",
  // Tournament context
  "extra time golden goal moment — sudden death",
  "group stage elimination — had to score to stay in",
  "semi-final pressure — one game from the final",
  "the final itself — nothing bigger exists",
  "penalty shootout — one miss ends it all",
  "added time winner — board showed 90+5 when it went in",
  "opening ceremony final whistle chaos",
  "trophy lift aftermath — player still in kit with medal",
  "post-match tunnel walk — silent losers passing winners",
  // Surreal / brainrot styles
  "brainrot chaos edit — maximum internet energy",
  "meme template aesthetic — blank stare and reaction split",
  "two realities at once — good timeline / bad timeline",
  "physics violation documentary — scientist explains it",
  "alternate universe broadcast where it doesn't go in",
  "AI commentary version — robot voice narration",
  "speedrun world record attempt version",
  "commentary in a language nobody on pitch speaks",
  "crowd noise only — no commentary — just atmosphere",
  "total silence version — crowd frozen in disbelief",
  // Stadium-specific
  "Maracanã atmosphere — Brazilian carnival backdrop",
  "Bernabeu white noise — entire Madrid stands one colour",
  "Wembley arch night — iconic silhouette backdrop",
  "Allianz Arena red glow — fortress atmosphere",
  "Anfield You'll Never Walk Alone — pre-match atmosphere",
  "World Cup opening ceremony scale — pageantry and chaos",
  "Olympic Stadium empty seats scandal context",
  "New stadium first ever event — history being made",
  // Specific production choices
  "director's cut with commentary from two decades later",
  "fan cam reaction cut — pure unfiltered supporter",
  "manager pre-match prediction confirmed on screen",
  "press conference aftermath — what they said after",
  "locker room pre-match final speech version",
  "training ground echo — this was practiced here",
  "opposition player's face in real time",
  "child in the stands watching — next generation",
  "parent watching from the stands — family moment",
  "full 360 replay — every angle in 8 seconds",
];

// ─── Provider ─────────────────────────────────────────────────────────────────

export class MockProvider implements AIProvider {
  readonly name = "mock";

  async generateContentPack(input: string): Promise<ContentPack> {
    return makePack(input);
  }

  async generateIdeas(topic: string, count: number): Promise<string[]> {
    const primary = getPrimaryPool(topic);
    const secondary = getSecondaryPool(primary);

    // Blend pools: 70% primary + 30% secondary, then deduplicate
    const blended = shuffled([...primary, ...secondary]);
    const seen = new Set<string>();
    const results: string[] = [];

    for (const idea of blended) {
      if (seen.has(idea)) continue;
      seen.add(idea);
      results.push(idea);
      if (results.length >= count) break;
    }

    // Safety fallback if count exceeds all unique ideas (very large requests)
    const tertiary = shuffled(WORLDCUP_IDEAS.concat(IMPOSSIBLE_IDEAS).concat(HISTORICAL_WHATIF_IDEAS));
    for (const idea of tertiary) {
      if (results.length >= count) break;
      if (seen.has(idea)) continue;
      seen.add(idea);
      results.push(idea);
    }

    return results.slice(0, count);
  }

  async generateBatch(input: string, count: number): Promise<ContentPack[]> {
    const vars = shuffled(BATCH_VARIATIONS);
    return Array.from({ length: count }, (_, i) => {
      const variation = vars[i % vars.length] ?? "alternative version";
      const variant = `${input} — ${variation}`;
      return makePack(variant);
    });
  }
}
