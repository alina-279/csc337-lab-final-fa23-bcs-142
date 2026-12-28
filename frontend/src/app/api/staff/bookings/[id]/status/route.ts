import { revalidatePath } from "next/cache";
import { getAuth } from "@/lib/auth";
import { jsonError, proxy, route } from "@/lib/route";

type Params = { params: Promise<{ id: string }> };

export const PATCH = route(async (req, ctx, { params }: Params) => {
  const auth = await getAuth();
  if (!auth) return jsonError(401, "unauthenticated", "Please log in again.");
  if (auth.role !== "staff") {
    ctx.log.warn({ role: auth.role }, "status change refused");
    return jsonError(403, "forbidden", "Only staff can change a booking's status.");
  }
  const { id } = await params;
  const res = await proxy(`/api/v1/bookings/${encodeURIComponent(id)}/status`, ctx, {
    method: "PATCH",
    body: await req.text(),
    token: auth.accessToken,
  });
  if (res.ok) {
    const { resourceId } = await res.clone().json();
    revalidatePath(`/resources/${resourceId}`);
  }
  return res;
});
