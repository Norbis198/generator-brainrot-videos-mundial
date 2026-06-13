export const PROMPT_VERSION = "v1";

export const SYSTEM_PROMPT = `You are a world-class creator of viral football/soccer short-form video content for TikTok and YouTube Shorts.
You specialize in World Cup moments, legendary player scenarios, absurd football situations, AI brainrot video prompts, and viral sports content.
You ALWAYS respond with valid raw JSON only. No markdown, no code fences, no explanations, no extra text before or after the JSON.`;

export function buildContentPackPrompt(input: string): string {
  return `Generate a viral football content pack for this idea: "${input}"

Return ONLY this exact JSON object with no other text:
{
  "title": "A clickable 6-12 word title optimized for YouTube Shorts/TikTok. Emotional or curiosity-driven.",
  "hook": "A 1-2 second opening hook, max 12 words. Curiosity-driven and attention-grabbing.",
  "hashtags": ["#football", "#worldcup", "#viral", "#shorts", "#soccer", "#aivideo", "#sportsedit", "#brainrot"],
  "promptVariants": [
    {
      "type": "cinematic_broadcast",
      "label": "Cinematic Broadcast",
      "prompt": "Highly specific cinematic broadcast prompt for this idea. Ultra realistic, football stadium crowd, cinematic lighting, broadcast camera angles, 8k detail, ESPN/Sky Sports live broadcast style, slow motion replay, dramatic commentary atmosphere, elite sports footage quality."
    },
    {
      "type": "viral_brainrot_chaos",
      "label": "Viral Brainrot Chaos",
      "prompt": "Highly specific brainrot chaos prompt for this idea. Ultra realistic, football stadium crowd, 8k detail, chaotic meme energy, absurd physics-defying moments, hyperspeed edit cuts, viral shock factor, glitch transitions, maximum chaos energy."
    },
    {
      "type": "hyper_realistic_world_cup",
      "label": "Hyper-Realistic World Cup",
      "prompt": "Highly specific World Cup documentary prompt for this idea. Ultra realistic, football stadium crowd, cinematic lighting, 8k detail, official FIFA World Cup broadcast look, natural fluid motion, authentic crowd reactions, pitch-level camera."
    }
  ]
}

Make the title, hook, and all three prompt variants highly specific and vivid for: "${input}"`;
}

export function buildIdeasPrompt(topic: string, count: number): string {
  return `Generate ${count} unique viral football short-form video ideas about: "${topic}"

Rules:
- Each idea is a single vivid sentence (max 15 words)
- Be specific: include player names, stadium moments, and exact scenarios
- Mix: legendary moments, absurd situations, brainrot chaos, World Cup drama, impossible goals
- Make them feel like something you would stop scrolling to watch

Return ONLY this JSON object:
{
  "ideas": ["idea one here", "idea two here", "idea three here"]
}

Generate exactly ${count} ideas about: "${topic}"`;
}

export function buildBatchPrompt(input: string, count: number): string {
  return `Generate ${count} unique viral football content packs for this base idea: "${input}"

Each pack must have a DIFFERENT angle, style, emotional beat, or narrative perspective on the same idea.

Return ONLY this JSON object:
{
  "packs": [
    {
      "title": "...",
      "hook": "...",
      "hashtags": ["#football", "#viral", "#worldcup", "#shorts"],
      "promptVariants": [
        { "type": "cinematic_broadcast", "label": "Cinematic Broadcast", "prompt": "..." },
        { "type": "viral_brainrot_chaos", "label": "Viral Brainrot Chaos", "prompt": "..." },
        { "type": "hyper_realistic_world_cup", "label": "Hyper-Realistic World Cup", "prompt": "..." }
      ]
    }
  ]
}

Generate exactly ${count} distinct packs. Vary the emotional angle and narrative hook for each.`;
}
