import type { VideoJobStatus, VideoSize } from "@/lib/types";

export type VideoProviderName = "mock" | "openai_sora" | "runway";

export type ProviderMode = "mock" | "production";

export type CreateVideoJobInput = {
  videoId: string;
  promptId: string;
  title: string;
  finalPrompt: string;
  approved: boolean;
  durationSeconds: number;
  size: VideoSize;
  referenceImageUrl?: string;
  model?: "mock-video-v1" | "sora-2" | "sora-2-pro";
  liveGenerationConfirmation?: string;
};

export type ProviderVideoJob = {
  provider: VideoProviderName;
  providerJobId: string;
  status: VideoJobStatus | "failed";
  model: string;
  outputUrl?: string;
  thumbnailUrl?: string;
  errorMessage?: string;
  raw?: unknown;
};

export type ProviderJobStatus = {
  providerJobId: string;
  status: VideoJobStatus | "failed";
  outputUrl?: string;
  thumbnailUrl?: string;
  errorMessage?: string;
  raw?: unknown;
};

export interface VideoProvider {
  readonly id: VideoProviderName;
  readonly displayName: string;
  readonly mode: ProviderMode;
  createVideoJob(input: CreateVideoJobInput): Promise<ProviderVideoJob>;
  getVideoJobStatus(providerJobId: string): Promise<ProviderJobStatus>;
  downloadVideo?(providerJobId: string): Promise<Blob | ArrayBuffer>;
}

export class VideoProviderError extends Error {
  constructor(
    message: string,
    readonly code:
      | "UNKNOWN_PROVIDER"
      | "REAL_GENERATION_DISABLED"
      | "MISSING_OPENAI_API_KEY"
      | "APPROVAL_REQUIRED"
      | "LIVE_CONFIRMATION_REQUIRED"
      | "UNSUPPORTED_PROVIDER"
      | "PROVIDER_REQUEST_FAILED"
      | "UNSUPPORTED_VIDEO_PARAMETER"
  ) {
    super(message);
    this.name = "VideoProviderError";
  }
}
