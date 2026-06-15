export type BriefTone = "cinematic" | "social" | "product" | "documentary";

export type VideoBrief = {
  id: string;
  title: string;
  audience: string;
  objective: string;
  keyMessage: string;
  tone: BriefTone;
  durationSeconds: number;
  visualNotes: string;
};

export type PromptStatus = "draft" | "awaiting_approval" | "approved";

export type VideoAspectRatio = "16:9" | "9:16" | "1:1";

export type VideoSize = "1280x720" | "720x1280" | "1024x1024" | "1792x1024" | "1024x1792" | "1920x1080" | "1080x1920";

export type PromptPlan = {
  title: string;
  finalPrompt: string;
  suggestedProvider: "mock" | "openai_sora";
  suggestedModel: "mock-video-v1" | "sora-2" | "sora-2-pro";
  durationSeconds: number;
  aspectRatio: VideoAspectRatio;
  size: VideoSize;
  styleNotes: string;
  cameraDirection: string;
  lighting: string;
  negativeConstraints: string[];
  safetyNotes: string[];
  estimatedCostLabel: string;
};

export type VideoPrompt = {
  id: string;
  briefId: string;
  title: string;
  content: string;
  status: PromptStatus;
  createdAt: string;
  approvedAt?: string;
};

export type VideoJobStatus = "queued" | "rendering" | "complete";

export type VideoJob = {
  id: string;
  promptId: string;
  title: string;
  provider: string;
  status: VideoJobStatus;
  thumbnailUrl: string;
  previewUrl: string;
  createdAt: string;
  durationSeconds: number;
};

export type BriefValidationResult = {
  valid: boolean;
  errors: Partial<Record<keyof VideoBrief, string>>;
};

export type VideoRecordStatus = "draft" | "awaiting_approval" | "approved" | "queued" | "rendering" | "complete" | "failed";

export type VideoRecord = {
  id: string;
  userId?: string | null;
  title: string;
  originalBrief: string;
  finalPrompt: string;
  provider: "mock" | "openai_sora" | "runway";
  model?: string | null;
  durationSeconds: number;
  aspectRatio: VideoAspectRatio;
  size: VideoSize;
  status: VideoRecordStatus;
  providerJobId?: string | null;
  outputUrl?: string | null;
  thumbnailUrl?: string | null;
  errorMessage?: string | null;
  costEstimate?: number | null;
  metadata: Record<string, unknown>;
  approvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};
