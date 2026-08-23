import * as Sentry from "@sentry/nextjs";

export function addUiBreadcrumb(action: string, target: string): void {
  Sentry.addBreadcrumb({
    category: "ui",
    message: `${action}:${target}`,
    level: "info",
  });
}

export function captureException(error: unknown): void {
  Sentry.captureException(error);
}
