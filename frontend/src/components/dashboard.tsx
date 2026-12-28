"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BookingForm } from "./booking-form";
import { BookingList } from "./booking-list";

export function Dashboard() {
  const { data: session } = useSession();
  const resourceId = useSearchParams().get("resource") ?? "";

  if (session && session.user.role !== "student") {
    return (
      <p className="panel mt-6 p-6">
        Only students can book equipment.{" "}
        <Link href="/staff" className="link">
          Manage all bookings
        </Link>
      </p>
    );
  }

  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[22rem_1fr]">
      <BookingForm initialResourceId={resourceId} />
      <BookingList />
    </div>
  );
}
