import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Staff only" };

export default function ForbiddenPage() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">This page is for staff only</h1>
      <p className="mt-3 text-muted">Your account does not have access to it.</p>
      <Link href="/dashboard" className="btn mt-8">
        Go to my bookings
      </Link>
    </div>
  );
}
