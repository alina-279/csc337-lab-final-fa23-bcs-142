import { z } from "zod";
import { fromLocalInput } from "./time";
import type { NewBooking } from "./types";

const LOCAL_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

const schema = z
  .object({
    resourceId: z.string().min(1, "Choose a piece of equipment."),
    quantity: z.coerce
      .number("Enter how many units you need.")
      .int("Enter a whole number of units.")
      .min(1, "Enter at least 1 unit."),
    startTime: z.string().regex(LOCAL_DATE_TIME, "Choose a start time."),
    endTime: z.string().regex(LOCAL_DATE_TIME, "Choose a return time."),
    notes: z.string().max(500, "Keep the note under 500 characters."),
  })
  .refine((v) => v.endTime > v.startTime, {
    path: ["endTime"],
    message: "The return time must be after the start time.",
  });

export type BookingErrors = Partial<Record<keyof NewBooking, string>>;

export function parseBookingForm(
  form: FormData,
): { ok: true; booking: NewBooking } | { ok: false; errors: BookingErrors } {
  const result = schema.safeParse(Object.fromEntries(form));
  if (!result.success) {
    const errors: BookingErrors = {};
    for (const issue of result.error.issues) {
      errors[issue.path[0] as keyof NewBooking] ??= issue.message;
    }
    return { ok: false, errors };
  }
  const { startTime, endTime, notes, ...rest } = result.data;
  return {
    ok: true,
    booking: {
      ...rest,
      startTime: fromLocalInput(startTime),
      endTime: fromLocalInput(endTime),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    },
  };
}
