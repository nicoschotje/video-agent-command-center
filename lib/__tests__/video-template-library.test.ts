import { describe, expect, it } from "vitest";
import rawTemplates from "../data/video-prompt-templates.json";
import {
  calculateTemplateMetrics,
  filterTemplates,
  formatGeneratedBriefAsJson,
  formatGeneratedBriefAsMarkdown,
  generateVideoBriefFromTemplate,
  validateGeneratedVideoBrief,
  validateVideoPromptTemplates,
  videoPromptTemplates,
  type GenerationFormInput
} from "../video-template-library";

const generationInput: GenerationFormInput = {
  productName: "SignalFlow",
  productCategoryNiche: "Analytics SaaS",
  targetAudience: "Revenue operations leaders",
  platform: "TikTok",
  useCase: "Micro demo",
  funnelStage: "Decision",
  tone: "confident and direct",
  desiredDuration: "10-15s",
  aspectRatio: "9:16",
  cta: "Book a demo",
  proofType: "one credible customer workflow result",
  brandSafetyLevel: "strict",
  localisationTarget: "None",
  templateId: "TT-003"
};

describe("enterprise video template seed data", () => {
  it("validates the committed 80-template seed library", () => {
    const templates = validateVideoPromptTemplates(rawTemplates);

    expect(templates).toHaveLength(80);
    expect(templates[0]).toMatchObject({
      id: "TT-001",
      section: "TikTok",
      platform: "TikTok",
      credit_risk_score: "low"
    });
    expect(templates.every((template) => template.tags.length > 0)).toBe(true);
  });

  it("rejects duplicate template ids", () => {
    expect(() => validateVideoPromptTemplates([rawTemplates[0], rawTemplates[0]])).toThrow(
      "Duplicate prompt template id: TT-001"
    );
  });

  it("calculates overview metrics and distributions", () => {
    const metrics = calculateTemplateMetrics(videoPromptTemplates);

    expect(metrics.totalTemplates).toBe(80);
    expect(metrics.averageQualityScore).toBeGreaterThanOrEqual(80);
    expect(metrics.creditRiskCounts.low).toBe(20);
    expect(metrics.platformDistribution.TikTok).toBe(20);
    expect(metrics.funnelStageDistribution.Decision).toBeGreaterThan(0);
  });
});

describe("template filtering and sorting", () => {
  it("searches across title, use case, hook, CTA, and prompt text", () => {
    const results = filterTemplates({
      query: "swipe up",
      sortBy: "confidence"
    });

    expect(results.length).toBeGreaterThan(0);
    expect(results.some((template) => template.cta.toLowerCase().includes("swipe up"))).toBe(true);
  });

  it("returns recommended quick-test templates", () => {
    const results = filterTemplates({
      view: "quickTest",
      sortBy: "quality"
    });

    expect(results.length).toBeGreaterThan(0);
    expect(results.every((template) => template.credit_risk_score === "low")).toBe(true);
    expect(results[0].quality_score).toBeGreaterThanOrEqual(results.at(-1)?.quality_score ?? 0);
  });

  it("returns enterprise-safe templates with clear constraints", () => {
    const results = filterTemplates({
      view: "enterpriseSafe",
      sortBy: "creditRisk"
    });

    expect(results.length).toBeGreaterThan(0);
    expect(results.every((template) => template.negative_constraints.join(" ").includes("No real logos"))).toBe(true);
  });
});

describe("guided generation and validation", () => {
  it("assembles a deterministic production brief from a selected template", () => {
    const brief = generateVideoBriefFromTemplate(generationInput, videoPromptTemplates, "2026-06-16T00:00:00.000Z");

    expect(brief.sourceTemplateId).toBe("TT-003");
    expect(brief.finalPrompt).toContain("SignalFlow");
    expect(brief.finalPrompt).toContain("first 3 seconds");
    expect(brief.negativeConstraints).toEqual(expect.arrayContaining(["No real logos or brand names"]));
    expect(brief.validationReport.readyToGenerate).toBe(true);
  });

  it("flags blocker validation issues and prevents ready state", () => {
    const safeBrief = generateVideoBriefFromTemplate(generationInput, videoPromptTemplates, "2026-06-16T00:00:00.000Z");
    const unsafeBrief = {
      ...safeBrief,
      finalPrompt: `${safeBrief.finalPrompt}\nGuarantee 10x growth with the Shopify logo.`
    };
    const findings = validateGeneratedVideoBrief(unsafeBrief);

    expect(findings).toEqual(expect.arrayContaining([expect.objectContaining({ id: "unsupported-claims", severity: "blocker" })]));
    expect(findings).toEqual(expect.arrayContaining([expect.objectContaining({ id: "real-brand", severity: "blocker" })]));
  });

  it("exports generated drafts as markdown and JSON with metadata", () => {
    const brief = generateVideoBriefFromTemplate(generationInput, videoPromptTemplates, "2026-06-16T00:00:00.000Z");
    const markdown = formatGeneratedBriefAsMarkdown(brief);
    const json = JSON.parse(formatGeneratedBriefAsJson(brief)) as typeof brief;

    expect(markdown).toContain("# SignalFlow Video Production Brief");
    expect(markdown).toContain("Source template: TT-003");
    expect(json.sourceTemplateId).toBe("TT-003");
    expect(json.validationReport.readyToGenerate).toBe(true);
  });
});
