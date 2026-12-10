import { describe, expect, it } from "vitest";
import { questInputSchema } from "./schema";

const base = {
  kind: "favor",
  title: "  Pick up my dry cleaning ",
  details: "Pleaseeee",
  type: "laundry",
  size: "quick",
  hearts: "2",
  lat: "40.73",
  lng: "-74.0",
  placeLabel: "Hudson Street",
  startsAt: "",
  memberIds: ["11111111-2222-4333-8444-555555555555"],
};

describe("questInputSchema", () => {
  it("parses a full favor", () => {
    const q = questInputSchema.parse(base);
    expect(q.title).toBe("Pick up my dry cleaning");
    expect(q.hearts).toBe(2);
    expect(q.lat).toBeCloseTo(40.73);
    expect(q.startsAt).toBeNull();
  });

  it("requires hearts for favor and together", () => {
    expect(questInputSchema.safeParse({ ...base, hearts: "" }).success).toBe(false);
    expect(questInputSchema.safeParse({ ...base, hearts: "4" }).success).toBe(false);
  });

  it("drops hearts and refuses invitees on solo quests", () => {
    const solo = questInputSchema.parse({ ...base, kind: "solo", memberIds: [], hearts: "3" });
    expect(solo.hearts).toBeNull();
    expect(questInputSchema.safeParse({ ...base, kind: "solo" }).success).toBe(false);
  });

  it("needs both coordinates or neither", () => {
    expect(questInputSchema.safeParse({ ...base, lng: "" }).success).toBe(false);
  });

  it("requires a pin for favor and together, not solo", () => {
    const noPin = { ...base, lat: "", lng: "", placeLabel: "" };
    expect(questInputSchema.safeParse(noPin).success).toBe(false);
    expect(questInputSchema.safeParse({ ...noPin, kind: "together" }).success).toBe(false);
    expect(questInputSchema.safeParse({ ...noPin, kind: "solo", memberIds: [] }).success).toBe(true);
  });

  it("accepts an ISO time with offset", () => {
    const q = questInputSchema.parse({ ...base, startsAt: "2026-12-12T19:00:00.000Z" });
    expect(q.startsAt).toBe("2026-12-12T19:00:00.000Z");
  });

  it("rejects an empty title", () => {
    expect(questInputSchema.safeParse({ ...base, title: "   " }).success).toBe(false);
  });
});
