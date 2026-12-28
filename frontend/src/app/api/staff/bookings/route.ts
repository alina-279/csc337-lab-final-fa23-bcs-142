import { getAuth } from "@/lib/auth";
import { jsonError, proxy, route } from "@/lib/route";

// The middleware does not cover /api, and must not be the only guard anyway:
// the role is checked here before any staff data is returned.
export const GET = route(async (_req, ctx) => {
  const auth = await getAuth();
  if (!auth) return jsonError(401, "unauthenticated", "Please log in again.");
  if (auth.role !== "staff") {
    ctx.log.warn({ role: auth.role }, "staff data refused");
    return jsonError(403, "forbidden", "Only staff can see all bookings.");
  }
  return proxy("/api/v1/bookings?limit=100", ctx, { token: auth.accessToken });
});
