import { z } from "zod";
import rawTemplates from "./data/video-prompt-templates.json";

const sectionSchema = z.enum(["TikTok", "Instagram Reels", "Business-plan", "General product marketing"]);
const platformSchema = z.enum(["TikTok", "Instagram", "Business Video", "Cross-platform"]);
const aspectRatioSchema = z.enum(["9:16", "16:9", "1:1"]);
const funnelStageSchema = z.enum(["Awareness", "Consideration", "Decision", "Retention", "Investment"]);
const creditRiskSchema = z.enum(["low", "medium", "high"]);

const sourceInspirationSchema = z.object({
  source_name: z.string().min(1),
  url: z.string().url(),
  date_or_recency: z.string().min(1),
  relevance: z.string().min(1)
});

export const videoPromptTemplateSchema = z.object({
  id: z.string().regex(/^(TT|IG|BP|PM)-\d{3}$/),
  section: sectionSchema,
  platform: platformSchema,
  niche: z.string().min(1),
  use_case: z.string().min(1),
  title: z.string().min(1),
  target_audience: z.string().min(1),
  objective: z.string().min(1),
  recommended_duration: z.string().regex(/^\d+-\d+s$/),
  recommended_aspect_ratio: aspectRatioSchema,
  funnel_stage: funnelStageSchema,
  emotional_driver: z.string().min(1),
  hook_formula: z.string().min(1),
  opening_frame: z.string().min(1),
  scene_structure: z.array(z.string().min(1)).min(1),
  visual_direction: z.string().min(1),
  camera_direction: z.string().min(1),
  editing_rhythm: z.string().min(1),
  motion_graphics_direction: z.string().min(1),
  voiceover_direction: z.string().min(1),
  on_screen_text_guidance: z.string().min(1),
  caption_idea: z.string().min(1),
  cta: z.string().min(1),
  sora_ready_video_prompt: z.string().min(1),
  negative_constraints: z.array(z.string().min(1)).min(1),
  why_this_works: z.string().min(1),
  credit_risk_score: creditRiskSchema,
  credit_risk_explanation: z.string().min(1),
  quality_score: z.number().int().min(0).max(100),
  confidence_score: z.number().int().min(0).max(100),
  source_inspirations: z.array(sourceInspirationSchema).min(1),
  transformation_notes: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime()
});

const videoPromptTemplateArraySchema = z.array(videoPromptTemplateSchema).min(1);

export type VideoPromptTemplate = z.infer<typeof videoPromptTemplateSchema>;
export type CreditRiskScore = z.infer<typeof creditRiskSchema>;
export type VideoPlatform = z.infer<typeof platformSchema>;
export type VideoFunnelStage = z.infer<typeof funnelStageSchema>;

export type TemplateSortKey =
  | "quality"
  | "confidence"
  | "creditRisk"
  | "duration"
  | "platform"
  | "newest";

export type TemplateView = "all" | "quickTest" | "enterpriseSafe";

export type TemplateFilters = {
  query?: string;
  platform?: string;
  section?: string;
  funnelStage?: string;
  niche?: string;
  useCase?: string;
  aspectRatio?: string;
  durationBand?: string;
  emotionalDriver?: string;
  hookType?: string;
  ctaType?: string;
  creditRisk?: string;
  minQuality?: number;
  minConfidence?: number;
  sortBy?: TemplateSortKey;
  view?: TemplateView;
};

export type TemplateMetrics = {
  totalTemplates: number;
  averageQualityScore: number;
  averageConfidenceScore: number;
  creditRiskCounts: Record<CreditRiskScore, number>;
  platformDistribution: Record<string, number>;
  funnelStageDistribution: Record<string, number>;
};

export type GenerationFormInput = {
  productName: string;
  productCategoryNiche: string;
  targetAudience: string;
  platform: VideoPlatform;
  useCase: string;
  funnelStage: VideoFunnelStage;
  tone: string;
  desiredDuration: string;
  aspectRatio: "9:16" | "16:9" | "1:1";
  cta: string;
  proofType: string;
  brandSafetyLevel: "standard" | "strict" | "regulated";
  localisationTarget: string;
  templateId?: string;
};

export type ValidationSeverity = "info" | "warning" | "blocker";

export type ValidationFinding = {
  id: string;
  severity: ValidationSeverity;
  message: string;
  suggestion: string;
};

export type GeneratedVideoBrief = {
  id: string;
  sourceTemplateId: string;
  metadata: {
    productName: string;
    platform: VideoPlatform;
    useCase: string;
    funnelStage: VideoFunnelStage;
    duration: string;
    aspectRatio: string;
    brandSafetyLevel: string;
    localisationTarget: string;
    createdAt: string;
  };
  refinedConcept: string;
  hookOptions: string[];
  storyboard: string[];
  voiceoverDraft: string;
  onScreenText: string[];
  caption: string;
  finalPrompt: string;
  negativeConstraints: string[];
  validationReport: {
    findings: ValidationFinding[];
    readyToGenerate: boolean;
  };
};

export function validateVideoPromptTemplates(data: unknown = rawTemplates): VideoPromptTemplate[] {
  const templates = videoPromptTemplateArraySchema.parse(data);
  const ids = new Set<string>();

  for (const template of templates) {
    if (ids.has(template.id)) {
      throw new Error(`Duplicate prompt template id: ${template.id}`);
    }
    ids.add(template.id);
  }

  return templates;
}

export const videoPromptTemplates = validateVideoPromptTemplates();

export function getTemplateById(id: string, templates = videoPromptTemplates): VideoPromptTemplate | undefined {
  return templates.find((template) => template.id === id);
}

export function getTemplateOptions<K extends keyof VideoPromptTemplate>(
  key: K,
  templates = videoPromptTemplates
): string[] {
  return [...new Set(templates.map((template) => String(template[key])))].sort((a, b) => a.localeCompare(b));
}

export function getHookType(hookFormula: string): string {
  const lower = hookFormula.toLowerCase();
  if (lower.includes("question")) return "Question";
  if (lower.includes("statistic")) return "Statistic";
  if (lower.includes("before/after") || lower.includes("transformation")) return "Transformation";
  if (lower.includes("trending sound")) return "Trending sound";
  if (lower.includes("challenge")) return "Challenge";
  if (lower.includes("bold statement") || lower.includes("bold")) return "Bold statement";
  if (lower.includes("pain")) return "Pain point";
  return "Pattern interrupt";
}

export function getCtaType(cta: string): string {
  const lower = cta.toLowerCase();
  if (lower.includes("demo") || lower.includes("call")) return "Sales";
  if (lower.includes("trial") || lower.includes("try")) return "Trial";
  if (lower.includes("sign up") || lower.includes("get started")) return "Signup";
  if (lower.includes("guide") || lower.includes("download")) return "Download";
  if (lower.includes("bio") || lower.includes("swipe")) return "Social";
  return "General";
}

export function getDurationMidpoint(duration: string): number {
  const [min, max] = duration.replace("s", "").split("-").map(Number);
  return Math.round((min + max) / 2);
}

export function calculateTemplateMetrics(templates = videoPromptTemplates): TemplateMetrics {
  const average = (values: number[]) => Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
  const creditRiskCounts: Record<CreditRiskScore, number> = { low: 0, medium: 0, high: 0 };
  const platformDistribution: Record<string, number> = {};
  const funnelStageDistribution: Record<string, number> = {};

  for (const template of templates) {
    creditRiskCounts[template.credit_risk_score] += 1;
    platformDistribution[template.platform] = (platformDistribution[template.platform] ?? 0) + 1;
    funnelStageDistribution[template.funnel_stage] = (funnelStageDistribution[template.funnel_stage] ?? 0) + 1;
  }

  return {
    totalTemplates: templates.length,
    averageQualityScore: average(templates.map((template) => template.quality_score)),
    averageConfidenceScore: average(templates.map((template) => template.confidence_score)),
    creditRiskCounts,
    platformDistribution,
    funnelStageDistribution
  };
}

export function filterTemplates(filters: TemplateFilters, templates = videoPromptTemplates): VideoPromptTemplate[] {
  const query = filters.query?.trim().toLowerCase();
  const minQuality = filters.minQuality ?? 0;
  const minConfidence = filters.minConfidence ?? 0;

  const filtered = templates.filter((template) => {
    if (filters.view === "quickTest" && !isQuickTestTemplate(template)) return false;
    if (filters.view === "enterpriseSafe" && !isEnterpriseSafeTemplate(template)) return false;
    if (filters.platform && template.platform !== filters.platform) return false;
    if (filters.section && template.section !== filters.section) return false;
    if (filters.funnelStage && template.funnel_stage !== filters.funnelStage) return false;
    if (filters.niche && template.niche !== filters.niche) return false;
    if (filters.useCase && template.use_case !== filters.useCase) return false;
    if (filters.aspectRatio && template.recommended_aspect_ratio !== filters.aspectRatio) return false;
    if (filters.durationBand && template.recommended_duration !== filters.durationBand) return false;
    if (filters.emotionalDriver && template.emotional_driver !== filters.emotionalDriver) return false;
    if (filters.hookType && getHookType(template.hook_formula) !== filters.hookType) return false;
    if (filters.ctaType && getCtaType(template.cta) !== filters.ctaType) return false;
    if (filters.creditRisk && template.credit_risk_score !== filters.creditRisk) return false;
    if (template.quality_score < minQuality || template.confidence_score < minConfidence) return false;

    if (!query) return true;
    return [
      template.title,
      template.niche,
      template.use_case,
      template.hook_formula,
      template.cta,
      template.sora_ready_video_prompt
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });

  return sortTemplates(filtered, filters.sortBy ?? "quality");
}

export function sortTemplates(templates: VideoPromptTemplate[], sortBy: TemplateSortKey): VideoPromptTemplate[] {
  const riskRank: Record<CreditRiskScore, number> = { low: 0, medium: 1, high: 2 };
  return [...templates].sort((a, b) => {
    if (sortBy === "confidence") return b.confidence_score - a.confidence_score;
    if (sortBy === "creditRisk") return riskRank[a.credit_risk_score] - riskRank[b.credit_risk_score];
    if (sortBy === "duration") return getDurationMidpoint(a.recommended_duration) - getDurationMidpoint(b.recommended_duration);
    if (sortBy === "platform") return a.platform.localeCompare(b.platform) || b.quality_score - a.quality_score;
    if (sortBy === "newest") return Date.parse(b.updated_at) - Date.parse(a.updated_at);
    return b.quality_score - a.quality_score || b.confidence_score - a.confidence_score;
  });
}

export function isQuickTestTemplate(template: VideoPromptTemplate): boolean {
  return template.credit_risk_score === "low" && template.confidence_score >= 83 && template.quality_score >= 90;
}

export function isEnterpriseSafeTemplate(template: VideoPromptTemplate): boolean {
  const constraints = template.negative_constraints.join(" ").toLowerCase();
  return (
    template.credit_risk_score === "low" &&
    template.negative_constraints.length >= 5 &&
    constraints.includes("no real logos") &&
    constraints.includes("unreadable")
  );
}

export function selectBestTemplate(input: GenerationFormInput, templates = videoPromptTemplates): VideoPromptTemplate {
  const direct = input.templateId ? getTemplateById(input.templateId, templates) : undefined;
  if (direct) return direct;

  return sortTemplates(
    templates.filter((template) => {
      const platformMatch = template.platform === input.platform;
      const sectionPlatformMatch = input.platform === "Instagram" ? template.section === "Instagram Reels" : false;
      return (platformMatch || sectionPlatformMatch) && template.funnel_stage === input.funnelStage;
    }),
    "quality"
  )[0] ?? sortTemplates(templates, "quality")[0];
}

export function generateVideoBriefFromTemplate(
  input: GenerationFormInput,
  templates = videoPromptTemplates,
  createdAt = new Date().toISOString()
): GeneratedVideoBrief {
  const template = selectBestTemplate(input, templates);
  const product = input.productName.trim() || "[Product Name]";
  const niche = input.productCategoryNiche.trim() || template.niche;
  const audience = input.targetAudience.trim() || template.target_audience;
  const cta = input.cta.trim() || template.cta;
  const proof = input.proofType.trim() || "credible customer proof";
  const localisation =
    input.localisationTarget.trim().toLowerCase() === "none" ? "no localisation required" : input.localisationTarget.trim();

  const storyboard = template.scene_structure.map((scene, index) =>
    scene
      .replace(/the product/gi, product)
      .replace(/\bproduct\b/gi, product)
      .replace(/pain point/gi, `${niche} pain point`)
      .replace(/^Scene \d+:/, `Scene ${index + 1}:`)
  );

  const hookOptions = buildHookOptions(template, product, niche, audience);
  const negativeConstraints = [
    ...template.negative_constraints,
    `Keep brand safety level ${input.brandSafetyLevel}`,
    "Use placeholder UI and brand-neutral names unless supplied assets are approved",
    localisation ? `Localisation: ${localisation}` : "No localisation required"
  ];

  const finalPrompt = [
    `Create a ${input.desiredDuration || template.recommended_duration} ${input.aspectRatio} video for ${product}, a ${niche} solution.`,
    `Target audience: ${audience}. Platform: ${input.platform}. Funnel stage: ${input.funnelStage}. Tone: ${input.tone}.`,
    `Open in the first 3 seconds with: ${hookOptions[0]}.`,
    `Concept: adapt the source template "${template.title}" into a ${input.useCase || template.use_case} video that preserves ${template.hook_formula.toLowerCase()} and ${template.editing_rhythm.toLowerCase()}.`,
    `Storyboard: ${storyboard.join(" ")}`,
    `Proof element: include ${proof} without unsupported revenue, medical, financial, or growth claims.`,
    `On-screen text: ${template.on_screen_text_guidance}. Keep UI text large and readable.`,
    `Voiceover: ${template.voiceover_direction}.`,
    `End with the CTA: ${cta}.`,
    `Negative constraints: ${negativeConstraints.join("; ")}.`
  ].join("\n\n");

  const generated: Omit<GeneratedVideoBrief, "validationReport"> = {
    id: `draft-${template.id}-${slugify(product)}-${Date.parse(createdAt) || 0}`,
    sourceTemplateId: template.id,
    metadata: {
      productName: product,
      platform: input.platform,
      useCase: input.useCase || template.use_case,
      funnelStage: input.funnelStage,
      duration: input.desiredDuration || template.recommended_duration,
      aspectRatio: input.aspectRatio,
      brandSafetyLevel: input.brandSafetyLevel,
      localisationTarget: localisation || "None",
      createdAt
    },
    refinedConcept: `${product} helps ${audience} resolve a ${niche} workflow pain point through a ${input.tone} ${input.useCase || template.use_case} built around ${template.hook_formula.toLowerCase()}.`,
    hookOptions,
    storyboard,
    voiceoverDraft: `In the first seconds, call out the ${niche} pain point. Then show ${product} simplifying the workflow, add ${proof}, and close with "${cta}".`,
    onScreenText: [
      hookOptions[0],
      `${product} simplifies the next step`,
      `${proof}`,
      cta
    ],
    caption: `${template.caption_idea.replace(/\bthis\b/gi, product)} ${cta}.`,
    finalPrompt,
    negativeConstraints
  };

  const findings = validateGeneratedVideoBrief(generated, template);
  return {
    ...generated,
    validationReport: {
      findings,
      readyToGenerate: !findings.some((finding) => finding.severity === "blocker")
    }
  };
}

export function validateGeneratedVideoBrief(
  generated: Omit<GeneratedVideoBrief, "validationReport"> | GeneratedVideoBrief,
  template = getTemplateById(generated.sourceTemplateId) ?? videoPromptTemplates[0]
): ValidationFinding[] {
  const text = [
    generated.refinedConcept,
    generated.hookOptions.join(" "),
    generated.storyboard.join(" "),
    generated.voiceoverDraft,
    generated.onScreenText.join(" "),
    generated.caption,
    generated.finalPrompt,
    generated.negativeConstraints.join(" ")
  ].join(" ");
  const lower = text.toLowerCase();
  const findings: ValidationFinding[] = [];
  const add = (id: string, severity: ValidationSeverity, message: string, suggestion: string) => {
    findings.push({ id, severity, message, suggestion });
  };

  if (!lower.includes("first 3 seconds") && !lower.includes("first seconds") && !lower.includes("opening")) {
    add("missing-hook", "blocker", "The opening hook is not clearly placed in the first 3 seconds.", "State the first-frame hook explicitly and keep it before any setup.");
  }

  if (!generated.metadata || !generated.onScreenText.some((line) => line.trim().length > 0) || !lower.includes("cta")) {
    add("missing-cta", "blocker", "The generated brief does not include a clear CTA.", "Add the CTA to the voiceover, end frame, and metadata.");
  }

  if (/(guarantee|guaranteed|double revenue|triple revenue|cure|diagnose|medical result|financial return|10x growth|100%)/i.test(text)) {
    add("unsupported-claims", "blocker", "The prompt includes unsupported revenue, financial, medical, or growth claims.", "Replace hard claims with sourced proof or qualitative benefit language.");
  }

  if (/\b(apple|google|meta|openai|microsoft|salesforce|hubspot|shopify)\b/i.test(text)) {
    add("real-brand", "blocker", "The prompt references real brand names or logos.", "Use placeholder brands or approved owned assets only.");
  }

  if (/(tiny text|small ui|dense dashboard|cluttered dashboard|unreadable)/i.test(text) && !lower.includes("avoid unreadable")) {
    add("unreadable-ui", "warning", "UI text could be too small for generated video output.", "Prompt for simplified screens, large labels, and one focal UI state per shot.");
  }

  if (/(crowd|multiple teams|busy office|many characters|multi-character)/i.test(text)) {
    add("complex-scenes", "warning", "The scene may be too complex for reliable generation.", "Reduce the shot to one primary person, one screen, and one action.");
  }

  const duration = getDurationMidpoint(generated.metadata.duration);
  const maxScenes = duration <= 20 ? 3 : duration <= 45 ? 4 : duration <= 90 ? 6 : 8;
  if (generated.storyboard.length > maxScenes) {
    add("scene-count", "warning", "The storyboard has too many scenes for the selected duration.", `Keep this duration to ${maxScenes} scenes or fewer.`);
  }

  if (generated.metadata.platform === "Instagram" && !/(sound|music|voiceover|vo)/i.test(text)) {
    add("soundless-reels", "blocker", "Instagram Reels output lacks a sound or voiceover plan.", "Add music or voiceover direction because Reels is sound-on.");
  }

  if (
    generated.metadata.platform === "Instagram" &&
    generated.metadata.aspectRatio === "9:16" &&
    !/(safe zone|center 72|centered within safe zones)/i.test(text)
  ) {
    add("reels-safe-zone", "warning", "Reels text safe-zone placement is not explicit.", "Keep important text and faces inside the center 72% of the frame.");
  }

  if (/trend|trending/i.test(text) && !/(relevance|supports the message|brand fit|product relevance)/i.test(text)) {
    add("trend-relevance", "warning", "Trend usage is not tied to product relevance.", "Explain why the trend supports the product message, or remove it.");
  }

  if (
    ["Cross-platform", "TikTok", "Instagram"].includes(generated.metadata.platform) &&
    !/(proof|testimonial|stat|case result|customer)/i.test(text)
  ) {
    add("missing-proof", "warning", "Product marketing prompt lacks a proof element.", "Add a testimonial, credible stat, case result, or demo proof moment.");
  }

  if (/(synergy|paradigm|leverage|transformative|seamless end-to-end|unlock value)/i.test(text)) {
    add("buzzwords", "warning", "The prompt uses vague corporate buzzwords.", "Replace vague terms with concrete audience pain, product action, and proof.");
  }

  if (findings.length === 0) {
    add("ready", "info", "No deterministic blockers were found.", "Review final creative direction before any provider execution.");
  }

  if (template.credit_risk_score !== "low") {
    add("template-risk", "info", `Source template credit risk is ${template.credit_risk_score}.`, template.credit_risk_explanation);
  }

  return findings;
}

export function formatGeneratedBriefAsMarkdown(brief: GeneratedVideoBrief): string {
  const findingLines = brief.validationReport.findings
    .map((finding) => `- ${finding.severity.toUpperCase()}: ${finding.message} Fix: ${finding.suggestion}`)
    .join("\n");

  return [
    `# ${brief.metadata.productName} Video Production Brief`,
    "",
    `Source template: ${brief.sourceTemplateId}`,
    `Platform: ${brief.metadata.platform}`,
    `Use case: ${brief.metadata.useCase}`,
    `Funnel stage: ${brief.metadata.funnelStage}`,
    `Duration: ${brief.metadata.duration}`,
    `Aspect ratio: ${brief.metadata.aspectRatio}`,
    `Brand safety: ${brief.metadata.brandSafetyLevel}`,
    `Localisation: ${brief.metadata.localisationTarget}`,
    "",
    "## Refined Concept",
    brief.refinedConcept,
    "",
    "## Hook Options",
    ...brief.hookOptions.map((hook) => `- ${hook}`),
    "",
    "## Storyboard",
    ...brief.storyboard.map((scene) => `- ${scene}`),
    "",
    "## Voiceover",
    brief.voiceoverDraft,
    "",
    "## On-Screen Text",
    ...brief.onScreenText.map((line) => `- ${line}`),
    "",
    "## Caption",
    brief.caption,
    "",
    "## Final Prompt",
    brief.finalPrompt,
    "",
    "## Negative Constraints",
    ...brief.negativeConstraints.map((constraint) => `- ${constraint}`),
    "",
    "## Validation Report",
    `Ready to generate: ${brief.validationReport.readyToGenerate ? "yes" : "no"}`,
    findingLines
  ].join("\n");
}

export function formatGeneratedBriefAsJson(brief: GeneratedVideoBrief): string {
  return JSON.stringify(brief, null, 2);
}

function buildHookOptions(template: VideoPromptTemplate, product: string, niche: string, audience: string): string[] {
  return [
    `${template.hook_formula}: show ${audience} the cost of the old ${niche} workflow in the first 3 seconds.`,
    `Open with the exact pain point ${product} removes, then cut to the product action.`,
    `Start on a single high-contrast moment: ${template.opening_frame}.`
  ];
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}
