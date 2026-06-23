"use client";

import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import {
  Anchor,
  BarChart3,
  BookOpenCheck,
  Gauge,
  Layers3,
  ListChecks,
  ShipWheel,
  SlidersHorizontal,
  Table2
} from "lucide-react";
import {
  bestPractices,
  companies,
  countryComparisons,
  dimensions,
  implementationMatrix,
  maturityScores,
  recommendedKpis,
  sourceMetadata,
  sourceNotes,
  type CompanyId,
  type Confidence
} from "@/lib/maintenance-data";
import {
  buildMaintenanceBlueprint,
  defaultBlueprintInputs,
  type BlueprintInputs
} from "@/lib/maintenance-blueprint";

const confidenceClass: Record<Confidence, string> = {
  High: "confidence-high",
  Medium: "confidence-medium",
  Low: "confidence-low"
};

const fieldLabels: Record<keyof BlueprintInputs, string> = {
  fleetSize: "Fleet size",
  assetCriticality: "Asset criticality",
  maturity: "Current maintenance maturity",
  sensorCapability: "Sensor/data capability",
  sustainabilityPriority: "Sustainability priority",
  logisticsMaturity: "Spare-parts/logistics maturity",
  trainingMaturity: "Crew training maturity",
  capacity: "Budget or implementation capacity"
};

const fieldOptions: Record<keyof BlueprintInputs, Array<{ label: string; value: string }>> = {
  fleetSize: [
    { label: "Small fleet", value: "small" },
    { label: "Mid-size fleet", value: "mid" },
    { label: "Large dispersed fleet", value: "large" }
  ],
  assetCriticality: [
    { label: "Mixed criticality", value: "mixed" },
    { label: "High criticality", value: "high" },
    { label: "Mission-critical assets", value: "mission-critical" }
  ],
  maturity: [
    { label: "Manual or fragmented", value: "manual" },
    { label: "Planned maintenance base", value: "planned" },
    { label: "Digital CMMS/PMS base", value: "digital" }
  ],
  sensorCapability: [
    { label: "Limited instrumentation", value: "limited" },
    { label: "Instrumented critical systems", value: "instrumented" },
    { label: "Advanced analytics-ready", value: "advanced" }
  ],
  sustainabilityPriority: [
    { label: "Standard priority", value: "standard" },
    { label: "High priority", value: "high" },
    { label: "Regulatory or client-driven", value: "regulatory" }
  ],
  logisticsMaturity: [
    { label: "Basic parts tracking", value: "basic" },
    { label: "Regional warehouses", value: "regional" },
    { label: "Integrated inventory and CMMS", value: "integrated" }
  ],
  trainingMaturity: [
    { label: "Ad-hoc training", value: "ad-hoc" },
    { label: "Structured training", value: "structured" },
    { label: "Simulator-supported", value: "simulator" }
  ],
  capacity: [
    { label: "Lean capacity", value: "lean" },
    { label: "Balanced program", value: "balanced" },
    { label: "Major transformation", value: "major-program" }
  ]
};

function averageScore(companyId: CompanyId) {
  const entries = dimensions.map((dimension) => maturityScores[companyId][dimension.id].score);
  return entries.reduce((sum, score) => sum + score, 0) / entries.length;
}

function evidenceMix(companyId: CompanyId) {
  return dimensions.reduce(
    (acc, dimension) => {
      acc[maturityScores[companyId][dimension.id].confidence] += 1;
      return acc;
    },
    { High: 0, Medium: 0, Low: 0 }
  );
}

function scoreTone(score: number) {
  if (score >= 5) return "heat-5";
  if (score >= 4) return "heat-4";
  if (score >= 3) return "heat-3";
  if (score >= 2) return "heat-2";
  return "heat-1";
}

export function MaintenanceDashboard() {
  const [inputs, setInputs] = useState<BlueprintInputs>(defaultBlueprintInputs);
  const blueprint = useMemo(() => buildMaintenanceBlueprint(inputs), [inputs]);

  const companyAverages = companies.map((company) => ({
    ...company,
    average: averageScore(company.id),
    evidence: evidenceMix(company.id)
  }));

  const dutchAverage =
    companyAverages.filter((company) => company.countryGroup === "Dutch").reduce((sum, company) => sum + company.average, 0) /
    2;
  const belgianAverage =
    companyAverages.filter((company) => company.countryGroup === "Belgian").reduce((sum, company) => sum + company.average, 0) /
    2;

  return (
    <main className="maintenance-shell">
      <nav className="maintenance-topnav" aria-label="Dashboard sections">
        <a href="#summary">Summary</a>
        <a href="#companies">Companies</a>
        <a href="#matrix">Maturity</a>
        <a href="#builder">Blueprint builder</a>
        <a href="#sources">Sources</a>
      </nav>

      <section className="maintenance-hero" id="summary">
        <div className="hero-copy">
          <span className="source-label">PDF-backed analytical dashboard</span>
          <h1>Preventive-maintenance benchmark for dredging and marine fleets</h1>
          <p>
            Compare Boskalis, Van Oord, Jan De Nul, and DEME across visible preventive-maintenance practices, evidence
            confidence, and reusable operating-model patterns.
          </p>
          <div className="hero-actions" aria-label="Primary dashboard actions">
            <a className="primary-button compact" href="#builder">
              <SlidersHorizontal size={17} aria-hidden="true" />
              Build custom roadmap
            </a>
            <a className="secondary-button" href="#matrix">
              <Table2 size={17} aria-hidden="true" />
              Review maturity matrix
            </a>
          </div>
        </div>
        <div className="hero-analytics" aria-label="Executive summary metrics">
          <div className="summary-card emphasized">
            <span>Core finding</span>
            <strong>All four companies use preventive maintenance.</strong>
            <p>
              DEME and Boskalis show stronger public evidence of advanced digital systems. Van Oord shows strategic
              intent around sensors and predictive maintenance. Jan De Nul shows strong AMOS-based structure, training,
              service contracts, and operational monitoring.
            </p>
          </div>
          <div className="country-score-row">
            <div>
              <span>Dutch average</span>
              <strong>{dutchAverage.toFixed(1)}/5</strong>
              <p>Boskalis + Van Oord</p>
            </div>
            <div>
              <span>Belgian average</span>
              <strong>{belgianAverage.toFixed(1)}/5</strong>
              <p>Jan De Nul + DEME</p>
            </div>
          </div>
        </div>
      </section>

      <section className="dashboard-section" id="companies">
        <div className="section-heading">
          <div>
            <h2>Company Comparison</h2>
            <p>Scores show visible maturity from the PDF, not a claim of undisclosed internal performance.</p>
          </div>
          <Gauge size={22} aria-hidden="true" />
        </div>
        <div className="company-grid">
          {companyAverages.map((company) => (
            <article className="company-card" key={company.id} style={{ "--company-color": company.color } as CSSProperties}>
              <div className="company-card-top">
                <div>
                  <h3>{company.name}</h3>
                  <span>{company.countryGroup} - {company.country}</span>
                </div>
                <strong>{company.average.toFixed(1)}</strong>
              </div>
              <p>{company.summary}</p>
              <div className="evidence-strip" aria-label={`${company.name} evidence mix`}>
                <span className="confidence-high">High {company.evidence.High}</span>
                <span className="confidence-medium">Medium {company.evidence.Medium}</span>
                <span className="confidence-low">Low {company.evidence.Low}</span>
              </div>
              <ul>
                {company.confirmedEvidence.slice(0, 3).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="interpretation-box">
                <strong>Interpretation</strong>
                <p>{company.interpretation}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Dutch Versus Belgian Approach</h2>
            <p>The contrast is based on visible disclosures and should be read with the confidence caveats.</p>
          </div>
          <Anchor size={22} aria-hidden="true" />
        </div>
        <div className="country-grid">
          {countryComparisons.map((group) => (
            <article className="country-card" key={group.label}>
              <span>{group.companies}</span>
              <h3>{group.label}</h3>
              <p>{group.emphasis}</p>
              <ul>
                {group.strengths.map((strength) => (
                  <li key={strength}>{strength}</li>
                ))}
              </ul>
              <div className="source-caveat">{group.caveat}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-section matrix-section" id="matrix">
        <div className="section-heading">
          <div>
            <h2>Maintenance Maturity Matrix</h2>
            <p>Each cell combines a 1-5 score with source confidence. Low confidence means limited public evidence, not poor practice.</p>
          </div>
          <BarChart3 size={22} aria-hidden="true" />
        </div>
        <div className="analytics-grid">
          <div className="maturity-bars panel-flat">
            {companyAverages.map((company) => (
              <div className="maturity-bar-row" key={company.id}>
                <span>{company.name}</span>
                <div className="bar-track">
                  <div style={{ width: `${(company.average / 5) * 100}%`, background: company.color }} />
                </div>
                <strong>{company.average.toFixed(1)}</strong>
              </div>
            ))}
          </div>
          <div className="panel-flat confidence-panel">
            <h3>Evidence confidence</h3>
            <p>
              DEME has the most detailed public digital-maintenance evidence. Van Oord has clear strategic statements but fewer
              named-system details. Jan De Nul has detailed AMOS evidence with limited explicit predictive-maintenance evidence.
            </p>
          </div>
        </div>
        <div className="heatmap-wrap">
          <table className="heatmap-table">
            <thead>
              <tr>
                <th>Dimension</th>
                {companies.map((company) => (
                  <th key={company.id}>{company.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dimensions.map((dimension) => (
                <tr key={dimension.id}>
                  <th>{dimension.label}</th>
                  {companies.map((company) => {
                    const score = maturityScores[company.id][dimension.id];
                    return (
                      <td className={scoreTone(score.score)} key={company.id}>
                        <strong>{score.score}/5</strong>
                        <span className={confidenceClass[score.confidence]}>{score.confidence}</span>
                        <small>{score.evidence}</small>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Best Practices Library</h2>
            <p>Reusable patterns extracted from the PDF, with examples and confidence shown for each practice.</p>
          </div>
          <BookOpenCheck size={22} aria-hidden="true" />
        </div>
        <div className="practice-grid">
          {bestPractices.map((practice) => (
            <article className="practice-card" key={practice.title}>
              <div>
                <h3>{practice.title}</h3>
                <span className={confidenceClass[practice.confidence]}>{practice.confidence}</span>
              </div>
              <p>{practice.description}</p>
              <small>{practice.examples}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-section value-section">
        <div className="section-heading">
          <div>
            <h2>Implementation Value Versus Difficulty</h2>
            <p>Use this to sequence practices before committing to fleet-wide transformation.</p>
          </div>
          <Layers3 size={22} aria-hidden="true" />
        </div>
        <div className="value-matrix" aria-label="Implementation value versus difficulty matrix">
          <span className="axis y-axis">Business value</span>
          <span className="axis x-axis">Implementation difficulty</span>
          {implementationMatrix.map((item) => (
            <div
              className="matrix-dot"
              key={item.title}
              style={{
                left: `${10 + (item.difficulty - 1) * 20}%`,
                bottom: `${10 + (item.value - 1) * 20}%`
              }}
            >
              <strong>{item.title}</strong>
              <small>{item.inspiredBy}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-section builder-section" id="builder">
        <div className="section-heading">
          <div>
            <h2>Custom Maintenance Blueprint Builder</h2>
            <p>Select a starting point and generate a local roadmap. No backend or external API is used.</p>
          </div>
          <SlidersHorizontal size={22} aria-hidden="true" />
        </div>
        <div className="builder-grid">
          <form className="builder-form">
            {(Object.keys(fieldLabels) as Array<keyof BlueprintInputs>).map((field) => (
              <label key={field}>
                {fieldLabels[field]}
                <select
                  value={inputs[field]}
                  onChange={(event) =>
                    setInputs((current) => ({
                      ...current,
                      [field]: event.target.value
                    }))
                  }
                >
                  {fieldOptions[field].map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </form>
          <div className="blueprint-output">
            <RoadmapBlock title="First 90 Days" items={blueprint.first90Days} />
            <RoadmapBlock title="6-12 Month Roadmap" items={blueprint.roadmap} />
            <RoadmapBlock title="Required Systems And Data Foundations" items={blueprint.foundations} />
            <RoadmapBlock title="Suggested KPIs" items={blueprint.suggestedKpis} />
            <RoadmapBlock title="Likely Risks" items={blueprint.risks} />
            <div className="roadmap-block">
              <h3>Company Examples Behind The Recommendations</h3>
              {blueprint.inspiredBy.map((item) => (
                <p key={item.recommendation}>
                  <strong>{item.recommendation}:</strong> {item.examples}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="dashboard-section kpi-section">
        <div className="section-heading">
          <div>
            <h2>Recommended KPI Set</h2>
            <p>The PDF does not disclose comparable benchmark values, so these are indicators to track locally.</p>
          </div>
          <ListChecks size={22} aria-hidden="true" />
        </div>
        <div className="kpi-grid">
          {recommendedKpis.map((kpi) => (
            <article className="kpi-card" key={kpi.name}>
              <h3>{kpi.name}</h3>
              <p>{kpi.use}</p>
              <small>{kpi.sourceBasis}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-section limitations-section" id="sources">
        <div className="section-heading">
          <div>
            <h2>Evidence Confidence And Limitations</h2>
            <p>{sourceMetadata.sourceRule}</p>
          </div>
          <ShipWheel size={22} aria-hidden="true" />
        </div>
        <div className="limitations-grid">
          <div className="panel-flat">
            <h3>Limitations to keep visible</h3>
            <ul>
              <li>Public disclosures are uneven and rarely include quantitative maintenance KPIs.</li>
              <li>Van Oord has less public technical detail and no named maintenance platform in the PDF.</li>
              <li>Boskalis has strong older Maximo/VDM evidence plus newer CBM and SMMS signals.</li>
              <li>Jan De Nul has detailed AMOS evidence but less explicit predictive-maintenance evidence.</li>
              <li>DEME has the strongest visible digital-maintenance evidence through PI System, Maximo/MAS, CBM, analytics, and data replication.</li>
            </ul>
          </div>
          <div className="panel-flat">
            <h3>Source notes and methodology</h3>
            <p>
              Source: <strong>{sourceMetadata.title}</strong> ({sourceMetadata.sourceFile}). The PDF itself summarizes public
              reports, presentations, case studies, press releases, job postings, and career stories through June 2026.
            </p>
            <ul>
              {sourceNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}

function RoadmapBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="roadmap-block">
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
