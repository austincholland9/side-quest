import { describe, expect, it } from "vitest";
import { PRESETS, presetsFor, QUEST_TYPES } from "./catalog";

describe("presets", () => {
  it("has the six Favor and six Together presets from the spec", () => {
    expect(presetsFor("favor").map((p) => p.label)).toEqual([
      "Flowers", "Coffee", "Dessert", "Pick me up", "Groceries", "Dry cleaning",
    ]);
    expect(presetsFor("together").map((p) => p.label)).toEqual([
      "Dinner", "Date night", "Board game night", "Walk", "Workout", "Build furniture",
    ]);
    expect(presetsFor("solo")).toEqual([]);
  });

  it("only uses known types and unique ids", () => {
    for (const p of PRESETS) expect(QUEST_TYPES).toContain(p.type);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
});
