export interface ProgressUpdate {
  /** 0–100 */
  percent: number;
  message: string;
}

export type ProgressReporter = (update: ProgressUpdate) => void;

export function formatProgress(percent: number, message: string): string {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  return `[${String(clamped).padStart(3, " ")}%] ${message}`;
}

/**
 * Discrete-step progress. Call {@link tick} once per work unit (before or while it runs),
 * then {@link done} when finished.
 */
export class StepProgress {
  private index = 0;

  constructor(
    private readonly total: number,
    private readonly onProgress?: ProgressReporter,
  ) {
    if (total < 1) {
      throw new Error("StepProgress requires at least one step.");
    }
  }

  tick(message: string): void {
    const percent = Math.min(99, Math.round((this.index / this.total) * 100));
    this.onProgress?.({ percent, message });
    this.index = Math.min(this.index + 1, this.total);
  }

  done(message = "Done"): void {
    this.onProgress?.({ percent: 100, message });
  }
}
