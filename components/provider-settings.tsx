"use client";

import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "./app-shell";
import { StatusPill } from "./status-pill";

type ProviderSettingsResponse = {
  env: {
    videoProvider: "mock" | "openai_sora";
    allowRealVideoGeneration: boolean;
    openaiApiKeyConfigured: boolean;
    openaiSoraModel: "sora-2" | "sora-2-pro";
    supabaseConfigured: boolean;
  };
  providers: Array<{
    id: string;
    displayName: string;
    status: string;
    enabled: boolean;
    safeByDefault: boolean;
  }>;
  preflight: {
    readyForMockTesting: boolean;
    readyForSupabaseTesting: boolean;
    readyForRealOpenAISoraTesting: boolean;
    liveConfirmationRequired: string;
  };
  promptAgent: {
    enabled: boolean;
    model: string;
  };
  dryRun: {
    available: boolean;
    liveConfirmationRequired: string;
  };
  warnings: string[];
};

export function ProviderSettings() {
  const [settings, setSettings] = useState<ProviderSettingsResponse | null>(null);

  useEffect(() => {
    let mounted = true;

    fetch("/api/provider-settings")
      .then((response) => response.json())
      .then((payload: ProviderSettingsResponse) => {
        if (mounted) {
          setSettings(payload);
        }
      })
      .catch(() => {
        if (mounted) {
          setSettings(null);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <AppShell>
      <header className="page-header">
        <div>
          <h1>Provider Settings</h1>
          <p>Provider configuration is locked to mock mode for this MVP.</p>
        </div>
        <StatusPill status="mock" />
      </header>
      <section className="settings-grid">
        <article className="panel settings-panel">
          <div className="panel-heading">
            <div>
              <h2>Runtime Provider</h2>
              <p>Server-derived configuration status. Secrets are never displayed.</p>
            </div>
            <ShieldCheck size={22} aria-hidden="true" />
          </div>
          <dl className="detail-list">
            <div>
              <dt>VIDEO_PROVIDER</dt>
              <dd>{settings?.env.videoProvider ?? "mock"}</dd>
            </div>
            <div>
              <dt>ALLOW_REAL_VIDEO_GENERATION</dt>
              <dd>{String(settings?.env.allowRealVideoGeneration ?? false)}</dd>
            </div>
            <div>
              <dt>OpenAI API Key</dt>
              <dd>{settings?.env.openaiApiKeyConfigured ? "Configured" : "Not configured"}</dd>
            </div>
            <div>
              <dt>Supabase</dt>
              <dd>{settings?.env.supabaseConfigured ? "Configured" : "Optional / not configured"}</dd>
            </div>
            <div>
              <dt>Prompt Agent</dt>
              <dd>{settings?.promptAgent.enabled ? `Enabled (${settings.promptAgent.model})` : "Disabled / deterministic planner"}</dd>
            </div>
            <div>
              <dt>Dry Run</dt>
              <dd>{settings?.dryRun.available ? "Available" : "Unavailable"}</dd>
            </div>
            <div>
              <dt>Live Confirmation</dt>
              <dd>{settings?.dryRun.liveConfirmationRequired ?? "I_UNDERSTAND_THIS_MAY_COST_MONEY"}</dd>
            </div>
          </dl>
          <div className="action-row">
            <Link className="primary-button compact" href="/settings/preflight">
              Open Preflight
            </Link>
          </div>
        </article>
        <article className="panel settings-panel">
          <h2>Provider Status</h2>
          <div className="provider-status-list">
            {(settings?.providers ?? []).map((provider) => (
              <div className="provider-status-row" key={provider.id}>
                <div>
                  <strong>{provider.displayName}</strong>
                  <span>{provider.safeByDefault ? "Safe mock provider" : "Requires explicit production guards"}</span>
                </div>
                <span>{provider.status}</span>
              </div>
            ))}
          </div>
          <div className="settings-warning-list">
            {(settings?.warnings ?? ["Mock mode is safe and does not call paid video APIs."]).map((warning) => (
              <p className="settings-copy" key={warning}>
                {warning}
              </p>
            ))}
          </div>
          <div className="settings-doc-list" aria-label="Documentation references">
            <span>Docs to review before live testing:</span>
            <code>README.md</code>
            <code>SECURITY_NOTES.md</code>
            <code>READY_FOR_REAL_TESTING.md</code>
          </div>
        </article>
      </section>
    </AppShell>
  );
}
