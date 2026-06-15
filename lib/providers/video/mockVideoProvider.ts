import "server-only";

import type { ProviderJobStatus, ProviderVideoJob, VideoProvider } from "./types";
import { VideoProviderError } from "./types";

const mockThumbs = [
  "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1497015289639-54688650d173?auto=format&fit=crop&w=900&q=80"
];

export class MockVideoProvider implements VideoProvider {
  readonly id = "mock";
  readonly displayName = "Mock Video Provider";
  readonly mode = "mock";

  async createVideoJob(input: Parameters<VideoProvider["createVideoJob"]>[0]): Promise<ProviderVideoJob> {
    if (!input.approved) {
      throw new VideoProviderError("Prompt must be approved before generating a video job.", "APPROVAL_REQUIRED");
    }

    const hash = hashString(`${input.videoId}:${input.promptId}`);

    return {
      provider: this.id,
      providerJobId: `mock-job-${hash}`,
      status: "complete",
      model: "mock-video-v1",
      outputUrl: "/mock-video-preview.mp4",
      thumbnailUrl: mockThumbs[hash % mockThumbs.length]
    };
  }

  async getVideoJobStatus(providerJobId: string): Promise<ProviderJobStatus> {
    return {
      providerJobId,
      status: "complete"
    };
  }
}

function hashString(value: string): number {
  return value.split("").reduce((hash, char) => hash + char.charCodeAt(0), 0);
}

export const mockVideoProvider = new MockVideoProvider();
