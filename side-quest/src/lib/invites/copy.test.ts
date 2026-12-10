import { describe, expect, it } from "vitest";
import { inviteHeadline, questShareText } from "./copy";

describe("inviteHeadline", () => {
  it("matches the spec copy", () => {
    expect(inviteHeadline("Jess", 3)).toBe("Jess invited you and 3 others");
    expect(inviteHeadline("Jess", 1)).toBe("Jess invited you and 1 other");
    expect(inviteHeadline("Jess", 0)).toBe("Jess invited you");
  });
});

describe("questShareText", () => {
  it("counts the reader as one of the invitees", () => {
    expect(questShareText("Jess", "Board game night", 4)).toBe("Jess invited you and 3 others: Board game night");
    expect(questShareText("Jess", "Coffee", 1)).toBe("Jess invited you: Coffee");
    expect(questShareText("Jess", "Coffee", 0)).toBe("Jess invited you: Coffee");
  });
});
