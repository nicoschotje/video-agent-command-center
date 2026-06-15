import "server-only";

import { LIVE_GENERATION_CONFIRMATION } from "@/lib/constants";

export type PreflightStatus = "ok" | "missing" | "warning" | "disabled";

export type PreflightCheck = {
  key: string;
  label: string;
  status: PreflightStatus;
  safeDescription: string;
  blocksRealGeneration: boolean;
  blocksSupabasePersistence: boolean;
  blocksDeployment: boolean;
};

export type PreflightResult = {
  checks: PreflightCheck[];
  summary: {
    activeProvider: "mock" | "openai_sora" | "unsupported";
    safeMockMode: boolean;
    readyForMockTesting: boolean;
    readyForSupabaseTesting: boolean;
    readyForRealOpenAISoraTesting: boolean;
    liveConfirmationRequired: typeof LIVE_GENERATION_CONFIRMATION;
    nextSteps: string[];
  };
};

export function checkEnvironment(env: NodeJS.ProcessEnv = process.env): PreflightResult {
  const provider = env.VIDEO_PROVIDER === "openai_sora" ? "openai_sora" : env.VIDEO_PROVIDER === "mock" || !env.VIDEO_PROVIDER ? "mock" : "unsupported";
  const realGenerationEnabled = env.ALLOW_REAL_VIDEO_GENERATION === "true";
  const openaiKeyPresent = Boolean(env.OPENAI_API_KEY);
  const soraModelOk = env.OPENAI_SORA_MODEL === "sora-2" || env.OPENAI_SORA_MODEL === "sora-2-pro";
  const supabaseUrlPresent = Boolean(env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL);
  const supabaseAnonPresent = Boolean(env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const supabaseServicePresent = Boolean(env.SUPABASE_SERVICE_ROLE_KEY);
  const storageBucketPresent = Boolean(env.VIDEO_STORAGE_BUCKET);
  const appUrlPresent = Boolean(env.NEXT_PUBLIC_APP_URL);
  const promptAgentEnabled = env.USE_OPENAI_PROMPT_AGENT === "true";

  const checks: PreflightCheck[] = [
    {
      key: "VIDEO_PROVIDER",
      label: "Video provider",
      status: provider === "unsupported" ? "warning" : "ok",
      safeDescription: provider === "unsupported" ? "Unsupported provider configured." : `Configured provider: ${provider}.`,
      blocksRealGeneration: provider !== "openai_sora",
      blocksSupabasePersistence: false,
      blocksDeployment: provider === "unsupported"
    },
    {
      key: "ALLOW_REAL_VIDEO_GENERATION",
      label: "Real video generation",
      status: realGenerationEnabled ? "warning" : "disabled",
      safeDescription: realGenerationEnabled ? "Real generation switch is enabled; live confirmation is still required." : "Real generation is disabled.",
      blocksRealGeneration: !realGenerationEnabled,
      blocksSupabasePersistence: false,
      blocksDeployment: false
    },
    {
      key: "OPENAI_API_KEY",
      label: "OpenAI API key",
      status: openaiKeyPresent ? "ok" : "missing",
      safeDescription: openaiKeyPresent ? "Configured server-side." : "Missing; real OpenAI/Sora calls cannot run.",
      blocksRealGeneration: !openaiKeyPresent,
      blocksSupabasePersistence: false,
      blocksDeployment: false
    },
    {
      key: "OPENAI_SORA_MODEL",
      label: "OpenAI Sora model",
      status: soraModelOk ? "ok" : "warning",
      safeDescription: soraModelOk ? `Configured model: ${env.OPENAI_SORA_MODEL}.` : "Use sora-2 or sora-2-pro.",
      blocksRealGeneration: !soraModelOk,
      blocksSupabasePersistence: false,
      blocksDeployment: false
    },
    {
      key: "NEXT_PUBLIC_SUPABASE_URL",
      label: "Supabase URL",
      status: supabaseUrlPresent ? "ok" : "missing",
      safeDescription: supabaseUrlPresent ? "Configured." : "Missing; Supabase persistence is optional and disabled.",
      blocksRealGeneration: false,
      blocksSupabasePersistence: !supabaseUrlPresent,
      blocksDeployment: false
    },
    {
      key: "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      label: "Supabase anon key",
      status: supabaseAnonPresent ? "ok" : "missing",
      safeDescription: supabaseAnonPresent ? "Configured as public anon key." : "Missing; browser Supabase access is disabled.",
      blocksRealGeneration: false,
      blocksSupabasePersistence: !supabaseAnonPresent,
      blocksDeployment: false
    },
    {
      key: "SUPABASE_SERVICE_ROLE_KEY",
      label: "Supabase service role key",
      status: supabaseServicePresent ? "ok" : "missing",
      safeDescription: supabaseServicePresent ? "Configured server-side." : "Missing; server persistence uses mock storage.",
      blocksRealGeneration: false,
      blocksSupabasePersistence: !supabaseServicePresent,
      blocksDeployment: false
    },
    {
      key: "VIDEO_STORAGE_BUCKET",
      label: "Video storage bucket",
      status: storageBucketPresent ? "ok" : "missing",
      safeDescription: storageBucketPresent ? "Configured." : "Missing; generated media storage is not configured.",
      blocksRealGeneration: false,
      blocksSupabasePersistence: !storageBucketPresent,
      blocksDeployment: false
    },
    {
      key: "NEXT_PUBLIC_APP_URL",
      label: "App URL",
      status: appUrlPresent ? "ok" : "warning",
      safeDescription: appUrlPresent ? "Configured." : "Missing; set this for deployed callbacks, links, and QA docs.",
      blocksRealGeneration: false,
      blocksSupabasePersistence: false,
      blocksDeployment: !appUrlPresent
    },
    {
      key: "USE_OPENAI_PROMPT_AGENT",
      label: "OpenAI prompt agent",
      status: promptAgentEnabled ? "warning" : "disabled",
      safeDescription: promptAgentEnabled ? "Prompt agent requested; it still falls back when credentials are unavailable." : "Deterministic prompt planner is active.",
      blocksRealGeneration: false,
      blocksSupabasePersistence: false,
      blocksDeployment: false
    }
  ];

  const readyForSupabaseTesting = supabaseUrlPresent && supabaseAnonPresent && supabaseServicePresent && storageBucketPresent;
  const readyForRealOpenAISoraTesting =
    provider === "openai_sora" && realGenerationEnabled && openaiKeyPresent && soraModelOk;

  return {
    checks,
    summary: {
      activeProvider: provider,
      safeMockMode: provider === "mock" && !realGenerationEnabled,
      readyForMockTesting: provider === "mock",
      readyForSupabaseTesting,
      readyForRealOpenAISoraTesting,
      liveConfirmationRequired: LIVE_GENERATION_CONFIRMATION,
      nextSteps: buildNextSteps({
        provider,
        realGenerationEnabled,
        openaiKeyPresent,
        soraModelOk,
        readyForSupabaseTesting,
        appUrlPresent
      })
    }
  };
}

function buildNextSteps(input: {
  provider: "mock" | "openai_sora" | "unsupported";
  realGenerationEnabled: boolean;
  openaiKeyPresent: boolean;
  soraModelOk: boolean;
  readyForSupabaseTesting: boolean;
  appUrlPresent: boolean;
}) {
  const steps: string[] = [];

  if (input.provider === "mock") {
    steps.push("Continue mock testing. No paid video API calls can run in this mode.");
  }

  if (input.provider !== "openai_sora") {
    steps.push("Set VIDEO_PROVIDER=openai_sora only when preparing a live Sora test.");
  }

  if (!input.realGenerationEnabled) {
    steps.push("Keep ALLOW_REAL_VIDEO_GENERATION=false until mock flow, dry run, and approvals pass.");
  }

  if (!input.openaiKeyPresent) {
    steps.push("Add OPENAI_API_KEY only to .env.local or hosting secrets when ready for live testing.");
  }

  if (!input.soraModelOk) {
    steps.push("Set OPENAI_SORA_MODEL to sora-2 or sora-2-pro.");
  }

  if (!input.readyForSupabaseTesting) {
    steps.push("Configure Supabase URL, anon key, service role key, and VIDEO_STORAGE_BUCKET for persistence testing.");
  }

  if (!input.appUrlPresent) {
    steps.push("Set NEXT_PUBLIC_APP_URL for deployment readiness.");
  }

  steps.push(`Use the typed confirmation ${LIVE_GENERATION_CONFIRMATION} only for intentional live generation.`);

  return steps;
}
