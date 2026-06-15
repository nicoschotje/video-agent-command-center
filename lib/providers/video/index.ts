import "server-only";

import { getPublicAppEnv } from "@/lib/env";
import { mockVideoProvider } from "./mockVideoProvider";
import { openaiSoraProvider } from "./openaiSoraProvider";
import type { VideoProvider, VideoProviderName } from "./types";
import { VideoProviderError } from "./types";

export function getVideoProvider(providerName: VideoProviderName = getPublicAppEnv().videoProvider): VideoProvider {
  if (providerName === "mock") {
    return mockVideoProvider;
  }

  if (providerName === "openai_sora") {
    return openaiSoraProvider;
  }

  throw new VideoProviderError(`Unsupported video provider: ${providerName}`, "UNKNOWN_PROVIDER");
}

export function listVideoProviderStatuses() {
  const env = getPublicAppEnv();

  return [
    {
      id: "mock",
      displayName: "Mock Video Provider",
      status: "ready",
      enabled: true,
      safeByDefault: true
    },
    {
      id: "openai_sora",
      displayName: "OpenAI Sora",
      status: env.videoProvider === "openai_sora" && env.allowRealVideoGeneration && env.openaiApiKeyConfigured ? "ready" : "guarded",
      enabled: env.videoProvider === "openai_sora",
      safeByDefault: false
    },
    {
      id: "runway",
      displayName: "Runway",
      status: "placeholder",
      enabled: false,
      safeByDefault: false
    }
  ] as const;
}

export type { VideoProvider, VideoProviderName } from "./types";
