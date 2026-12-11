import { describe, expect, it } from "vitest";
import { isPublicPath, safeNextPath } from "./next-path";

describe("safeNextPath", () => {
  it.each([
    ["/people", "/people"],
    ["/i/abc123", "/i/abc123"],
    ["/q/1?x=2", "/q/1?x=2"],
  ])("keeps %s", (input, expected) => {
    expect(safeNextPath(input)).toBe(expected);
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "people",
    "",
    "/a\nb",
    undefined,
    null,
    42,
  ])("falls back for %s", (input) => {
    expect(safeNextPath(input)).toBe("/");
  });
});

describe("isPublicPath", () => {
  it("lets sign-in, auth callbacks and invite pages through", () => {
    expect(isPublicPath("/login")).toBe(true);
    expect(isPublicPath("/auth/confirm")).toBe(true);
    expect(isPublicPath("/i/token")).toBe(true);
    expect(isPublicPath("/.well-known/assetlinks.json")).toBe(true);
  });

  it("protects everything else", () => {
    expect(isPublicPath("/")).toBe(false);
    expect(isPublicPath("/people")).toBe(false);
    expect(isPublicPath("/loginx")).toBe(false);
    expect(isPublicPath("/invite")).toBe(false);
  });
});
