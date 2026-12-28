import "server-only";
import type { Logger } from "pino";
import { apiFetch } from "./api";
import { CORRELATION_HEADER, resolveCorrelationId } from "./correlation";
import { logger } from "./logger";

type Context = { log: Logger; correlationId: string };

/**
 * Wraps a Route Handler so that every log line it writes carries the request's
 * correlation ID, and unexpected errors become a clean 500.
 */
export function route<Args extends unknown[]>(
  handler: (req: Request, ctx: Context, ...args: Args) => Promise<Response>,
) {
  return async (req: Request, ...args: Args): Promise<Response> => {
    const correlationId = resolveCorrelationId(req.headers.get(CORRELATION_HEADER));
    const log = logger.child({ correlationId });
    const started = performance.now();
    let res: Response;
    try {
      res = await handler(req, { log, correlationId }, ...args);
    } catch (err) {
      log.error({ err }, "unhandled error");
      res = jsonError(500, "internal_error", "Something went wrong. Please try again.");
    }
    res.headers.set(CORRELATION_HEADER, correlationId);
    log.info(
      {
        method: req.method,
        path: new URL(req.url).pathname,
        status: res.status,
        durationMs: Math.round(performance.now() - started),
      },
      "request completed",
    );
    return res;
  };
}

export function jsonError(status: number, error: string, message: string) {
  return Response.json({ error, message }, { status });
}

/** Calls the API and passes its status and JSON body through to the browser. */
export async function proxy(
  path: string,
  { log, correlationId }: Context,
  init: RequestInit & { token?: string } = {},
) {
  try {
    const res = await apiFetch(path, { ...init, cache: "no-store", correlationId });
    log.info({ apiPath: path, apiStatus: res.status }, "API responded");
    return Response.json(await res.json(), { status: res.status });
  } catch (err) {
    log.error({ err, apiPath: path }, "API call failed");
    return jsonError(502, "api_unavailable", "The booking service is not responding. Please try again.");
  }
}
