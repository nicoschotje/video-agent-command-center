import type { BriefValidationResult, PromptPlan, VideoBrief, VideoJob, VideoPrompt } from "./types";

const minLength = {
  title: 4,
  audience: 6,
  objective: 10,
  keyMessage: 12,
  visualNotes: 8
};

export function validateBrief(brief: VideoBrief): BriefValidationResult {
  const errors: BriefValidationResult["errors"] = {};

  if (brief.title.trim().length < minLength.title) {
    errors.title = "Add a clear working title.";
  }

  if (brief.audience.trim().length < minLength.audience) {
    errors.audience = "Describe the audience.";
  }

  if (brief.objective.trim().length < minLength.objective) {
    errors.objective = "Describe the campaign objective.";
  }

  if (brief.keyMessage.trim().length < minLength.keyMessage) {
    errors.keyMessage = "Add the core message the video should land.";
  }

  if (brief.visualNotes.trim().length < minLength.visualNotes) {
    errors.visualNotes = "Add visual direction for the generated video.";
  }

  if (!Number.isInteger(brief.durationSeconds) || brief.durationSeconds < 5 || brief.durationSeconds > 120) {
    errors.durationSeconds = "Duration must be a whole number from 5 to 120 seconds.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

export function buildPromptPlan(brief: VideoBrief): PromptPlan {
  const validation = validateBrief(brief);

  if (!validation.valid) {
    throw new Error("Cannot generate a prompt from an invalid brief.");
  }

  const finalPrompt = [
    `Create a ${brief.durationSeconds}-second ${brief.tone} AI video titled "${brief.title}".`,
    `Audience: ${brief.audience}.`,
    `Objective: ${brief.objective}.`,
    `Core message: ${brief.keyMessage}.`,
    `Visual direction: ${brief.visualNotes}.`,
    "Structure the spot with a strong opening frame, clear mid-video proof or transformation, and a polished final callout.",
    "Use premium lighting, intentional camera motion, clean composition, and production-ready pacing.",
    "Avoid distorted text, brand-inconsistent overlays, watermark-like artifacts, and abrupt scene changes."
  ].join("\n\n");

  return {
    title: brief.title,
    finalPrompt,
    suggestedProvider: "mock",
    suggestedModel: "mock-video-v1",
    durationSeconds: brief.durationSeconds,
    aspectRatio: "16:9",
    size: "1280x720",
    styleNotes: `${brief.tone} tone with product-ready pacing.`,
    cameraDirection: "Use a strong opening frame, purposeful camera motion, and clean transitions between scenes.",
    lighting: "Premium studio lighting with balanced contrast and readable UI surfaces.",
    negativeConstraints: [
      "No distorted text",
      "No watermark-like artifacts",
      "No brand-inconsistent overlays",
      "No abrupt scene changes"
    ],
    safetyNotes: [
      "Review prompt before generation",
      "Require explicit approval before provider execution",
      "Use mock mode unless real generation is intentionally enabled"
    ],
    estimatedCostLabel: "Mock mode: $0.00"
  };
}

export function generateVideoPrompt(brief: VideoBrief): string {
  return buildPromptPlan(brief).finalPrompt;
}

export function savePromptAwaitingApproval(prompt: Omit<VideoPrompt, "status"> | VideoPrompt): VideoPrompt {
  return {
    ...prompt,
    status: "awaiting_approval"
  };
}

export function approvePrompt(prompt: VideoPrompt, approvedAt = new Date().toISOString()): VideoPrompt {
  if (prompt.status !== "awaiting_approval") {
    throw new Error("Only prompts awaiting approval can be approved.");
  }

  return {
    ...prompt,
    status: "approved",
    approvedAt
  };
}

export function assertPromptApproved(prompt: VideoPrompt): void {
  if (prompt.status !== "approved") {
    throw new Error("Prompt must be approved before generating a video job.");
  }
}

export function sortJobsNewestFirst(jobs: VideoJob[]): VideoJob[] {
  return [...jobs].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}
