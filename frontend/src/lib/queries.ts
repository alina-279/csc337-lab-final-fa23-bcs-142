"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Booking, NewBooking, Paged, Resource } from "./types";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, body?.message ?? "Something went wrong. Please try again.");
  }
  return body as T;
}

const bookingsKey = ["bookings", "mine"];

export const useMyBookings = (enabled = true) =>
  useQuery({
    queryKey: bookingsKey,
    queryFn: () => request<Paged<Booking>>("/api/bookings"),
    enabled,
  });

export const useResourceOptions = () =>
  useQuery({
    queryKey: ["resources", "options"],
    queryFn: () => request<Paged<Resource>>("/api/resources?limit=100"),
  });

/** Creates a booking and shows it in the list before the API has answered. */
export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ booking }: { booking: NewBooking; resourceName: string }) =>
      request<Booking>("/api/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(booking),
      }),

    onMutate: async ({ booking, resourceName }) => {
      // Stop a running refetch from overwriting the optimistic row.
      await queryClient.cancelQueries({ queryKey: bookingsKey });
      const previous = queryClient.getQueryData<Paged<Booking>>(bookingsKey);
      const optimistic: Booking = {
        ...booking,
        id: `optimistic-${crypto.randomUUID()}`,
        resourceName,
        notes: booking.notes ?? null,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      queryClient.setQueryData<Paged<Booking>>(
        bookingsKey,
        (old) => old && { ...old, data: [optimistic, ...old.data] },
      );
      return { previous };
    },

    // The API refused: put the list back as it was.
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(bookingsKey, context.previous);
    },

    // Either way, end up with what the server has.
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookingsKey }),
  });
}

export const isOptimistic = (booking: Booking) => booking.id.startsWith("optimistic-");
