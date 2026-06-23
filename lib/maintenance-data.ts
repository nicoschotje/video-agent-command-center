export type CompanyId = "boskalis" | "van-oord" | "jan-de-nul" | "deme";

export type Confidence = "High" | "Medium" | "Low";

export type DimensionId =
  | "cmms"
  | "planned"
  | "condition"
  | "predictive"
  | "analytics"
  | "logistics"
  | "drydock"
  | "safety"
  | "sustainability"
  | "training"
  | "supplier";

export type MaturityScore = {
  score: 1 | 2 | 3 | 4 | 5;
  confidence: Confidence;
  evidence: string;
};

export const sourceMetadata = {
  title: "Preventive Maintenance Systems and Best Practices at Boskalis, Van Oord, Jan De Nul and DEME",
  sourceFile: "Deep Research Agent Workflow (1).pdf",
  extractionDate: "2026-06-23",
  sourceRule:
    "Dashboard data is summarized from the supplied PDF only. Confidence labels distinguish confirmed evidence from interpretation."
};

export const dimensions: Array<{ id: DimensionId; label: string; shortLabel: string }> = [
  { id: "cmms", label: "CMMS/PMS usage", shortLabel: "CMMS" },
  { id: "planned", label: "Planned maintenance", shortLabel: "Planned" },
  { id: "condition", label: "Condition-based maintenance", shortLabel: "CBM" },
  { id: "predictive", label: "Predictive maintenance", shortLabel: "Predictive" },
  { id: "analytics", label: "Sensor and data analytics maturity", shortLabel: "Analytics" },
  { id: "logistics", label: "Spare-parts and logistics management", shortLabel: "Logistics" },
  { id: "drydock", label: "Drydock and retrofit planning", shortLabel: "Drydock" },
  { id: "safety", label: "Safety and compliance integration", shortLabel: "Safety" },
  { id: "sustainability", label: "Sustainability-linked maintenance", shortLabel: "Sustainability" },
  { id: "training", label: "Workforce training and simulation", shortLabel: "Training" },
  { id: "supplier", label: "Supplier/service-contract strategy", shortLabel: "Suppliers" }
];

export const companies = [
  {
    id: "boskalis" as const,
    name: "Boskalis",
    country: "Netherlands",
    countryGroup: "Dutch",
    color: "#0f766e",
    summary:
      "Strong public evidence for Value Driven Maintenance through Maximo, global spare-parts hubs, and newer signals around SMMS and condition-based maintenance linked to fuel reduction.",
    confirmedEvidence: [
      "VDM was piloted on five ships in 2008 and rolled out fleet-wide through Maximo.",
      "Maximo supported purchasing coordination and visibility of spare-parts availability.",
      "Spare parts were stored in hubs in Papendrecht, Mussafah, and Batam.",
      "A 2024 sustainability report describes condition-based maintenance on hopper dredgers to reduce fuel consumption."
    ],
    interpretation:
      "Boskalis appears to be modernizing an established planned-maintenance base with CBM and a custom SMMS, but recent technical detail on SMMS functionality is limited.",
    limitation:
      "The most detailed VDM/Maximo evidence is older; the SMMS transition is visible mainly through job-posting evidence."
  },
  {
    id: "van-oord" as const,
    name: "Van Oord",
    country: "Netherlands",
    countryGroup: "Dutch",
    color: "#2563eb",
    summary:
      "Clear strategic intent around preventive maintenance, sensors, continuous data analysis, predictive maintenance, and planned upgrades, but fewer named-system details are public.",
    confirmedEvidence: [
      "The 2025 annual report states a focus on preventive maintenance to improve reliability and resilience.",
      "The report references continuous data analysis and sensor technology to enable predictive maintenance.",
      "High-emission vessel upgrades are scheduled to align with planned maintenance.",
      "VOMS and ISM governance provide evidence of safety and compliance integration."
    ],
    interpretation:
      "Van Oord likely operates a structured PMS with digital monitoring, but the PDF does not identify a named CMMS platform.",
    limitation:
      "Public technical disclosure is high-level, so several system and logistics scores are confidence-limited."
  },
  {
    id: "jan-de-nul" as const,
    name: "Jan De Nul",
    country: "Belgium",
    countryGroup: "Belgian",
    color: "#c2410c",
    summary:
      "Strong AMOS-based structure for vessel databases, maintenance plans, warehouses, crew training, service contracts, and operational monitoring.",
    confirmedEvidence: [
      "AMOS is used to create vessel databases with units, components, spare parts, counters, and maintenance orders.",
      "When a ship is built, warehouses are established and crew are trained in the maintenance program.",
      "ULEv vessels use real-time emission monitoring in a climate-neutral coastal maintenance program.",
      "A long-term Alewijnse service contract covers electrical and automation systems across the fleet."
    ],
    interpretation:
      "Jan De Nul shows a disciplined CMMS, training, and service-contract model, while explicit CBM or predictive-maintenance evidence is limited.",
    limitation:
      "The detailed AMOS evidence comes from a career story; predictive maintenance is not directly evidenced in the PDF."
  },
  {
    id: "deme" as const,
    name: "DEME",
    country: "Belgium",
    countryGroup: "Belgian",
    color: "#7c3aed",
    summary:
      "The strongest visible digital-maintenance evidence: AVEVA PI System, live dashboards, CBM pilots, Maximo/MAS, AI/IoT analytics, and vessel data replication.",
    confirmedEvidence: [
      "AVEVA PI System presentations show live dashboards for loading, planning, and maintenance.",
      "Engine logging and CBM pilots were used to move from planned to predictive maintenance.",
      "The PDF reports a potential annual CBM saving of about EUR 400k for one asset type.",
      "DEME is implementing IBM Maximo Application Suite and has used data replication across dispersed vessels since 2016."
    ],
    interpretation:
      "DEME combines operations data and enterprise asset management most visibly among the four companies.",
    limitation:
      "Some MAS details come from supplier press releases and job postings, although they are corroborated by multiple PDF-cited sources."
  }
];

export const maturityScores: Record<CompanyId, Record<DimensionId, MaturityScore>> = {
  boskalis: {
    cmms: { score: 5, confidence: "High", evidence: "VDM/Maximo was piloted, rolled out fleet-wide, and later supplemented by SMMS signals." },
    planned: { score: 5, confidence: "High", evidence: "Maximo supported work orders, preventive maintenance, purchasing, and spare-parts coordination." },
    condition: { score: 4, confidence: "Medium", evidence: "The 2024 sustainability report describes CBM on hopper dredgers to reduce fuel consumption." },
    predictive: { score: 3, confidence: "Medium", evidence: "Older Maximo evidence references predicting essential maintenance; current predictive detail is limited." },
    analytics: { score: 4, confidence: "Medium", evidence: "Fuel sensors, CBM, and SMMS transition indicate digitalization, but system detail is limited." },
    logistics: { score: 5, confidence: "High", evidence: "Global spare-parts hubs and Maximo parts visibility are described in the PDF." },
    drydock: { score: 3, confidence: "Low", evidence: "VDM likely supports planning, but public drydock-specific detail is limited." },
    safety: { score: 4, confidence: "Medium", evidence: "The maintenance system is described as supporting ISM compliance and reliable vessel operation." },
    sustainability: { score: 4, confidence: "High", evidence: "CBM and fuel sensors are linked to fuel consumption reduction." },
    training: { score: 3, confidence: "Medium", evidence: "Fleet staff training appears through VDM and energy-efficiency programs." },
    supplier: { score: 3, confidence: "Low", evidence: "Engine-manufacturer partnership is noted for CBM, but broad contract strategy is not detailed." }
  },
  "van-oord": {
    cmms: { score: 3, confidence: "Medium", evidence: "Preventive maintenance is explicit, but no named CMMS/PMS is disclosed." },
    planned: { score: 4, confidence: "Medium", evidence: "High-emission vessel upgrades are scheduled with planned maintenance." },
    condition: { score: 3, confidence: "Medium", evidence: "Sensor technology and continuous data analysis are reported, but CBM implementation detail is limited." },
    predictive: { score: 4, confidence: "Medium", evidence: "The 2025 annual report states sensors and data analysis enable predictive maintenance." },
    analytics: { score: 4, confidence: "Medium", evidence: "Data standardization, connectivity, sensors, and continuous analysis are reported." },
    logistics: { score: 2, confidence: "Low", evidence: "The PDF does not provide specific spare-parts logistics evidence." },
    drydock: { score: 4, confidence: "Medium", evidence: "Retrofit scheduling is aligned with planned maintenance." },
    safety: { score: 4, confidence: "High", evidence: "VOMS complies with the ISM Code and supports safe operation processes." },
    sustainability: { score: 4, confidence: "High", evidence: "High-emission vessel upgrades are integrated with maintenance planning." },
    training: { score: 3, confidence: "Medium", evidence: "Simulators and digital training are mentioned for efficiency and safety." },
    supplier: { score: 2, confidence: "Low", evidence: "The PDF does not disclose a specialist maintenance contract strategy." }
  },
  "jan-de-nul": {
    cmms: { score: 4, confidence: "High", evidence: "AMOS is described in detail as the system for vessel databases, parts, counters, and maintenance orders." },
    planned: { score: 4, confidence: "High", evidence: "AMOS creates maintenance plans when ships are built." },
    condition: { score: 2, confidence: "Low", evidence: "Real-time emission monitoring is evidenced, but explicit CBM is not." },
    predictive: { score: 1, confidence: "Low", evidence: "The PDF gives little direct predictive-maintenance evidence." },
    analytics: { score: 3, confidence: "Medium", evidence: "Real-time emission monitoring and digital twin simulators show data-driven operations." },
    logistics: { score: 5, confidence: "High", evidence: "AMOS setup includes spare parts and warehouses for vessels." },
    drydock: { score: 2, confidence: "Low", evidence: "Drydock or retrofit planning is not publicly detailed in the PDF." },
    safety: { score: 4, confidence: "High", evidence: "QHSSE policy and service contracts support reliability and risk reduction." },
    sustainability: { score: 4, confidence: "High", evidence: "ULEv vessels use real-time emission monitoring to optimize dredging operations." },
    training: { score: 5, confidence: "High", evidence: "Crew AMOS training and digital twin simulators are clearly described." },
    supplier: { score: 5, confidence: "High", evidence: "Long-term Alewijnse contract covers electrical and automation systems across the fleet." }
  },
  deme: {
    cmms: { score: 5, confidence: "High", evidence: "DEME uses Maximo/MAS and a central PI system for asset and maintenance data." },
    planned: { score: 5, confidence: "High", evidence: "PI dashboards, Maximo/MAS, and data replication support planning and work management." },
    condition: { score: 5, confidence: "High", evidence: "Engine logging and CBM pilots are explicitly reported." },
    predictive: { score: 5, confidence: "High", evidence: "MAS uses AI, IoT, and analytics; PI supports CBM rollout and predictive direction." },
    analytics: { score: 5, confidence: "High", evidence: "PI System, live dashboards, self-service analytics, and MAS are described." },
    logistics: { score: 3, confidence: "Medium", evidence: "Data replication supports dispersed vessels, but spare-parts practice detail is limited." },
    drydock: { score: 3, confidence: "Low", evidence: "MAS likely supports inspection planning, but public drydock detail is limited." },
    safety: { score: 4, confidence: "Medium", evidence: "Mission equipment roles and MAS/PI reliability aims support safe operations." },
    sustainability: { score: 4, confidence: "High", evidence: "CBM and PI analytics support fuel/load optimization and reduced energy waste." },
    training: { score: 3, confidence: "Medium", evidence: "Job postings show Maximo/MAS expertise needs; training practices are less detailed." },
    supplier: { score: 4, confidence: "Medium", evidence: "Cohesive implementation and replication support show specialist partner use." }
  }
};

export const countryComparisons = [
  {
    label: "Dutch companies",
    companies: "Boskalis and Van Oord",
    emphasis:
      "Visible emphasis on established fleet maintenance governance, reliability planning, sensor-enabled improvement, and sustainability-linked maintenance.",
    strengths: [
      "Boskalis provides strong VDM/Maximo and logistics evidence.",
      "Van Oord links planned maintenance to vessel upgrades and predictive-maintenance direction.",
      "Both connect maintenance to emissions, fuel use, reliability, and ISM-related governance."
    ],
    caveat:
      "Van Oord discloses less technical detail, and Boskalis has older detailed system evidence plus newer but less detailed SMMS signals."
  },
  {
    label: "Belgian companies",
    companies: "Jan De Nul and DEME",
    emphasis:
      "Visible emphasis on named systems, crew enablement, specialist partners, and operational data platforms.",
    strengths: [
      "Jan De Nul shows a structured AMOS setup with vessel databases, warehouses, and crew training.",
      "DEME shows the strongest public digital-maintenance evidence through PI, Maximo/MAS, CBM, analytics, and replication.",
      "Both show strong supporting practices: service contracts, training, monitoring, and reliability governance."
    ],
    caveat:
      "Jan De Nul has less explicit predictive-maintenance evidence; DEME's MAS details partly rely on supplier and job-posting evidence."
  }
];

export const bestPractices = [
  {
    title: "Robust CMMS/PMS",
    description: "Use a system such as Maximo, AMOS, MAS, SMMS, or equivalent to manage work orders, asset history, spare parts, and compliance documentation.",
    examples: "Boskalis, Jan De Nul, DEME; Van Oord is inferred from planned-maintenance statements.",
    confidence: "High" as Confidence
  },
  {
    title: "Value Driven Maintenance",
    description: "Link maintenance decisions to asset value, reliability, cost, and resource availability instead of treating work orders as isolated tasks.",
    examples: "Boskalis VDM/Maximo and VDM Control Panel evidence.",
    confidence: "High" as Confidence
  },
  {
    title: "Condition-based maintenance",
    description: "Monitor equipment condition and trigger work based on evidence from engines, fuel systems, vibration, temperature, or emissions data.",
    examples: "Boskalis hopper dredgers, DEME engine logging and CBM pilots, Van Oord sensor direction.",
    confidence: "Medium" as Confidence
  },
  {
    title: "Predictive maintenance with AI/analytics",
    description: "Use analytics and predictive models to forecast failures and optimize maintenance intervals, starting with high-value assets.",
    examples: "DEME MAS/PI evidence and Van Oord predictive-maintenance statements.",
    confidence: "Medium" as Confidence
  },
  {
    title: "Centralized spare-parts logistics",
    description: "Connect inventory, warehouses, and planning so the right parts are visible and available before vessels lose productive time.",
    examples: "Boskalis global hubs and Jan De Nul vessel warehouse setup.",
    confidence: "High" as Confidence
  },
  {
    title: "Vessel/shore data replication",
    description: "Synchronize maintenance data between vessels and shore systems so dispersed fleets keep reliable records and central oversight.",
    examples: "DEME Maximo data replication across dispersed vessels.",
    confidence: "High" as Confidence
  },
  {
    title: "Sustainability-linked maintenance",
    description: "Use maintenance planning to reduce fuel use, emissions, and retrofit downtime while preserving reliability.",
    examples: "Boskalis CBM fuel reduction, Van Oord retrofit scheduling, Jan De Nul real-time emissions, DEME CBM analytics.",
    confidence: "High" as Confidence
  },
  {
    title: "Digital twin and crew training",
    description: "Train crews on system usage and complex operations so maintenance quality and operational safety improve together.",
    examples: "Jan De Nul digital twin simulators, Van Oord simulators, Boskalis energy-efficiency training.",
    confidence: "Medium" as Confidence
  },
  {
    title: "Long-term specialist service contracts",
    description: "Use expert partners for complex electrical, automation, analytics, or asset-management systems where internal capacity is constrained.",
    examples: "Jan De Nul Alewijnse service contract and DEME Cohesive implementation support.",
    confidence: "Medium" as Confidence
  }
];

export const implementationMatrix = [
  { title: "CMMS data-quality reset", value: 5, difficulty: 2, confidence: "High" as Confidence, inspiredBy: "Boskalis, Jan De Nul, DEME" },
  { title: "Critical-asset CBM pilot", value: 5, difficulty: 3, confidence: "Medium" as Confidence, inspiredBy: "Boskalis, DEME, Van Oord" },
  { title: "Predictive analytics pilot", value: 4, difficulty: 4, confidence: "Medium" as Confidence, inspiredBy: "DEME, Van Oord" },
  { title: "Spare-parts hub model", value: 4, difficulty: 3, confidence: "High" as Confidence, inspiredBy: "Boskalis, Jan De Nul" },
  { title: "Vessel data replication", value: 4, difficulty: 4, confidence: "High" as Confidence, inspiredBy: "DEME" },
  { title: "Crew simulator/training program", value: 3, difficulty: 3, confidence: "Medium" as Confidence, inspiredBy: "Jan De Nul, Van Oord" },
  { title: "Specialist service contract", value: 3, difficulty: 2, confidence: "Medium" as Confidence, inspiredBy: "Jan De Nul, DEME" },
  { title: "Maintenance-linked emissions monitoring", value: 4, difficulty: 3, confidence: "High" as Confidence, inspiredBy: "Jan De Nul, Boskalis, Van Oord" }
];

export const recommendedKpis = [
  {
    name: "Planned maintenance compliance",
    use: "Shows whether scheduled maintenance is executed as planned.",
    sourceBasis: "The PDF recommends planned maintenance compliance as a continuous-improvement KPI."
  },
  {
    name: "Unplanned downtime",
    use: "Tracks reliability impact and business disruption.",
    sourceBasis: "The PDF repeatedly frames preventive, CBM, and predictive maintenance around reducing downtime."
  },
  {
    name: "Mean time between failures",
    use: "Measures whether reliability is improving on critical assets.",
    sourceBasis: "The PDF includes mean time between failures in its recommended KPI examples."
  },
  {
    name: "Maintenance backlog",
    use: "Highlights deferred work and capacity pressure.",
    sourceBasis: "Derived from the PDF's CMMS/work-order and planning framework; no benchmark value is disclosed."
  },
  {
    name: "Spare-parts availability",
    use: "Shows whether critical parts are available before vessels lose time.",
    sourceBasis: "Supported by Boskalis parts hubs and Jan De Nul warehouse evidence."
  },
  {
    name: "Critical asset availability",
    use: "Connects maintenance performance to operating readiness.",
    sourceBasis: "Supported by the PDF's focus on reliability, vessel uptime, and criticality ranking."
  },
  {
    name: "Fuel consumption impact",
    use: "Connects maintenance actions to fuel-efficiency outcomes.",
    sourceBasis: "Supported by Boskalis CBM fuel-reduction evidence and the PDF's sustainability framework."
  },
  {
    name: "Emissions impact",
    use: "Tracks maintenance contribution to environmental performance.",
    sourceBasis: "Supported by Jan De Nul real-time emissions monitoring and retrofit/CBM evidence."
  },
  {
    name: "Work-order completion time",
    use: "Measures execution speed after maintenance work is generated.",
    sourceBasis: "Derived from the PDF's CMMS and work-order planning discussion; no benchmark value is disclosed."
  },
  {
    name: "Training completion",
    use: "Tracks whether crew and technical teams can execute the maintenance model.",
    sourceBasis: "Supported by Jan De Nul AMOS training, simulator evidence, and Boskalis training references."
  }
];

export const sourceNotes = [
  "The PDF categorizes source quality as Tier 1 official reports and policies, Tier 2 industry or consultant evidence, and Tier 3 job postings or career stories.",
  "Boskalis evidence includes older official VDM/Maximo documents, a Mainnovation case study, a 2025 SMMS job posting, and 2024 sustainability-report CBM evidence.",
  "Van Oord evidence is primarily from the 2025 annual report and is clear on direction but limited on named maintenance systems.",
  "Jan De Nul evidence includes an AMOS career story, 2025 impact report, QHSSE policy, Alewijnse service-contract news, and simulator news.",
  "DEME evidence includes AVEVA PI presentations, OSIsoft/TrendMiner CBM material, Cohesive MAS press release, industry confirmation, and Maximo job-posting support.",
  "The PDF states that public maintenance KPIs are rarely disclosed; this dashboard does not add benchmark values that the PDF does not provide."
];
