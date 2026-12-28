"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { request } from "@/lib/queries";
import { formatRange } from "@/lib/time";
import type { Booking, BookingStatus } from "@/lib/types";
import { EquipmentArt } from "./equipment-art";
import { StatusBadge } from "./status-badge";

// Statuses only move forward. The API enforces this too.
const nextSteps: Record<BookingStatus, { status: BookingStatus; label: string }[]> = {
  pending: [
    { status: "confirmed", label: "Confirm" },
    { status: "cancelled", label: "Cancel" },
  ],
  confirmed: [
    { status: "completed", label: "Mark returned" },
    { status: "cancelled", label: "Cancel" },
  ],
  completed: [],
  cancelled: [],
};

export function StaffBookings({ bookings }: { bookings: Booking[] }) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const change = useMutation({
    mutationFn: ({ id, status }: { id: string; status: BookingStatus }) =>
      request<Booking>(`/api/staff/bookings/${id}/status`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      }),
    onSettled: () => startRefresh(() => router.refresh()),
  });
  const busy = change.isPending || refreshing;

  if (bookings.length === 0) return <p className="panel mt-6 p-6 text-muted">No bookings yet.</p>;

  const waiting = bookings.filter((b) => b.status === "pending").length;

  return (
    <>
      <p className="mt-3 text-lg text-muted">
        {waiting === 0
          ? "Nothing is waiting for you."
          : `${waiting} ${waiting === 1 ? "booking is" : "bookings are"} waiting to be confirmed.`}
      </p>
      {change.isError && (
        <p role="alert" className="mt-6 rounded-md bg-danger-soft p-4 text-danger">
          {change.error.message}
        </p>
      )}
      <div className="panel mt-6 overflow-x-auto">
        <table className="w-full min-w-5xl text-left">
          <thead className="border-b border-line text-sm text-muted">
            <tr>
              {["Equipment", "Student", "Units", "Time", "Status", "Change"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {bookings.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3 font-semibold">
                  <span className="flex items-center gap-3">
                    <EquipmentArt name={b.resourceName} className="w-16 shrink-0" />
                    {b.resourceName}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">{b.studentName}</td>
                <td className="px-4 py-3">{b.quantity}</td>
                <td className="px-4 py-3 text-sm whitespace-nowrap">
                  {formatRange(b.startTime, b.endTime)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={b.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {nextSteps[b.status].map(({ status, label }) => (
                      <button
                        key={status}
                        className="btn-quiet whitespace-nowrap"
                        disabled={busy}
                        onClick={() => change.mutate({ id: b.id, status })}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
