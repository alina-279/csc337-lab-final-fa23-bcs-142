"use client";

import { isOptimistic, useMyBookings } from "@/lib/queries";
import { formatDateTime } from "@/lib/time";
import { StatusBadge } from "./status-badge";

export function BookingList() {
  const { data, error, isPending, isError, isFetching, refetch } = useMyBookings();

  if (isPending) {
    return (
      <div role="status" className="grid gap-3">
        <span className="sr-only">Loading your bookings</span>
        {[0, 1, 2].map((i) => (
          <div key={i} className="panel h-24 bg-line/50 motion-safe:animate-pulse" />
        ))}
      </div>
    );
  }

  if (isError && !data) {
    return (
      <div role="alert" className="panel p-6">
        <p className="font-semibold">Your bookings could not be loaded</p>
        <p className="mt-1 text-muted">{error.message}</p>
        <button className="btn-quiet mt-4" disabled={isFetching} onClick={() => refetch()}>
          Try again
        </button>
      </div>
    );
  }

  if (data.data.length === 0) {
    return <p className="panel p-6 text-muted">You have no bookings yet. Use the form to make one.</p>;
  }

  return (
    <ul aria-label="Your bookings" className="grid gap-3">
      {data.data.map((booking) => (
        <li key={booking.id} className={`panel p-5 ${isOptimistic(booking) ? "opacity-60" : ""}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">{booking.resourceName}</h3>
            {isOptimistic(booking) ? (
              <span className="text-sm text-muted">Saving…</span>
            ) : (
              <StatusBadge status={booking.status} />
            )}
          </div>
          <p className="mt-1 text-muted">
            {booking.quantity} {booking.quantity === 1 ? "unit" : "units"},{" "}
            {formatDateTime(booking.startTime)} to {formatDateTime(booking.endTime)}
          </p>
          {booking.notes && <p className="mt-2">{booking.notes}</p>}
        </li>
      ))}
    </ul>
  );
}
