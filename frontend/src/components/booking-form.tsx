"use client";

import { useState } from "react";
import { parseBookingForm, type BookingErrors } from "@/lib/booking-form";
import { useCreateBooking, useResourceOptions } from "@/lib/queries";

export function BookingForm({ initialResourceId = "" }: { initialResourceId?: string }) {
  const resources = useResourceOptions();
  const createBooking = useCreateBooking();
  const [errors, setErrors] = useState<BookingErrors>({});

  const options = resources.data?.data ?? [];

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    createBooking.reset();

    const result = parseBookingForm(new FormData(form));
    setErrors(result.ok ? {} : result.errors);
    if (!result.ok) return;

    const { booking } = result;
    const resourceName = options.find((r) => r.id === booking.resourceId)?.name ?? "Equipment";
    createBooking.mutate({ booking, resourceName }, { onSuccess: () => form.reset() });
  }

  /** Links an input to its error message for screen readers. */
  const describe = (name: keyof BookingErrors) => ({
    id: name,
    name,
    className: "field",
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <section aria-labelledby="new-booking" className="panel p-6 lg:sticky lg:top-6">
      <h2 id="new-booking" className="text-2xl font-bold tracking-tight">
        New booking
      </h2>
      <form noValidate onSubmit={onSubmit} className="mt-5 grid gap-4">
        <Field label="Equipment" name="resourceId" error={errors.resourceId}>
          <select
            // Remount once the options arrive, so the preselected item can apply.
            key={options.length}
            defaultValue={options.some((r) => r.id === initialResourceId) ? initialResourceId : ""}
            {...describe("resourceId")}
          >
            <option value="">{resources.isPending ? "Loading…" : "Choose equipment"}</option>
            {options.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.totalUnits} in total)
              </option>
            ))}
          </select>
        </Field>
        {resources.isError && (
          <p role="alert" className="text-sm text-danger">
            The equipment list could not be loaded.{" "}
            <button type="button" className="link" onClick={() => resources.refetch()}>
              Try again
            </button>
          </p>
        )}
        <Field label="Units" name="quantity" error={errors.quantity}>
          <input type="number" min={1} step={1} defaultValue={1} {...describe("quantity")} />
        </Field>
        <Field label="Start" name="startTime" error={errors.startTime}>
          <input type="datetime-local" {...describe("startTime")} />
        </Field>
        <Field label="Return" name="endTime" error={errors.endTime}>
          <input type="datetime-local" {...describe("endTime")} />
        </Field>
        <p className="text-sm text-muted">Times are in Pakistan time.</p>
        <Field label="Note (optional)" name="notes" error={errors.notes}>
          <textarea rows={2} {...describe("notes")} />
        </Field>

        {createBooking.isError && (
          <div role="alert" className="rounded-lg border border-danger bg-danger-soft p-4 text-danger">
            <p className="font-semibold">Booking not made</p>
            <p className="mt-1">{createBooking.error.message}</p>
          </div>
        )}
        {createBooking.isSuccess && (
          <p role="status" className="rounded-lg bg-free-soft p-4 text-free">
            Booking requested. Staff will confirm it.
          </p>
        )}

        <button className="btn" disabled={createBooking.isPending}>
          {createBooking.isPending ? "Booking…" : "Book equipment"}
        </button>
      </form>
    </section>
  );
}

function Field(props: { label: string; name: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={props.name} className="mb-1.5 block font-semibold">
        {props.label}
      </label>
      {props.children}
      {props.error && (
        <p id={`${props.name}-error`} className="mt-1 text-sm text-danger">
          {props.error}
        </p>
      )}
    </div>
  );
}
