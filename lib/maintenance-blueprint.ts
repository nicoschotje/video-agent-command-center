import { bestPractices, recommendedKpis } from "./maintenance-data";

export type BlueprintInputs = {
  fleetSize: "small" | "mid" | "large";
  assetCriticality: "mixed" | "high" | "mission-critical";
  maturity: "manual" | "planned" | "digital";
  sensorCapability: "limited" | "instrumented" | "advanced";
  sustainabilityPriority: "standard" | "high" | "regulatory";
  logisticsMaturity: "basic" | "regional" | "integrated";
  trainingMaturity: "ad-hoc" | "structured" | "simulator";
  capacity: "lean" | "balanced" | "major-program";
};

export type BlueprintOutput = {
  first90Days: string[];
  roadmap: string[];
  foundations: string[];
  suggestedKpis: string[];
  risks: string[];
  inspiredBy: Array<{ recommendation: string; examples: string }>;
};

export const defaultBlueprintInputs: BlueprintInputs = {
  fleetSize: "mid",
  assetCriticality: "high",
  maturity: "planned",
  sensorCapability: "instrumented",
  sustainabilityPriority: "high",
  logisticsMaturity: "regional",
  trainingMaturity: "structured",
  capacity: "balanced"
};

export function buildMaintenanceBlueprint(inputs: BlueprintInputs): BlueprintOutput {
  const first90Days = [
    "Create or refresh the asset register and rank vessels, mission equipment, engines, pumps, and emissions-critical systems by operational criticality.",
    inputs.maturity === "manual"
      ? "Select a CMMS/PMS roadmap and migrate the highest-criticality assets first, with work orders, spare parts, counters, and maintenance plans as mandatory fields."
      : "Audit CMMS/PMS data quality, work-order discipline, spare-parts fields, and asset history before adding more advanced analytics.",
    inputs.logisticsMaturity === "basic"
      ? "Map critical spares, lead times, current warehouse coverage, and vessel-specific availability gaps."
      : "Validate that regional or vessel warehouses are visible in the maintenance system and linked to work planning.",
    inputs.trainingMaturity === "ad-hoc"
      ? "Define a crew training baseline for CMMS use, maintenance routines, safety reporting, and fuel/emissions-aware operations."
      : "Review crew and technician training completion for the maintenance system and critical operational procedures."
  ];

  if (inputs.sensorCapability === "limited") {
    first90Days.push("Choose a small sensor-readiness pilot for one critical system before committing to predictive maintenance claims.");
  } else {
    first90Days.push("Pick one critical monitored system for a condition-based maintenance pilot with clear triggers and a before/after reliability baseline.");
  }

  const roadmap = [
    "Formalize planned maintenance scheduling in the CMMS/PMS and align major retrofits or drydock work with maintenance windows.",
    inputs.sensorCapability === "advanced"
      ? "Connect live operational data to maintenance planning and test predictive analytics on the highest-value failure modes."
      : "Build condition-monitoring data capture for engines, pumps, fuel, temperature, vibration, or emissions before expanding analytics.",
    inputs.logisticsMaturity === "integrated"
      ? "Use maintenance history to forecast critical spare demand and tune inventory levels."
      : "Create a regional or vessel-specific critical-spares model inspired by Boskalis hubs and Jan De Nul vessel warehouse setup.",
    inputs.sustainabilityPriority === "standard"
      ? "Add fuel and emissions review points to critical maintenance routines where data exists."
      : "Link CBM, emissions monitoring, and retrofit planning to fuel-consumption and emissions-impact reporting.",
    inputs.trainingMaturity === "simulator"
      ? "Use simulator sessions to rehearse abnormal operations, handovers, and maintenance-sensitive procedures."
      : "Introduce structured refresher training and scenario-based drills for crew and technical teams."
  ];

  if (inputs.capacity === "major-program") {
    roadmap.push("Assess specialist partners for analytics, CMMS migration, electrical systems, automation, or replication support.");
  } else {
    roadmap.push("Use a bounded pilot scope before scaling to fleet-wide analytics or supplier programs.");
  }

  const foundations = [
    "Single accountable asset register with criticality ranking.",
    "CMMS/PMS fields for components, counters, spare parts, work orders, maintenance plans, and history.",
    "Evidence tiers for each practice so confirmed practices are not mixed with inferred practices.",
    "Failure and near-miss reporting with root-cause review.",
    "Data governance for sensor signals, emissions data, and work-order quality."
  ];

  if (inputs.fleetSize === "large") {
    foundations.push("Replication or synchronization design for vessels that operate away from stable shore connectivity.");
  }

  const suggestedKpis = recommendedKpis
    .filter((kpi) => {
      if (inputs.sustainabilityPriority === "standard" && kpi.name.includes("Emissions")) return false;
      if (inputs.trainingMaturity === "simulator" || inputs.trainingMaturity === "structured") return true;
      return kpi.name !== "Training completion";
    })
    .slice(0, inputs.capacity === "lean" ? 6 : 9)
    .map((kpi) => kpi.name);

  const risks = [
    "Weak asset data can make CMMS, CBM, or predictive maintenance appear mature while work-order decisions remain unreliable.",
    "Predictive analytics can overreach if sensor coverage, failure history, and technical skills are not ready.",
    "Spare-parts centralization can reduce downtime only if lead times, vessel criticality, and inventory ownership are clear.",
    "Public-company examples are evidence-limited, so the model should be adapted through pilots rather than copied blindly."
  ];

  if (inputs.capacity === "lean") {
    risks.push("A lean implementation capacity may require fewer pilots and stricter sequencing to avoid data and training overload.");
  }

  const inspiredBy = [
    {
      recommendation: "CMMS/PMS foundation and data quality",
      examples: "Boskalis VDM/Maximo, Jan De Nul AMOS, DEME Maximo/MAS"
    },
    {
      recommendation: "Critical-asset condition monitoring",
      examples: "Boskalis hopper-dredger CBM, DEME engine logging and CBM pilots, Van Oord sensor direction"
    },
    {
      recommendation: "Spare-parts and logistics model",
      examples: "Boskalis global hubs and Jan De Nul vessel warehouse setup"
    },
    {
      recommendation: "Sustainability-linked maintenance",
      examples: "Boskalis fuel reduction, Jan De Nul emissions monitoring, Van Oord maintenance-aligned upgrades, DEME CBM analytics"
    }
  ];

  if (inputs.capacity !== "lean") {
    inspiredBy.push({
      recommendation: "Specialist partner strategy",
      examples: "Jan De Nul Alewijnse contract and DEME Cohesive MAS implementation support"
    });
  }

  if (inputs.fleetSize === "large" || inputs.sensorCapability === "advanced") {
    inspiredBy.push({
      recommendation: "Vessel and shore data synchronization",
      examples: "DEME Maximo data replication across dispersed vessels"
    });
  }

  return {
    first90Days,
    roadmap,
    foundations,
    suggestedKpis,
    risks,
    inspiredBy: inspiredBy.filter((item) =>
      bestPractices.some((practice) => item.examples.toLowerCase().includes(practice.examples.split(" ")[0].toLowerCase()))
    )
  };
}
