import { describe, expect, it } from "vitest";
import { SIZE_XP, xpForSize } from "./rules";

describe("quest size XP", () => {
  it("matches the spec table", () => {
    expect(SIZE_XP).toEqual({ quick: 10, standard: 25, big: 50, epic: 100 });
    expect(xpForSize("big")).toBe(50);
  });
});
