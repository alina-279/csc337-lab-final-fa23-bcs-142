import type { Metadata } from "next";
import Link from "next/link";
import { EquipmentArt } from "@/components/equipment-art";

export const metadata: Metadata = { title: "Staff only" };

export default function ForbiddenPage() {
  return (
    <div className="py-16 text-center">
      <EquipmentArt name="Cable tester" className="mx-auto w-56" />
      <h1 className="page-title mt-8">This page is for staff only</h1>
      <p className="mt-3 text-lg text-muted">Your account does not have access to it.</p>
      <Link href="/dashboard" className="btn mt-8">
        Go to my bookings
      </Link>
    </div>
  );
}
