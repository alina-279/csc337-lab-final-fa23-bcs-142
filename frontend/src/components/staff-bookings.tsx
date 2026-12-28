"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { request } from "@/lib/queries";
import { formatDateTime } from "@/lib/time";
import type { Booking, BookingStatus } from "@/lib/types";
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

  return (
    <>
      {change.isError && (
        <p role="alert" className="mt-6 rounded-md bg-danger-soft p-4 text-danger">
          {change.error.message}
        </p>
      )}
      <div className="panel mt-6 overflow-x-auto">
        <table className="w-full min-w-3xl text-left">
          <thead className="border-b border-line text-sm text-muted">
            <tr>
              {["Equipment", "Student", "Units", "Time", "Status", "Change"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {bookings.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3 font-medium">{b.resourceName}</td>
                <td className="px-4 py-3">{b.studentName}</td>
                <td className="px-4 py-3">{b.quantity}</td>
                <td className="px-4 py-3 text-sm">
                  {formatDateTime(b.startTime)}
                  <br />
                  to {formatDateTime(b.endTime)}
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
