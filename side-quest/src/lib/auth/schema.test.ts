import { describe, expect, it } from "vitest";
import { emailSchema, otpSchema } from "./schema";

describe("emailSchema", () => {
  it("trims and lowercases", () => {
    expect(emailSchema.parse("  Jess@Example.COM ")).toBe("jess@example.com");
  });
  it("rejects junk", () => {
    expect(emailSchema.safeParse("jess").success).toBe(false);
  });
});

describe("otpSchema", () => {
  it("accepts 6 digits", () => {
    expect(otpSchema.parse(" 123456 ")).toBe("123456");
  });
  it("rejects letters and short codes", () => {
    expect(otpSchema.safeParse("12ab56").success).toBe(false);
    expect(otpSchema.safeParse("12345").success).toBe(false);
  });
});
