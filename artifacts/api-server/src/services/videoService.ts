interface VideoResult {
  videoUrl: string | null;
  status: "mock" | "pending" | "ready" | "error";
  message: string;
}

export async function generateVideo(prompt: string): Promise<VideoResult> {
  const apiKey = process.env["VIDEO_API_KEY"];
  const provider = process.env["VIDEO_PROVIDER"];

  if (!apiKey || !provider) {
    return {
      videoUrl: null,
      status: "mock",
      message:
        "Video generation is in mock mode. Set VIDEO_API_KEY and VIDEO_PROVIDER in your .env to connect a real text-to-video API (Luma, Runway, Replicate, Fal.ai).",
    };
  }

  return {
    videoUrl: null,
    status: "pending",
    message: `Video generation queued with provider: ${provider}. Implement the API call in videoService.ts to connect your chosen provider.`,
  };
}
