import type { BookingStatus } from "@/lib/types";

const styles: Record<BookingStatus, string> = {
  pending: "bg-warn-soft text-warn",
  confirmed: "bg-brand-soft text-brand-dark",
  completed: "bg-page text-muted",
  cancelled: "bg-danger-soft text-danger",
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={`rounded px-2 py-1 text-sm font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}
