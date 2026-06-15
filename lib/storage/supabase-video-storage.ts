import "server-only";

import type { VideoRecord } from "@/lib/types";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

export async function insertVideoRecord(video: VideoRecord) {
  const supabase = createSupabaseServiceClient();

  if (!supabase) {
    return { data: null, error: "Supabase is not configured; using mock storage." };
  }

  const { data, error } = await supabase.from("videos").insert(toDatabaseVideo(video)).select("*").single();
  return { data, error };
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
