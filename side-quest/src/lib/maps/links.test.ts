import { describe, expect, it } from "vitest";
import { directionsUrl } from "./links";

describe("directionsUrl", () => {
  it("builds a Maps URLs directions link", () => {
    expect(directionsUrl({ lat: 40.73, lng: -74 })).toBe("https://www.google.com/maps/dir/?api=1&destination=40.73%2C-74");
  });
});
