import { afterEach, describe, expect, it, vi } from "vitest";
import { LIVE_GENERATION_CONFIRMATION } from "../constants";
import { planVideoCreativeDirection } from "../agents/videoCreativeDirector";
import { checkEnvironment } from "../preflight/checkEnvironment";
import type { VideoBrief, VideoPrompt } from "../types";
import {
  approvePrompt,
  assertPromptApproved,
  buildPromptPlan,
  generateVideoPrompt,
  savePromptAwaitingApproval,
  validateBrief
} from "../video-workflow";
import { getVideoProvider } from "../providers/video";
import { MockVideoProvider } from "../providers/video/mockVideoProvider";
import { OpenAISoraProvider } from "../providers/video/openaiSoraProvider";
import { VideoProviderError } from "../providers/video/types";
import { POST as generateVideo } from "../../app/api/videos/generate/route";
import { GET as getProviderSettings } from "../../app/api/provider-settings/route";
import { GET as getPreflight } from "../../app/api/preflight/route";

const validBrief: VideoBrief = {
  id: "brief-test",
  title: "Launch Film",
  audience: "Product founders evaluating AI video tools",
  objective: "Explain how a team can move from idea to approved prompt quickly.",
  keyMessage: "Approval-gated mock workflows keep video generation controlled.",
  tone: "product",
  durationSeconds: 30,
  visualNotes: "Clean product UI scenes, premium lighting, and confident camera motion."
};

const awaitingPrompt: VideoPrompt = {
  id: "prompt-test",
  briefId: validBrief.id,
  title: validBrief.title,
  content: "Create a polished product video.",
  status: "awaiting_approval",
  createdAt: "2026-06-15T00:00:00.000Z"
};

const approvedPrompt: VideoPrompt = {
  ...awaitingPrompt,
  status: "approved",
  approvedAt: "2026-06-15T01:00:00.000Z"
};

function generationRequest(body: Record<string, unknown>) {
  return new Request("http://localhost/api/videos/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      prompt: approvedPrompt,
      durationSeconds: 8,
      size: "1280x720",
      approved: true,
      videoStatus: "awaiting_approval",
      ...body
    })
  });
}

describe("video workflow validation", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("accepts a complete brief", () => {
    expect(validateBrief(validBrief)).toEqual({
      valid: true,
      errors: {}
    });
  });

  it("returns field-level errors for incomplete briefs", () => {
    const result = validateBrief({
      ...validBrief,
      title: "",
      objective: "short",
      durationSeconds: 121
    });

    expect(result.valid).toBe(false);
    expect(result.errors.title).toBe("Add a clear working title.");
    expect(result.errors.objective).toBe("Describe the campaign objective.");
    expect(result.errors.durationSeconds).toBe("Duration must be a whole number from 5 to 120 seconds.");
  });

  it("generates a polished prompt from a valid brief", () => {
    const prompt = generateVideoPrompt(validBrief);

    expect(prompt).toContain("Create a 30-second product AI video titled");
    expect(prompt).toContain(validBrief.keyMessage);
    expect(prompt).toContain("Avoid distorted text");
  });

  it("builds structured prompt plans with required fields", () => {
    const plan = buildPromptPlan(validBrief);

    expect(plan).toMatchObject({
      title: validBrief.title,
      suggestedProvider: "mock",
      suggestedModel: "mock-video-v1",
      durationSeconds: validBrief.durationSeconds,
      aspectRatio: "16:9",
      size: "1280x720"
    });
    expect(plan.finalPrompt).toContain(validBrief.objective);
    expect(plan.negativeConstraints.length).toBeGreaterThan(0);
    expect(plan.safetyNotes).toContain("Require explicit approval before provider execution");
  });
});

describe("approval guard", () => {
  it("saves generated prompts as awaiting approval", () => {
    const saved = savePromptAwaitingApproval({
      ...awaitingPrompt,
      status: "draft"
    });

    expect(saved.status).toBe("awaiting_approval");
  });

  it("approves only prompts awaiting approval", () => {
    const approved = approvePrompt(awaitingPrompt, "2026-06-15T01:00:00.000Z");

    expect(approved.status).toBe("approved");
    expect(approved.approvedAt).toBe("2026-06-15T01:00:00.000Z");
    expect(() => approvePrompt({ ...awaitingPrompt, status: "draft" })).toThrow(
      "Only prompts awaiting approval can be approved."
    );
  });

  it("blocks mock video jobs until the prompt is approved", async () => {
    const provider = new MockVideoProvider();

    expect(() => assertPromptApproved(awaitingPrompt)).toThrow("Prompt must be approved before generating a video job.");
    await expect(
      provider.createVideoJob({
        videoId: "video-test",
        promptId: awaitingPrompt.id,
        title: awaitingPrompt.title,
        finalPrompt: awaitingPrompt.content,
        approved: false,
        durationSeconds: validBrief.durationSeconds,
        size: "1280x720"
      })
    ).rejects.toThrow("Prompt must be approved before generating a video job.");

    const approved = approvePrompt(awaitingPrompt);
    const job = await provider.createVideoJob({
      videoId: "video-test",
      promptId: approved.id,
      title: approved.title,
      finalPrompt: approved.content,
      approved: true,
      durationSeconds: validBrief.durationSeconds,
      size: "1280x720"
    });

    expect(job.provider).toBe("mock");
    expect(job.status).toBe("complete");
  });
});

describe("provider selection and real-generation guards", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("defaults to the mock provider", () => {
    vi.stubEnv("VIDEO_PROVIDER", "");

    expect(getVideoProvider().id).toBe("mock");
  });

  it("fails safely for unknown providers", () => {
    expect(() => getVideoProvider("runway")).toThrow(VideoProviderError);
  });

  it("blocks real generation when ALLOW_REAL_VIDEO_GENERATION is false", async () => {
    vi.stubEnv("VIDEO_PROVIDER", "openai_sora");
    vi.stubEnv("ALLOW_REAL_VIDEO_GENERATION", "false");
    vi.stubEnv("OPENAI_API_KEY", "test-key");
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    const provider = new OpenAISoraProvider();
    await expect(
      provider.createVideoJob({
        videoId: "video-test",
        promptId: "prompt-test",
        title: "Launch Film",
        finalPrompt: "Create a polished video.",
        approved: true,
        durationSeconds: 8,
        size: "1280x720",
        model: "sora-2",
        liveGenerationConfirmation: LIVE_GENERATION_CONFIRMATION
      })
    ).rejects.toMatchObject({ code: "REAL_GENERATION_DISABLED" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("blocks OpenAI Sora when live confirmation is missing", async () => {
    vi.stubEnv("VIDEO_PROVIDER", "openai_sora");
    vi.stubEnv("ALLOW_REAL_VIDEO_GENERATION", "true");
    vi.stubEnv("OPENAI_API_KEY", "test-key");
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    const provider = new OpenAISoraProvider();
    await expect(
      provider.createVideoJob({
        videoId: "video-test",
        promptId: "prompt-test",
        title: "Launch Film",
        finalPrompt: "Create a polished video.",
        approved: true,
        durationSeconds: 8,
        size: "1280x720",
        model: "sora-2"
      })
    ).rejects.toMatchObject({ code: "LIVE_CONFIRMATION_REQUIRED" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("blocks OpenAI Sora when OPENAI_API_KEY is missing", async () => {
    vi.stubEnv("VIDEO_PROVIDER", "openai_sora");
    vi.stubEnv("ALLOW_REAL_VIDEO_GENERATION", "true");
    vi.stubEnv("OPENAI_API_KEY", "");
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    const provider = new OpenAISoraProvider();
    await expect(
      provider.createVideoJob({
        videoId: "video-test",
        promptId: "prompt-test",
        title: "Launch Film",
        finalPrompt: "Create a polished video.",
        approved: true,
        durationSeconds: 8,
        size: "1280x720",
        model: "sora-2",
        liveGenerationConfirmation: LIVE_GENERATION_CONFIRMATION
      })
    ).rejects.toMatchObject({ code: "MISSING_OPENAI_API_KEY" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe("preflight, dry run, and safe APIs", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("preflight output does not leak secret values", () => {
    vi.stubEnv("OPENAI_API_KEY", "sk-secret-value");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-secret-value");

    const preflight = checkEnvironment();
    const serialized = JSON.stringify(preflight);

    expect(serialized).not.toContain("sk-secret-value");
    expect(serialized).not.toContain("service-secret-value");
    expect(preflight.summary.readyForMockTesting).toBe(true);
  });

  it("Supabase missing env vars do not break mock mode", () => {
    vi.stubEnv("VIDEO_PROVIDER", "mock");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");

    const preflight = checkEnvironment();

    expect(preflight.summary.readyForMockTesting).toBe(true);
    expect(preflight.summary.readyForSupabaseTesting).toBe(false);
  });

  it("prompt agent falls back when disabled", async () => {
    vi.stubEnv("USE_OPENAI_PROMPT_AGENT", "false");

    const plan = await planVideoCreativeDirection(validBrief);

    expect(plan.finalPrompt).toContain(validBrief.title);
    expect(plan.suggestedModel).toBe("mock-video-v1");
  });

  it("dryRun does not call the provider or OpenAI", async () => {
    vi.stubEnv("VIDEO_PROVIDER", "openai_sora");
    vi.stubEnv("ALLOW_REAL_VIDEO_GENERATION", "true");
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("OPENAI_SORA_MODEL", "sora-2");
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    const response = await generateVideo(
      generationRequest({
        dryRun: true,
        liveGenerationConfirmation: LIVE_GENERATION_CONFIRMATION
      })
    );
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.wouldCallRealProvider).toBe(false);
    expect(payload.missingRequirements).toEqual(
      expect.arrayContaining([expect.objectContaining({ key: "OPENAI_API_KEY" })])
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("live confirmation is required for openai_sora route requests", async () => {
    vi.stubEnv("VIDEO_PROVIDER", "openai_sora");
    vi.stubEnv("ALLOW_REAL_VIDEO_GENERATION", "true");
    vi.stubEnv("OPENAI_API_KEY", "test-key");
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    const response = await generateVideo(generationRequest({ dryRun: true }));
    const payload = await response.json();

    expect(response.status).toBe(403);
    expect(payload.error.message).toContain(LIVE_GENERATION_CONFIRMATION);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("mock generation does not require live confirmation", async () => {
    vi.stubEnv("VIDEO_PROVIDER", "mock");
    vi.stubEnv("ALLOW_REAL_VIDEO_GENERATION", "false");

    const response = await generateVideo(generationRequest({}));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.providerJob.provider).toBe("mock");
  });

  it("provider settings API returns safe information only", async () => {
    vi.stubEnv("OPENAI_API_KEY", "sk-secret-value");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-secret-value");

    const response = await getProviderSettings();
    const payload = await response.json();
    const serialized = JSON.stringify(payload);

    expect(serialized).not.toContain("sk-secret-value");
    expect(serialized).not.toContain("service-secret-value");
    expect(payload.dryRun.liveConfirmationRequired).toBe(LIVE_GENERATION_CONFIRMATION);
  });

  it("/api/preflight returns safe information only", async () => {
    vi.stubEnv("OPENAI_API_KEY", "sk-secret-value");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-secret-value");

    const response = await getPreflight();
    const payload = await response.json();
    const serialized = JSON.stringify(payload);

    expect(serialized).not.toContain("sk-secret-value");
    expect(serialized).not.toContain("service-secret-value");
    expect(payload.summary.liveConfirmationRequired).toBe(LIVE_GENERATION_CONFIRMATION);
  });
});
