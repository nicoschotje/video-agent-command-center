import { describe, expect, it } from "vitest";
import { buildMaintenanceBlueprint, defaultBlueprintInputs } from "../maintenance-blueprint";

describe("buildMaintenanceBlueprint", () => {
  it("generates a source-backed roadmap with required sections", () => {
    const blueprint = buildMaintenanceBlueprint(defaultBlueprintInputs);

    expect(blueprint.first90Days.length).toBeGreaterThanOrEqual(5);
    expect(blueprint.roadmap.length).toBeGreaterThanOrEqual(5);
    expect(blueprint.foundations).toContain("Failure and near-miss reporting with root-cause review.");
    expect(blueprint.suggestedKpis).toContain("Planned maintenance compliance");
    expect(blueprint.risks.some((risk) => risk.includes("Predictive analytics"))).toBe(true);
    expect(blueprint.inspiredBy.some((item) => item.examples.includes("Boskalis"))).toBe(true);
  });

  it("adds replication foundation for large dispersed fleets", () => {
    const blueprint = buildMaintenanceBlueprint({
      ...defaultBlueprintInputs,
      fleetSize: "large",
      sensorCapability: "advanced",
      capacity: "major-program"
    });

    expect(blueprint.foundations.some((item) => item.includes("Replication"))).toBe(true);
    expect(blueprint.inspiredBy.some((item) => item.examples.includes("DEME Maximo data replication"))).toBe(true);
  });
});
