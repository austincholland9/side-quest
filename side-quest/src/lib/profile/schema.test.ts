import { describe, expect, it } from "vitest";
import { initialOf, isOwnAvatarUrl, nameSchema } from "./schema";

const base = "https://abc.supabase.co";
const uid = "11111111-2222-3333-4444-555555555555";

describe("isOwnAvatarUrl", () => {
  it("accepts a file in the user's folder", () => {
    expect(isOwnAvatarUrl(`${base}/storage/v1/object/public/avatars/${uid}/a1-b2.webp`, base, uid)).toBe(true);
  });
  it("rejects other folders, buckets and hosts", () => {
    expect(isOwnAvatarUrl(`${base}/storage/v1/object/public/avatars/other/a.webp`, base, uid)).toBe(false);
    expect(isOwnAvatarUrl(`${base}/storage/v1/object/public/other/${uid}/a.webp`, base, uid)).toBe(false);
    expect(isOwnAvatarUrl(`https://evil.example/${uid}/a.webp`, base, uid)).toBe(false);
    expect(isOwnAvatarUrl(`${base}/storage/v1/object/public/avatars/${uid}/../x.webp`, base, uid)).toBe(false);
  });
});

describe("nameSchema", () => {
  it("trims and requires a name", () => {
    expect(nameSchema.parse("  Jess ")).toBe("Jess");
    expect(nameSchema.safeParse("   ").success).toBe(false);
  });
});

describe("initialOf", () => {
  it("uses the first letter, or ? when empty", () => {
    expect(initialOf("jess")).toBe("J");
    expect(initialOf("")).toBe("?");
  });
});
