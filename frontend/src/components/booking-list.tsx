"use client";

import { isOptimistic, useMyBookings } from "@/lib/queries";
import { formatRange } from "@/lib/time";
import { EquipmentArt } from "./equipment-art";
import { StatusBadge } from "./status-badge";

export function BookingList() {
  const { data, error, isPending, isError, isFetching, refetch } = useMyBookings();

  if (isPending) {
    return (
      <div role="status" className="grid gap-3">
        <span className="sr-only">Loading your bookings</span>
        {[0, 1, 2].map((i) => (
          <div key={i} className="panel h-28 bg-line/50 motion-safe:animate-pulse" />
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
    return (
      <div className="panel p-10 text-center">
        <EquipmentArt name="Oscilloscope" className="mx-auto w-44" />
        <p className="mt-5 text-lg text-muted">You have no bookings yet. Use the form to make one.</p>
      </div>
    );
  }

  return (
    <ul aria-label="Your bookings" className="grid gap-3">
      {data.data.map((booking) => (
        <li key={booking.id} className={`panel flex gap-4 p-4 sm:gap-5 ${isOptimistic(booking) ? "opacity-60" : ""}`}
        >
          <EquipmentArt name={booking.resourceName} className="w-20 shrink-0 self-start sm:w-28" />
          <div className="min-w-0 flex-1 py-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold">{booking.resourceName}</h3>
            {isOptimistic(booking) ? (
              <span className="text-sm text-muted">Saving…</span>
            ) : (
              <StatusBadge status={booking.status} />
            )}
          </div>
          <p className="mt-1 text-muted">
            {booking.quantity} {booking.quantity === 1 ? "unit" : "units"},{" "}
            {formatRange(booking.startTime, booking.endTime)}
          </p>
          {booking.notes && <p className="mt-2 break-words">{booking.notes}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
