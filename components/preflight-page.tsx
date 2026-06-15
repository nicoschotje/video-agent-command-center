"use client";

import Link from "next/link";
import { CheckCircle2, CircleAlert, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "./app-shell";
import { StatusPill } from "./status-pill";

type PreflightResponse = {
  checks: Array<{
    key: string;
    label: string;
    status: "ok" | "missing" | "warning" | "disabled";
    safeDescription: string;
    blocksRealGeneration: boolean;
    blocksSupabasePersistence: boolean;
    blocksDeployment: boolean;
  }>;
  summary: {
    activeProvider: "mock" | "openai_sora" | "unsupported";
    safeMockMode: boolean;
    readyForMockTesting: boolean;
    readyForSupabaseTesting: boolean;
    readyForRealOpenAISoraTesting: boolean;
    liveConfirmationRequired: string;
    nextSteps: string[];
  };
};

export function PreflightPage() {
  const [preflight, setPreflight] = useState<PreflightResponse | null>(null);

  useEffect(() => {
    let mounted = true;

    fetch("/api/preflight")
      .then((response) => response.json())
      .then((payload: PreflightResponse) => {
        if (mounted) setPreflight(payload);
      })
      .catch(() => {
        if (mounted) setPreflight(null);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <AppShell>
      <header className="page-header">
        <div>
          <h1>Preflight</h1>
          <p>Launch readiness checks for mock testing, Supabase persistence, deployment, and guarded OpenAI/Sora dry runs.</p>
        </div>
        <StatusPill status="mock" />
      </header>

      <section className="readiness-grid" aria-label="Readiness summary">
        <ReadinessCard label="Mock testing" ready={Boolean(preflight?.summary.readyForMockTesting)} readyText="Safe mock mode" />
        <ReadinessCard label="Supabase testing" ready={Boolean(preflight?.summary.readyForSupabaseTesting)} readyText="Ready" />
        <ReadinessCard label="OpenAI/Sora testing" ready={Boolean(preflight?.summary.readyForRealOpenAISoraTesting)} readyText="Ready" />
      </section>

      <section className="panel wide-panel">
        <div className="panel-heading">
          <div>
            <h2>Environment Checks</h2>
            <p>Values are reduced to safe status labels. Secret values are never returned.</p>
          </div>
          <ShieldCheck size={22} aria-hidden="true" />
        </div>
        <div className="preflight-list">
          {(preflight?.checks ?? []).map((check) => (
            <article className="preflight-row" key={check.key}>
              <div>
                <strong>{check.label}</strong>
                <span>{check.safeDescription}</span>
              </div>
              <span className={`readiness-badge readiness-${check.status}`}>{statusLabel(check.status)}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="panel wide-panel">
        <div className="panel-heading">
          <div>
            <h2>Next Steps</h2>
            <p>Complete these before any live-provider test.</p>
          </div>
          <Link className="secondary-button" href="/settings/providers">
            Provider Settings
          </Link>
        </div>
        <ol className="next-step-list">
          {(preflight?.summary.nextSteps ?? ["Loading preflight checks."]).map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
    </AppShell>
  );
}

function ReadinessCard({ label, ready, readyText }: { label: string; ready: boolean; readyText: string }) {
  const Icon = ready ? CheckCircle2 : CircleAlert;

  return (
    <article className="panel readiness-card">
      <Icon size={20} aria-hidden="true" />
      <div>
        <strong>{label}</strong>
        <span>{ready ? readyText : "Needs review"}</span>
      </div>
    </article>
  );
}

function statusLabel(status: PreflightResponse["checks"][number]["status"]) {
  if (status === "ok") return "Ready";
  if (status === "missing") return "Missing";
  if (status === "disabled") return "Disabled";
  return "Needs review";
}
