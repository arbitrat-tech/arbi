import { NextRequest, NextResponse } from "next/server";
import { captureException } from "@/lib/monitoring/report";
import { logger, serializeError } from "@/lib/logger";

export type ApiContext = {
  params?: Promise<Record<string, string | string[]>> | Record<string, string | string[]>;
};

export type ApiResult = Response | NextResponse | object | null | undefined;

export type ApiHandler = (
  request: NextRequest,
  context: ApiContext,
) => Promise<ApiResult> | ApiResult;

function toResponse(result: ApiResult): NextResponse {
  if (result instanceof NextResponse) {
    return result;
  }
  if (result instanceof Response) {
    return new NextResponse(result.body, result);
  }
  if (result === undefined || result === null) {
    return new NextResponse(null, { status: 204 });
  }
  return NextResponse.json(result);
}

function logLevelForStatus(status: number): "info" | "warn" | "error" {
  if (status >= 500) {
    return "error";
  }
  if (status >= 400) {
    return "warn";
  }
  return "info";
}

/**
 * Central entry point for App Router handlers under `app/api`.
 * Times the call, logs method/path/status/elapsedMs, and reports failures via lib/monitoring/report.
 */
export function handleApi(handler: ApiHandler) {
  return async (request: NextRequest, context: ApiContext = {}): Promise<NextResponse> => {
    const started = performance.now();
    const method = request.method;
    const path = request.nextUrl.pathname;

    try {
      const result = await handler(request, context);
      const response = toResponse(result);
      const elapsedMs = Math.round((performance.now() - started) * 100) / 100;
      const level = logLevelForStatus(response.status);
      logger[level]("api.request", {
        method,
        path,
        status: response.status,
        elapsedMs,
      });
      return response;
    } catch (error) {
      const elapsedMs = Math.round((performance.now() - started) * 100) / 100;
      logger.error("api.request.failed", {
        method,
        path,
        status: 500,
        elapsedMs,
        error: serializeError(error),
      });
      captureException(error);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
  };
}
