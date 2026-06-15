import { NextResponse } from "next/server";
import { LIVE_GENERATION_CONFIRMATION } from "@/lib/constants";
import { getPublicAppEnv } from "@/lib/env";
import { checkEnvironment } from "@/lib/preflight/checkEnvironment";
import { listVideoProviderStatuses } from "@/lib/providers/video";

export async function GET() {
  const preflight = checkEnvironment();

  return NextResponse.json({
    env: getPublicAppEnv(),
    providers: listVideoProviderStatuses(),
    preflight: preflight.summary,
    promptAgent: {
      enabled: process.env.USE_OPENAI_PROMPT_AGENT === "true",
      model: process.env.OPENAI_PROMPT_AGENT_MODEL ?? "gpt-5.5"
    },
    dryRun: {
      available: true,
      liveConfirmationRequired: LIVE_GENERATION_CONFIRMATION
    },
    warnings: [
      "Mock mode is safe and does not call paid video APIs.",
      "Real generation requires provider selection, ALLOW_REAL_VIDEO_GENERATION=true, OPENAI_API_KEY, and prompt approval.",
      "Sora 2 / Videos API is deprecated and the provider is intentionally replaceable."
    ]
  });
}
