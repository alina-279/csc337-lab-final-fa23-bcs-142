import type { Metadata } from "next";
import { Suspense } from "react";
import { Dashboard } from "@/components/dashboard";

export const metadata: Metadata = { title: "My bookings" };

// The shell is static. The bookings are loaded in the browser by a Client Component.
export default function DashboardPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">My bookings</h1>
      <Suspense>
        <Dashboard />
      </Suspense>
    </>
  );
}
