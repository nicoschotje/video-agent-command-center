"use client";

import { CheckCircle2, Play } from "lucide-react";
import { AppShell } from "./app-shell";
import { StatusPill } from "./status-pill";
import { useCommandCenterState } from "@/lib/use-command-center-state";

export function PromptLibrary() {
  const { approvePromptById, generateMockJob, loading, notice, prompts } = useCommandCenterState();

  return (
    <AppShell>
      <header className="page-header">
        <div>
          <h1>Prompt Library</h1>
          <p>Review saved prompts, approve work, and send approved prompts into the mock render queue.</p>
        </div>
        <StatusPill status="mock" />
      </header>
      <section className="notice-bar" aria-live="polite">
        {notice}
      </section>
      <section className="panel wide-panel">
        <div className="library-list">
          {prompts.map((prompt) => (
            <article className="library-row" key={prompt.id}>
              <div>
                <div className="row-title">
                  <h2>{prompt.title}</h2>
                  <StatusPill status={prompt.status} />
                </div>
                <p>{prompt.content}</p>
              </div>
              <div className="row-actions">
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => approvePromptById(prompt.id)}
                  disabled={prompt.status !== "awaiting_approval"}
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Approve
                </button>
                <button
                  className="primary-button compact"
                  type="button"
                  onClick={() => generateMockJob(prompt.id)}
                  disabled={prompt.status !== "approved" || loading}
                >
                  <Play size={16} aria-hidden="true" />
                  Mock Job
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
