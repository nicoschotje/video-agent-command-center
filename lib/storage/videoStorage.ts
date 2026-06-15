import "server-only";

import type { VideoRecord } from "@/lib/types";
import { createSupabaseAdminClient, getSupabaseAdminStatus } from "@/lib/supabase/admin";

export async function persistVideoRecord(video: VideoRecord) {
  const status = getSupabaseAdminStatus();

  if (!status.configured) {
    return {
      stored: false,
      warning: status.safeDescription,
      data: null
    };
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return {
      stored: false,
      warning: "Supabase admin client could not be created.",
      data: null
    };
  }

  const { data, error } = await supabase.from("videos").upsert(toDatabaseVideo(video)).select("*").single();

  return {
    stored: !error,
    warning: error?.message,
    data
  };
}

export async function getVideoStorageReadiness() {
  const status = getSupabaseAdminStatus();

  return {
    ...status,
    readyForVideoStorage: status.configured && status.storageBucketConfigured,
    bucket: process.env.VIDEO_STORAGE_BUCKET ? "configured" : "missing"
  };
}

function toDatabaseVideo(video: VideoRecord) {
  return {
    id: video.id,
    user_id: video.userId ?? null,
    title: video.title,
    original_brief: video.originalBrief,
    final_prompt: video.finalPrompt,
    provider: video.provider,
    model: video.model,
    duration_seconds: video.durationSeconds,
    aspect_ratio: video.aspectRatio,
    size: video.size,
    status: video.status,
    provider_job_id: video.providerJobId,
    output_url: video.outputUrl,
    thumbnail_url: video.thumbnailUrl,
    error_message: video.errorMessage,
    cost_estimate: video.costEstimate,
    metadata: video.metadata,
    approved_at: video.approvedAt,
    created_at: video.createdAt,
    updated_at: video.updatedAt
  };
}
