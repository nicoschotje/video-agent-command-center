import type { VideoBrief, VideoJob, VideoPrompt } from "./types";

export const seedBrief: VideoBrief = {
  id: "brief-launch-demo",
  title: "Creator Launch Film",
  audience: "Founders and content teams launching new AI products",
  objective: "Show how a lean team can move from idea to approved video concept in minutes.",
  keyMessage: "Video Agent Command Center keeps AI video work structured, approval-gated, and ready for production.",
  tone: "product",
  durationSeconds: 30,
  visualNotes: "Modern software workspace, fast cuts between brief creation, prompt review, and polished video output."
};

export const seedPrompt: VideoPrompt = {
  id: "prompt-launch-demo",
  briefId: seedBrief.id,
  title: seedBrief.title,
  content: [
    "Create a 30-second product AI video titled \"Creator Launch Film\".",
    "Open on a focused content team reviewing a clean command center interface.",
    "Move through brief creation, AI prompt refinement, approval, and a finished gallery asset.",
    "Use crisp UI macro shots, confident pacing, soft studio lighting, and a premium SaaS launch tone."
  ].join("\n\n"),
  status: "approved",
  createdAt: "2026-06-15T07:30:00.000Z",
  approvedAt: "2026-06-15T07:45:00.000Z"
};

export const seedJobs: VideoJob[] = [
  {
    id: "mock-job-launch-demo",
    promptId: seedPrompt.id,
    title: seedPrompt.title,
    provider: "Mock Video Provider",
    status: "complete",
    thumbnailUrl: "https://images.unsplash.com/photo-1497015289639-54688650d173?auto=format&fit=crop&w=900&q=80",
    previewUrl: "/mock-video-preview.mp4",
    createdAt: "2026-06-15T08:00:00.000Z",
    durationSeconds: 30
  }
];
