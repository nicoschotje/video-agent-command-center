"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Clock, Film } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "./app-shell";
import { StatusPill } from "./status-pill";
import { LIVE_GENERATION_CONFIRMATION } from "@/lib/constants";
import { useCommandCenterState } from "@/lib/use-command-center-state";

export function VideoDetailPage({ videoId }: { videoId: string }) {
  const { hydrated, jobs, prompts } = useCommandCenterState();
  const [activeProvider, setActiveProvider] = useState<"mock" | "openai_sora">("mock");
  const [confirmation, setConfirmation] = useState("");
  const [dryRunResult, setDryRunResult] = useState<string | null>(null);
  const job = jobs.find((item) => item.id === videoId);
  const prompt = job ? prompts.find((item) => item.id === job.promptId) : null;

  useEffect(() => {
    let mounted = true;

    fetch("/api/provider-settings")
      .then((response) => response.json())
      .then((payload: { env?: { videoProvider?: "mock" | "openai_sora" } }) => {
        if (mounted && payload.env?.videoProvider) {
          setActiveProvider(payload.env.videoProvider);
        }
      })
      .catch(() => {
        if (mounted) setActiveProvider("mock");
      });

    return () => {
      mounted = false;
    };
  }, []);

  async function runLiveGenerationDryRun() {
    if (!job || !prompt) return;

    const response = await fetch("/api/videos/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prompt,
        durationSeconds: job.durationSeconds,
        approved: prompt.status === "approved",
        videoStatus: "awaiting_approval",
        size: "1280x720",
        dryRun: true,
        liveGenerationConfirmation: confirmation
      })
    });
    const payload = (await response.json()) as {
      estimatedReadiness?: string;
      missingRequirements?: Array<{ label: string }>;
      error?: { message: string };
    };

    if (!response.ok) {
      setDryRunResult(payload.error?.message ?? "Dry run failed.");
      return;
    }

    setDryRunResult(
      payload.estimatedReadiness === "ready"
        ? "Dry run passed. No real provider was called."
        : `Dry run blocked: ${(payload.missingRequirements ?? []).map((item) => item.label).join(", ")}.`
    );
  }

  return (
    <AppShell>
      <header className="page-header">
        <div>
          <Link className="back-link" href="/gallery">
            <ArrowLeft size={16} aria-hidden="true" />
            Gallery
          </Link>
          <h1>{job?.title ?? "Video Not Found"}</h1>
          <p>{job ? "Mock video detail page with job metadata and source prompt." : "This mock job is not available."}</p>
        </div>
        {job ? <StatusPill status={job.status} /> : <StatusPill status="mock" />}
      </header>

      {!hydrated ? (
        <section className="panel wide-panel">
          <h2>Loading Video</h2>
          <p className="settings-copy">Loading local mock job state.</p>
        </section>
      ) : job ? (
        <div className="detail-grid">
          <section className="panel media-panel">
            <Image className="detail-image" src={job.thumbnailUrl} width={1280} height={720} alt="" />
            <div className="media-placeholder">
              <Film size={18} aria-hidden="true" />
              Mock preview asset only
            </div>
          </section>
          <aside className="panel detail-panel">
            <h2>Job Details</h2>
            <dl className="detail-list">
              <div>
                <dt>Provider</dt>
                <dd>{job.provider}</dd>
              </div>
              <div>
                <dt>Duration</dt>
                <dd>
                  <Clock size={15} aria-hidden="true" />
                  {job.durationSeconds} seconds
                </dd>
              </div>
              <div>
                <dt>Created</dt>
                <dd>{new Date(job.createdAt).toLocaleString()}</dd>
              </div>
              <div>
                <dt>Job ID</dt>
                <dd>{job.id}</dd>
              </div>
            </dl>
            <h2>Source Prompt</h2>
            <pre className="prompt-preview detail-prompt">{prompt?.content ?? "Prompt unavailable."}</pre>
            {activeProvider === "openai_sora" ? (
              <div className="dry-run-panel">
                <h2>Live-Generation Dry Run</h2>
                <p className="settings-copy">Validate the live gate without calling OpenAI.</p>
                <label>
                  Confirmation
                  <input
                    value={confirmation}
                    onChange={(event) => setConfirmation(event.target.value)}
                    placeholder={LIVE_GENERATION_CONFIRMATION}
                  />
                </label>
                <button className="primary-button compact" type="button" onClick={runLiveGenerationDryRun}>
                  Run live-generation dry run
                </button>
                {dryRunResult ? <p className="settings-copy">{dryRunResult}</p> : null}
              </div>
            ) : null}
          </aside>
        </div>
      ) : (
        <section className="panel wide-panel">
          <Link className="primary-button compact inline-button" href="/gallery">
            Return to Gallery
          </Link>
        </section>
      )}
    </AppShell>
  );
}
