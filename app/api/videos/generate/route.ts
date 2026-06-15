import { NextResponse } from "next/server";
import { generateVideoRequestSchema } from "@/lib/api/schemas";
import { apiError } from "@/lib/api/responses";
import { LIVE_GENERATION_CONFIRMATION } from "@/lib/constants";
import { checkEnvironment } from "@/lib/preflight/checkEnvironment";
import { getVideoProvider } from "@/lib/providers/video";
import { VideoProviderError } from "@/lib/providers/video/types";
import { getVideoRecord, updateVideoRecord, upsertVideoRecord } from "@/lib/storage/video-store";
import type { VideoJob, VideoRecord } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const payload = generateVideoRequestSchema.parse(await request.json());

    if (!payload.approved || payload.prompt.status !== "approved") {
      throw new VideoProviderError("Video generation requires an approved prompt.", "APPROVAL_REQUIRED");
    }

    const existingVideo = payload.videoId ? getVideoRecord(payload.videoId) : null;
    if (existingVideo && existingVideo.status !== "awaiting_approval" && existingVideo.status !== "failed") {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_VIDEO_STATUS",
            message: "Video status must be awaiting_approval or failed before generation."
          }
        },
        { status: 409 }
      );
    }

    const provider = getVideoProvider();
    const preflight = checkEnvironment();

    if (provider.id === "openai_sora" && payload.liveGenerationConfirmation !== LIVE_GENERATION_CONFIRMATION) {
      throw new VideoProviderError(
        `Live OpenAI Sora generation requires typed confirmation: ${LIVE_GENERATION_CONFIRMATION}.`,
        "LIVE_CONFIRMATION_REQUIRED"
      );
    }

    const missingRequirements = preflight.checks
      .filter((check) => (provider.id === "openai_sora" ? check.blocksRealGeneration : false))
      .map((check) => ({
        key: check.key,
        label: check.label,
        status: check.status,
        safeDescription: check.safeDescription
      }));

    if (payload.dryRun) {
      return NextResponse.json({
        dryRun: true,
        wouldCallRealProvider: false,
        provider: provider.id,
        model: provider.id === "openai_sora" ? process.env.OPENAI_SORA_MODEL ?? "sora-2" : "mock-video-v1",
        duration: payload.durationSeconds,
        size: payload.size,
        prompt: payload.prompt.content,
        estimatedReadiness: missingRequirements.length === 0 ? "ready" : "blocked",
        missingRequirements
      });
    }

    const providerJob = await provider.createVideoJob({
      videoId: existingVideo?.id ?? `video-${crypto.randomUUID()}`,
      promptId: payload.prompt.id,
      title: payload.prompt.title,
      finalPrompt: payload.prompt.content,
      approved: payload.approved,
      durationSeconds: payload.durationSeconds,
      size: payload.size,
      referenceImageUrl: payload.referenceImageUrl,
      model: provider.id === "openai_sora" ? undefined : "mock-video-v1",
      liveGenerationConfirmation: payload.liveGenerationConfirmation
    });

    const now = new Date().toISOString();
    const video = existingVideo
      ? updateVideoRecord(existingVideo.id, {
          status: providerJob.status === "failed" ? "failed" : providerJob.status,
          provider: providerJob.provider,
          model: providerJob.model,
          providerJobId: providerJob.providerJobId,
          outputUrl: providerJob.outputUrl ?? existingVideo.outputUrl,
          thumbnailUrl: providerJob.thumbnailUrl ?? existingVideo.thumbnailUrl,
          errorMessage: providerJob.errorMessage ?? null,
          approvedAt: existingVideo.approvedAt ?? now
        })
      : upsertVideoRecord(videoFromProviderJob(payload.prompt.content, payload.durationSeconds, payload.size, providerJob, now));

    const job: VideoJob = {
      id: providerJob.providerJobId,
      promptId: payload.prompt.id,
      title: payload.prompt.title,
      provider: provider.displayName,
      status: providerJob.status === "failed" ? "queued" : providerJob.status,
      thumbnailUrl: providerJob.thumbnailUrl ?? "",
      previewUrl: providerJob.outputUrl ?? "",
      createdAt: now,
      durationSeconds: payload.durationSeconds
    };

    return NextResponse.json({ job, providerJob, video });
  } catch (error) {
    if (error instanceof VideoProviderError) {
      const status =
        error.code === "APPROVAL_REQUIRED" ||
        error.code === "REAL_GENERATION_DISABLED" ||
        error.code === "LIVE_CONFIRMATION_REQUIRED"
          ? 403
          : 400;
      return apiError(error, status);
    }

    return apiError(error);
  }
}

function videoFromProviderJob(
  finalPrompt: string,
  durationSeconds: number,
  size: VideoRecord["size"],
  providerJob: Awaited<ReturnType<ReturnType<typeof getVideoProvider>["createVideoJob"]>>,
  now: string
): VideoRecord {
  return {
    id: `video-${crypto.randomUUID()}`,
    userId: null,
    title: providerJob.providerJobId,
    originalBrief: "",
    finalPrompt,
    provider: providerJob.provider,
    model: providerJob.model,
    durationSeconds,
    aspectRatio: size.endsWith("1280") || size.endsWith("1792") || size.endsWith("1920") ? "9:16" : "16:9",
    size,
    status: providerJob.status === "failed" ? "failed" : providerJob.status,
    providerJobId: providerJob.providerJobId,
    outputUrl: providerJob.outputUrl ?? null,
    thumbnailUrl: providerJob.thumbnailUrl ?? null,
    errorMessage: providerJob.errorMessage ?? null,
    costEstimate: 0,
    metadata: {},
    approvedAt: now,
    createdAt: now,
    updatedAt: now
  };
}
