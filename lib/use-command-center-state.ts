"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { seedBrief, seedJobs, seedPrompt } from "./seed-data";
import type { BriefTone, VideoBrief, VideoJob, VideoPrompt, VideoRecord } from "./types";
import {
  approvePrompt,
  savePromptAwaitingApproval,
  sortJobsNewestFirst,
  validateBrief
} from "./video-workflow";

const storageKey = "video-agent-command-center-state";

export type DraftBrief = Omit<VideoBrief, "id">;

type CommandCenterState = {
  briefs: VideoBrief[];
  prompts: VideoPrompt[];
  jobs: VideoJob[];
};

const defaultDraftBrief: DraftBrief = {
  title: "Launch Overview",
  audience: "Product founders and lean marketing teams",
  objective: "Introduce a new AI product with a credible, premium short video.",
  keyMessage: "The command center turns rough video ideas into approved, production-ready prompts.",
  tone: "product",
  durationSeconds: 30,
  visualNotes: "Clean SaaS dashboard scenes, confident pacing, polished studio lighting, and product UI closeups."
};

const initialState: CommandCenterState = {
  briefs: [seedBrief],
  prompts: [seedPrompt],
  jobs: seedJobs
};

export function useCommandCenterState() {
  const [draftBrief, setDraftBrief] = useState<DraftBrief>(defaultDraftBrief);
  const [state, setState] = useState<CommandCenterState>(initialState);
  const [activePrompt, setActivePrompt] = useState<VideoPrompt | null>(null);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hydrated, setHydrated] = useState(false);
  const [notice, setNotice] = useState("Mock mode is active. No paid video API calls will run.");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) {
      setHydrated(true);
      return;
    }

    try {
      setState(JSON.parse(stored) as CommandCenterState);
    } catch {
      window.localStorage.removeItem(storageKey);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  }, [state]);

  const latestPrompt = activePrompt ?? state.prompts[0] ?? null;
  const sortedJobs = useMemo(() => sortJobsNewestFirst(state.jobs), [state.jobs]);

  const updateDraftBrief = useCallback((field: keyof DraftBrief, value: string | number) => {
    setDraftBrief((current) => ({
      ...current,
      [field]: value
    }));
  }, []);

  const createPromptFromBrief = useCallback(async () => {
    const validation = validateBrief({ ...draftBrief, id: "draft-validation" });

    if (!validation.valid) {
      setErrors(validation.errors as Record<string, string>);
      setNotice("Fix the brief fields before generating a prompt.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/video-briefs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(draftBrief)
      });
      const payload = (await response.json()) as { brief?: VideoBrief; prompt?: VideoPrompt; video?: VideoRecord; error?: { message: string } };

      if (!response.ok || !payload.brief || !payload.prompt) {
        throw new Error(payload.error?.message ?? "Prompt generation failed.");
      }

      const brief = payload.brief;
      const prompt = payload.prompt;

      setErrors({});
      setActivePrompt(prompt);
      setActiveVideoId(payload.video?.id ?? null);
      setState((current) => ({
        ...current,
        briefs: [brief, ...current.briefs],
        prompts: [prompt, ...current.prompts.filter((item) => item.id !== prompt.id)]
      }));
      setNotice("Prompt generated server-side from the brief. Save it for approval review.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Prompt generation failed.");
    } finally {
      setLoading(false);
    }
  }, [draftBrief]);

  const saveActivePromptForApproval = useCallback(() => {
    if (!activePrompt) {
      setNotice("Generate a prompt before saving it for approval.");
      return;
    }

    const prompt = savePromptAwaitingApproval(activePrompt);
    setActivePrompt(prompt);
    setState((current) => ({
      ...current,
      prompts: [prompt, ...current.prompts.filter((item) => item.id !== prompt.id)]
    }));
    setNotice("Prompt saved as awaiting approval.");
  }, [activePrompt]);

  const approvePromptById = useCallback((promptId: string) => {
    setState((current) => {
      const prompt = current.prompts.find((item) => item.id === promptId);
      if (!prompt) {
        return current;
      }

      const approved = approvePrompt(prompt);
      setActivePrompt((existing) => (existing?.id === promptId ? approved : existing));
      setNotice("Prompt approved. A mock video job can now be generated.");

      return {
        ...current,
        prompts: current.prompts.map((item) => (item.id === promptId ? approved : item))
      };
    });
  }, []);

  const generateMockJob = useCallback(
    async (promptId: string) => {
      const prompt = state.prompts.find((item) => item.id === promptId);
      const brief = prompt ? state.briefs.find((item) => item.id === prompt.briefId) : null;

      if (!prompt || !brief) {
        setNotice("Select a saved prompt before generating a mock job.");
        return;
      }

      setLoading(true);
      try {
        const response = await fetch("/api/videos/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            videoId: activeVideoId,
            prompt,
            durationSeconds: brief.durationSeconds,
            approved: prompt.status === "approved",
            videoStatus: "awaiting_approval",
            size: "1280x720"
          })
        });
        const payload = (await response.json()) as { job?: VideoJob; error?: { message: string } };
        if (!response.ok || !payload.job) {
          throw new Error(payload.error?.message ?? "Mock job generation failed.");
        }
        const job = payload.job;
        setState((current) => ({
          ...current,
          jobs: [job, ...current.jobs.filter((item) => item.id !== job.id)]
        }));
        setNotice("Mock video job generated and added to the gallery.");
      } catch (error) {
        setNotice(error instanceof Error ? error.message : "Mock job generation failed.");
      } finally {
        setLoading(false);
      }
    },
    [activeVideoId, state.briefs, state.prompts]
  );

  const selectedPrompt = latestPrompt;

  return {
    draftBrief,
    errors,
    jobs: sortedJobs,
    loading,
    notice,
    prompts: state.prompts,
    briefs: state.briefs,
    selectedPrompt,
    provider: {
      displayName: "Mock Video Provider"
    },
    hydrated,
    updateDraftBrief,
    createPromptFromBrief,
    saveActivePromptForApproval,
    approvePromptById,
    generateMockJob
  };
}

export const briefToneOptions: BriefTone[] = ["product", "cinematic", "social", "documentary"];
