import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LongPress } from "./long-press";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("LongPress", () => {
  it("fires after the hold time", () => {
    const fire = vi.fn();
    const lp = new LongPress<string>(fire, 500, 10);
    lp.start({ x: 0, y: 0 }, "here");
    vi.advanceTimersByTime(499);
    expect(fire).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fire).toHaveBeenCalledWith("here");
  });

  it("is cancelled by a drag past the slop", () => {
    const fire = vi.fn();
    const lp = new LongPress<string>(fire, 500, 10);
    lp.start({ x: 0, y: 0 }, "here");
    lp.move({ x: 6, y: 6 });
    expect(lp.pending).toBe(true);
    lp.move({ x: 9, y: 9 });
    expect(lp.pending).toBe(false);
    vi.advanceTimersByTime(1000);
    expect(fire).not.toHaveBeenCalled();
  });

  it("is cancelled by lifting early", () => {
    const fire = vi.fn();
    const lp = new LongPress<string>(fire);
    lp.start({ x: 0, y: 0 }, "here");
    vi.advanceTimersByTime(200);
    lp.cancel();
    vi.advanceTimersByTime(1000);
    expect(fire).not.toHaveBeenCalled();
  });
});
