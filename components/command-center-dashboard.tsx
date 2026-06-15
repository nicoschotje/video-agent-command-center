"use client";

import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, Clapperboard, Play, Save, Sparkles } from "lucide-react";
import { AppShell } from "./app-shell";
import { StatusPill } from "./status-pill";
import { briefToneOptions, useCommandCenterState } from "@/lib/use-command-center-state";

export function CommandCenterDashboard() {
  const {
    approvePromptById,
    createPromptFromBrief,
    draftBrief,
    errors,
    generateMockJob,
    jobs,
    loading,
    notice,
    provider,
    saveActivePromptForApproval,
    selectedPrompt,
    updateDraftBrief
  } = useCommandCenterState();

  const canSave = selectedPrompt?.status === "draft";
  const canApprove = selectedPrompt?.status === "awaiting_approval";
  const canGenerateJob = selectedPrompt?.status === "approved";

  return (
    <AppShell>
      <header className="page-header">
        <div>
          <h1>Video Agent Command Center</h1>
          <p>Move from brief to approved prompt to mock video job without touching a paid provider.</p>
        </div>
        <StatusPill status="mock" />
      </header>

      <section className="notice-bar" aria-live="polite">
        {notice}
      </section>

      <div className="dashboard-grid">
        <section className="panel brief-panel" aria-labelledby="brief-heading">
          <div className="panel-heading">
            <div>
              <h2 id="brief-heading">Create Brief</h2>
              <p>Capture the minimum direction needed for a polished prompt.</p>
            </div>
            <Sparkles size={20} aria-hidden="true" />
          </div>

          <div className="form-grid">
            <label>
              Title
              <input
                value={draftBrief.title}
                onChange={(event) => updateDraftBrief("title", event.target.value)}
                aria-invalid={Boolean(errors.title)}
              />
              {errors.title ? <span className="field-error">{errors.title}</span> : null}
            </label>
            <label>
              Audience
              <input
                value={draftBrief.audience}
                onChange={(event) => updateDraftBrief("audience", event.target.value)}
                aria-invalid={Boolean(errors.audience)}
              />
              {errors.audience ? <span className="field-error">{errors.audience}</span> : null}
            </label>
            <label>
              Objective
              <textarea
                value={draftBrief.objective}
                onChange={(event) => updateDraftBrief("objective", event.target.value)}
                aria-invalid={Boolean(errors.objective)}
              />
              {errors.objective ? <span className="field-error">{errors.objective}</span> : null}
            </label>
            <label>
              Key Message
              <textarea
                value={draftBrief.keyMessage}
                onChange={(event) => updateDraftBrief("keyMessage", event.target.value)}
                aria-invalid={Boolean(errors.keyMessage)}
              />
              {errors.keyMessage ? <span className="field-error">{errors.keyMessage}</span> : null}
            </label>
            <div className="split-fields">
              <label>
                Tone
                <select
                  value={draftBrief.tone}
                  onChange={(event) => updateDraftBrief("tone", event.target.value)}
                >
                  {briefToneOptions.map((tone) => (
                    <option key={tone} value={tone}>
                      {tone}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Seconds
                <input
                  type="number"
                  min="5"
                  max="120"
                  value={draftBrief.durationSeconds}
                  onChange={(event) => updateDraftBrief("durationSeconds", Number(event.target.value))}
                  aria-invalid={Boolean(errors.durationSeconds)}
                />
                {errors.durationSeconds ? <span className="field-error">{errors.durationSeconds}</span> : null}
              </label>
            </div>
            <label>
              Visual Notes
              <textarea
                value={draftBrief.visualNotes}
                onChange={(event) => updateDraftBrief("visualNotes", event.target.value)}
                aria-invalid={Boolean(errors.visualNotes)}
              />
              {errors.visualNotes ? <span className="field-error">{errors.visualNotes}</span> : null}
            </label>
          </div>

          <button className="primary-button" type="button" onClick={createPromptFromBrief} disabled={loading}>
            <Sparkles size={17} aria-hidden="true" />
            {loading ? "Generating" : "Generate Prompt"}
          </button>
        </section>

        <section className="panel prompt-panel" aria-labelledby="prompt-heading">
          <div className="panel-heading">
            <div>
              <h2 id="prompt-heading">Generated Prompt</h2>
              <p>Approval is required before a mock render can be queued.</p>
            </div>
            {selectedPrompt ? <StatusPill status={selectedPrompt.status} /> : null}
          </div>

          {selectedPrompt ? (
            <>
              <div className="prompt-title-row">
                <strong>{selectedPrompt.title}</strong>
                <span>{new Date(selectedPrompt.createdAt).toLocaleDateString()}</span>
              </div>
              <pre className="prompt-preview">{selectedPrompt.content}</pre>
              <div className="action-row">
                <button className="secondary-button" type="button" onClick={saveActivePromptForApproval} disabled={!canSave}>
                  <Save size={16} aria-hidden="true" />
                  Save
                </button>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => approvePromptById(selectedPrompt.id)}
                  disabled={!canApprove}
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Approve
                </button>
                <button
                  className="primary-button compact"
                  type="button"
                  onClick={() => generateMockJob(selectedPrompt.id)}
                  disabled={!canGenerateJob || loading}
                >
                  <Play size={16} aria-hidden="true" />
                  {loading ? "Generating" : "Mock Job"}
                </button>
              </div>
            </>
          ) : (
            <div className="empty-state">Generate a brief to create the first prompt.</div>
          )}
        </section>

        <section className="panel gallery-panel" aria-labelledby="gallery-heading">
          <div className="panel-heading">
            <div>
              <h2 id="gallery-heading">Mock Render Queue</h2>
              <p>{provider.displayName} returns gallery-ready mock jobs.</p>
            </div>
            <Clapperboard size={20} aria-hidden="true" />
          </div>

          <div className="job-list">
            {jobs.map((job) => (
              <Link href={`/gallery/${job.id}`} className="job-card" key={job.id}>
                <Image src={job.thumbnailUrl} width={900} height={560} alt="" />
                <div>
                  <strong>{job.title}</strong>
                  <span>{job.durationSeconds}s mock render</span>
                  <StatusPill status={job.status} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
