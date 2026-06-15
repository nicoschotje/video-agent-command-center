import "server-only";

import { createSupabaseServiceClient, isSupabaseConfigured } from "./server";

export function createSupabaseAdminClient() {
  return createSupabaseServiceClient();
}

export function getSupabaseAdminStatus() {
  return {
    configured: isSupabaseConfigured(),
    storageBucketConfigured: Boolean(process.env.VIDEO_STORAGE_BUCKET),
    safeDescription: isSupabaseConfigured()
      ? "Supabase admin client can be created server-side."
      : "Supabase admin client is not configured; mock storage remains active."
  };
}
