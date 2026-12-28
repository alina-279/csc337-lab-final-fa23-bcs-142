"use client";

import { EquipmentArt } from "@/components/equipment-art";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-16 text-center">
      <EquipmentArt name="Cable tester" className="mx-auto w-56" />
      <h1 className="page-title mt-8">This page could not be loaded</h1>
      <p className="mt-3 text-lg text-muted">The booking service may be down. Please try again in a moment.</p>
      <button className="btn mt-8" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
