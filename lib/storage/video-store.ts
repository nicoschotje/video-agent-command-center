import "server-only";

import { seedBrief, seedJobs, seedPrompt } from "@/lib/seed-data";
import type { PromptPlan, VideoBrief, VideoPrompt, VideoRecord, VideoRecordStatus } from "@/lib/types";
import { planVideoCreativeDirection } from "@/lib/agents/videoCreativeDirector";

type StoreState = {
  briefs: VideoBrief[];
  prompts: VideoPrompt[];
  videos: VideoRecord[];
};

const globalKey = "__videoAgentCommandCenterStore";

const globalStore = globalThis as typeof globalThis & {
  [globalKey]?: StoreState;
};

function createInitialState(): StoreState {
  return {
    briefs: [seedBrief],
    prompts: [seedPrompt],
    videos: seedJobs.map((job) => ({
      id: job.id,
      userId: null,
      title: job.title,
      originalBrief: seedBrief.objective,
      finalPrompt: seedPrompt.content,
      provider: "mock",
      model: "mock-video-v1",
      durationSeconds: job.durationSeconds,
      aspectRatio: "16:9",
      size: "1280x720",
      status: "complete",
      providerJobId: job.id,
      outputUrl: job.previewUrl,
      thumbnailUrl: job.thumbnailUrl,
      errorMessage: null,
      costEstimate: 0,
      metadata: {
        promptId: seedPrompt.id,
        briefId: seedBrief.id
      },
      approvedAt: seedPrompt.approvedAt ?? null,
      createdAt: job.createdAt,
      updatedAt: job.createdAt
    }))
  };
}

function getState(): StoreState {
  if (!globalStore[globalKey]) {
    globalStore[globalKey] = createInitialState();
  }

  return globalStore[globalKey];
}

export async function createBriefPromptRecord(briefInput: Omit<VideoBrief, "id">) {
  const now = new Date().toISOString();
  const brief: VideoBrief = {
    ...briefInput,
    id: `brief-${crypto.randomUUID()}`
  };
  const plan = await planVideoCreativeDirection(brief);
  const prompt: VideoPrompt = {
    id: `prompt-${crypto.randomUUID()}`,
    briefId: brief.id,
    title: plan.title,
    content: plan.finalPrompt,
    status: "draft",
    createdAt: now
  };
  const video = promptPlanToVideoRecord(brief, plan, "awaiting_approval", now, prompt.id);
  const state = getState();

  state.briefs.unshift(brief);
  state.prompts.unshift(prompt);
  state.videos.unshift(video);

  return { brief, prompt, promptPlan: plan, video };
}

export function listVideoRecords(filters: { status?: string; provider?: string } = {}) {
  return getState().videos.filter((video) => {
    if (filters.status && video.status !== filters.status) return false;
    if (filters.provider && video.provider !== filters.provider) return false;
    return true;
  });
}

export function getVideoRecord(id: string) {
  return getState().videos.find((video) => video.id === id) ?? null;
}

export function upsertVideoRecord(video: VideoRecord) {
  const state = getState();
  const index = state.videos.findIndex((item) => item.id === video.id);

  if (index >= 0) {
    state.videos[index] = video;
  } else {
    state.videos.unshift(video);
  }

  return video;
}

export function updateVideoRecord(id: string, update: Partial<VideoRecord>) {
  const video = getVideoRecord(id);
  if (!video) {
    return null;
  }

  return upsertVideoRecord({
    ...video,
    ...update,
    updatedAt: new Date().toISOString()
  });
}

export function promptPlanToVideoRecord(
  brief: VideoBrief,
  plan: PromptPlan,
  status: VideoRecordStatus,
  now: string,
  promptId: string
): VideoRecord {
  return {
    id: `video-${crypto.randomUUID()}`,
    userId: null,
    title: plan.title,
    originalBrief: [brief.objective, brief.keyMessage, brief.visualNotes].join("\n\n"),
    finalPrompt: plan.finalPrompt,
    provider: plan.suggestedProvider,
    model: plan.suggestedModel,
    durationSeconds: plan.durationSeconds,
    aspectRatio: plan.aspectRatio,
    size: plan.size,
    status,
    providerJobId: null,
    outputUrl: null,
    thumbnailUrl: null,
    errorMessage: null,
    costEstimate: 0,
    metadata: {
      briefId: brief.id,
      promptId,
      styleNotes: plan.styleNotes,
      cameraDirection: plan.cameraDirection,
      lighting: plan.lighting,
      negativeConstraints: plan.negativeConstraints,
      safetyNotes: plan.safetyNotes,
      estimatedCostLabel: plan.estimatedCostLabel
    },
    approvedAt: null,
    createdAt: now,
    updatedAt: now
  };
}
