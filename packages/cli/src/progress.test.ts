import { describe, expect, it, vi } from "vitest";
import { formatProgress, StepProgress } from "./progress.js";

describe("progress", () => {
  it("formats percent with a padded prefix", () => {
    expect(formatProgress(0, "start")).toBe("[  0%] start");
    expect(formatProgress(42, "mid")).toBe("[ 42%] mid");
    expect(formatProgress(100, "done")).toBe("[100%] done");
  });

  it("ticks through steps and finishes at 100%", () => {
    const reports: Array<{ percent: number; message: string }> = [];
    const progress = new StepProgress(4, (update) => reports.push(update));

    progress.tick("one");
    progress.tick("two");
    progress.tick("three");
    progress.tick("four");
    progress.done("ready");

    expect(reports.map((r) => r.percent)).toEqual([0, 25, 50, 75, 100]);
    expect(reports.at(-1)?.message).toBe("ready");
    expect(reports.every((r) => r.percent <= 100)).toBe(true);
  });

  it("never reports 100% before done", () => {
    const onProgress = vi.fn();
    const progress = new StepProgress(2, onProgress);
    progress.tick("a");
    progress.tick("b");
    expect(onProgress.mock.calls.map((call) => call[0].percent)).toEqual([0, 50]);
  });
});
