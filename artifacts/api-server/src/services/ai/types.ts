export type PromptVariantType =
  | "cinematic_broadcast"
  | "viral_brainrot_chaos"
  | "hyper_realistic_world_cup";

export interface PromptVariant {
  type: PromptVariantType;
  label: string;
  prompt: string;
}

export interface ContentPack {
  title: string;
  hook: string;
  hashtags: string[];
  promptVariants: PromptVariant[];
}

export interface AIProvider {
  readonly name: string;
  generateContentPack(input: string): Promise<ContentPack>;
  generateIdeas(topic: string, count: number): Promise<string[]>;
  generateBatch(input: string, count: number): Promise<ContentPack[]>;
}

export class AIProviderError extends Error {
  constructor(
    public readonly provider: string,
    message: string,
    public readonly cause?: unknown,
  ) {
    super(`[${provider}] ${message}`);
    this.name = "AIProviderError";
  }
}

export class AIConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AIConfigError";
  }
}
