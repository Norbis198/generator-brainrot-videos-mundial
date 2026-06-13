const CORE_ELEMENTS =
  "ultra realistic, football stadium crowd, cinematic lighting, broadcast camera angles, 8k detail, emotional reaction, fast paced action, viral short format";

export function enhancePrompt(input: string): string {
  return `${input.trim()}, ${CORE_ELEMENTS}`;
}

export function buildPromptVariants(
  input: string,
): Array<{ type: string; label: string; prompt: string }> {
  const base = enhancePrompt(input);

  return [
    {
      type: "cinematic_broadcast",
      label: "Cinematic Broadcast",
      prompt: `${base}, ESPN live broadcast style, slow motion instant replay, dramatic sports commentary atmosphere, elite professional sports footage quality, sweeping stadium aerial shots, dynamic zoom cuts, lens flares on stadium lights`,
    },
    {
      type: "viral_brainrot_chaos",
      label: "Viral Brainrot Chaos",
      prompt: `${base}, chaotic meme energy, absurd physics-defying moments, surreal internet culture aesthetic, hyperspeed edit cuts, viral short style with shock factor, glitch transitions, dopamine-hit pacing, maximum chaos energy`,
    },
    {
      type: "hyper_realistic_world_cup",
      label: "Hyper-Realistic World Cup",
      prompt: `${base}, documentary-grade realism, official FIFA World Cup broadcast look, natural fluid motion, authentic crowd wave reactions, pitch-level camera perspective, real stadium atmosphere, journalism-quality sports photography`,
    },
  ];
}

export function buildSelectedPrompt(input: string): string {
  const variants = buildPromptVariants(input);
  const scores: number[] = variants.map((v) => {
    if (v.type === "hyper_realistic_world_cup") return 3;
    if (v.type === "cinematic_broadcast") return 2;
    return 1;
  });
  const max = Math.max(...scores);
  const bestIndex = scores.indexOf(max);
  return variants[bestIndex].prompt;
}
