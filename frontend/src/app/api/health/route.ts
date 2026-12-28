import { apiFetch } from "@/lib/api";
import { route } from "@/lib/route";

export const dynamic = "force-dynamic";

export const GET = route(async (_req, { log, correlationId }) => {
  let api: "up" | "down" = "down";
  try {
    const res = await apiFetch("/healthz", {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
      correlationId,
    });
    if (res.ok) api = "up";
    log.info({ dependency: "api", state: api, apiStatus: res.status }, "dependency checked");
  } catch (err) {
    log.error({ dependency: "api", state: api, err }, "dependency unreachable");
  }

  return Response.json(
    {
      status: api === "up" ? "healthy" : "unhealthy",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      dependencies: { api },
    },
    { status: api === "up" ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
});
