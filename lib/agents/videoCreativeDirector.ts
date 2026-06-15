import "server-only";

import { z } from "zod";
import type { PromptPlan, VideoBrief } from "@/lib/types";
import { buildPromptPlan } from "@/lib/video-workflow";

const promptPlanSchema = z.object({
  title: z.string(),
  finalPrompt: z.string(),
  suggestedProvider: z.enum(["mock", "openai_sora"]),
  suggestedModel: z.enum(["mock-video-v1", "sora-2", "sora-2-pro"]),
  durationSeconds: z.number().int(),
  aspectRatio: z.enum(["16:9", "9:16", "1:1"]),
  size: z.enum(["1280x720", "720x1280", "1024x1024", "1792x1024", "1024x1792", "1920x1080", "1080x1920"]),
  styleNotes: z.string(),
  cameraDirection: z.string(),
  lighting: z.string(),
  negativeConstraints: z.array(z.string()),
  safetyNotes: z.array(z.string()),
  estimatedCostLabel: z.string()
});

export async function planVideoCreativeDirection(brief: VideoBrief): Promise<PromptPlan> {
  const fallback = buildPromptPlan(brief);

  if (process.env.USE_OPENAI_PROMPT_AGENT !== "true" || !process.env.OPENAI_API_KEY) {
    return promptPlanSchema.parse(fallback);
  }

  // TODO: Wire the OpenAI Agents SDK here after credentials are available for live validation.
  // Requirements when added:
  // - never call video generation from this prompt-planning step
  // - validate model output with promptPlanSchema
  // - fall back to buildPromptPlan on SDK or schema failure
  // - keep all OpenAI imports inside this server-only module
  return promptPlanSchema.parse(fallback);
}
