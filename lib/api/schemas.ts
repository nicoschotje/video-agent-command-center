import { z } from "zod";

export const briefToneSchema = z.enum(["cinematic", "social", "product", "documentary"]);

export const videoBriefSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(4),
  audience: z.string().min(6),
  objective: z.string().min(10),
  keyMessage: z.string().min(12),
  tone: briefToneSchema,
  durationSeconds: z.number().int().min(5).max(120),
  visualNotes: z.string().min(8)
});

export const promptStatusSchema = z.enum(["draft", "awaiting_approval", "approved"]);

export const videoPromptSchema = z.object({
  id: z.string(),
  briefId: z.string(),
  title: z.string(),
  content: z.string().min(1),
  status: promptStatusSchema,
  createdAt: z.string(),
  approvedAt: z.string().optional()
});

export const createBriefRequestSchema = videoBriefSchema.omit({ id: true });

export const generateVideoRequestSchema = z.object({
  videoId: z.string().optional(),
  prompt: videoPromptSchema,
  durationSeconds: z.number().int().min(1).max(120),
  size: z.enum(["1280x720", "720x1280", "1024x1024", "1792x1024", "1024x1792", "1920x1080", "1080x1920"]).default("1280x720"),
  approved: z.boolean(),
  videoStatus: z.enum(["awaiting_approval", "failed"]).default("awaiting_approval"),
  referenceImageUrl: z.string().url().optional(),
  liveGenerationConfirmation: z.string().optional(),
  dryRun: z.boolean().default(false)
});

export const listVideosQuerySchema = z.object({
  status: z.string().optional(),
  provider: z.string().optional()
});

export const retryVideoRequestSchema = z.object({
  mode: z.enum(["same_prompt", "improve_prompt"]).default("same_prompt"),
  approved: z.boolean().default(false)
});
