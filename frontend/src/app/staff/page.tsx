import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { StaffBookings } from "@/components/staff-bookings";
import { apiFetch } from "@/lib/api";
import { getAuth } from "@/lib/auth";
import { CORRELATION_HEADER } from "@/lib/correlation";
import type { Booking, Paged } from "@/lib/types";

export const metadata: Metadata = { title: "All bookings" };

// SSR: private data that depends on who is asking, so it must never be cached.
export const dynamic = "force-dynamic";

export default async function StaffPage() {
  // Second check. The middleware already guards this route, but the page does not rely on it.
  const auth = await getAuth();
  if (!auth) redirect("/login?callbackUrl=/staff");
  if (auth.role !== "staff") redirect("/forbidden");

  const res = await apiFetch("/api/v1/bookings?limit=100", {
    token: auth.accessToken,
    cache: "no-store",
    correlationId: (await headers()).get(CORRELATION_HEADER) ?? undefined,
  });
  if (!res.ok) throw new Error(`Could not load bookings (API returned ${res.status})`);
  const { data }: Paged<Booking> = await res.json();

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">All bookings</h1>
      <StaffBookings bookings={data} />
    </>
  );
}
