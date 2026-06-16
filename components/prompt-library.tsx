"use client";

import {
  AlertTriangle,
  Clipboard,
  FileJson,
  FileText,
  Filter,
  Library,
  Save,
  Search,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "./app-shell";
import { StatusPill } from "./status-pill";
import {
  calculateTemplateMetrics,
  filterTemplates,
  formatGeneratedBriefAsJson,
  formatGeneratedBriefAsMarkdown,
  generateVideoBriefFromTemplate,
  getCtaType,
  getHookType,
  getTemplateOptions,
  type GeneratedVideoBrief,
  type GenerationFormInput,
  type TemplateFilters,
  type TemplateSortKey,
  type TemplateView,
  type ValidationFinding,
  type VideoPromptTemplate,
  videoPromptTemplates
} from "@/lib/video-template-library";

const draftStorageKey = "video-agent-command-center-generated-drafts";

const defaultGenerationInput: GenerationFormInput = {
  productName: "SignalFlow",
  productCategoryNiche: "Analytics SaaS",
  targetAudience: "Revenue operations leaders",
  platform: "TikTok",
  useCase: "Micro demo",
  funnelStage: "Consideration",
  tone: "confident, human, and direct",
  desiredDuration: "15-20s",
  aspectRatio: "9:16",
  cta: "Book a demo",
  proofType: "one credible customer workflow result",
  brandSafetyLevel: "strict",
  localisationTarget: "None",
  templateId: "TT-003"
};

export function PromptLibrary() {
  const metrics = useMemo(() => calculateTemplateMetrics(videoPromptTemplates), []);
  const [filters, setFilters] = useState<TemplateFilters>({ sortBy: "quality", view: "all" });
  const filteredTemplates = useMemo(() => filterTemplates(filters, videoPromptTemplates), [filters]);
  const [selectedTemplateId, setSelectedTemplateId] = useState(videoPromptTemplates[0]?.id ?? "");
  const selectedTemplate = useMemo(
    () => filteredTemplates.find((template) => template.id === selectedTemplateId) ?? filteredTemplates[0] ?? videoPromptTemplates[0],
    [filteredTemplates, selectedTemplateId]
  );
  const [generationInput, setGenerationInput] = useState<GenerationFormInput>(defaultGenerationInput);
  const [generatedBrief, setGeneratedBrief] = useState<GeneratedVideoBrief>(() =>
    generateVideoBriefFromTemplate(defaultGenerationInput, videoPromptTemplates, "2026-06-16T00:00:00.000Z")
  );
  const [savedDrafts, setSavedDrafts] = useState<GeneratedVideoBrief[]>([]);
  const [notice, setNotice] = useState("No provider key configured. Guided generation is deterministic and local in mock mode.");

  useEffect(() => {
    const stored = window.localStorage.getItem(draftStorageKey);
    if (!stored) return;
    try {
      setSavedDrafts(JSON.parse(stored) as GeneratedVideoBrief[]);
    } catch {
      window.localStorage.removeItem(draftStorageKey);
    }
  }, []);

  useEffect(() => {
    if (!selectedTemplate) return;
    setGenerationInput((current) => ({
      ...current,
      platform: selectedTemplate.platform,
      useCase: selectedTemplate.use_case,
      funnelStage: selectedTemplate.funnel_stage,
      desiredDuration: selectedTemplate.recommended_duration,
      aspectRatio: selectedTemplate.recommended_aspect_ratio,
      cta: selectedTemplate.cta,
      productCategoryNiche: selectedTemplate.niche,
      targetAudience: selectedTemplate.target_audience,
      templateId: selectedTemplate.id
    }));
  }, [selectedTemplate]);

  const updateFilter = <K extends keyof TemplateFilters>(key: K, value: TemplateFilters[K]) => {
    setFilters((current) => ({
      ...current,
      [key]: value || undefined
    }));
  };

  const updateGenerationInput = <K extends keyof GenerationFormInput>(key: K, value: GenerationFormInput[K]) => {
    setGenerationInput((current) => ({
      ...current,
      [key]: value
    }));
  };

  const runGeneration = () => {
    const brief = generateVideoBriefFromTemplate(generationInput, videoPromptTemplates);
    setGeneratedBrief(brief);
    setNotice(
      brief.validationReport.readyToGenerate
        ? "Brief generated with no deterministic blockers. Provider execution still requires approval and credentials."
        : "Brief generated with blockers. Fix validation issues before provider execution."
    );
  };

  const saveDraft = () => {
    const next = [generatedBrief, ...savedDrafts.filter((draft) => draft.id !== generatedBrief.id)].slice(0, 12);
    setSavedDrafts(next);
    window.localStorage.setItem(draftStorageKey, JSON.stringify(next));
    setNotice("Draft saved locally in this browser.");
  };

  const copyPrompt = async () => {
    await window.navigator.clipboard.writeText(generatedBrief.finalPrompt);
    setNotice("Final prompt copied to clipboard.");
  };

  const downloadExport = (format: "json" | "markdown") => {
    const content = format === "json" ? formatGeneratedBriefAsJson(generatedBrief) : formatGeneratedBriefAsMarkdown(generatedBrief);
    const blob = new Blob([content], { type: format === "json" ? "application/json" : "text/markdown" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${generatedBrief.metadata.productName}-${generatedBrief.sourceTemplateId}.${format === "json" ? "json" : "md"}`;
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice(`${format === "json" ? "JSON" : "Markdown"} export downloaded.`);
  };

  const platformOptions = getTemplateOptions("platform");
  const sectionOptions = getTemplateOptions("section");
  const funnelOptions = getTemplateOptions("funnel_stage");
  const nicheOptions = getTemplateOptions("niche");
  const useCaseOptions = getTemplateOptions("use_case");
  const durationOptions = getTemplateOptions("recommended_duration");
  const aspectOptions = getTemplateOptions("recommended_aspect_ratio");
  const emotionalDriverOptions = getTemplateOptions("emotional_driver");
  const hookTypeOptions = [...new Set(videoPromptTemplates.map((template) => getHookType(template.hook_formula)))].sort();
  const ctaTypeOptions = [...new Set(videoPromptTemplates.map((template) => getCtaType(template.cta)))].sort();

  return (
    <AppShell>
      <header className="page-header prompt-library-header">
        <div>
          <h1>Prompt Library</h1>
          <p>Search research-backed video templates, adapt them into production briefs, and block unsafe prompt patterns before generation.</p>
        </div>
        <div className="header-actions">
          <StatusPill status="mock" />
          <span className="provider-empty-state">No provider key configured</span>
        </div>
      </header>

      <section className="notice-bar" aria-live="polite">
        {notice}
      </section>

      <section className="metric-grid" aria-label="Template overview metrics">
        <MetricCard label="Templates" value={metrics.totalTemplates.toString()} detail="Seeded from research" />
        <MetricCard label="Avg quality" value={metrics.averageQualityScore.toString()} detail="0-100 score" />
        <MetricCard label="Avg confidence" value={metrics.averageConfidenceScore.toString()} detail="0-100 score" />
        <MetricCard
          label="Credit risk"
          value={`${metrics.creditRiskCounts.low}/${metrics.creditRiskCounts.medium}/${metrics.creditRiskCounts.high}`}
          detail="Low / Medium / High"
        />
      </section>

      <div className="knowledge-layout">
        <section className="panel library-control-panel" aria-labelledby="library-heading">
          <div className="panel-heading compact-heading">
            <div>
              <h2 id="library-heading">Knowledge Base</h2>
              <p>{filteredTemplates.length} templates match the current view.</p>
            </div>
            <Library size={20} aria-hidden="true" />
          </div>

          <div className="view-tabs" aria-label="Template views">
            {[
              ["all", "All"],
              ["quickTest", "Quick test"],
              ["enterpriseSafe", "Enterprise-safe"]
            ].map(([value, label]) => (
              <button
                className={filters.view === value ? "view-tab active" : "view-tab"}
                key={value}
                type="button"
                onClick={() => updateFilter("view", value as TemplateView)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="search-field">
            <Search size={16} aria-hidden="true" />
            <input
              aria-label="Search templates"
              placeholder="Search title, niche, use case, hook, CTA, prompt"
              value={filters.query ?? ""}
              onChange={(event) => updateFilter("query", event.target.value)}
            />
          </div>

          <div className="filter-grid" aria-label="Template filters">
            <SelectFilter label="Platform" value={filters.platform} options={platformOptions} onChange={(value) => updateFilter("platform", value)} />
            <SelectFilter label="Section" value={filters.section} options={sectionOptions} onChange={(value) => updateFilter("section", value)} />
            <SelectFilter label="Funnel" value={filters.funnelStage} options={funnelOptions} onChange={(value) => updateFilter("funnelStage", value)} />
            <SelectFilter label="Niche" value={filters.niche} options={nicheOptions} onChange={(value) => updateFilter("niche", value)} />
            <SelectFilter label="Use case" value={filters.useCase} options={useCaseOptions} onChange={(value) => updateFilter("useCase", value)} />
            <SelectFilter label="Aspect" value={filters.aspectRatio} options={aspectOptions} onChange={(value) => updateFilter("aspectRatio", value)} />
            <SelectFilter label="Duration" value={filters.durationBand} options={durationOptions} onChange={(value) => updateFilter("durationBand", value)} />
            <SelectFilter label="Emotion" value={filters.emotionalDriver} options={emotionalDriverOptions} onChange={(value) => updateFilter("emotionalDriver", value)} />
            <SelectFilter label="Hook type" value={filters.hookType} options={hookTypeOptions} onChange={(value) => updateFilter("hookType", value)} />
            <SelectFilter label="CTA type" value={filters.ctaType} options={ctaTypeOptions} onChange={(value) => updateFilter("ctaType", value)} />
            <SelectFilter label="Risk" value={filters.creditRisk} options={["low", "medium", "high"]} onChange={(value) => updateFilter("creditRisk", value)} />
            <SelectFilter
              label="Sort"
              value={filters.sortBy}
              options={["quality", "confidence", "creditRisk", "duration", "platform", "newest"]}
              onChange={(value) => updateFilter("sortBy", value as TemplateSortKey)}
            />
          </div>

          <div className="score-filters">
            <label>
              Quality minimum
              <input
                type="number"
                min="0"
                max="100"
                value={filters.minQuality ?? 0}
                onChange={(event) => updateFilter("minQuality", Number(event.target.value))}
              />
            </label>
            <label>
              Confidence minimum
              <input
                type="number"
                min="0"
                max="100"
                value={filters.minConfidence ?? 0}
                onChange={(event) => updateFilter("minConfidence", Number(event.target.value))}
              />
            </label>
          </div>

          <div className="template-list" aria-label="Filtered prompt templates">
            {filteredTemplates.length > 0 ? (
              filteredTemplates.map((template) => (
                <button
                  className={template.id === selectedTemplate.id ? "template-row active" : "template-row"}
                  key={template.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(template.id)}
                >
                  <span>
                    <strong>{template.title}</strong>
                    <small>{template.platform} · {template.funnel_stage} · {template.recommended_duration}</small>
                  </span>
                  <span className={`risk-chip risk-${template.credit_risk_score}`}>{template.credit_risk_score}</span>
                  <span className="score-stack">
                    <b>{template.quality_score}</b>
                    <small>Q</small>
                  </span>
                </button>
              ))
            ) : (
              <div className="empty-state compact-empty">
                <Filter size={20} aria-hidden="true" />
                No templates match these filters.
              </div>
            )}
          </div>
        </section>

        <TemplateDetail template={selectedTemplate} />
      </div>

      <section className="generation-workbench" aria-labelledby="generation-heading">
        <div className="panel generation-form-panel">
          <div className="panel-heading">
            <div>
              <h2 id="generation-heading">Guided Generation</h2>
              <p>Adapt the selected research pattern without calling external AI or video providers.</p>
            </div>
            <Sparkles size={20} aria-hidden="true" />
          </div>

          <div className="generation-form-grid">
            <label>
              Product name
              <input value={generationInput.productName} onChange={(event) => updateGenerationInput("productName", event.target.value)} />
            </label>
            <label>
              Product category / niche
              <input
                value={generationInput.productCategoryNiche}
                onChange={(event) => updateGenerationInput("productCategoryNiche", event.target.value)}
              />
            </label>
            <label>
              Target audience
              <input value={generationInput.targetAudience} onChange={(event) => updateGenerationInput("targetAudience", event.target.value)} />
            </label>
            <SelectInput label="Platform" value={generationInput.platform} options={platformOptions} onChange={(value) => updateGenerationInput("platform", value as GenerationFormInput["platform"])} />
            <label>
              Use case
              <input value={generationInput.useCase} onChange={(event) => updateGenerationInput("useCase", event.target.value)} />
            </label>
            <SelectInput label="Funnel stage" value={generationInput.funnelStage} options={funnelOptions} onChange={(value) => updateGenerationInput("funnelStage", value as GenerationFormInput["funnelStage"])} />
            <label>
              Tone
              <input value={generationInput.tone} onChange={(event) => updateGenerationInput("tone", event.target.value)} />
            </label>
            <label>
              Desired duration
              <input value={generationInput.desiredDuration} onChange={(event) => updateGenerationInput("desiredDuration", event.target.value)} />
            </label>
            <SelectInput label="Aspect ratio" value={generationInput.aspectRatio} options={aspectOptions} onChange={(value) => updateGenerationInput("aspectRatio", value as GenerationFormInput["aspectRatio"])} />
            <label>
              CTA
              <input value={generationInput.cta} onChange={(event) => updateGenerationInput("cta", event.target.value)} />
            </label>
            <label>
              Proof type
              <input value={generationInput.proofType} onChange={(event) => updateGenerationInput("proofType", event.target.value)} />
            </label>
            <SelectInput
              label="Brand safety"
              value={generationInput.brandSafetyLevel}
              options={["standard", "strict", "regulated"]}
              onChange={(value) => updateGenerationInput("brandSafetyLevel", value as GenerationFormInput["brandSafetyLevel"])}
            />
            <label>
              Localisation target
              <input value={generationInput.localisationTarget} onChange={(event) => updateGenerationInput("localisationTarget", event.target.value)} />
            </label>
          </div>

          <button className="primary-button" type="button" onClick={runGeneration}>
            <Sparkles size={17} aria-hidden="true" />
            Generate Brief
          </button>
        </div>

        <div className="panel generated-output-panel">
          <div className="panel-heading">
            <div>
              <h2>Generated Production Brief</h2>
              <p>Ready state is controlled by deterministic validation blockers.</p>
            </div>
            <span className={generatedBrief.validationReport.readyToGenerate ? "ready-badge ready" : "ready-badge blocked"}>
              {generatedBrief.validationReport.readyToGenerate ? "Ready to generate" : "Blocked"}
            </span>
          </div>

          <GeneratedBriefPreview brief={generatedBrief} />

          <div className="action-row">
            <button className="secondary-button" type="button" onClick={copyPrompt}>
              <Clipboard size={16} aria-hidden="true" />
              Copy Prompt
            </button>
            <button className="secondary-button" type="button" onClick={saveDraft}>
              <Save size={16} aria-hidden="true" />
              Save Draft
            </button>
            <button className="secondary-button" type="button" onClick={() => downloadExport("json")}>
              <FileJson size={16} aria-hidden="true" />
              JSON
            </button>
            <button className="secondary-button" type="button" onClick={() => downloadExport("markdown")}>
              <FileText size={16} aria-hidden="true" />
              Markdown
            </button>
          </div>
        </div>

        <div className="panel validation-panel">
          <div className="panel-heading">
            <div>
              <h2>Validation</h2>
              <p>Warnings include fix suggestions. Blockers prevent ready state.</p>
            </div>
            <ShieldCheck size={20} aria-hidden="true" />
          </div>
          <ValidationFindings findings={generatedBrief.validationReport.findings} />
          <div className="saved-drafts">
            <h3>Saved drafts</h3>
            {savedDrafts.length > 0 ? (
              savedDrafts.map((draft) => (
                <button className="saved-draft-row" key={draft.id} type="button" onClick={() => setGeneratedBrief(draft)}>
                  <strong>{draft.metadata.productName}</strong>
                  <span>{draft.sourceTemplateId} · {draft.metadata.platform}</span>
                </button>
              ))
            ) : (
              <p>No local drafts saved yet.</p>
            )}
          </div>
        </div>
      </section>
    </AppShell>
  );
}

function MetricCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function SelectFilter({
  label,
  onChange,
  options,
  value
}: {
  label: string;
  onChange: (value: string) => void;
  options: string[];
  value?: string;
}) {
  return (
    <label>
      {label}
      <select value={value ?? ""} onChange={(event) => onChange(event.target.value)}>
        <option value="">All</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function SelectInput({
  label,
  onChange,
  options,
  value
}: {
  label: string;
  onChange: (value: string) => void;
  options: string[];
  value: string;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function TemplateDetail({ template }: { template: VideoPromptTemplate }) {
  return (
    <section className="panel template-detail-panel" aria-labelledby="template-detail-heading">
      <div className="panel-heading">
        <div>
          <h2 id="template-detail-heading">{template.title}</h2>
          <p>{template.id} · {template.section} · {template.platform}</p>
        </div>
        <span className={`risk-chip risk-${template.credit_risk_score}`}>{template.credit_risk_score} risk</span>
      </div>

      <div className="template-score-grid">
        <MetricCard label="Quality" value={template.quality_score.toString()} detail="Template score" />
        <MetricCard label="Confidence" value={template.confidence_score.toString()} detail="Research confidence" />
        <MetricCard label="Duration" value={template.recommended_duration} detail={template.recommended_aspect_ratio} />
      </div>

      <dl className="template-definition-list">
        <div>
          <dt>Audience</dt>
          <dd>{template.target_audience}</dd>
        </div>
        <div>
          <dt>Objective</dt>
          <dd>{template.objective}</dd>
        </div>
        <div>
          <dt>Hook</dt>
          <dd>{template.hook_formula}</dd>
        </div>
        <div>
          <dt>Opening frame</dt>
          <dd>{template.opening_frame}</dd>
        </div>
        <div>
          <dt>Scene structure</dt>
          <dd>{template.scene_structure.join(" · ")}</dd>
        </div>
        <div>
          <dt>Production direction</dt>
          <dd>{template.visual_direction} {template.camera_direction} {template.editing_rhythm}</dd>
        </div>
        <div>
          <dt>Sora-ready prompt</dt>
          <dd>{template.sora_ready_video_prompt}</dd>
        </div>
        <div>
          <dt>Negative constraints</dt>
          <dd>{template.negative_constraints.join("; ")}</dd>
        </div>
        <div>
          <dt>Why this works</dt>
          <dd>{template.why_this_works}</dd>
        </div>
        <div>
          <dt>Source inspiration</dt>
          <dd>
            {template.source_inspirations.map((source) => (
              <a href={source.url} key={source.url} rel="noreferrer" target="_blank">
                {source.source_name}
              </a>
            ))}
          </dd>
        </div>
      </dl>
    </section>
  );
}

function GeneratedBriefPreview({ brief }: { brief: GeneratedVideoBrief }) {
  return (
    <div className="generated-brief-preview">
      <section>
        <h3>Concept</h3>
        <p>{brief.refinedConcept}</p>
      </section>
      <section>
        <h3>Hooks</h3>
        <ul>
          {brief.hookOptions.map((hook) => (
            <li key={hook}>{hook}</li>
          ))}
        </ul>
      </section>
      <section>
        <h3>Storyboard</h3>
        <ol>
          {brief.storyboard.map((scene) => (
            <li key={scene}>{scene}</li>
          ))}
        </ol>
      </section>
      <section>
        <h3>Final prompt</h3>
        <pre className="prompt-preview detail-prompt">{brief.finalPrompt}</pre>
      </section>
    </div>
  );
}

function ValidationFindings({ findings }: { findings: ValidationFinding[] }) {
  return (
    <div className="validation-list">
      {findings.map((finding) => (
        <article className={`validation-finding ${finding.severity}`} key={finding.id}>
          <AlertTriangle size={16} aria-hidden="true" />
          <div>
            <strong>{finding.severity}</strong>
            <p>{finding.message}</p>
            <small>{finding.suggestion}</small>
          </div>
        </article>
      ))}
    </div>
  );
}
