import "server-only";

import { LIVE_GENERATION_CONFIRMATION } from "@/lib/constants";
import type { CreateVideoJobInput, ProviderJobStatus, ProviderVideoJob, VideoProvider } from "./types";
import { VideoProviderError } from "./types";

const openaiVideosEndpoint = "https://api.openai.com/v1/videos";
const allowedSoraSizes = new Set(["720x1280", "1280x720", "1024x1792", "1792x1024"]);
const allowedSoraSeconds = new Set([4, 8, 12]);

export class OpenAISoraProvider implements VideoProvider {
  readonly id = "openai_sora";
  readonly displayName = "OpenAI Sora";
  readonly mode = "production";

  async createVideoJob(input: CreateVideoJobInput): Promise<ProviderVideoJob> {
    assertOpenAISoraAllowed(input);

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new VideoProviderError("OPENAI_API_KEY is required for OpenAI Sora generation.", "MISSING_OPENAI_API_KEY");
    }

    const body = new FormData();
    body.set("model", input.model === "sora-2-pro" ? "sora-2-pro" : "sora-2");
    body.set("prompt", input.finalPrompt);
    body.set("seconds", String(input.durationSeconds));
    body.set("size", input.size);

    // The current Videos API accepts image inputs, but exact SDK convenience methods may change.
    // Keep provider-specific request construction isolated here so this can be replaced safely.
    if (input.referenceImageUrl) {
      body.set("reference_image_url", input.referenceImageUrl);
    }

    const response = await fetch(openaiVideosEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`
      },
      body
    });

    const payload = (await response.json().catch(() => null)) as OpenAIVideoResponse | null;

    if (!response.ok || !payload?.id) {
      throw new VideoProviderError(
        payload?.error?.message ?? "OpenAI Sora video request failed.",
        "PROVIDER_REQUEST_FAILED"
      );
    }

    return {
      provider: this.id,
      providerJobId: payload.id,
      status: mapOpenAIStatus(payload.status),
      model: payload.model ?? String(input.model ?? "sora-2"),
      errorMessage: payload.error?.message,
      raw: payload
    };
  }

  async getVideoJobStatus(providerJobId: string): Promise<ProviderJobStatus> {
    if (process.env.ALLOW_REAL_VIDEO_GENERATION !== "true") {
      throw new VideoProviderError("Real video status refresh is disabled.", "REAL_GENERATION_DISABLED");
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new VideoProviderError("OPENAI_API_KEY is required for OpenAI Sora status checks.", "MISSING_OPENAI_API_KEY");
    }

    const response = await fetch(`${openaiVideosEndpoint}/${providerJobId}`, {
      headers: {
        Authorization: `Bearer ${apiKey}`
      }
    });
    const payload = (await response.json().catch(() => null)) as OpenAIVideoResponse | null;

    if (!response.ok || !payload?.id) {
      throw new VideoProviderError(
        payload?.error?.message ?? "OpenAI Sora status request failed.",
        "PROVIDER_REQUEST_FAILED"
      );
    }

    return {
      providerJobId: payload.id,
      status: mapOpenAIStatus(payload.status),
      errorMessage: payload.error?.message,
      raw: payload
    };
  }

  async downloadVideo(providerJobId: string): Promise<ArrayBuffer> {
    if (process.env.ALLOW_REAL_VIDEO_GENERATION !== "true") {
      throw new VideoProviderError("Real video download is disabled.", "REAL_GENERATION_DISABLED");
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new VideoProviderError("OPENAI_API_KEY is required for OpenAI Sora downloads.", "MISSING_OPENAI_API_KEY");
    }

    // TODO: Confirm the final download/content endpoint with live credentials before production use.
    // The Videos API surface is deprecated, so keep download behavior isolated and replaceable.
    const response = await fetch(`${openaiVideosEndpoint}/${providerJobId}/content`, {
      headers: {
        Authorization: `Bearer ${apiKey}`
      }
    });

    if (!response.ok) {
      throw new VideoProviderError("OpenAI Sora video download failed.", "PROVIDER_REQUEST_FAILED");
    }

    return response.arrayBuffer();
  }
}

function assertOpenAISoraAllowed(input: CreateVideoJobInput): void {
  if (!input.approved) {
    throw new VideoProviderError("Prompt must be approved before real video generation.", "APPROVAL_REQUIRED");
  }

  if (input.liveGenerationConfirmation !== LIVE_GENERATION_CONFIRMATION) {
    throw new VideoProviderError(
      `Live OpenAI Sora generation requires typed confirmation: ${LIVE_GENERATION_CONFIRMATION}.`,
      "LIVE_CONFIRMATION_REQUIRED"
    );
  }

  if (process.env.VIDEO_PROVIDER !== "openai_sora" || process.env.ALLOW_REAL_VIDEO_GENERATION !== "true") {
    throw new VideoProviderError("Real video generation is disabled. Use mock mode or enable all guards.", "REAL_GENERATION_DISABLED");
  }

  if (!allowedSoraSeconds.has(input.durationSeconds)) {
    throw new VideoProviderError("OpenAI Sora currently supports 4, 8, or 12 second generations.", "UNSUPPORTED_VIDEO_PARAMETER");
  }

  if (!allowedSoraSizes.has(input.size)) {
    throw new VideoProviderError("OpenAI Sora size must be one of the currently supported Videos API sizes.", "UNSUPPORTED_VIDEO_PARAMETER");
  }
}

function mapOpenAIStatus(status: OpenAIVideoResponse["status"] | undefined): ProviderJobStatus["status"] {
  if (status === "completed") return "complete";
  if (status === "in_progress") return "rendering";
  if (status === "failed") return "failed";
  return "queued";
}

type OpenAIVideoResponse = {
  id?: string;
  model?: string;
  status?: "queued" | "in_progress" | "completed" | "failed";
  error?: {
    code?: string;
    message?: string;
  };
};

export const openaiSoraProvider = new OpenAISoraProvider();
