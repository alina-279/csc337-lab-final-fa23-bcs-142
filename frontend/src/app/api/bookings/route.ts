import { revalidatePath } from "next/cache";
import { getAuth } from "@/lib/auth";
import { jsonError, proxy, route } from "@/lib/route";

export const GET = route(async (_req, ctx) => {
  const auth = await getAuth();
  if (!auth) return jsonError(401, "unauthenticated", "Please log in again.");
  return proxy("/api/v1/bookings/mine?limit=100", ctx, { token: auth.accessToken });
});

export const POST = route(async (req, ctx) => {
  const auth = await getAuth();
  if (!auth) return jsonError(401, "unauthenticated", "Please log in again.");
  const res = await proxy("/api/v1/bookings", ctx, {
    method: "POST",
    body: await req.text(),
    token: auth.accessToken,
  });
  // Availability may have changed, so refresh the cached (ISR) detail page now.
  if (res.status === 201) {
    const { resourceId } = await res.clone().json();
    revalidatePath(`/resources/${resourceId}`);
  }
  return res;
});
