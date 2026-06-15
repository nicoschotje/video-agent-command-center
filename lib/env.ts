import "server-only";

export type AppEnv = {
  videoProvider: "mock" | "openai_sora";
  allowRealVideoGeneration: boolean;
  openaiApiKeyConfigured: boolean;
  openaiSoraModel: "sora-2" | "sora-2-pro";
  supabaseConfigured: boolean;
};

export function getPublicAppEnv(): AppEnv {
  const provider = process.env.VIDEO_PROVIDER === "openai_sora" ? "openai_sora" : "mock";
  const model = process.env.OPENAI_SORA_MODEL === "sora-2-pro" ? "sora-2-pro" : "sora-2";

  return {
    videoProvider: provider,
    allowRealVideoGeneration: process.env.ALLOW_REAL_VIDEO_GENERATION === "true",
    openaiApiKeyConfigured: Boolean(process.env.OPENAI_API_KEY),
    openaiSoraModel: model,
    supabaseConfigured: Boolean((process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL) && process.env.SUPABASE_SERVICE_ROLE_KEY)
  };
}
