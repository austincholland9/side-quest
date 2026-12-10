import { describe, expect, it } from "vitest";
import { distanceMiles, formatDistance } from "./distance";

describe("distanceMiles", () => {
  it("is zero for the same point", () => {
    expect(distanceMiles({ lat: 40.7, lng: -74 }, { lat: 40.7, lng: -74 })).toBe(0);
  });

  it("matches a known distance (Union Square to Washington Square, about 0.5 mi)", () => {
    const d = distanceMiles({ lat: 40.7359, lng: -73.9911 }, { lat: 40.7308, lng: -73.9973 });
    expect(d).toBeGreaterThan(0.45);
    expect(d).toBeLessThan(0.55);
  });

  it("matches New York to Los Angeles within 1%", () => {
    const d = distanceMiles({ lat: 40.7128, lng: -74.006 }, { lat: 34.0522, lng: -118.2437 });
    expect(d).toBeGreaterThan(2420);
    expect(d).toBeLessThan(2470);
  });
});

describe("formatDistance", () => {
  it("formats like the reference", () => {
    expect(formatDistance(0.6912)).toBe("0.69 mi");
    expect(formatDistance(0.05)).toBe("260 ft");
    expect(formatDistance(0)).toBe("10 ft");
    expect(formatDistance(23.4)).toBe("23 mi");
    expect(formatDistance(Number.NaN)).toBe("");
  });
});
